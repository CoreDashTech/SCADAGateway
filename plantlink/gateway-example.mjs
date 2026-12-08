// PlantLink Gateway — ตัวอย่างสะพานเชื่อม Modbus TCP -> WebSocket (เทมเพลตสำหรับทดสอบ/ปรับใช้)
// ติดตั้ง:  npm i ws modbus-serial
// ใช้งาน:   node gateway-example.mjs --map plantlink-map.json --plc 192.168.1.50:502 --unit 1 --token รหัสลับ
// ทดลองไม่ต้องมี PLC:  node gateway-example.mjs --map plantlink-map.json --mock
// ⚠ ไม่ใช่ระบบความปลอดภัย (SIS/ESD) — ตรวจสิทธิ์/Interlock ซ้ำที่นี่และใน PLC เสมอ
// ⚠ อย่าเปิดพอร์ต PLC สู่อินเทอร์เน็ต — ใช้ VPN หรือ wss:// ผ่าน reverse proxy (TLS)
import fs from 'node:fs';
import { WebSocketServer } from 'ws';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : (process.argv[i + 1]?.startsWith('--') || i + 1 >= process.argv.length ? true : process.argv[i + 1]); };
const MAP = JSON.parse(fs.readFileSync(arg('map', 'plantlink-map.json'), 'utf8')).tags;
const PORT = +arg('port', 8787), TOKEN = arg('token', ''), MOCK = !!arg('mock', false), POLL = +arg('poll', 1000);
const [HOST, PPORT] = String(arg('plc', '127.0.0.1:502')).split(':'), UNIT = +arg('unit', 1);
const ROLE_LV = { Viewer: 0, Operator: 1, Engineer: 2 };
const WRITE_LV = +arg('writelevel', 1); // ระดับต่ำสุดที่เขียนได้
const byTag = Object.fromEntries(MAP.map(t => [t.tag, t]));
let plc = null; const mock = {};
if (!MOCK) { const { default: ModbusRTU } = await import('modbus-serial'); plc = new ModbusRTU(); }
async function connect() { if (MOCK || plc.isOpen) return; await plc.connectTCP(HOST, { port: +PPORT }); plc.setID(UNIT); plc.setTimeout(2000); console.log('PLC connected', HOST + ':' + PPORT); }
const sc = (t, raw) => t.type === 'BIT' || t.type === 'COIL' ? (raw ? 1 : 0) : (t.type === 'INT16' ? (raw > 32767 ? raw - 65536 : raw) : raw) / (t.scale || 1);
async function readAll() {
  const out = {};
  if (MOCK) { const t = Date.now() / 1000; for (const m of MAP) if (m.rw === 'r') out[m.tag] = m.fc === '02' ? (Math.sin(t / 7) > 0 ? 1 : 0) : +(7 + 2 * Math.sin(t / 5 + m.offset)).toFixed(2); for (const k in mock) out[k] = mock[k]; return out; }
  await connect();
  for (const m of MAP.filter(x => x.rw === 'r')) { // เพื่อความอ่านง่ายอ่านทีละแท็ก — ของจริงควรรวมอ่านเป็นบล็อก
    try { if (m.fc === '02') out[m.tag] = (await plc.readDiscreteInputs(m.offset, 1)).data[0] ? 1 : 0; else out[m.tag] = sc(m, (await plc.readHoldingRegisters(m.offset, 1)).data[0]); } catch (e) { /* ข้ามแท็กที่อ่านไม่ได้ */ }
  }
  return out;
}
async function writeTag(m, v) {
  if (MOCK) { mock[m.tag] = v; return; }
  await connect();
  if (m.fc === '05') await plc.writeCoil(m.offset, !!v);
  else await plc.writeRegister(m.offset, Math.round(v * (m.scale || 1)) & 0xffff);
}
const wss = new WebSocketServer({ port: PORT });
wss.on('connection', ws => {
  ws.auth = false; ws.role = 'Viewer';
  ws.on('message', async raw => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.type === 'hello') { if (TOKEN && m.token !== TOKEN) { ws.close(4001, 'bad token'); return; } ws.auth = true; ws.user = m.user; ws.role = m.role; console.log('hello', m.user, m.role); return; }
    if (!ws.auth) return;
    if (m.type === 'cmd') {
      const t = byTag[m.tag]; const ack = (ok, msg = '') => ws.send(JSON.stringify({ type: 'ack', id: m.id, ok, msg }));
      if (!t || t.rw !== 'w') return ack(false, 'ไม่รู้จักแท็กนี้');
      if ((ROLE_LV[ws.role] ?? 0) < WRITE_LV) return ack(false, 'สิทธิ์ไม่พอ');
      if (typeof m.value !== 'number' && typeof m.value !== 'boolean') return ack(false, 'ค่าไม่ถูกต้อง');
      // TODO: ตรวจช่วงค่า / Interlock ที่นี่ (ตัวอย่าง: ห้ามเขียนค่านอกช่วง)
      try { await writeTag(t, +m.value); console.log('WRITE', m.tag, m.value, 'by', ws.user); ack(true); } catch (e) { ack(false, 'PLC: ' + e.message); }
    }
  });
});
setInterval(async () => {
  let values; try { values = await readAll(); } catch (e) { console.error('read fail', e.message); return; }
  const msg = JSON.stringify({ type: 'tags', ts: Date.now(), values });
  wss.clients.forEach(c => { if (c.readyState === 1 && c.auth) c.send(msg); });
}, POLL);
console.log(`PlantLink gateway ws://0.0.0.0:${PORT}  ${MOCK ? '[MOCK]' : 'PLC ' + HOST + ':' + PPORT}`);
