// CoreDash sales deck · behaviour
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lite = innerWidth < 900 || (navigator.hardwareConcurrency || 8) <= 4;
const deck = $('#deck'), slides = $$('.slide'), N = slides.length;
let cur = 0, gl = null;
const fmt = n => Math.round(n).toLocaleString('th-TH');
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

/* ---------- speaker notes ---------- */
const NOTES = [
  { say: ['เปิดด้วยภาพใหญ่ก่อน: "วันนี้จะเล่าว่า ถ้ามองเห็นเครื่องจักรและอุปกรณ์ทุกจุดบนจอเดียว งานคุณจะเปลี่ยนยังไง"', 'ตัวเลขมิเตอร์ 6,660 คือสิ่งที่จัดการในระบบจริงแล้ว ใช้เป็นหลักฐานว่าเริ่มจากของจริง ก่อนขยายสู่อุปกรณ์อื่น'], ask: ['ตอนนี้ทีมคุณรู้สถานะเครื่องจักรได้จากที่ไหนบ้าง', 'ใครเป็นคนดูแลตัวเลขนี้'], care: ['อย่าเริ่มด้วยศัพท์เทคนิค ให้ลูกค้าเห็นภาพก่อน'] },
  { say: ['ให้ลูกค้าพยักหน้าตาม: เดินจด พิมพ์ซ้ำ หาแฟ้มประวัติซ่อม', 'ย้ำว่าปัญหาไม่ใช่ตัวเครื่องจักร แต่คือทางส่งข้อมูลออกมา'], ask: ['ครั้งล่าสุดที่เครื่องหยุดกะทันหัน รู้ล่วงหน้าไหม เสียหายเท่าไร', 'เคยเจอข้อมูลไม่ตรงกันระหว่างคนจดกับคนบันทึกไหม'], care: ['อย่าตำหนิวิธีทำงานเดิมของลูกค้า'] },
  { say: ['SCADA = หอบังคับการบิน เห็นทุกลำ สั่งได้ จำได้', 'จุดสีฟ้าคือข้อมูลขึ้นมา จุดสีส้มคือคำสั่งลงไป'], ask: ['ที่ไซต์คุณมีห้องควบคุมหรือจอรวมอยู่แล้วไหม'], care: ['ส่วนสั่งงานระยะไกลเป็นแผนต่อยอด อย่าบอกว่ามีให้ใช้วันนี้ถ้ายังไม่ได้ติดตั้ง'] },
  { say: ['AMR = ช่างเดินตรวจที่ไม่ต้องเดิน เดิมใช้กับมิเตอร์ แนวคิดเดียวกันขยายไปอุปกรณ์อื่นได้', 'กดสลับ จดมือ กับ อัตโนมัติ ให้ลูกค้าดูคนเดินเทียบกับสัญญาณที่ส่งเอง'], ask: ['วันนี้เดินตรวจเครื่องจักรกี่รอบต่อสัปดาห์ ใช้กี่คน'], care: ['ผลลัพธ์จริงขึ้นกับชนิดอุปกรณ์และพื้นที่ ให้บอกว่าต้องสำรวจก่อน'] },
  { say: ['ให้ลูกค้าเลือกเปิดการ์ดคำที่เคยได้ยินแต่ไม่ถนัด', 'ใช้คำเปรียบเทียบที่เขียนไว้ได้เลย'], ask: ['มีคำไหนที่ทีมคุณเคยได้ยินแต่ยังไม่เข้าใจไหม'], care: ['ห้ามเร่ง ปล่อยให้ลูกค้าเปิดเอง'] },
  { say: ['แตะแต่ละโมดูล โมดูลที่ไม่มีป้ายแผนต่อยอดคือสิ่งที่ใช้งานจริงแล้วกับงานมิเตอร์และโรงงาน', 'ชี้ว่าข้อมูลทุกโมดูลไหลไปที่ฐานข้อมูลเดียวกัน ส่วนเฝ้าเครื่องจักรอื่นเป็นการต่อยอดบนฐานเดียวกัน'], ask: ['งานส่วนไหนของคุณที่ตรงกับโมดูลเหล่านี้มากที่สุด'], care: ['เลือกโชว์เฉพาะโมดูลที่ตรงกับปัญหาลูกค้า อย่าไล่ครบทุกอัน'] },
  { say: ['กดปุ่มหยุดปั๊ม ให้ลูกค้าเห็นการไหลหยุดและสีเปลี่ยนเป็นส้ม', 'ดูจากมือถือกับเว็บได้ข้อมูลชุดเดียวกัน'], ask: ['ถ้าเห็นอุณหภูมิหรือการสั่นผิดปกติจากมือถือได้ จะช่วยเรื่องใดมากที่สุด'], care: ['หน้านี้เป็นภาพจำลองเพื่ออธิบายแนวคิด การสั่งหยุดเครื่องระยะไกลต้องมี PLC หรืออุปกรณ์รองรับและเป็นเฟสต่อยอด ต้องพูดให้ชัด'] },
  { say: ['เล่าเป็น 4 ชั้น: เครื่องจักร ตัวส่งสัญญาณ ฐานข้อมูลกลาง หน้าจอ', 'แตะแต่ละชั้นให้แผ่นสว่าง'], ask: ['ปัจจุบันข้อมูลหยุดอยู่ชั้นไหน'], care: ['ชั้นที่ 4 ส่วนแจ้งเตือนและ AI เป็นแผนต่อยอด'] },
  { say: ['ให้ลูกค้าบอกตัวเลขของเขาเอง แล้วเลื่อนแถบตาม', 'พูดว่า นี่คือประมาณการ ไม่ใช่สัญญา'], ask: ['เครื่องหยุดปีละกี่ชั่วโมง ชั่วโมงละเสียหายเท่าไร'], care: ['ค่าเริ่มต้นเป็นตัวอย่างสมมติ ห้ามอ้างเป็นผลลัพธ์ที่รับประกัน ให้ลูกค้าใส่ตัวเลขจริงของเขา'] },
  { say: ['เสนอทางเริ่มเล็ก: นำร่องหนึ่งโซน', 'ปิดด้วยการนัดเดโมจากข้อมูลจริงของลูกค้า'], ask: ['โซนไหนอยากให้เป็นโซนนำร่อง', 'ใครต้องร่วมตัดสินใจอีกบ้าง'], care: ['กรอกชื่อและเบอร์ของตัวเองในช่องบนสไลด์ก่อนเริ่มพรีเซนต์'] }
];
const notesEl = $('#notes');
function renderNotes() {
  const n = NOTES[cur], li = a => a.map(x => `<li>${x}</li>`).join('');
  notesEl.innerHTML = `<h5>สคริปต์เซลล์ · สไลด์ ${cur + 1}/${N}</h5><div class="ncols"><div><h6>พูดว่า</h6><ul>${li(n.say)}</ul></div><div><h6>ถามลูกค้า</h6><ul>${li(n.ask)}</ul></div><div><h6>ระวัง</h6><ul>${li(n.care)}</ul></div></div>`;
}
const setNotes = on => { notesEl.classList.toggle('on', on); $('#bNotes').setAttribute('aria-pressed', on); store.set('cd.notes', on ? '1' : '0'); if (on) renderNotes(); };

