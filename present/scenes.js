// CoreDash sales deck · 3D scenes (three.js r160). One canvas, ten scenes, only the active one renders.
import * as THREE from 'three';

const AQUA = 0x35d0ff, AMBER = 0xffb347, DEEP = 0x14315f, ICE = 0xe8f4ff;
const rnd = (a, b) => a + Math.random() * (b - a);
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function textTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}

export function initScenes(canvas, opts = {}) {
  const lite = !!opts.lite, reduced = !!opts.reduced;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x06122e, 0.012);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
  camera.position.set(0, 0.6, 9);
  scene.add(new THREE.HemisphereLight(0x9fd8ff, 0x0b1b3f, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 6, 5); scene.add(key);
  const rim = new THREE.PointLight(AQUA, 38, 24); rim.position.set(-4, 2, 4); scene.add(rim);

  const root = new THREE.Group(); scene.add(root);
  const glowTex = glowTexture();
  const N = k => Math.round(k * (lite ? .55 : 1));

  // ---------- helpers ----------
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, metalness: .45, roughness: .4, emissive: color, emissiveIntensity: .16 }, o));
  const glowMat = (color, op = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op });
  function sprite(color, s, op = .9) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.scale.set(s, s, 1); return m;
  }
  function pointsMat(color, size, op = .95) {
    return new THREE.PointsMaterial({ map: glowTex, color, size, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  }
  function flow(n, len, r, color, size) {
    const pos = new Float32Array(n * 3), ph = [];
    for (let i = 0; i < n; i++) { ph.push({ x: rnd(-len / 2, len / 2), a: rnd(0, 6.28), r: rnd(.1, r), s: rnd(.7, 1.3) }); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(geo, pointsMat(color, size));
    const api = {
      points: p, speed: 1,
      update(dt, t) {
        for (let i = 0; i < n; i++) {
          const q = ph[i]; q.x += dt * 2.2 * q.s * api.speed; if (q.x > len / 2) q.x -= len;
          const a = q.a + t * 1.6 * q.s;
          pos[i * 3] = q.x; pos[i * 3 + 1] = Math.sin(a) * q.r; pos[i * 3 + 2] = Math.cos(a) * q.r;
        }
        geo.attributes.position.needsUpdate = true;
      }
    };
    api.update(0, 0); return api;
  }

  const scenes = [];
  const add = (g, cam, shift, update) => { g.visible = false; root.add(g); scenes.push({ g, cam, shift, update, extra: {} }); return scenes[scenes.length - 1]; };

  // ---------- 0 · hero: CoreDash logo + 20 orbiting devices ----------
  (() => {
    const g = new THREE.Group();
    // logo
    const logo = new THREE.Group();
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.05, .15, 24, 90, Math.PI * 1.55), glowMat(AQUA)); arc.rotation.z = Math.PI * .22; logo.add(arc);
    const arc2 = new THREE.Mesh(new THREE.TorusGeometry(1.45, .04, 12, 90, Math.PI * 1.2), glowMat(0x6aa3e8, .75)); arc2.rotation.z = Math.PI * 1.15; logo.add(arc2);
    const dash = new THREE.Mesh(new THREE.BoxGeometry(.95, .2, .2), glowMat(AMBER)); dash.position.set(.45, 0, 0); logo.add(dash);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 20), glowMat(0xffffff)); dot.position.set(1.0, 0, 0); logo.add(dot);
    const lh = sprite(AQUA, 4.2, .35); logo.add(lh);
    logo.scale.setScalar(.85); logo.position.z = 1.8; g.add(logo);
    const txt = textTexture(512, 160, (x, w, h) => { x.fillStyle = '#eaf4ff'; x.font = '800 96px Anuphan, "Noto Sans Thai", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#35d0ff'; x.shadowBlur = 24; x.fillText('CoreDash', w / 2, h / 2 + 4); });
    const word = new THREE.Mesh(new THREE.PlaneGeometry(2.9, .9), new THREE.MeshBasicMaterial({ map: txt, transparent: true, depthWrite: false })); word.position.set(0, -1.55, 1.9); word.scale.setScalar(.95); g.add(word);

    const M = (c, o) => mat(c, o), B = (w, h, d, c, o) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c, o));
    const Cy = (r, h, c, o, s = 24) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, s), M(c, o));
    const steel = 0x8fb4e0, navy = 0x173f78, blue = 0x2a6fb8;
    const face = (r, draw) => new THREE.Mesh(new THREE.CircleGeometry(r, 36), new THREE.MeshBasicMaterial({ map: textTexture(128, 128, draw) }));
    const dialDraw = (col) => (x, w) => { x.fillStyle = '#071a3d'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.strokeStyle = col; x.lineWidth = 4; x.beginPath(); x.arc(64, 64, 56, 0, 7); x.stroke(); x.fillStyle = col; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.fillRect(64 + Math.cos(a) * 44 - 2, 64 + Math.sin(a) * 44 - 2, 4, 4); } };
    const kinds = [
      ['ปั๊ม', () => { const m = new THREE.Group(); const v = new THREE.Mesh(new THREE.TorusGeometry(.38, .2, 16, 28), M(blue)); m.add(v); const o = Cy(.11, .95, steel); o.rotation.z = Math.PI / 2; o.position.set(.5, .2, 0); m.add(o); const mo = Cy(.22, .6, navy); mo.rotation.z = Math.PI / 2; mo.position.x = -.6; m.add(mo); return m; }],
      ['มอเตอร์', () => { const m = new THREE.Group(); const b = Cy(.36, .9, 0x3d78c4); b.rotation.z = Math.PI / 2; m.add(b); for (let k = -3; k <= 3; k++) { const f = new THREE.Mesh(new THREE.TorusGeometry(.38, .03, 8, 24), M(0xbfe0ff)); f.rotation.y = Math.PI / 2; f.position.x = k * .13; m.add(f); } const sh = Cy(.07, .4, steel); sh.rotation.z = Math.PI / 2; sh.position.x = .65; m.add(sh); return m; }],
      ['กล้อง', () => { const m = new THREE.Group(); const b = Cy(.2, .8, 0xe8f4ff, { metalness: .2 }); b.rotation.z = Math.PI / 2; m.add(b); const l = Cy(.17, .12, 0x111a2e); l.rotation.z = Math.PI / 2; l.position.x = .44; m.add(l); const e = new THREE.Mesh(new THREE.SphereGeometry(.09, 12, 12), glowMat(0xff4d4d)); e.position.set(-.25, .2, 0); m.add(e); const br = B(.1, .5, .1, steel); br.position.set(-.15, -.35, 0); m.add(br); m.userData.upd = t => { e.visible = Math.floor(t * 2) % 2 === 0; }; return m; }],
      ['หลอดไฟ', () => { const m = new THREE.Group(); const bu = new THREE.Mesh(new THREE.SphereGeometry(.38, 24, 24), glowMat(0xffd27a, .95)); bu.position.y = .2; m.add(bu); const ba = Cy(.17, .3, 0x9aa9c0); ba.position.y = -.28; m.add(ba); const s = sprite(AMBER, 1.9, .55); s.position.y = .2; m.add(s); return m; }],
      ['เครื่องกลึง CNC', () => { const m = new THREE.Group(); m.add(B(1.3, .16, .6, navy)); const hd = B(.4, .55, .55, blue); hd.position.set(-.45, .35, 0); m.add(hd); const ch = Cy(.22, .18, steel); ch.rotation.z = Math.PI / 2; ch.position.set(-.18, .35, 0); m.add(ch); const wk = Cy(.09, .6, 0xffb347); wk.rotation.z = Math.PI / 2; wk.position.set(.12, .35, 0); m.add(wk); const tl = B(.12, .1, .25, steel); tl.position.set(.3, .2, .12); m.add(tl); const door = B(.9, .5, .03, AQUA, { transparent: true, opacity: .25 }); door.position.set(.05, .38, .32); m.add(door); m.userData.upd = t => { wk.rotation.x = t * 8; }; return m; }],
      ['สายพาน', () => { const m = new THREE.Group(); const belt = B(1.5, .08, .5, 0x1a2a4a); m.add(belt); [-.75, .75].forEach(x => { const r = Cy(.14, .5, steel); r.rotation.x = Math.PI / 2; r.position.set(x, 0, 0); m.add(r); }); const bx = []; for (let k = 0; k < 3; k++) { const q = B(.28, .24, .3, AMBER); q.position.set(-.5 + k * .5, .2, 0); m.add(q); bx.push(q); } m.userData.upd = t => bx.forEach((q, k) => { q.position.x = -.7 + (((t * .35 + k / 3) % 1)) * 1.4; }); return m; }],
      ['มิเตอร์น้ำ', () => { const m = new THREE.Group(); const b = Cy(.42, .5, 0xc99a4a, { metalness: .8 }); b.rotation.x = Math.PI / 2; m.add(b); const f = face(.34, dialDraw('#35d0ff')); f.position.z = .26; m.add(f); const p = Cy(.13, 1.3, steel); p.rotation.z = Math.PI / 2; m.add(p); return m; }],
      ['มิเตอร์ไฟ', () => { const m = new THREE.Group(); m.add(B(.75, .95, .4, 0xeaf2ff, { metalness: .1 })); const sc = B(.5, .16, .02, 0x071a3d); sc.position.set(0, .22, .21); m.add(sc); const d = new THREE.Mesh(new THREE.PlaneGeometry(.42, .1), glowMat(AMBER)); d.position.set(0, .22, .225); m.add(d); const dk = Cy(.2, .03, 0x6aa3e8); dk.rotation.x = Math.PI / 2; dk.position.set(0, -.12, .21); m.add(dk); const rt = B(.04, .15, .01, 0xff4d4d); rt.position.set(0, -.12, .24); m.add(rt); m.userData.upd = t => { rt.position.x = Math.cos(t * 3) * .0; rt.rotation.z = t * 3; }; return m; }],
      ['เกจวัดแรงดัน', () => { const m = new THREE.Group(); const r = new THREE.Mesh(new THREE.TorusGeometry(.45, .07, 12, 36), M(steel)); m.add(r); const f = face(.43, dialDraw('#ffb347')); f.position.z = -.01; m.add(f); const nd = B(.03, .36, .01, 0xff6b6b); nd.geometry.translate(0, .16, 0); nd.position.z = .04; m.add(nd); const st = Cy(.07, .35, steel); st.position.y = -.6; m.add(st); m.userData.upd = t => { nd.rotation.z = -1 + Math.sin(t * 1.3) * .9; }; return m; }],
      ['เซนเซอร์อุณหภูมิ', () => { const m = new THREE.Group(); const tu = Cy(.1, 1, 0xdbe9ff, { transparent: true, opacity: .8 }); tu.position.y = .1; m.add(tu); const bu = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 16), glowMat(0xff5a4d)); bu.position.y = -.5; m.add(bu); const li = Cy(.05, .8, 0xff5a4d); li.position.y = -.05; m.add(li); return m; }],
      ['โฟลว์มิเตอร์', () => { const m = new THREE.Group(); const p = Cy(.2, 1.3, steel); p.rotation.z = Math.PI / 2; m.add(p); const h = B(.5, .35, .4, navy); h.position.y = .4; m.add(h); const s = new THREE.Mesh(new THREE.PlaneGeometry(.34, .16), glowMat(AQUA)); s.position.set(0, .4, .21); m.add(s); [-.65, .65].forEach(x => { const f = Cy(.3, .08, blue); f.rotation.z = Math.PI / 2; f.position.x = x; m.add(f); }); return m; }],
      ['ถังเก็บ', () => { const m = new THREE.Group(); m.add(new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 1, 28, 1, true), M(blue, { side: THREE.DoubleSide, transparent: true, opacity: .6 }))); const w = Cy(.38, .55, AQUA, { transparent: true, opacity: .55, emissive: AQUA, emissiveIntensity: .35 }); w.position.y = -.2; m.add(w); const c = new THREE.Mesh(new THREE.SphereGeometry(.42, 24, 12, 0, 6.283, 0, 1.5), M(steel)); c.position.y = .5; m.add(c); m.userData.upd = t => { w.scale.y = .9 + Math.sin(t) * .12; }; return m; }],
      ['วาล์ว', () => { const m = new THREE.Group(); const p = Cy(.14, 1.2, steel); p.rotation.z = Math.PI / 2; m.add(p); const bd = new THREE.Mesh(new THREE.SphereGeometry(.3, 18, 18), M(blue)); m.add(bd); const st = Cy(.05, .5, steel); st.position.y = .4; m.add(st); const wh = new THREE.Mesh(new THREE.TorusGeometry(.26, .04, 8, 24), glowMat(AMBER)); wh.rotation.x = Math.PI / 2; wh.position.y = .65; m.add(wh); m.userData.upd = t => { wh.rotation.z = t * 1.2; }; return m; }],
      ['ตู้ PLC', () => { const m = new THREE.Group(); m.add(B(.75, 1, .4, 0x274c86)); const lds = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.1, .06, .02), glowMat((r + c) % 3 === 0 ? AMBER : AQUA)); l.position.set(-.2 + c * .2, .3 - r * .2, .21); m.add(l); lds.push(l); } m.userData.upd = t => lds.forEach((l, k) => { l.material.opacity = .4 + .6 * (Math.sin(t * 3 + k * 1.7) > 0 ? 1 : .2); }); return m; }],
      ['แขนหุ่นยนต์', () => { const m = new THREE.Group(); const bs = Cy(.3, .2, navy); bs.position.y = -.5; m.add(bs); const a1 = B(.14, .7, .14, 0xffb347); a1.geometry.translate(0, .35, 0); a1.position.y = -.4; m.add(a1); const j = new THREE.Group(); j.position.y = .3; const a2 = B(.12, .6, .12, 0xffc46b); a2.geometry.translate(0, .3, 0); j.add(a2); const jn = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 12), M(steel)); j.add(jn); const gr = B(.24, .06, .1, steel); gr.position.y = .62; j.add(gr); m.add(j); m.userData.upd = t => { j.rotation.z = Math.sin(t * 1.4) * .9; a1.rotation.z = Math.sin(t * .7) * .25; }; return m; }],
      ['พัดลมระบายอากาศ', () => { const m = new THREE.Group(); m.add(new THREE.Mesh(new THREE.TorusGeometry(.48, .07, 10, 32), M(steel))); const bl = new THREE.Group(); for (let k = 0; k < 4; k++) { const b = B(.5, .16, .03, 0x6aa3e8); b.position.x = .25; const w = new THREE.Group(); w.rotation.z = k * Math.PI / 2; w.add(b); bl.add(w); } bl.add(new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 12), M(AMBER))); m.add(bl); m.userData.upd = t => { bl.rotation.z = t * 6; }; return m; }],
      ['หม้อแปลงไฟ', () => { const m = new THREE.Group(); m.add(B(.8, .7, .55, 0x35557f)); [-.25, 0, .25].forEach(x => { const c = Cy(.07, .35, 0xe8f4ff); c.position.set(x, .5, 0); m.add(c); const e = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 10), glowMat(AMBER)); e.position.set(x, .72, 0); m.add(e); }); return m; }],
      ['โซลาร์เซลล์', () => { const m = new THREE.Group(); const p = B(1.1, .05, .75, 0x0f2c66, { metalness: .8, roughness: .2, emissive: 0x12408a, emissiveIntensity: .5 }); p.rotation.x = -.5; m.add(p); const gl = new THREE.GridHelper(1, 6, 0x6aa3e8, 0x6aa3e8); gl.scale.set(1.05, 1, .72); gl.rotation.x = -.5; gl.position.y = .03; m.add(gl); const l = Cy(.04, .6, steel); l.position.y = -.4; m.add(l); return m; }],
      ['เสาสัญญาณ Gateway', () => { const m = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(.14, 1.2, 12), M(steel)); m.add(c); [.5, .8, 1.1].forEach((s, k) => { const r = new THREE.Mesh(new THREE.TorusGeometry(.3 + k * .12, .015, 6, 36), glowMat(AQUA, .7 - k * .15)); r.rotation.x = Math.PI / 2; r.position.y = .55; r.userData.k = k; m.add(r); }); const s = sprite(AQUA, 1, .9); s.position.y = .66; m.add(s); return m; }],
      ['เซนเซอร์การสั่น', () => { const m = new THREE.Group(); m.add(Cy(.3, .25, steel)); const t = Cy(.2, .12, navy); t.position.y = .18; m.add(t); const rs = []; for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.35, .02, 6, 36), glowMat(AMBER, .7)); r.rotation.x = Math.PI / 2; r.position.y = .3; m.add(r); rs.push(r); } m.userData.upd = t2 => rs.forEach((r, k) => { const q = ((t2 * .8 + k / 3) % 1); r.scale.setScalar(.6 + q * .9); r.material.opacity = .8 * (1 - q); }); return m; }]
    ];
    const wv = new THREE.Vector3(); const orb = new THREE.Group(); orb.rotation.x = .62; g.add(orb);
    const items = kinds.map(([nm, fn], i) => {
      const it = new THREE.Group(); const inner = fn(); inner.scale.setScalar(1); it.add(inner); it.userData.inner = inner;
      const tier = i % 3; it.userData.a = i / kinds.length * Math.PI * 2; it.userData.r = 3.6 + tier * .55; it.userData.y = (tier - 1) * 1.0 + Math.sin(i * 2.3) * .25; it.userData.s = i % 2 ? 1 : -1;
      orb.add(it);
      const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: AQUA, transparent: true, opacity: .16 })); g.add(ln); it.userData.ln = ln; return it;
    });
    const n = N(160), pp = new Float32Array(n * 3), pe = []; for (let i = 0; i < n; i++) pe.push({ k: i % items.length, ph: rnd(0, 1), sp: rnd(.18, .4) });
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); g.add(new THREE.Points(pg, pointsMat(AQUA, .13)));
    const halo = sprite(AQUA, 11, .16); halo.position.z = -.8; g.add(halo);
    try { new THREE.TextureLoader().load('../app/icons/logo-green.webp', tx => { const im = tx.image, ar = im && im.height ? im.width / im.height : 1; tx.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(3 * ar, 3), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); [arc, arc2, dash, dot, word].forEach(o => o.visible = false); logo.add(pl); }, undefined, () => {}); } catch (e) {}
    add(g, { p: [0, 1.0, 16] }, 2.5, (dt, t) => {
      logo.rotation.y = Math.sin(t * .5) * .55; word.rotation.y = Math.sin(t * .5) * .3; arc.rotation.z = Math.PI * .22 + t * .6; arc2.rotation.z = Math.PI * 1.15 - t * .35;
      dash.scale.x = 1 + Math.sin(t * 2) * .06; lh.scale.setScalar(4 + Math.sin(t * 1.6) * .3);
      items.forEach(it => { const u = it.userData, a = u.a + t * .13 * u.s * (1 - (u.r - 3.6) * .1); it.position.set(Math.cos(a) * u.r, u.y, Math.sin(a) * u.r * .75);
        it.rotation.y = t * .5 + u.a; it.rotation.x = Math.sin(t * .4 + u.a) * .25; if (u.inner.userData.upd) u.inner.userData.upd(t);
        const p = u.ln.geometry.attributes.position; p.setXYZ(1, it.position.x, it.position.y, it.position.z); p.needsUpdate = true; });
      pe.forEach((q, i) => { q.ph = (q.ph + dt * q.sp) % 1; const it = items[q.k], k = 1 - q.ph; pp[i * 3] = it.getWorldPosition(wv); pp[i * 3] = wv.x * k; pp[i * 3 + 1] = wv.y * k; pp[i * 3 + 2] = wv.z * k; });
      pg.attributes.position.needsUpdate = true; g.rotation.x = -.12 + Math.sin(t * .3) * .04;
    });
    // expose the names for the page
    window.__heroDevices = kinds.map(k => k[0]);
  })();

  // ---------- 1 · paper drifting ----------
  (() => {
    const g = new THREE.Group();
    const tex = textTexture(256, 340, (x, w, h) => {
      x.fillStyle = '#eef5ff'; x.fillRect(0, 0, w, h); x.fillStyle = '#3a5a8c'; x.fillRect(18, 20, 120, 12);
      for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(40,70,120,.55)'; x.fillRect(18, 58 + i * 22, 160 + (i * 37) % 70, 7); }
      x.strokeStyle = 'rgba(40,70,120,.25)'; x.strokeRect(10, 10, w - 20, h - 20);
    });
    const sheets = [];
    for (let i = 0; i < N(38); i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.45), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: .9, metalness: 0, emissive: 0x2a3f66, emissiveIntensity: .35 }));
      m.position.set(rnd(-5, 5), rnd(-4, 4), rnd(-4, 2.5)); m.rotation.set(rnd(0, 3), rnd(0, 3), rnd(0, 3));
      m.userData = { v: rnd(.15, .5), r: new THREE.Vector3(rnd(-.4, .4), rnd(-.4, .4), rnd(-.3, .3)) };
      g.add(m); sheets.push(m);
    }
    const warn = sprite(AMBER, 2.4, .85); warn.position.set(0, 0, 1.2); g.add(warn);
    const dots = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(N(60) * 3).map(() => rnd(-6, 6)), 3)), pointsMat(AMBER, .12, .6)); g.add(dots);
    add(g, { p: [0, 0, 9] }, 2.2, (dt, t) => {
      sheets.forEach(m => { m.position.y -= dt * m.userData.v; if (m.position.y < -4.5) m.position.y = 4.5; m.rotation.x += m.userData.r.x * dt; m.rotation.y += m.userData.r.y * dt; m.rotation.z += m.userData.r.z * dt * .5; });
      warn.material.opacity = .45 + Math.sin(t * 2.4) * .35;
    });
  })();

  // ---------- 2 · SCADA hub and spokes ----------
  (() => {
    const g = new THREE.Group();
    const hub = new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 1), new THREE.MeshStandardMaterial({ color: 0x0b2a5b, emissive: AQUA, emissiveIntensity: .5, metalness: .4, roughness: .3, flatShading: true })); g.add(hub);
    const wire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.15, 1)), new THREE.LineBasicMaterial({ color: AQUA, transparent: true, opacity: .55 })); g.add(wire);
    const halo = sprite(AQUA, 5, .35); g.add(halo);
    const nodes = [], nn = N(26), lp = new Float32Array(nn * 6);
    for (let i = 0; i < nn; i++) {
      const y = 1 - (i / (nn - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996, R = rnd(2.8, 3.5);
      const p = new THREE.Vector3(Math.cos(a) * r * R, y * R * .8, Math.sin(a) * r * R); nodes.push(p);
      const n = new THREE.Mesh(new THREE.OctahedronGeometry(.13), glowMat(i % 7 === 0 ? AMBER : ICE)); n.position.copy(p); g.add(n);
      lp.set([0, 0, 0, p.x, p.y, p.z], i * 6);
    }
    const lines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(lp, 3)), new THREE.LineBasicMaterial({ color: 0x6aa3e8, transparent: true, opacity: .28 })); g.add(lines);
    const pk = nn * 2, pp = new Float32Array(pk * 3), pc = new Float32Array(pk * 3), pe = [];
    const cA = new THREE.Color(AQUA), cB = new THREE.Color(AMBER);
    for (let i = 0; i < pk; i++) { pe.push({ n: i % nn, ph: rnd(0, 1), up: i < nn, sp: rnd(.25, .5) }); (i < nn ? cA : cB).toArray(pc, i * 3); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
    const pm = pointsMat(0xffffff, .2); pm.vertexColors = true; g.add(new THREE.Points(pg, pm));
    const sc = add(g, { p: [0, .3, 9.2] }, 2.2, (dt, t) => {
      g.rotation.y = t * .12; hub.rotation.y = t * .5; wire.rotation.y = -t * .3; wire.rotation.x = t * .2;
      halo.scale.setScalar(4.6 + Math.sin(t * 2) * .5);
      pe.forEach((q, i) => { q.ph = (q.ph + dt * q.sp) % 1; const n = nodes[q.n], k = q.up ? 1 - q.ph : q.ph; pp[i * 3] = n.x * k; pp[i * 3 + 1] = n.y * k; pp[i * 3 + 2] = n.z * k; });
      pg.attributes.position.needsUpdate = true;
    });
  })();

  // ---------- 3 · AMR city ----------
  const amr = { mode: 'auto' };
  (() => {
    const g = new THREE.Group();
    const grid = new THREE.GridHelper(14, 14, 0x2a5b9b, 0x16305f); grid.material.transparent = true; grid.material.opacity = .5; g.add(grid);
    const houses = [], hm = [];
    for (let ix = -3; ix <= 3; ix++) for (let iz = -2; iz <= 3; iz++) {
      if (Math.abs(ix) < 1 && iz < 0) continue;
      const h = rnd(.35, .95), m = new THREE.Mesh(new THREE.BoxGeometry(.7, h, .7), new THREE.MeshStandardMaterial({ color: 0x173f78, emissive: 0x0b2a5b, emissiveIntensity: .6, metalness: .3, roughness: .5 }));
      m.position.set(ix * 1.5 + rnd(-.1, .1), h / 2, iz * 1.5 + rnd(-.1, .1)); g.add(m); houses.push(m); hm.push(0);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 10), glowMat(AQUA)); dot.position.set(m.position.x, h + .12, m.position.z); g.add(dot); m.userData.dot = dot;
    }
    const tower = new THREE.Group();
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.08, .25, 3.2, 12), mat(0x6aa3e8)); mast.position.y = 1.6; tower.add(mast);
    const top = new THREE.Mesh(new THREE.SphereGeometry(.22, 20, 20), glowMat(AMBER)); top.position.y = 3.3; tower.add(top);
    const th = sprite(AMBER, 2.4, .6); th.position.y = 3.3; tower.add(th);
    tower.position.set(0, 0, -4.5); g.add(tower);
    const topW = new THREE.Vector3(0, 3.3, -4.5);
    const np = houses.length, pp = new Float32Array(np * 3), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
    const pts = new THREE.Points(pg, pointsMat(AQUA, .24)); g.add(pts);
    const ph = houses.map(() => rnd(0, 1));
    const rings = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 48), new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: .5, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.set(0, .05, -4.5); g.add(r); rings.push(r); }
    const walker = new THREE.Mesh(new THREE.CapsuleGeometry(.14, .34, 4, 10), mat(AMBER, { emissive: AMBER, emissiveIntensity: .45 })); walker.position.y = .3; g.add(walker);
    let wi = 0; const order = houses.map((_, i) => i).sort((a, b) => houses[a].position.z - houses[b].position.z || houses[a].position.x - houses[b].position.x);
    const sc = add(g, { p: [0, 8.2, 13.5], look: [0, 0, -.8] }, 2.6, (dt, t) => {
      const auto = amr.mode === 'auto';
      pts.visible = auto; walker.visible = !auto; rings.forEach(r => r.visible = auto);
      houses.forEach((m, i) => { m.material.emissive.setHex(0x0b2a5b); m.material.emissiveIntensity = .6; hm[i] = Math.max(0, hm[i] - dt * .35); if (hm[i] > 0) { m.material.emissive.setHex(AMBER); m.material.emissiveIntensity = .3 + hm[i] * 1.2; } });
      if (auto) {
        houses.forEach((m, i) => { ph[i] = (ph[i] + dt * .22) % 1; const k = ph[i], s = m.userData.dot.position;
          pp[i * 3] = s.x + (topW.x - s.x) * k; pp[i * 3 + 1] = s.y + (topW.y - s.y) * k + Math.sin(k * 3.14) * 1.2; pp[i * 3 + 2] = s.z + (topW.z - s.z) * k; });
        pg.attributes.position.needsUpdate = true;
        rings.forEach((r, i) => { const k = ((t * .35 + i / 3) % 1); r.scale.setScalar(.5 + k * 6); r.material.opacity = .5 * (1 - k); });
      } else {
        const target = houses[order[wi % order.length]].position, d = new THREE.Vector3(target.x - walker.position.x, 0, target.z - walker.position.z), L = d.length();
        if (L < .5) { hm[order[wi % order.length]] = 1; wi++; } else { d.normalize().multiplyScalar(dt * 1.5); walker.position.add(d); }
        walker.position.y = .3 + Math.abs(Math.sin(t * 8)) * .05;
      }
      g.rotation.y = Math.sin(t * .12) * .18;
    });
  })();

  // ---------- 4 · glossary backdrop ----------
  (() => {
    const g = new THREE.Group();
    const geo = new THREE.BufferGeometry(); const n = N(260), p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const r = rnd(3, 9), a = rnd(0, 6.28), b = rnd(-1, 1); p.set([Math.cos(a) * r, b * 5, Math.sin(a) * r - 4], i * 3); }
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); const pts = new THREE.Points(geo, pointsMat(AQUA, .1, .7)); g.add(pts);
    const wire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(3.2, 2)), new THREE.LineBasicMaterial({ color: 0x2f6fb5, transparent: true, opacity: .35 })); wire.position.z = -3; g.add(wire);
    add(g, { p: [0, 0, 9] }, 0, (dt, t) => { wire.rotation.y = t * .08; wire.rotation.x = t * .05; pts.rotation.y = -t * .03; });
  })();

  // ---------- 5 · CoreDash modules orbit ----------
  const mods = { sel: 0, items: [] };
  (() => {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(.95, 40, 40), new THREE.MeshStandardMaterial({ color: 0x0b2a5b, emissive: AQUA, emissiveIntensity: .55, metalness: .3, roughness: .25 })); g.add(core);
    const cl = textTexture(256, 128, (x, w, h) => { x.fillStyle = '#fff'; x.font = '700 44px Anuphan, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('CoreDash', w / 2, h / 2); });
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .8), new THREE.MeshBasicMaterial({ map: cl, transparent: true, depthWrite: false })); lab.position.z = 1.0; g.add(lab);
    g.add(sprite(AQUA, 5.4, .3));
    const names = [['\u{1F9EA}', 'แท่นทดสอบ'], ['\u{1F4CB}', 'เช็คชีตโรงงาน'], ['\u{1F4F1}', 'แอป Reader NFC'], ['\u2601', 'ฐานข้อมูลกลาง'], ['\u{1F6E0}', 'ใบงาน · ประวัติ'], ['\u{1F4E1}', 'เฝ้าเครื่องจักร']];
    const orbit = new THREE.Group(); g.add(orbit);
    names.forEach((nm, i) => {
      const tex = textTexture(384, 256, (x, w, h) => { x.fillStyle = '#0d2a5c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#35d0ff'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12); x.font = '90px "Noto Color Emoji", sans-serif'; x.textAlign = 'center'; x.fillText(nm[0], w / 2, 118); x.fillStyle = '#eaf4ff'; x.font = '700 40px Anuphan, sans-serif'; x.fillText(nm[1], w / 2, 205); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: .95, side: THREE.DoubleSide, fog: false }));
      const a = i / names.length * Math.PI * 2; m.userData = { a, r: 2.5 + (i % 2) * .4, y: Math.sin(i * 1.7) * .9, s: 1, ls: null };
      orbit.add(m); mods.items.push(m);
      const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: AQUA, transparent: true, opacity: .35 })); g.add(ln); m.userData.ln = ln;
    });
    add(g, { p: [0, .5, 12.5] }, 2.9, (dt, t) => {
      mods.items.forEach((m, i) => {
        const u = m.userData, a = u.a + t * .16, on = i === mods.sel;
        m.position.set(Math.cos(a) * u.r, u.y, Math.sin(a) * u.r);
        u.s += ((on ? 1.45 : 1) - u.s) * Math.min(1, dt * 6); m.scale.setScalar(u.s); m.quaternion.copy(camera.quaternion);
        const p = u.ln.geometry.attributes.position; p.setXYZ(1, m.position.x, m.position.y, m.position.z); p.needsUpdate = true; u.ln.material.opacity = on ? .9 : .25;
        m.material.opacity = on ? 1 : .72;
      });
      core.rotation.y = t * .3; g.rotation.x = .18;
    });
  })();

  // ---------- 6 · remote control pipe ----------
  const ctl = { open: 1, target: 1 };
  (() => {
    const g = new THREE.Group();
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 9, 40, 1, true), mat(0x2a4f8f, { side: THREE.DoubleSide, transparent: true, opacity: .55 })); pipe.rotation.z = Math.PI / 2; g.add(pipe);
    [-4.2, -2.2, 2.2, 4.2].forEach(x => { const f = new THREE.Mesh(new THREE.TorusGeometry(.62, .09, 12, 40), mat(0x6aa3e8)); f.rotation.y = Math.PI / 2; f.position.x = x; g.add(f); });
    const vb = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 1.3, 36), mat(0x173f78, { metalness: .8 })); vb.rotation.z = Math.PI / 2; g.add(vb);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, 1.4, 16), mat(0x6aa3e8)); stem.position.y = 1.1; g.add(stem);
    const wheel = new THREE.Group(); const w1 = new THREE.Mesh(new THREE.TorusGeometry(.7, .08, 12, 40), glowMat(AMBER)); w1.rotation.x = Math.PI / 2; wheel.add(w1);
    [0, 1, 2].forEach(i => { const sp = new THREE.Mesh(new THREE.BoxGeometry(1.4, .06, .06), glowMat(AMBER)); sp.rotation.y = i * Math.PI / 3; wheel.add(sp); });
    wheel.position.y = 1.85; g.add(wheel);
    const fL = flow(N(110), 4, .4, AQUA, .15), fR = flow(N(110), 4, .4, AQUA, .15); fL.points.position.x = -2.5; fR.points.position.x = 2.5; g.add(fL.points, fR.points);
    const hs = sprite(AMBER, 3, 0); hs.position.set(2.5, 0, 0); g.add(hs);
    const gauge = textTexture(256, 256, (x) => { x.fillStyle = '#071a3d'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.strokeStyle = '#35d0ff'; x.lineWidth = 6; x.stroke(); x.fillStyle = '#9db6d6'; x.font = '600 28px "IBM Plex Mono", monospace'; x.textAlign = 'center'; x.fillText('bar', 128, 190); });
    const gm = new THREE.Mesh(new THREE.CircleGeometry(.6, 40), new THREE.MeshBasicMaterial({ map: gauge })); gm.position.set(3.4, 2.0, 0); g.add(gm);
    const gn = new THREE.Mesh(new THREE.BoxGeometry(.04, .42, .02), glowMat(AMBER)); gn.geometry.translate(0, .2, 0); gn.position.set(3.4, 2.0, .02); g.add(gn);
    add(g, { p: [0, 3.6, 15], look: [0, 3.2, 0] }, 1.0, (dt, t) => {
      ctl.open += (ctl.target - ctl.open) * Math.min(1, dt * 2.2);
      wheel.rotation.y = (1 - ctl.open) * 3.4; fL.speed = .35 + ctl.open * .65; fR.speed = ctl.open;
      fR.points.material.color.setHex(ctl.open > .5 ? AQUA : AMBER); fR.points.material.opacity = .15 + ctl.open * .8; hs.material.opacity = (1 - ctl.open) * .55;
      fL.update(dt, t); fR.update(dt, t); gn.rotation.z = -1.1 + (.6 + ctl.open * .9) * 1.0 + Math.sin(t * 5) * .02 * ctl.open;
      g.rotation.y = Math.sin(t * .25) * .2; g.rotation.x = .1;
    });
  })();

  // ---------- 7 · four layers ----------
  const lay = { sel: -1 };
  (() => {
    const g = new THREE.Group(), plates = [];
    const ys = [-2.2, -.75, .75, 2.2], cols = [0x6aa3e8, AQUA, 0x5eead4, AMBER];
    ys.forEach((y, i) => {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(5.2, .12, 3.2), new THREE.MeshStandardMaterial({ color: 0x0f3a78, transparent: true, opacity: .55, emissive: cols[i], emissiveIntensity: .12, metalness: .3, roughness: .4 })); pl.position.y = y; g.add(pl);
      const ed = new THREE.LineSegments(new THREE.EdgesGeometry(pl.geometry), new THREE.LineBasicMaterial({ color: cols[i] })); ed.position.y = y; g.add(ed); plates.push(pl);
      const it = new THREE.Group(); it.position.y = y + .08;
      if (i === 0) [-1.6, 0, 1.6].forEach(x => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .2, 28), mat(0x173f78, { emissive: AQUA, emissiveIntensity: .25 })); m.position.set(x, .15, .2); it.add(m); });
      if (i === 1) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .22, 1.1, 12), mat(0x6aa3e8)); m.position.y = .55; it.add(m); const s = sprite(AQUA, 1.1, .8); s.position.y = 1.2; it.add(s); }
      if (i === 2) [-1.2, 0, 1.2].forEach(x => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .7, 32), mat(0x173f78, { emissive: 0x5eead4, emissiveIntensity: .2 })); m.position.set(x, .35, 0); it.add(m); });
      if (i === 3) [-1.5, 0, 1.5].forEach((x, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.05, .72, .06), glowMat(k === 1 ? AMBER : AQUA, .85)); m.position.set(x, .5, 0); m.rotation.x = -.25; it.add(m); });
      g.add(it);
    });
    const n = N(70), pp = new Float32Array(n * 3), pe = [];
    for (let i = 0; i < n; i++) pe.push({ x: rnd(-2.2, 2.2), z: rnd(-1.2, 1.2), ph: rnd(0, 1), sp: rnd(.12, .25) });
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); g.add(new THREE.Points(pg, pointsMat(0xffffff, .16)));
    add(g, { p: [0, 1.2, 11.5], look: [0, 0, 0] }, 2.4, (dt, t) => {
      pe.forEach((q, i) => { q.ph = (q.ph + dt * q.sp) % 1; pp[i * 3] = q.x + Math.sin(q.ph * 9 + i) * .15; pp[i * 3 + 1] = -2.2 + q.ph * 4.4; pp[i * 3 + 2] = q.z; });
      pg.attributes.position.needsUpdate = true;
      plates.forEach((p, i) => { const on = lay.sel === i; p.material.emissiveIntensity += ((on ? .95 : .12) - p.material.emissiveIntensity) * Math.min(1, dt * 6); p.material.opacity = on ? .85 : .55; });
      g.rotation.y = -.5 + Math.sin(t * .22) * .12; g.rotation.x = .2;
    });
  })();

  // ---------- 8 · savings bars ----------
  const calc = { a: .6, b: .5 };
  (() => {
    const g = new THREE.Group(), bars = [];
    const base = new THREE.Mesh(new THREE.BoxGeometry(6.4, .2, 3.6), mat(0x0f3a78, { transparent: true, opacity: .8 })); base.position.y = -.1; g.add(base);
    [[-1.5, AQUA], [1.5, AMBER]].forEach(([x, c]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1, 1.7), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .32, metalness: .3, roughness: .35, transparent: true, opacity: .92 }));
      m.position.x = x; g.add(m); const cap = sprite(c, 2.6, .7); cap.position.x = x; g.add(cap); bars.push({ m, cap, h: 1 });
    });
    const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(N(90) * 3).map((_, i) => i % 3 === 1 ? rnd(0, 6) : rnd(-3.5, 3.5)), 3)), pointsMat(ICE, .09, .6)); g.add(dust);
    add(g, { p: [0, 3.2, 11] }, 2.3, (dt, t) => {
      [calc.a, calc.b].forEach((v, i) => { const b = bars[i], tg = .25 + v * 4.6; b.h += (tg - b.h) * Math.min(1, dt * 3); b.m.scale.y = b.h; b.m.position.y = b.h / 2; b.cap.position.y = b.h + .15; b.cap.scale.setScalar(2.2 + Math.sin(t * 2 + i) * .3); });
      dust.rotation.y = t * .05; g.rotation.y = Math.sin(t * .3) * .35 - .2; g.rotation.x = .12;
    });
  })();

  // ---------- 9 · three steps ----------
  (() => {
    const g = new THREE.Group(), pl = [];
    [0, 1, 2].forEach(i => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(2.6 - i * .3, .38, 2.6 - i * .3), mat([0x2a4f8f, 0x1f7fb8, 0x35d0ff][i], { emissive: AQUA, emissiveIntensity: .1 + i * .18 })); m.position.set(-2 + i * 2, -1.6 + i * 1.1, 0); g.add(m); pl.push(m);
      const r = new THREE.Mesh(new THREE.TorusGeometry(1.15 - i * .1, .05, 10, 60), glowMat(i === 2 ? AMBER : AQUA)); r.rotation.x = Math.PI / 2; r.position.set(m.position.x, m.position.y + .22, 0); g.add(r); m.userData.r = r;
    });
    const n = N(120), pp = new Float32Array(n * 3), pe = []; for (let i = 0; i < n; i++) pe.push({ x: rnd(-3, 3), z: rnd(-1.4, 1.4), ph: rnd(0, 1), sp: rnd(.1, .3) });
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); g.add(new THREE.Points(pg, pointsMat(AMBER, .13, .8)));
    add(g, { p: [0, .6, 10.5] }, 2.2, (dt, t) => {
      pe.forEach((q, i) => { q.ph = (q.ph + dt * q.sp) % 1; pp[i * 3] = q.x + q.ph * 1.6; pp[i * 3 + 1] = -1.4 + q.ph * 4.4; pp[i * 3 + 2] = q.z; }); pg.attributes.position.needsUpdate = true;
      pl.forEach((m, i) => { m.userData.r.rotation.z = t * (.4 + i * .2); });
      g.rotation.y = Math.sin(t * .25) * .3 - .35;
    });
  })();

  scenes[0].my = 3.0; scenes[0].ms = .5;
  // ---------- engine ----------
  let cur = 0, fade = 1, running = true, mx = 0, my = 0, lastDraw = 0, desktop = true;
  const camPos = new THREE.Vector3(0, .6, 9), camLook = new THREE.Vector3(), tPos = new THREE.Vector3(), tLook = new THREE.Vector3();

  function size() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    desktop = w / h > 1.15 && w > 820; applyLayout();
  }
  function applyLayout() {
    const s = scenes[cur]; if (!s) return;
    const x = desktop ? s.shift : 0;
    tRoot.set(x, desktop ? 0 : (s.my ?? 1.5), 0); tScale = desktop ? 1 : (s.ms ?? .6);
  }
  const tRoot = new THREE.Vector3(); let tScale = 1;
  window.addEventListener('pointermove', e => { mx = (e.clientX / innerWidth - .5); my = (e.clientY / innerHeight - .5); }, { passive: true });
  new ResizeObserver(size).observe(canvas);

  function setScene(i) {
    scenes.forEach((s, k) => s.g.visible = k === i);
    cur = i; fade = reduced ? 1 : 0;
    const c = scenes[i].cam; tPos.set(...c.p); tLook.set(...(c.look || [0, 0, 0]));
    if (reduced) { camPos.copy(tPos); camLook.copy(tLook); }
    applyLayout(); if (reduced) { root.position.copy(tRoot); root.scale.setScalar(tScale); frame(0.016, 3.0); }
  }
  function frame(dt, t) {
    const s = scenes[cur]; if (!s) return;
    s.update(dt, t);
    camPos.lerp(tPos, Math.min(1, dt * 2.4)); camLook.lerp(tLook, Math.min(1, dt * 2.4));
    camera.position.set(camPos.x + (reduced ? 0 : mx * 1.2), camPos.y + (reduced ? 0 : -my * .8), camPos.z); camera.lookAt(camLook);
    root.position.lerp(tRoot, Math.min(1, dt * 3)); const sc = root.scale.x + (tScale * (.88 + .12 * ease(fade)) - root.scale.x) * Math.min(1, dt * 6); root.scale.setScalar(sc);
    fade = Math.min(1, fade + dt * 1.6);
    renderer.render(scene, camera);
  }
  function loop() {
    if (!running) return; requestAnimationFrame(loop);
    const now = performance.now(); if (lite && now - lastDraw < 33) return;
    const real = lastDraw ? Math.min(.06, (now - lastDraw) / 1000) : .016; lastDraw = now;
    frame(real, now / 1000);
  }
  document.addEventListener('visibilitychange', () => { running = !document.hidden && !reduced; if (running) { lastDraw = 0; loop(); } });
  size(); setScene(0);
  if (reduced) { running = false; frame(.016, 1.0); } else loop();

  return {
    setScene, resize: size,
    setAmr: m => { amr.mode = m; if (reduced) frame(.016, 2); },
    setControl: open => { ctl.target = open ? 1 : 0; if (reduced) { ctl.open = ctl.target; frame(.016, 2); } },
    setModule: i => { mods.sel = i; if (reduced) frame(.016, 2); },
    setLayer: i => { lay.sel = i; if (reduced) frame(.016, 2); },
    setCalc: (a, b) => { calc.a = Math.max(0, Math.min(1, a)); calc.b = Math.max(0, Math.min(1, b)); if (reduced) frame(.016, 2); },
    count: scenes.length
  };
}
