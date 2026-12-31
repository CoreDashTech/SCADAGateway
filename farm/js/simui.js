/* ผูกปุ่ม/หน้าจอเว็บ/จอมือถือ เข้ากับ Sim และฉาก 3 มิติ — ทั้งหมดเป็นการจำลอง */
(function () {
  const $ = id => document.getElementById(id), S = Sim.S;
  const stage = $('stage');
  if (Farm3D.disabled) { $('nogl').hidden = false; }
  // วนเฟรม (เล่นเฉพาะตอนมองเห็นฉาก เพื่อไม่กินเครื่อง)
  let vis = true, last = performance.now(), camView = false;
  new IntersectionObserver(es => { vis = es[0].isIntersecting; }, { threshold: 0.02 }).observe(document.getElementById('sim'));
  function loop(t) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.1, (t - last) / 1000); last = t;
    if (!vis) return;
    Sim.frame(dt);
    if (!Farm3D.disabled) { Farm3D.update(dt); Farm3D.render(); }
  }
  requestAnimationFrame(loop);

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
