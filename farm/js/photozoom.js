/* ซูม / เลื่อน / เดินชม บนภาพเหมือนจริง — ภาพเป็นภาพ 2 มิติ จึงซูมและเลื่อนได้ แต่หมุนรอบวัตถุไม่ได้ (ดูแบบหมุนได้ที่แท็บ 3D) */
(function () {
  const $ = id => document.getElementById(id), box = $('pbox'), img = $('pimg'), pov = $('pov'), live = $('plive'), stage = $('pstage');
  if (!box || !img) return;
  const IW = 952, IH = 1269;
  const pz = document.createElement('div'); pz.className = 'pzm';
  box.insertBefore(pz, box.firstChild); pz.appendChild(img); pz.appendChild(pov); pz.appendChild(live);
  let s = 1, tx = 0, ty = 0, anim = null, moved = false, tourOn = false, tourIdx = -1, tourTimer = 0;
  const dims = () => { const r = box.getBoundingClientRect(); return { w: r.width, h: r.width * IH / IW, l: r.left, t: r.top }; };
  function clamp() { const d = dims(); s = Math.min(4, Math.max(1, s)); tx = Math.min(0, Math.max(d.w - d.w * s, tx)); ty = Math.min(0, Math.max(d.h - d.h * s, ty)); }
  function apply() { clamp(); pz.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; box.style.touchAction = s > 1.01 ? 'none' : 'pan-y'; box.classList.toggle('zoomed', s > 1.01); const z = $('zLvl'); if (z) z.textContent = Math.round(s * 100) + '%'; }
  function zoomAt(px, py, ns) { const d = dims(); ns = Math.min(4, Math.max(1, ns)); const ix = (px - tx) / s, iy = (py - ty) / s; s = ns; tx = px - ix * s; ty = py - iy * s; apply(); }
  function flyTo(cx, cy, ns, ms, done) {
    if (anim) cancelAnimationFrame(anim); const d = dims(), k = d.w / IW;
    let tX = d.w / 2 - cx * k * ns, tY = d.h / 2 - cy * k * ns; const s0 = s, x0 = tx, y0 = ty, t0 = performance.now();
    const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    (function step(now) { const u = Math.min(1, (now - t0) / ms), e = ease(u); s = s0 + (ns - s0) * e; tx = x0 + (tX - x0) * e; ty = y0 + (tY - y0) * e; apply(); if (u < 1) anim = requestAnimationFrame(step); else { anim = null; if (done) done(); } })(t0);
  }
  /* จุดชมตามเส้นท่อ (พิกัดภาพ 952×1269) */
  const STOPS = [
    { n: 'ภาพรวมคันนา', x: 476, y: 634, z: 1 },
    { n: 'ต้นทาง: วาล์วโซน 1 และท่อหลักสีดำ', x: 250, y: 990, z: 2.5 },
    { n: 'พืชผสมบนคัน: ตะไคร้ ข่า พริก มะเขือ', x: 400, y: 760, z: 2.6 },
    { n: 'เซนเซอร์ความชื้นดิน ส่งค่าไร้สาย', x: 520, y: 640, z: 2.7 },
    { n: 'ท่อน้ำหยดและมินิสปริงเกลอร์ตามแถวพืช', x: 690, y: 430, z: 2.5 },
    { n: 'หญ้าแฝกกันดินพัง ริมคัน', x: 650, y: 560, z: 2.6 },
    { n: 'สระน้ำ และปั๊มโซลาร์ลอยน้ำ', x: 810, y: 500, z: 2.6 },
    { n: 'ปลายคัน: วาล์วโซน 4 ต้นไม้ใหญ่', x: 720, y: 260, z: 2.3 }
  ];
  const cap = document.createElement('div'); cap.className = 'zcap'; cap.hidden = true; box.appendChild(cap);
  const hint = document.createElement('div'); hint.className = 'zhint'; hint.textContent = 'ลาก = เลื่อน · บีบนิ้ว/ปุ่ม ＋ − = ซูม · ดับเบิลคลิก = ซูมเข้า'; box.appendChild(hint);
  function go(i, ms) { tourIdx = (i + STOPS.length) % STOPS.length; const p = STOPS[tourIdx]; cap.hidden = false; cap.textContent = (tourIdx + 1) + '/' + STOPS.length + ' · ' + p.n; flyTo(p.x, p.y, p.z, ms == null ? 1500 : ms); }
  function tourNext() { if (!tourOn) return; go(tourIdx + 1); tourTimer = setTimeout(tourNext, 4200); }
  function tourStart() { tourOn = true; $('zTour').classList.add('on'); $('zTour').textContent = '⏸ หยุดเดินชม'; go(tourIdx < 0 ? 0 : tourIdx); tourTimer = setTimeout(tourNext, 4200); }
  function tourStop() { tourOn = false; clearTimeout(tourTimer); const b = $('zTour'); if (b) { b.classList.remove('on'); b.textContent = '🚶 เดินชมอัตโนมัติ'; } }
  function manual() { if (anim) { cancelAnimationFrame(anim); anim = null; } if (tourOn) tourStop(); cap.hidden = true; }
  /* แถบปุ่มใต้ภาพ */
  const bar = document.createElement('div'); bar.className = 'zbar';
  bar.innerHTML = '<button id="zIn" aria-label="ซูมเข้า">＋ ซูมเข้า</button><button id="zOut" aria-label="ซูมออก">－ ซูมออก</button><button id="zReset">⟲ ภาพรวม</button><span class="zl">ซูม <b id="zLvl">100%</b></span>' +
    '<span class="zsep"></span><button id="zPrev" aria-label="จุดก่อนหน้า">◀ ก่อนหน้า</button><button id="zTour" class="zmain">🚶 เดินชมอัตโนมัติ</button><button id="zNext" aria-label="จุดถัดไป">ถัดไป ▶</button>' +
    '<span class="zsep"></span><button id="z3" class="zalt">🔄 หมุนดู 3 มิติ</button>';
  box.after(bar);
  const ctr = () => { const d = dims(); return { x: d.w / 2, y: d.h / 2 }; };
  $('zIn').onclick = () => { manual(); const c = ctr(); zoomAt(c.x, c.y, s * 1.4); };
  $('zOut').onclick = () => { manual(); const c = ctr(); zoomAt(c.x, c.y, s / 1.4); };
  $('zReset').onclick = () => { manual(); flyTo(IW / 2, IH / 2, 1, 700); };
  $('zTour').onclick = () => { tourOn ? tourStop() : tourStart(); };
  $('zNext').onclick = () => { const was = tourOn; clearTimeout(tourTimer); go(tourIdx + 1); if (was) tourTimer = setTimeout(tourNext, 4200); };
  $('zPrev').onclick = () => { const was = tourOn; clearTimeout(tourTimer); go(tourIdx < 0 ? 0 : tourIdx - 1); if (was) tourTimer = setTimeout(tourNext, 4200); };
  $('z3').onclick = () => { manual(); $('t3d').click(); };
  /* ลาก / บีบนิ้ว */
  const ptrs = new Map(); let pinch0 = 0, pinchS = 1, dragging = false, sx = 0, sy = 0;
  box.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false; sx = e.clientX; sy = e.clientY; if (ptrs.size === 2) { const a = [...ptrs.values()]; pinch0 = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); pinchS = s; manual(); } });
  box.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2) { const a = [...ptrs.values()], dist = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), d = dims(); if (pinch0) { const mx = (a[0].x + a[1].x) / 2 - d.l, my = (a[0].y + a[1].y) / 2 - d.t; zoomAt(mx, my, pinchS * dist / pinch0); } moved = true; return; }
    if (s > 1.01 && ptrs.size === 1) { if (!dragging && Math.hypot(e.clientX - sx, e.clientY - sy) > 6) { dragging = true; moved = true; manual(); try { box.setPointerCapture(e.pointerId); } catch (_) { } box.classList.add('drag'); } if (dragging) { tx += dx; ty += dy; apply(); } }
  });
  const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0; if (!ptrs.size) { dragging = false; box.classList.remove('drag'); } };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  box.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  box.addEventListener('dblclick', e => { if (e.target.closest && e.target.closest('.hs')) return; manual(); const d = dims(); if (s > 1.3) flyTo(IW / 2, IH / 2, 1, 500); else zoomAt(e.clientX - d.l, e.clientY - d.t, 2.6); });
  box.addEventListener('wheel', e => { if (s <= 1.01 && !(e.ctrlKey || e.metaKey) && e.deltaY > 0 || (s <= 1.01 && !(e.ctrlKey || e.metaKey))) return; e.preventDefault(); manual(); const d = dims(); zoomAt(e.clientX - d.l, e.clientY - d.t, s * Math.exp(-e.deltaY * 0.0022)); }, { passive: false });
  window.addEventListener('resize', apply);
  $('t3d').addEventListener('click', tourStop);
  apply();
})();
