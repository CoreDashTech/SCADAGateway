#!/usr/bin/env node
// CoreDash Water · เก็บข้อความ SMCV4 + Clamp-on DCC จาก Drago MQTT ลง water/data/
// ให้หน้า water/ (GitHub Pages) อ่านข้อมูลจริงได้โดยไม่ต้องมีเซิร์ฟเวอร์
//
// รับ 2 topic:
//   drago/dcc/<id>/data           ค่าหลัก ย้อนหลังทุก 15 นาที  "Values":["seq,YYYYMMDD,HH:MM,total,flow,vbat,code,forward,reverse", …]
//                                 → เก็บเป็นแถวข้อมูล (records) เพียงแหล่งเดียว
//   drago/dcc/<id>/shadow/update  ใช้เป็น "สถานะ" เท่านั้น (สัญญาณ อุณหภูมิ ออนไลน์ ค่าล่าสุด) เก็บใน status ไม่สร้างแถวข้อมูล
//
// ถ้าตั้ง WATER_DATA_KEY จะเข้ารหัสไฟล์เป็น water/data/latest.enc.json (AES-256-GCM, PBKDF2-SHA256 600k)
// และลบ latest.json แบบไม่เข้ารหัสทิ้ง · หน้า water/ จะขอรหัสผ่านก่อนแสดงข้อมูล
//
// ใช้:  DRAGO_MQTT_PASSWORD=... WATER_DATA_KEY=... node scripts/water-mqtt-collect.mjs
//       node scripts/water-mqtt-collect.mjs --import messages.txt   (นำเข้าข้อความที่คัดลอกจาก MQTTX)
// env:  DRAGO_MQTT_URL DRAGO_MQTT_USER WATER_TOPICS LISTEN_MIN (55) KEEP_DAYS (62) WATER_DIR (water/data)
// ไม่เก็บ IMEI / ICCID / IP ของโมเด็ม
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';

const DIR = process.env.WATER_DIR || 'water/data';
const PLAIN = path.join(DIR, 'latest.json');
const ENC = path.join(DIR, 'latest.enc.json');
const KEY = process.env.WATER_DATA_KEY || '';
const KEEP_DAYS = Number(process.env.KEEP_DAYS || 62);
const ITER = 600000;
const num = (v) => (v === null || v === undefined || v === '' || !isFinite(Number(v)) ? null : Number(v));
const tz = '+07:00';

function clean(o) { for (const k of Object.keys(o)) if (o[k] === null || o[k] === undefined) delete o[k]; return o; }
const idFrom = (topic) => String(topic || '').split('/')[2] || null;
const csqToDbm = (c) => (c == null ? null : c >= 0 && c <= 31 ? 2 * c - 113 : c);

// shadow/update → สถานะล่าสุดของเครื่อง (ไม่ใช่แถวข้อมูล)
function statusOf(topic, j) {
  const r = j && j.state && j.state.reported ? j.state.reported : j;
  if (!r || !('V4TotalVolume' in r || 'V4MID' in r) || Array.isArray(r.Values)) return null;
  const M = r.MODEM || {};
  let ts = num(r.V4Epoch);
  if (!ts && r.V4Timestamp) ts = Math.round(Date.parse(r.V4Timestamp) / 1000);
  if (!ts) return null;
  const dv = num(r.DccVbat), bat = num(r.V4Vbat), fl = num(r.V4Flowrate);
  return clean({
    meterId: String(r.V4MID || idFrom(topic) || r.DccUID), ts,
    total: num(r.V4TotalVolume), flow: fl == null ? null : fl / 1000, battery: bat ? bat / 1000 : null,
    dccbat: dv == null ? null : dv > 100 ? dv / 1000 : null, dccpct: dv != null && dv <= 100 ? dv : null,
    rssi: csqToDbm(num(M.RSSI)), temp: num(r.DccTemp), event: num(r.V4Event),
    online: M.ONLINE === undefined ? null : !!M.ONLINE, dcc: r.DccUID || null
  });
}

