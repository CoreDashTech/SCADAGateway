/* ผูกปุ่ม/หน้าจอเว็บ/จอมือถือ เข้ากับ Sim และฉาก 3 มิติ — ทั้งหมดเป็นการจำลอง */
(function () {
  const $ = id => document.getElementById(id), S = Sim.S;
  const stage = $('stage');
  if (Farm3D.disabled) { $('nogl').hidden = false; }
  // วนเฟรม (เล่นเฉพาะตอนมองเห็นฉาก เพื่อไม่กินเครื่อง)
  let vis = true, last = performance.now(), camView = false, mode3d = false;
  new IntersectionObserver(es => { vis = es[0].isIntersecting; }, { threshold: 0.02 }).observe(document.getElementById('sim'));
  function loop(t) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (t - last) / 1000); last = t;
    if (!vis) return;
    Sim.frame(dt);
    if (mode3d) { if (!Farm3D.disabled) { Farm3D.update(dt); Farm3D.render(); } } else photoFrame(dt);
  }
  requestAnimationFrame(loop);

  /* ===== มุมมองภาพเหมือนจริง: วางข้อมูลจำลองทับภาพ ===== */
  const NS = 'http://www.w3.org/2000/svg', pov = $('pov');
  const PIPE = 'M165,1100 L345,855 L430,750 L500,660 L565,585 L640,495 L700,390 L765,235', HOSE = 'M792,522 L735,500 L690,492 L640,492';
  function el(n, a, par) { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); (par || pov).appendChild(e); return e; }
  const pipe = el('path', { d: PIPE, fill: 'none', stroke: 'none' }), hose = el('path', { d: HOSE, fill: 'none', stroke: 'none' });
  const pl = pipe.getTotalLength(), hl = hose.getTotalLength();
  const beads = [], hbeads = [];
  for (let i = 0; i < 26; i++) beads.push(el('circle', { r: 4.5, fill: '#7fe8ff', stroke: '#0b4a5c', 'stroke-width': 1, opacity: 0 }));
  for (let i = 0; i < 14; i++) hbeads.push(el('circle', { r: 4, fill: '#bff4ff', opacity: 0 }));
  const rip = [0, 1, 2].map(() => el('ellipse', { cx: 835, cy: 545, rx: 10, ry: 4, fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: 0 }));
  const SPOT = [[325, 825], [395, 718], [468, 735], [570, 562]], sens = [];
  SPOT.forEach((p, z) => { const g = el('g', {}), ring = el('circle', { cx: p[0], cy: p[1] - 26, r: 10, fill: 'none', stroke: '#5ee6b0', 'stroke-width': 3 }, g), tag = el('text', { x: p[0] + 16, y: p[1] - 22, 'font-size': 15, fill: '#fff', stroke: '#0a1230', 'stroke-width': 3.5, 'paint-order': 'stroke' }, g); sens.push({ ring, tag }); });
  const hsFrac = [0.1, 0.34, 0.58, 0.84], hsEl = [];
  hsFrac.forEach((f, z) => { const pt = pipe.getPointAtLength(pl * f), g = el('g', { class: 'hs', tabindex: 0, role: 'button', 'aria-label': 'สั่งรดโซน ' + (z + 1) }), c = el('circle', { cx: pt.x, cy: pt.y, r: 17, fill: '#6a7279', stroke: '#fff', 'stroke-width': 3 }, g), t = el('text', { x: pt.x, y: pt.y + 6, 'text-anchor': 'middle', 'font-size': 18, fill: '#fff' }, g); t.textContent = z + 1; g.onclick = () => Sim.manualZone(z, 900); hsEl.push(c); });
  const drops = []; for (let i = 0; i < 6; i++) drops.push(el('circle', { r: 3.2, fill: '#9fe6ff', opacity: 0 }));
  const rainTag = el('text', { x: 862, y: 322, 'text-anchor': 'middle', 'font-size': 26, opacity: 0 }); rainTag.textContent = '🌧';
  let pT = 0;
  function photoFrame(dt) {
    pT += dt; const act = S.zoneActive, pumping = S.pump && S.flow > 1;
    beads.forEach((b, i) => { if (act < 0) { b.setAttribute('opacity', 0); return; } const f = ((i / beads.length) + pT * 0.12) % 1, lim = hsFrac[act] + 0.07, d = f * Math.min(1, lim) * pl, pt = pipe.getPointAtLength(d); b.setAttribute('cx', pt.x); b.setAttribute('cy', pt.y); b.setAttribute('opacity', 0.95); });
    hbeads.forEach((b, i) => { if (!pumping) { b.setAttribute('opacity', 0); return; } const pt = hose.getPointAtLength(((i / hbeads.length) + pT * 0.25) % 1 * hl); b.setAttribute('cx', pt.x); b.setAttribute('cy', pt.y); b.setAttribute('opacity', 0.95); });
    rip.forEach((r, i) => { if (!pumping) { r.setAttribute('opacity', 0); return; } const k = (pT * 0.5 + i / 3) % 1; r.setAttribute('rx', 12 + k * 48); r.setAttribute('ry', 4 + k * 16); r.setAttribute('opacity', (1 - k) * 0.7); });
    const e0 = pipe.getPointAtLength(0); drops.forEach((d, i) => { if (act < 0) { d.setAttribute('opacity', 0); return; } const k = (pT * 1.2 + i / 6) % 1; d.setAttribute('cx', e0.x - 6 + Math.sin(i) * 3); d.setAttribute('cy', e0.y + 6 + k * 46); d.setAttribute('opacity', 1 - k); });
    sens.forEach((s, z) => { const bad = S.inj.sensor && z === 2, ph = (pT * 0.7 + z * 0.25) % 1; s.ring.setAttribute('r', 8 + ph * 14); s.ring.setAttribute('opacity', 1 - ph); s.ring.setAttribute('stroke', bad ? '#ff5a5a' : S.valve[z] ? '#7fe8ff' : S.moist[z] < S.cfg.dryPct[z] ? '#ff9d6c' : '#5ee6b0'); });
    rainTag.setAttribute('opacity', S.rain ? 1 : 0);
  }
  function photoSlow() {
    sens.forEach((s, z) => { s.tag.textContent = (S.inj.sensor && z === 2) ? 'เสีย!' : 'ดิน ' + Math.round(S.moist[z]) + '%'; });
    hsEl.forEach((c, z) => c.setAttribute('fill', S.valve[z] ? '#1fb36b' : '#6a7279'));
    $('pClk').textContent = Sim.hh(S.minute) + ' น. · ' + (S.rain ? '🌧 ฝนตก' : S.inj.cloud ? '☁ เมฆบังแดด' : S.sun > 0.05 ? '☀ แดดดี' : '🌙 กลางคืน');
    const fl = [1, 2, 4, 8, 16].filter(b => S.faults & b).length, avg = S.moist.reduce((a, b) => a + b, 0) / 4;
    $('plive').innerHTML = `<h5>CoreDash Farm <small>· จำลอง</small></h5><div class="g"><div>ความชื้นดิน <b>${Math.round(avg)}%</b></div><div>น้ำในสระ <b>${Math.min(100, Math.round(S.pondCm / 1.7))}%</b></div><div>น้ำในถัง <b>${Math.round(S.tankPct)}%</b></div><div>วาล์ว <b style="color:${S.zoneActive >= 0 ? '#16915a' : '#5b6a93'}">${S.zoneActive >= 0 ? 'เปิดโซน ' + (S.zoneActive + 1) : 'ปิด'}</b></div><div>โหมด <b>${S.mode === 'AUTO' ? 'อัตโนมัติ' : S.mode === 'MANUAL' ? 'สั่งมือ' : 'ปิดระบบ'}</b></div><div>สถานะ <b style="color:${fl ? '#c0392b' : '#16915a'}">${fl ? 'ผิดปกติ' : 'ปกติ'}</b></div></div>`;
  }
  setInterval(photoSlow, 250);
  $('pstage').querySelectorAll('[data-sp2]').forEach(b => b.onclick = () => { S.speed = +b.dataset.sp2; $('pstage').querySelectorAll('[data-sp2]').forEach(x => x.classList.toggle('on', x === b)); stage.querySelectorAll('[data-sp]').forEach(x => x.classList.toggle('on', +x.dataset.sp === S.speed)); });
  $('pRain').onclick = () => Sim.rainNow();
  $('pPause').onclick = () => { S.paused = !S.paused; $('pPause').textContent = S.paused ? '▶ เล่น' : '⏸ หยุด'; $('pPause').classList.toggle('on', S.paused); };
  function setMode3d(on) { mode3d = on; $('stage').hidden = !on; $('pstage').hidden = on; $('t3d').classList.toggle('on', on); $('tPhoto').classList.toggle('on', !on); }
  $('t3d').onclick = () => setMode3d(true); $('tPhoto').onclick = () => setMode3d(false);

  /* ปุ่มบนฉาก */
  stage.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { stage.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('on', x === b)); $('bWalk').classList.remove('on'); Farm3D.view(b.dataset.v); });
  let walking = false;
  $('bWalk').onclick = () => { walking = !walking; $('bWalk').classList.toggle('on', walking); stage.querySelectorAll('[data-v]').forEach(x => x.classList.remove('on')); Farm3D.walk(walking); };
  if (Farm3D.onUserMove) Farm3D.onUserMove(() => { walking = false; $('bWalk').classList.remove('on'); });
  stage.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { S.speed = +b.dataset.sp; stage.querySelectorAll('[data-sp]').forEach(x => x.classList.toggle('on', x === b)); });
  $('bPause').onclick = () => { S.paused = !S.paused; $('bPause').textContent = S.paused ? '▶ เล่น' : '⏸ หยุด'; $('bPause').classList.toggle('on', S.paused); };
  $('bRain').onclick = () => Sim.rainNow();
  $('bCloud').onclick = () => { S.inj.cloud = !S.inj.cloud; $('bCloud').classList.toggle('on', S.inj.cloud); };
  let lbl = true; $('bLbl').onclick = () => { lbl = !lbl; $('bLbl').classList.toggle('on', lbl); Farm3D.setLabels(lbl); };
  let cone = false; $('bCone').onclick = () => { cone = !cone; $('bCone').classList.toggle('on', cone); Farm3D.setCone(cone); };
  Farm3D.onPick = z => { Sim.manualZone(z, 900); };

  /* ปุ่มควบคุม */
  document.querySelectorAll('#modes button,#pModes button').forEach(b => b.onclick = () => Sim.setMode(b.dataset.m));
  document.querySelectorAll('#manual button').forEach(b => b.onclick = () => Sim.manualZone(+b.dataset.z, 900));
  $('sDry').oninput = e => { const v = +e.target.value; for (let z = 0; z < 4; z++) S.cfg.dryPct[z] = v; $('sDryV').textContent = v; if (v >= +$('sTgt').value - 5) { $('sTgt').value = v + 5; $('sTgt').oninput({ target: $('sTgt') }); } };
  $('sTgt').oninput = e => { const v = +e.target.value; for (let z = 0; z < 4; z++) S.cfg.targetPct[z] = v; $('sTgtV').textContent = v; };
  const tog = (id, key) => $(id).onclick = () => { S.inj[key] = !S.inj[key]; $(id).classList.toggle('on', S.inj[key]); };
  tog('fPond', 'pondDry'); tog('fSens', 'sensor'); tog('fFlow', 'noFlow');
  $('fClr').onclick = () => { ['pondDry', 'sensor', 'noFlow'].forEach(k => S.inj[k] = false); ['fPond', 'fSens', 'fFlow'].forEach(i => $(i).classList.remove('on')); Sim.clearFaults(); };

  /* วงแหวนโซน (เว็บ) */
  function ring(p, col) { const r = 40, c = 2 * Math.PI * r, d = c * Math.max(0, Math.min(1, p / 100)); return `<svg viewBox="0 0 100 100" width="96" height="96"><circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="9"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${d} ${c}" transform="rotate(-90 50 50)"/><text x="50" y="56" text-anchor="middle" font-size="22" font-weight="700" fill="#fff" font-family="Space Grotesk,sans-serif">${Math.round(p)}%</text></svg>`; }
  const zr = $('zRings'); zr.innerHTML = [0, 1, 2, 3].map(z => `<div class="zc" id="zc${z}"></div>`).join('');
  const pz = $('pZones'); pz.innerHTML = [0, 1, 2, 3].map(z => `<button class="pzc" data-z="${z}" id="pz${z}"></button>`).join('');
  pz.querySelectorAll('button').forEach(b => b.onclick = () => Sim.manualZone(+b.dataset.z, 900));
  document.querySelectorAll('.pbar button').forEach(b => b.onclick = () => {
    document.querySelectorAll('.pbar button').forEach(x => x.classList.toggle('on', x === b));
    document.querySelectorAll('.ptab').forEach(t => t.classList.toggle('on', t.id === b.dataset.t));
    camView = b.dataset.t === 'tabCam'; Farm3D.cctvOn(camView);
  });

  function trend() {
    const c = $('trend'), g = c.getContext('2d'), w = c.width, h = c.height; g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1; g.font = '12px Sarabun,sans-serif'; g.fillStyle = '#8fa0c8';
    [0, 25, 50, 75, 100].forEach(v => { const y = h - 18 - v / 100 * (h - 30); g.beginPath(); g.moveTo(34, y); g.lineTo(w, y); g.stroke(); g.fillText(v + '', 4, y + 4); });
    const n = S.hist.length, x = i => 34 + i / Math.max(1, 287) * (w - 40);
    const th = Math.max(0, h - 18 - S.cfg.dryPct[0] / 100 * (h - 30)); g.setLineDash([5, 4]); g.strokeStyle = '#ff9d6c'; g.beginPath(); g.moveTo(34, th); g.lineTo(w, th); g.stroke(); g.setLineDash([]);
    const cols = ['#7fb0ff', '#5ee6b0', '#ffd34d', '#c9a2ff'];
    for (let z = 0; z < 4; z++) { g.strokeStyle = cols[z]; g.lineWidth = 2; g.beginPath(); S.hist.forEach((p, i) => { const y = h - 18 - Math.max(0, p.m[z]) / 100 * (h - 30); i ? g.lineTo(x(i), y) : g.moveTo(x(i), y); }); g.stroke(); }
    g.strokeStyle = '#37e0f0'; g.lineWidth = 1.5; g.setLineDash([2, 3]); g.beginPath(); S.hist.forEach((p, i) => { const y = h - 18 - p.tank / 100 * (h - 30); i ? g.lineTo(x(i), y) : g.moveTo(x(i), y); }); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#b9c6e6'; g.fillText('ความชื้นดิน โซน 1–4 (เส้นทึบ) · น้ำในถัง (เส้นประฟ้า) · เส้นส้ม = เกณฑ์เริ่มรด', 40, 14);
  }
  function logHtml(n) { return S.log.slice(0, n).map(e => `<div class="${e.cls}"><span class="t">${e.t}</span> ${e.txt} <span class="t">· ${e.actor === 'ผู้ใช้' ? 'ผู้ใช้' : 'อัตโนมัติ'}</span></div>`).join('') || '<div class="t">ยังไม่มีเหตุการณ์ ลองเร่งเวลา กดฝน หรือสั่งรดมือ</div>'; }
  function renderLog() { $('log').innerHTML = logHtml(30); $('pLog').innerHTML = logHtml(40); }
  Sim.onLog = renderLog; renderLog();

  function refresh() {
    const fl = [1, 2, 4, 8, 16].filter(b => S.faults & b).map(b => Sim.faultTh[b]);
    for (let z = 0; z < 4; z++) {
      const bad = S.inj.sensor && z === 2, on = S.valve[z], m = bad ? 0 : S.moist[z], dry = m < S.cfg.dryPct[z];
      const col = on ? '#6fd7e6' : dry ? '#ff9d6c' : '#8df0b5';
      $('zc' + z).className = 'zc' + (on ? ' on' : '') + (bad ? ' bad' : '');
      $('zc' + z).innerHTML = `<h4>${Sim.zoneName[z]}</h4>${bad ? '<div class="nosig">⚠<br>ไม่มีสัญญาณ</div>' : ring(m, col)}<b>${on ? '💧 กำลังรด' : bad ? 'เซนเซอร์เสีย' : dry ? 'แห้ง รอรด' : 'ชื้นพอ'}</b><small>รดวันนี้ ${Sim.ctl.runs[z]}/${S.cfg.maxRunsPerZonePerDay} รอบ</small>`;
      const pb = $('pz' + z); pb.className = 'pzc' + (on ? ' on' : '') + (bad ? ' bad' : '') + (!on && dry && !bad ? ' dry' : '');
      pb.innerHTML = `<span>${z + 1}</span><b>${bad ? '—' : Math.round(m) + '%'}</b><small>${on ? '💧 รดอยู่' : bad ? 'เสีย' : dry ? 'แห้ง' : 'ชื้นพอ'}</small>`;
    }
    $('vTank').textContent = Math.round(S.tankL).toLocaleString('th-TH') + ' ล. (' + Math.round(S.tankPct) + '%)'; $('bTank').style.width = S.tankPct + '%';
    $('vPond').textContent = Math.round(S.pondCm) + ' ซม.';
    $('vPump').textContent = S.pump ? (S.flow > 1 ? 'กำลังสูบ' : 'สั่งเดิน · รอแสง') : 'หยุด';
    $('vSolar').textContent = S.solarOk ? 'พอ ☀' : 'ไม่พอ';
    $('vFlow').textContent = S.flow.toFixed(0) + ' ล./นาที';
    $('vFault').textContent = fl.length ? fl.join(', ') : 'ปกติ'; $('vFault').style.color = fl.length ? '#ffb089' : '#8df0b5';
    const mn = S.mode === 'AUTO' ? 'อัตโนมัติ' : S.mode === 'MANUAL' ? 'สั่งมือ' : 'ปิดระบบ'; $('vMode').textContent = 'ตอนนี้: ' + mn;
    document.querySelectorAll('#modes button,#pModes button').forEach(b => b.classList.toggle('on', S.mode === b.dataset.m));
    document.querySelectorAll('#manual button').forEach(b => b.classList.toggle('on', S.mode === 'MANUAL' && S.zoneActive === +b.dataset.z));
    const ck = Sim.hh(S.minute); $('hClock').textContent = ck + ' น.'; $('pClock').textContent = ck; $('cTs').textContent = 'วันที่ ' + S.dayIndex + ' · ' + ck;
    $('hWx').textContent = S.rain ? '🌧 ฝนตก' : S.inj.cloud ? '☁ เมฆบังแดด' : S.sun > 0.05 ? '☀ แดดดี' : '🌙 กลางคืน';
    $('pTank').textContent = Math.round(S.tankL) + ' ล.'; $('pMoist').textContent = Math.round(S.moist.reduce((a, b) => a + b, 0) / 4) + '%';
    const pa = $('pAlert'); pa.hidden = !fl.length; pa.textContent = fl.length ? '⚠ ' + fl.join(', ') : '';
    trend();
  }
  setInterval(refresh, 250); refresh();
})();