/* ---------- navigation ---------- */
const ticks = $('#pTicks');
slides.forEach((s, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', 'ไปสไลด์ ' + (i + 1)); b.onclick = () => go(i); ticks.appendChild(b); });
function go(i) { i = Math.max(0, Math.min(N - 1, i)); slides[i].scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', inline: 'start', block: 'nearest' }); }
function show(i) {
  if (i === cur && $$('#pTicks button')[i].getAttribute('aria-current')) return;
  cur = i;
  $$('#pTicks button').forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  const pct = N > 1 ? i / (N - 1) * 100 : 0;
  $('#pFill').style.width = pct + '%'; $('#pDrop').style.left = pct + '%';
  $('#cnt').textContent = (i + 1) + ' / ' + N;
  $('#bPrev').disabled = i === 0; $('#bNext').disabled = i === N - 1;
  if (gl) gl.setScene(i);
  try { history.replaceState(null, '', '#s' + i); } catch (e) {}
  if (notesEl.classList.contains('on')) renderNotes();
  if (i === 6) simStart(); else simStop();
  if (i === 0) countUp();
}
let raf = 0;
deck.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => show(Math.round(deck.scrollLeft / deck.clientWidth))); }, { passive: true });
$('#bPrev').onclick = () => go(cur - 1); $('#bNext').onclick = () => go(cur + 1);
$$('[data-go]').forEach(b => b.onclick = () => go(+b.dataset.go));
addEventListener('keydown', e => {
  if (e.target.isContentEditable || /INPUT|TEXTAREA/.test(e.target.tagName) && e.key.length === 1) return;
  if (e.key === 'ArrowRight' || (e.key === ' ' && !/BUTTON/.test(e.target.tagName))) { e.preventDefault(); go(cur + 1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
  else if (e.key === 'n' || e.key === 'N') setNotes(!notesEl.classList.contains('on'));
  else if (e.key === 'f' || e.key === 'F') fs();
  else if (e.key === 'Home') go(0); else if (e.key === 'End') go(N - 1);
});
function fs() { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (e) {} }
$('#bFs').onclick = fs; $('#bNotes').onclick = () => setNotes(!notesEl.classList.contains('on'));
let autoT = 0;
$('#bAuto').onclick = () => {
  const on = $('#bAuto').getAttribute('aria-pressed') !== 'true'; $('#bAuto').setAttribute('aria-pressed', on);
  clearInterval(autoT); if (on) autoT = setInterval(() => go(cur >= N - 1 ? 0 : cur + 1), 9000);
};
deck.addEventListener('pointerdown', () => { clearInterval(autoT); $('#bAuto').setAttribute('aria-pressed', 'false'); });

/* ---------- slide 0 ---------- */
function countUp() {
  const el = $('#meterCount'), to = +el.dataset.count; if (reduced) { el.textContent = fmt(to); return; }
  const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 1400); el.textContent = fmt(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
}

/* ---------- slide 3 · AMR ---------- */
const AMR = {
  manual: [['คน', 'เดินไปทีละเครื่อง จดตัวเลข'], ['เวลา', 'ทั้งกะกว่าจะครบโซน'], ['พลาด', 'อ่านผิด จดผิด พิมพ์ซ้ำผิด']],
  auto: [['เครื่อง', 'ส่งค่าเองตามรอบที่ตั้งไว้'], ['เวลา', 'ครบทุกเครื่องภายในไม่กี่นาที'], ['ข้อมูล', 'เข้าฐานข้อมูลตรงๆ ไม่ต้องพิมพ์ซ้ำ']]
};
function amrSet(m) {
  $$('[data-amr]').forEach(b => b.setAttribute('aria-pressed', b.dataset.amr === m));
  $('#amrCmp').innerHTML = AMR[m].map(r => `<div><small>${r[0]}</small><span>${r[1]}</span></div>`).join('');
  if (gl) gl.setAmr(m);
}
$$('[data-amr]').forEach(b => b.onclick = () => amrSet(b.dataset.amr)); amrSet('auto');

/* ---------- slide 4 · glossary ---------- */
const GL = [
  ['SCADA', 'ระบบควบคุมและเก็บข้อมูลระยะไกล', 'หอบังคับการบิน เห็นทุกลำและสั่งได้'],
  ['AMR', 'อ่านมิเตอร์อัตโนมัติ', 'คนเดินจดที่ไม่ต้องเดิน อุปกรณ์ส่งค่าเอง'],
  ['IoT', 'อินเทอร์เน็ตของสรรพสิ่ง', 'ให้เครื่องจักรต่อเน็ตและรายงานตัวเองได้'],
  ['PLC', 'ตัวควบคุมเครื่องจักรในโรงงาน', 'สมองของเครื่อง สั่งมอเตอร์ ปั๊ม วาล์วให้ทำงานตามลำดับ'],
  ['Sensor', 'เซนเซอร์ ตัววัดค่าต่างๆ', 'ประสาทสัมผัสของเครื่อง วัดอุณหภูมิ แรงดัน การสั่น'],
  ['NFC', 'สื่อสารระยะใกล้ แตะแล้วส่งข้อมูล', 'แตะบัตรผ่านประตู แต่แตะมือถือที่ตัวอุปกรณ์'],
  ['MQTT', 'ภาษาสั่งส่งข้อความเบาๆ ของอุปกรณ์', 'ไปรษณีย์ที่ส่งข้อความสั้นๆ ผ่านเน็ตช้าก็ถึง'],
  ['Dashboard', 'หน้าจอสรุปภาพรวม', 'หน้าปัดรถยนต์ ดูเข็มเดียวรู้ทั้งคัน'],
  ['OEE', 'ประสิทธิผลโดยรวมของเครื่องจักร', 'คะแนนสุขภาพเครื่อง ว่าเดินเต็มที่กี่เปอร์เซ็นต์'],
  ['Predictive Maintenance', 'ซ่อมบำรุงเชิงคาดการณ์', 'หมอตรวจก่อนป่วย ซ่อมก่อนเครื่องพัง'],
  ['Gateway', 'ตัวรวบรวมสัญญาณส่งขึ้นเน็ต', 'ที่ทำการไปรษณีย์ประจำย่าน'],
  ['Cloud', 'เซิร์ฟเวอร์ออนไลน์เก็บข้อมูลกลาง', 'ตู้เซฟกลางที่ทุกคนที่มีสิทธิ์เปิดดูได้']
];
$('#gl4').innerHTML = GL.map(g => `<div class="card"><button aria-label="${g[0]} แตะเพื่อดูความหมาย"><div class="face"><small>คำศัพท์</small><h3>${g[0]}</h3><span class="t">${g[1]}</span></div><div class="face b"><small>เปรียบเทียบง่ายๆ</small><p>${g[2]}</p><em>${g[0]}</em></div></button></div>`).join('');
$$('.card button').forEach(b => b.onclick = () => b.parentElement.classList.toggle('flip'));

/* ---------- slide 5 · modules ---------- */
const MODS = [
  ['🧪', 'แท่นทดสอบ', 'ทดสอบอุปกรณ์ทีละชุด คำนวณความคลาดเคลื่อน', ['ทดสอบหลายเครื่องพร้อมกัน', 'คำนวณความคลาดเคลื่อนเทียบมาตรฐาน', 'ออกรายงานผลทดสอบ']],
  ['📋', 'เช็คชีตโรงงาน', 'แตะมือถือ ข้อมูลเข้าตาราง', ['สแกนอุปกรณ์ด้วย NFC', 'ส่งเข้า Google Sheet และ AWS', 'พิมพ์ฟอร์ม A4 ส่งลูกค้า']],
  ['📱', 'แอป Reader NFC', 'อ่านและตั้งค่าอุปกรณ์ด้วย Android', ['แตะอ่านค่าและสถานะ', 'ใช้งานหน้างานและโรงงาน', 'เชื่อมกับเว็บแดชบอร์ด']],
  ['☁', 'ฐานข้อมูลกลาง', 'ทุกเครื่อง อยู่ที่เดียว', ['เก็บอุปกรณ์หลายพันเครื่อง ตอนนี้ 6,660 มิเตอร์', 'ค้นด้วยเลขเครื่อง', 'ใช้ร่วมกันทั้งทีม']],
  ['🛠', 'ใบงานซ่อม · ประวัติ', 'เคสหน้างานและประวัติรายเครื่อง', ['เปิดเคสและติดตามสถานะ', 'ค้นประวัติย้อนหลังรายเครื่อง', 'บันทึกการซ่อมและเปลี่ยนอะไหล่']],
  ['📡', 'เฝ้าเครื่องจักร (แผนต่อยอด)', 'ปั๊ม มอเตอร์ ถัง ตู้ควบคุม ผ่านเซนเซอร์/PLC', ['ดูอุณหภูมิ แรงดัน การสั่น แบบสด', 'แจ้งเตือนเมื่อผิดปกติ', 'ต่อยอดสั่งงานระยะไกล ต้องสำรวจหน้างานก่อน']]
];
$('#mods').innerHTML = MODS.map((m, i) => `<button class="mod" data-m="${i}" aria-pressed="${i === 0}"><b>${m[0]} ${m[1]}</b><span>${m[2]}</span></button>`).join('');
function modSet(i) {
  $$('.mod').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  const m = MODS[i]; $('#mdetail').innerHTML = `<h3>${m[0]} ${m[1]}</h3><ul>${m[3].map(x => `<li>${x}</li>`).join('')}</ul>`;
  if (gl) gl.setModule(i);
}
$$('.mod').forEach(b => b.onclick = () => modSet(+b.dataset.m)); modSet(0);

/* ---------- slide 6 · valve + simulated meters ---------- */
let open = true;
const valveBtn = $('#bValve');
function valveSet(o) {
  open = o; valveBtn.dataset.open = o; valveBtn.textContent = o ? 'หยุดปั๊ม สาย A' : 'เดินปั๊ม สาย A';
  $('#valveTxt').textContent = o ? 'ปั๊มกำลังทำงาน ปกติ' : 'สั่งหยุดแล้ว การไหลหยุด';
  const p = $('#phValve'); p.textContent = o ? 'เดิน' : 'หยุด'; p.className = 'pill ' + (o ? 'ok' : 'warn');
  if (gl) gl.setControl(o);
}
valveBtn.onclick = () => valveSet(!open);
const METERS = [['ปั๊ม P-101', 'สถานีสูบน้ำ ชุด 1', 62, '°C'], ['มอเตอร์ M-204', 'สายการผลิต B', 71, '°C'], ['คอมเพรสเซอร์ C-03', 'ห้องลม', 7.2, 'bar'], ['ถัง T-12', 'ถังพักน้ำ', 76, '%']];
let simT = 0, series = [];
function simTick() {
  const rows = METERS.map((m, i) => { const run = open || i > 0; const v = run ? m[2] * (.96 + Math.random() * .08) : 0; const st = !run ? ['off', 'หยุด'] : (i === 1 && Math.random() < .35 ? ['warn', 'ร้อนสูง'] : ['ok', 'ปกติ']); return { m, v, st }; });
  $('#phRows').innerHTML = rows.map(r => `<div class="ph-row"><b>${r.m[0]}</b><span class="pill ${r.st[0]}">${r.st[1]}</span><small>${r.m[1]}</small><i>${r.v.toFixed(r.m[3] === 'bar' ? 1 : 0)} ${r.m[3]}</i></div>`).join('');
  const kw = rows.reduce((a, r, i) => a + (i < 3 ? (r.v > 0 ? [22, 37, 55][i] : 0) : 0), 0), warn = rows.filter(r => r.st[0] === 'warn').length + (open ? 0 : 1);
  $('#kA').textContent = open ? 4 : 3; $('#kB').textContent = warn; $('#kC').textContent = kw;
  series.push(kw); if (series.length > 30) series.shift();
  const mx = 130; $('#spk').setAttribute('points', series.map((v, i) => `${(i / 29 * 200).toFixed(1)},${(52 - v / mx * 48).toFixed(1)}`).join(' '));
}
function simStart() { if (simT) return; series = []; for (let i = 0; i < 12; i++) simTick(); simT = setInterval(simTick, reduced ? 4000 : 1400); }
function simStop() { clearInterval(simT); simT = 0; }

/* ---------- slide 7 · layers ---------- */
const LAY = [['เครื่องจักรและอุปกรณ์', 'มอเตอร์ ปั๊ม ถัง ตู้ควบคุม มิเตอร์ ที่ทำงานอยู่หน้างานจริง'], ['ตัวส่งสัญญาณ', 'เซนเซอร์ · NFC · PLC · Gateway · MQTT ขนค่าขึ้นเน็ต'], ['ฐานข้อมูลกลาง', 'Cloud เก็บทุกเครื่อง ค้นประวัติย้อนหลังได้'], ['หน้าจอและแจ้งเตือน', 'เว็บ มือถือ รายงาน และต่อยอดแจ้งเตือนอัตโนมัติ']];
$('#layers').innerHTML = LAY.map((l, i) => `<button class="lyr" data-l="${i}"><i>${i + 1}</i><div><b>${l[0]}</b><span>${l[1]}</span></div></button>`).join('');
$$('.lyr').forEach(b => { const f = () => gl && gl.setLayer(+b.dataset.l); b.onmouseenter = f; b.onfocus = f; b.onclick = f; b.onmouseleave = () => gl && gl.setLayer(-1); });

/* ---------- slide 8 · calculator ---------- */
const C = { N: 200, M: 10, R: 52, C: 150, K: 80, U: 10, P: 2000, X: 10 };
const ids = { N: 'cN', M: 'cM', R: 'cR', C: 'cC', K: 'cK', U: 'cU', P: 'cP', X: 'cX' };
const unit = { N: v => fmt(v) + ' เครื่อง', M: v => v + ' นาที', R: v => v + ' รอบ', C: v => '฿' + v, K: v => v + '%', U: v => v + ' ชม.', P: v => '฿' + fmt(v), X: v => v + '%' };
let maxLab = 1, maxWat = 1;
function calc() {
  for (const k in ids) { const el = $('#' + ids[k]); C[k] = +el.value; $('#o' + ids[k][1]).textContent = unit[k](C[k]); }
  const hours = C.N * C.M * C.R / 60, lab = hours * C.C * C.K / 100, wat = C.N * C.U * C.X / 100 * C.P, tot = lab + wat;
  $('#rA').textContent = '฿' + fmt(lab); $('#rB').textContent = '฿' + fmt(wat); $('#rT').textContent = '฿' + fmt(tot);
  const ref = Math.max(tot, 1); if (gl) gl.setCalc(Math.min(1, lab / (ref * 1.15)) * Math.min(1, tot / 1.5e6 + .2), Math.min(1, wat / (ref * 1.15)) * Math.min(1, tot / 1.5e6 + .2));
}
$$('input[type=range]').forEach(r => r.addEventListener('input', calc)); calc();

/* ---------- slide 9 · contact ---------- */
const sell = $('#sellName'), saved = store.get('cd.sell'); if (saved) sell.textContent = saved;
sell.addEventListener('input', () => store.set('cd.sell', sell.textContent.trim()));
sell.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); sell.blur(); } });

/* ---------- boot ---------- */
(async function boot() {
  try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]); } catch (e) {}
  try {
    const { initScenes } = await import('./scenes.js');
    gl = initScenes($('#gl'), { lite, reduced });
  } catch (e) { gl = null; }
  if (!gl) document.body.classList.add('nogl');
  else { gl.setAmr('auto'); gl.setModule(0); gl.setControl(true); calc(); }
  const h = parseInt((location.hash.match(/^#s(\d+)/) || [])[1], 10);
  const start = Number.isFinite(h) && h >= 0 && h < N ? h : 0;
  if (start) deck.scrollLeft = start * deck.clientWidth;
  cur = -1; show(start);
  if (store.get('cd.notes') === '1') setNotes(true);
  addEventListener('resize', () => { deck.scrollLeft = cur * deck.clientWidth; });
})();