// data → 1 record per Values row (15-min)
function fromData(topic, j) {
  if (!j || !Array.isArray(j.Values)) return [];
  const id = String(j.V4MID || idFrom(topic) || j.DccUID);
  const dv = num(j.DccVbat);
  const out = [];
  for (const row of j.Values) {
    const f = String(row).split(',').map((s) => s.trim());
    if (f.length < 6 || !/^\d{8}$/.test(f[1]) || !/^\d{1,2}:\d{2}$/.test(f[2])) continue;
    const iso = `${f[1].slice(0, 4)}-${f[1].slice(4, 6)}-${f[1].slice(6, 8)}T${f[2].padStart(5, '0')}:00${tz}`;
    const ts = Math.round(Date.parse(iso) / 1000);
    if (!ts) continue;
    const total = num(f[3]), flow = num(f[4]), vbat = num(f[5]);
    const noread = !vbat && !total;
    out.push(clean({
      meterId: id, ts, total, forward: num(f[7]), reverse: num(f[8]),
      flow: noread || flow == null ? null : flow / 1000, battery: noread || vbat == null ? null : vbat / 1000,
      code: num(f[6]), dccpct: dv != null && dv <= 100 ? dv : null, dccbat: dv != null && dv > 100 ? dv / 1000 : null,
      dcc: j.DccUID || null, _noread: noread ? 1 : null, src: 'd'
    }));
  }
  return out;
}

export function normalize(topic, j) { return fromData(topic, j); }
export { statusOf };

// ---------- encryption (compatible with WebCrypto AES-GCM: ciphertext||tag) ----------
export function encrypt(obj, pass) {
  const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const key = crypto.pbkdf2Sync(pass, salt, ITER, 32, 'sha256');
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final(), c.getAuthTag()]);
  return { v: 1, alg: 'AES-256-GCM', kdf: 'PBKDF2-SHA256', iter: ITER, salt: salt.toString('base64'), iv: iv.toString('base64'), ct: ct.toString('base64'), updated: obj.updated };
}
export function decrypt(e, pass) {
  const key = crypto.pbkdf2Sync(pass, Buffer.from(e.salt, 'base64'), e.iter || ITER, 32, 'sha256');
  const buf = Buffer.from(e.ct, 'base64');
  const d = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(e.iv, 'base64'));
  d.setAuthTag(buf.subarray(buf.length - 16));
  return JSON.parse(Buffer.concat([d.update(buf.subarray(0, buf.length - 16)), d.final()]).toString('utf8'));
}

