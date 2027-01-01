/* แท็บคลิปเดินชม — คลิปสร้างด้วย AI ข้อมูลบนคลิปเป็นค่าจำลอง */
(function () {
  const $ = id => document.getElementById(id), v = $('walkVid'); if (!v) return;
  const CH = [
    { t: 0, n: 'สระน้ำ แผงโซลาร์ และทางน้ำเข้า' },
    { t: 3, n: 'เดินตามคัน: ไม้ยืนต้นผสมและสายน้ำหยด' },
    { t: 10, n: 'ปั๊มน้ำและสายดูดจากสระ' },
    { t: 16, n: 'ท่อส่งน้ำและวาล์วปล่อยน้ำลงร่อง' },
    { t: 21, n: 'มองย้อนกลับ: กล้วย มะพร้าว ยางนาตามคัน' }
  ];
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const box = $('vch'); CH.forEach((c, i) => { const b = document.createElement('button'); b.innerHTML = '<b>' + fmt(c.t) + '</b><span>' + c.n + '</span>'; b.onclick = () => { v.currentTime = c.t; v.play().catch(() => { }); }; box.appendChild(b); });
  function cur() { let k = 0; CH.forEach((c, i) => { if (v.currentTime >= c.t) k = i; }); return k; }
  function upd() { const k = cur(); $('vcap').textContent = CH[k].n; [...box.children].forEach((b, i) => b.classList.toggle('on', i === k)); }
  v.addEventListener('timeupdate', upd); upd();
  $('vSnd').onclick = () => { v.muted = !v.muted; $('vSnd').textContent = v.muted ? '🔇 เปิดเสียง' : '🔊 ปิดเสียง'; if (!v.muted) v.play().catch(() => { }); };
  $('vFs').onclick = () => { const f = v.requestFullscreen || v.webkitEnterFullscreen || v.webkitRequestFullscreen; if (f) try { f.call(v); } catch (_) { } };
  /* ข้อมูลจำลองซ้อนบนคลิป */
  function hud() { if (typeof Sim === 'undefined') return; const S = Sim.S; const avg = Math.round(S.moist.reduce((a, b) => a + b, 0) / S.moist.length); const z = S.zoneActive >= 0 ? 'เปิดโซน ' + (S.zoneActive + 1) : 'ปิด';
    $('vhud').innerHTML = '<span>ดินเฉลี่ย <i>' + avg + '%</i></span><span>น้ำในสระ <i>' + Math.min(100, Math.round(S.pondCm / 1.7)) + '%</i></span><span>วาล์ว <i>' + z + '</i></span><span><small>ข้อมูลจำลอง</small></span>'; }
  hud(); setInterval(hud, 700);
  /* สลับแท็บ 3 แท็บ */
  function showVid(on) { $('vstage').hidden = !on; $('tVid').classList.toggle('on', on); if (on) { $('pstage').hidden = true; $('stage').hidden = true; $('tPhoto').classList.remove('on'); $('t3d').classList.remove('on'); v.play().catch(() => { }); } else v.pause(); }
  $('tVid').addEventListener('click', () => { $('tPhoto').click(); showVid(true); });
  $('tPhoto').addEventListener('click', () => showVid(false));
  $('t3d').addEventListener('click', () => showVid(false));
  showVid(true);
  try { new IntersectionObserver(es => { es.forEach(e => { if (!$('vstage').hidden) { if (e.isIntersecting) v.play().catch(() => { }); else v.pause(); } }); }, { threshold: .2 }).observe(v); } catch (_) { }
})();