let status = {}, fields = {}, locs = {}, daily = {};
const KEEP_DAILY = Number(process.env.KEEP_DAILY || 1100);
// สรุปรายวันระยะยาว (เก็บ ~3 ปี): daily[meterId][YYYY-MM-DD] = [ค่าสะสมต้นวัน(ลิตร), ค่าสะสมท้ายวัน(ลิตร), จำนวนแถว, แบตต่ำสุด(V)]  (วันตามเวลาไทย)
const dayKey = (ts) => new Date((ts + 7 * 3600) * 1000).toISOString().slice(0, 10);
function updateDaily(all) {
  const cur = {};
  for (const r of all) { if (r._noread || r.total == null) continue; const d = dayKey(r.ts), k = r.meterId + '|' + d, e = cur[k] || (cur[k] = [r.total, r.total, 0, null]); e[1] = r.total; e[2]++; if (r.battery != null && (e[3] == null || r.battery < e[3])) e[3] = r.battery; }
  for (const k of Object.keys(cur)) { const [id, d] = k.split('|'), o = (daily[id] = daily[id] || {})[d]; if (!o || cur[k][2] >= o[2]) daily[id][d] = cur[k]; }
  const cut = dayKey(Date.now() / 1000 - KEEP_DAILY * 86400);
  for (const id of Object.keys(daily)) for (const d of Object.keys(daily[id])) if (d < cut) delete daily[id][d];
}
// ---- ตรวจว่า DCC ส่งตำแหน่ง (Location) มาหรือไม่: เก็บ "ชื่อฟิลด์" ที่เคยเห็น (ไม่เก็บค่า) + พิกัดถ้าพบ ----
function flat(o, pre = '', out = []) {
  if (Array.isArray(o)) { out.push([pre + '[]', o.length && typeof o[0] !== 'object' ? o[0] : null]); o.slice(0, 1).forEach((x) => typeof x === 'object' && x && flat(x, pre + '[]', out)); return out; }
  if (o && typeof o === 'object') { for (const k of Object.keys(o)) flat(o[k], pre ? pre + '.' + k : k, out); return out; }
  out.push([pre, o]); return out;
}
const SENS = /(imei|iccid|imsi|ip|mac|pass|key|token|ssid)/i;
function track(topic, j) {
  const kind = /\/data$/.test(topic) ? 'data' : 'shadow', set = new Set(fields[kind] || []);
  for (const [k] of flat(j)) { const nk = k.replace(/\[\]/g, '[]'); if (set.size < 300) set.add(nk); }
  fields[kind] = [...set].sort();
}
function locOf(j) {
  const ok = (a, b) => isFinite(a) && isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180 && !(a === 0 && b === 0);
  const F = flat(j), byParent = {};
  for (const [k, v] of F) {
    const m = /^(.*?)(?:^|\.)?(lat|latitude|lng|lon|long|longitude)$/i.exec(k);
    if (m && v != null && v !== '' && isFinite(Number(v))) { const par = m[1].replace(/\.$/, ''); (byParent[par] = byParent[par] || {})[/^lat/i.test(m[2]) ? 'lat' : 'lng'] = Number(v); }
    if (/(^|\.)(gps|location|loc|position|coord(inates)?)$/i.test(k) && typeof v === 'string') { const q = /(-?\d{1,3}\.\d+)\s*[,;/ ]\s*(-?\d{1,3}\.\d+)/.exec(v); if (q && ok(+q[1], +q[2])) return { lat: +q[1], lng: +q[2] }; }
  }
  for (const par of Object.keys(byParent)) { const c = byParent[par]; if (c.lat != null && c.lng != null && ok(c.lat, c.lng)) return { lat: c.lat, lng: c.lng }; }
  return null;
}
void SENS;
function addStatus(st) { if (st && (!status[st.meterId] || st.ts >= status[st.meterId].ts)) status[st.meterId] = st; }
function noteMsg(topic, j) {
  track(topic, j);
  const lc = locOf(j), id = String((j && (j.V4MID || (j.state && j.state.reported && j.state.reported.V4MID))) || idFrom(topic) || '');
  if (lc && id) locs[id] = { ...lc, ts: Math.round(Date.now() / 1000) };
}
function load() {
  if (KEY && fs.existsSync(ENC)) {
    try { const d = decrypt(JSON.parse(fs.readFileSync(ENC, 'utf8')), KEY); status = d.status || {}; fields = d.fields || {}; locs = d.locs || {}; daily = d.daily || {}; return d.records || []; }
    catch (e) { console.log('::warning::cannot decrypt existing ' + ENC + ' (key changed?) — starting fresh: ' + e.message); }
  }
  try { const d = JSON.parse(fs.readFileSync(PLAIN, 'utf8')); status = d.status || {}; fields = d.fields || {}; locs = d.locs || {}; daily = d.daily || {}; return Array.isArray(d.records) ? d.records : []; } catch (_) { return []; }
}

export function save(records, status = {}) {
  // fields/locs ใช้ตัวแปรระดับโมดูล
  const seen = new Map();
  for (const r of records) {
    if (r.src === 's') continue; // แถวจาก shadow เวอร์ชันเก่า: ไม่ใช้แล้ว (ใช้ /data อย่างเดียว)
    const k = r.meterId + '|' + r.ts;
    if (r.src === 'd') delete r.rssi; // DccRssi ใน /data เป็นค่าคงที่ ไม่ใช้
    seen.set(k, r);
  }
  const cut = Date.now() / 1000 - KEEP_DAYS * 86400;
  const all = [...seen.values()].filter((r) => r.ts >= cut).sort((a, b) => a.ts - b.ts);
  updateDaily(all);
  const meters = {};
  for (const r of all) meters[r.meterId] = { last: r.ts, dcc: r.dcc || (meters[r.meterId] || {}).dcc };
  const body = { updated: new Date().toISOString(), source: 'drago/dcc/+/data (+ shadow เป็นสถานะ)', keepDays: KEEP_DAYS, meters, status, fields, locs, daily, records: all };
  fs.mkdirSync(DIR, { recursive: true });
  if (KEY) {
    fs.writeFileSync(ENC, JSON.stringify(encrypt(body, KEY)) + '\n');
    if (fs.existsSync(PLAIN)) fs.unlinkSync(PLAIN);
  } else {
    fs.writeFileSync(PLAIN, JSON.stringify(body).replace(/\},\{"meterId"/g, '},\n{"meterId"') + '\n');
  }
  return all.length;
}

// ---------- เผยแพร่ทันที: ดัน latest.enc.json ไปที่ branch water-live (commit เดียว เขียนทับ ไม่สะสมประวัติ) ----------
// หน้าเว็บอ่านจาก branch นี้ (raw.githubusercontent.com) จึงเห็นข้อมูลใหม่ภายในไม่กี่นาที ไม่ต้องรอจบรอบ 55 นาที
let liveDirty = false, livePushing = false;
function pushLive() {
  const tok = process.env.GH_TOKEN, repo = process.env.GITHUB_REPOSITORY;
  if (!tok || !repo || process.env.LIVE_PUSH === '0' || !liveDirty || livePushing || !fs.existsSync(ENC)) return Promise.resolve();
  livePushing = true; liveDirty = false;
  const tmp = fs.mkdtempSync(path.join(process.env.RUNNER_TEMP || '/tmp', 'wlive-'));
  const g = (args) => new Promise((res, rej) => execFile('git', args, { cwd: tmp, timeout: 60000 }, (e, o, er) => (e ? rej(new Error(er || e.message)) : res(o))));
  const hdr = 'AUTHORIZATION: basic ' + Buffer.from('x-access-token:' + tok).toString('base64');
  return (async () => {
    fs.mkdirSync(path.join(tmp, 'water/data'), { recursive: true });
    fs.copyFileSync(ENC, path.join(tmp, 'water/data/latest.enc.json'));
    await g(['init', '-q', '-b', 'water-live']);
    await g(['add', '-A']);
    await g(['-c', 'user.name=coredash-water-bot', '-c', 'user.email=water-bot@users.noreply.github.com', 'commit', '-q', '-m', 'water-live ' + new Date().toISOString()]);
    await g(['-c', 'http.https://github.com/.extraheader=' + hdr, 'push', '-q', '-f', `https://github.com/${repo}.git`, 'HEAD:refs/heads/water-live']);
    console.log('live push ok');
  })().catch((e) => { liveDirty = true; console.log('::warning::live push failed: ' + String(e.message).replace(tok, '***').slice(0, 200)); })
    .finally(() => { livePushing = false; try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (_) {} });
}

function blocks(txt) {
  const out = []; let d = 0, st = -1, q = false, esc = false, topic = '';
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') q = false; continue; }
    if (d === 0) { const m = /^Topic:\s*(\S+)/.exec(txt.slice(i, i + 200)); if (m && (i === 0 || txt[i - 1] === '\n')) topic = m[1]; }
    if (c === '"' && d > 0) q = true;
    else if (c === '{') { if (d++ === 0) st = i; }
    else if (c === '}' && d > 0 && --d === 0) { try { out.push([topic, JSON.parse(txt.slice(st, i + 1))]); } catch (_) {} }
  }
  return out;
}

async function main() {
  const records = load();
  const before = records.length;
  const imp = process.argv.indexOf('--import');
  if (imp > 0) {
    const bl = blocks(fs.readFileSync(process.argv[imp + 1], 'utf8'));
    bl.forEach(([t, j]) => { addStatus(statusOf(t, j)); noteMsg(t, j); });
    const add = bl.flatMap(([t, j]) => normalize(t, j));
    const n = save(records.concat(add), status);
    console.log(`imported ${add.length} → ${n} records (${KEY ? 'encrypted ' + ENC : PLAIN})`);
    return;
  }
  const pass = process.env.DRAGO_MQTT_PASSWORD;
  if (!pass) { console.error('::error::DRAGO_MQTT_PASSWORD is not set'); process.exit(2); }
  if (!KEY) console.log('::warning::WATER_DATA_KEY is not set — data file is NOT encrypted');
  const { default: mqtt } = await import('mqtt');
  const url = process.env.DRAGO_MQTT_URL || 'mqtt://mqtt-broker.dragodssplus.com:1883';
  const topics = (process.env.WATER_TOPICS || 'drago/dcc/+/shadow/update,drago/dcc/+/data').split(',').map((s) => s.trim()).filter(Boolean);
  const listenMs = Number(process.env.LISTEN_MIN || 55) * 60e3;
  let got = 0, msgs = 0, stOnly = 0, connected = false, lastErr = '', subOk = null;
  const c = mqtt.connect(url, {
    username: process.env.DRAGO_MQTT_USER || 'drago', password: pass,
    clientId: 'coredash-water-collect-' + Math.random().toString(16).slice(2, 8),
    protocolVersion: 4, reconnectPeriod: 5000, connectTimeout: 15000, clean: true
  });
  c.on('connect', () => {
    connected = true; console.log('connected, subscribing', topics.join(' + '));
    c.subscribe(topics, { qos: 0 }, (err, granted) => {
      subOk = !err && !(granted || []).some((g) => g.qos === 128);
      console.log(subOk ? 'subscribed OK' : '::error::broker refused subscription');
    });
  });
  c.on('close', () => { if (!connected) console.log('connection closed before CONNACK'); });
  c.on('error', (e) => { lastErr = e.message; console.error('::warning::mqtt error: ' + e.message); });
  c.on('message', (tp, pl) => {
    let j; try { j = JSON.parse(pl.toString()); } catch (_) { return; }
    noteMsg(tp, j);
    const st = statusOf(tp, j);
    if (st) { addStatus(st); stOnly++; save(records, status); liveDirty = true; return; }
    const rs = normalize(tp, j); if (!rs.length) return;
    msgs++; got += rs.length; records.push(...rs);
    console.log(tp, '→', rs.length, 'rows', rs.map((r) => new Date(r.ts * 1000).toISOString().slice(5, 16) + ' ' + (r.total ?? '-')).join(' | '));
    save(records, status); liveDirty = true;
  });
  const liveTimer = setInterval(pushLive, 60e3);
  const finish = async () => {
    clearInterval(liveTimer);
    c.end(true);
    // มีข้อมูลใหม่ หรือเพิ่งตั้ง WATER_DATA_KEY (ต้องเข้ารหัสไฟล์เดิม) จึงเขียนไฟล์
    const n = got || stOnly || (KEY && fs.existsSync(PLAIN)) ? save(records, status) : records.length;
    if (!connected) console.log(`::error::could not connect to ${url}: ${lastErr || 'no CONNACK'}`);
    else if (!got) console.log(`::notice::connected (subscribe ${subOk === false ? 'REFUSED' : 'ok'}) but no meter messages in ${listenMs / 60e3} min`);
    console.log(`received ${msgs} data messages / ${got} rows (+${stOnly} shadow status), ${n} records stored (was ${before})`);
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `added=${got}\nrecords=${n}\n`);
    await pushLive();
    process.exit(connected ? 0 : 1);
  };
  setTimeout(finish, listenMs);
  process.on('SIGTERM', finish); process.on('SIGINT', finish);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
