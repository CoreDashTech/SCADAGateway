/* ฉาก 3 มิติ CoreDash Farm — คันนา 60 ม. + สระ + สถานีสูบโซลาร์ + ถังยกสูง + วาล์ว 4 โซน
   หน่วยเป็นเมตร แกน x = ตามคันนา (ตะวันออก = +x), z = ใต้ (+z), y = สูง
   ใช้ค่าจาก Sim.S (ตัวจำลองที่ใช้ตรรกะเดียวกับโค้ดควบคุม ESP32) ทุกอย่างที่เห็นเคลื่อนไหวตามค่าเหล่านั้น */
const Farm3D = (function () {
  const canvas = document.getElementById('c3d');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    return { disabled: true, update() {}, render() {}, view() {}, setLabels() {}, setCone() {}, walk() {}, cctvOn() {}, onPick: null };
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 2, 0.3, 900);
  const controls = new THREE.OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI / 2 - 0.03; controls.minDistance = 3; controls.maxDistance = 90;

  const U = { uT: { value: 0 }, uWind: { value: 1 } };
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rr = (a, b) => a + (b - a) * rnd();
  const TAU = Math.PI * 2;

  /* ---------- วัสดุ ---------- */
  function M(c, o) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.9, metalness: 0 }, o || {})); }
  // ทำให้วัสดุโยกตามลม (mode 0: ตามความสูง y, mode 1: ตามระยะจากโคน)
  function sway(mat, amp, mode) {
    mat.onBeforeCompile = function (sh) {
      sh.uniforms.uT = U.uT; sh.uniforms.uWind = U.uWind; sh.uniforms.uAmp = { value: amp };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uT;uniform float uWind;uniform float uAmp;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float ph=modelMatrix[3].x*0.7+modelMatrix[3].z*0.5;
          #ifdef USE_INSTANCING
          ph+=instanceMatrix[3].x*0.7+instanceMatrix[3].z*0.5;
          #endif
          float hh=${mode ? 'length(position.xyz)' : 'max(position.y,0.0)'};
          float w1=sin(uT*1.7+ph)*0.6+sin(uT*3.1+ph*1.7)*0.25;
          transformed.x+=w1*hh*hh*uAmp*uWind;
          transformed.z+=cos(uT*1.3+ph)*0.4*hh*hh*uAmp*uWind;`);
    };
    mat.customProgramCacheKey = () => 'sw' + amp + '_' + mode;
    return mat;
  }
  function VC(o) { return M(0xffffff, Object.assign({ vertexColors: true, side: THREE.DoubleSide }, o || {})); }

  /* ---------- พื้นผิวจากแคนวาส ---------- */
  function canv(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
  function tex(c, rx, ry) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rx) t.repeat.set(rx, ry); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; }
  const soilTex = tex(canv(512, 512, (g, w, h) => {
    g.fillStyle = '#86653f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) { const l = 30 + Math.random() * 40; g.fillStyle = `hsla(${24 + Math.random() * 12},${35 + Math.random() * 20}%,${l}%,${0.25 + Math.random() * 0.4})`; const s = 1 + Math.random() * 5; g.fillRect(Math.random() * w, Math.random() * h, s, s * (0.5 + Math.random())); }
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(210,195,165,${0.4 + Math.random() * 0.4})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2, Math.random() * 3, 0, TAU); g.fill(); }
  }), 6, 1);
  const strawTex = tex(canv(512, 128, (g, w, h) => {
    g.fillStyle = '#c9ad66'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { g.strokeStyle = `hsla(${38 + Math.random() * 12},${45 + Math.random() * 25}%,${48 + Math.random() * 28}%,${0.5 + Math.random() * 0.4})`; g.lineWidth = 1 + Math.random() * 1.6; const x = Math.random() * w, y = Math.random() * h, a = Math.random() * Math.PI, l = 8 + Math.random() * 26; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    for (let i = 0; i < 180; i++) { g.fillStyle = 'rgba(80,55,30,.35)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  }), 7, 1);
  const groundTex = tex(canv(512, 512, (g, w, h) => {
    g.fillStyle = '#6f9a45'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) { g.fillStyle = `hsla(${78 + Math.random() * 30},${35 + Math.random() * 25}%,${28 + Math.random() * 28}%,${0.3 + Math.random() * 0.4})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 1 + Math.random() * 3); }
  }), 60, 60);
  const waterTex = tex(canv(256, 256, (g, w, h) => {
    g.fillStyle = '#3a8ea2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) { g.strokeStyle = `rgba(255,255,255,${0.05 + Math.random() * 0.14})`; g.lineWidth = 1 + Math.random(); const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 4, x + 30, y); g.stroke(); }
  }), 5, 4);
  const frondTex = tex(canv(256, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    g.lineWidth = 2.2;
    for (let x = 6; x < w - 4; x += 5) { const L = (h / 2 - 2) * (1 - Math.pow(x / w, 2.2) * 0.85); [-1, 1].forEach(s => { g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 7, h / 2 + s * L); g.stroke(); }); }
  }));
  const wifiTex = tex(canv(128, 128, (g) => {
    g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round';
    [26, 44, 62].forEach(r => { g.beginPath(); g.arc(64, 96, r, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); });
    g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 96, 7, 0, TAU); g.fill();
  }));
  const cloudTex = tex(canv(256, 128, (g, w, h) => {
    for (let i = 0; i < 26; i++) { const x = 40 + Math.random() * 176, y = 50 + Math.random() * 40, r = 14 + Math.random() * 30; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  }));

  /* ---------- ตัวช่วยรูปทรง ---------- */
  function tint(g, top, bot) {
    g.computeBoundingBox(); const bb = g.boundingBox, p = g.attributes.position, c = new Float32Array(p.count * 3), ct = new THREE.Color(top), cb = new THREE.Color(bot), tmp = new THREE.Color();
    const hgt = Math.max(0.0001, bb.max.y - bb.min.y);
    for (let i = 0; i < p.count; i++) { const t = (p.getY(i) - bb.min.y) / hgt; tmp.copy(cb).lerp(ct, t); c[i * 3] = tmp.r; c[i * 3 + 1] = tmp.g; c[i * 3 + 2] = tmp.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
  }
  function flat(g, col) { const n = g.attributes.position.count, c = new Float32Array(n * 3), k = new THREE.Color(col); for (let i = 0; i < n; i++) { c[i * 3] = k.r; c[i * 3 + 1] = k.g; c[i * 3 + 2] = k.b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
  function merge(list) {
    const P = [], N = [], C = [], U = [], I = []; let off = 0, hasUV = false;
    list.forEach(g => {
      if (!g.attributes.normal) g.computeVertexNormals();
      const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, uv = g.attributes.uv; if (uv) hasUV = true;
      for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); if (c) C.push(c.getX(i), c.getY(i), c.getZ(i)); else C.push(1, 1, 1); U.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0); }
      if (g.index) for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + off); else for (let i = 0; i < p.count; i++) I.push(i + off);
      off += p.count;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); if (hasUV) geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I); return geo;
  }
  function jitter(g, a) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453, r = k - Math.floor(k) - 0.5, d = 1 + r * a; p.setXYZ(i, x * d, y * d, z * d); }
    g.computeVertexNormals(); return g;
  }
  function xf(g, px, py, pz, ry, sx, sy, sz, rx, rz) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, 'YXZ'));
    m.compose(new THREE.Vector3(px || 0, py || 0, pz || 0), q, new THREE.Vector3(sx || 1, sy == null ? (sx || 1) : sy, sz == null ? (sx || 1) : sz)); g.applyMatrix4(m); return g;
  }
  // ใบเรียวเลื้อยโค้ง (ยืนขึ้น) แกนความยาวตาม +y แล้วโค้งไป +x
  function blade(h, w, segs, curve) {
    const pos = [], idx = [];
    for (let i = 0; i <= segs; i++) { const t = i / segs, y = t * h, x = curve * t * t * h, ww = w * (1 - Math.pow(t, 1.6) * 0.95) / 2; pos.push(x - ww, y, 0, x + ww, y, 0); }
    for (let i = 0; i < segs; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function clump(n, h, w, spread, curve, cTop, cBot, hv) {
    const list = [];
    for (let i = 0; i < n; i++) {
      const b = tint(blade(h * (1 - (hv || 0.3) * rnd()), w, 4, curve * (0.5 + rnd())), cTop, cBot), a = rnd() * TAU, r = rnd() * spread;
      list.push(xf(b, Math.cos(a) * r, 0, Math.sin(a) * r, rnd() * TAU, 1, 1, 1, 0, (rnd() - 0.5) * 0.5));
    }
    return merge(list);
  }
  // ใบกล้วย/ทางมะพร้าว: แผ่นยาวตาม +x ออกจากโคน โค้งขึ้นแล้วตกลง
  function leaf(L, W, up, droop, segX, taper) {
    const g = new THREE.PlaneGeometry(L, W, segX || 10, 2); g.rotateX(-Math.PI / 2); g.translate(L / 2, 0, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / L, z = p.getZ(i); const f = taper ? Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.96 + 0.02)), 0.55) : 1; p.setZ(i, z * f); p.setY(i, up * u - droop * u * u); }
    g.computeVertexNormals(); return g;
  }
  function tube(pts, r, mt, seg, rad) {
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), false, 'catmullrom', 0.08);
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, seg || pts.length * 6, r, rad || 6, false), mt); m.castShadow = true; return m;
  }

  /* ---------- พื้นผิวใบไม้ เปลือกไม้ วาดเอง + ชุดสร้างเรือนยอดแบบการ์ดใบ ---------- */
  function leafCanvas(kind) {
    return canv(256, 256, (g, w, h) => {
      const small = kind === 'small', N = small ? 130 : 75;
      for (let i = 0; i < N; i++) {
        const x = w * 0.12 + Math.random() * w * 0.76, y = h * 0.12 + Math.random() * h * 0.76, a = Math.random() * TAU;
        const L = (small ? 22 : 46) + Math.random() * (small ? 12 : 24), W = L * (small ? 0.46 : 0.3);
        g.save(); g.translate(x, y); g.rotate(a);
        const gr = g.createLinearGradient(0, 0, 0, -L), l = 30 + Math.random() * 16;
        gr.addColorStop(0, `hsl(${100 + Math.random() * 20},50%,${l - 8}%)`); gr.addColorStop(1, `hsl(${88 + Math.random() * 28},58%,${l + 14}%)`);
        g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(W, -L * 0.45, 0, -L); g.quadraticCurveTo(-W, -L * 0.45, 0, 0); g.fill();
        g.strokeStyle = 'rgba(20,50,12,.4)'; g.lineWidth = 0.9; g.stroke();
        g.strokeStyle = 'rgba(235,245,190,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * 0.92); g.stroke();
        g.restore();
      }
    });
  }
  const leafTexBroad = tex(leafCanvas('broad')), leafTexSmall = tex(leafCanvas('small'));
  const bananaLeafTex = tex(canv(512, 160, (g, w, h) => {
    const hw = x => h * 0.47 * Math.pow(Math.sin(Math.PI * (0.03 + 0.94 * x)), 0.6);
    g.beginPath(); g.moveTo(0, h / 2); for (let x = 0; x <= w; x += 4) g.lineTo(x, h / 2 - hw(x / w)); for (let x = w; x >= 0; x -= 4) g.lineTo(x, h / 2 + hw(x / w)); g.closePath();
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#4d9a35'); gr.addColorStop(0.6, '#6db648'); gr.addColorStop(1, '#8cc65a'); g.fillStyle = gr; g.fill();
    g.save(); g.clip();
    for (let x = 8; x < w - 10; x += 7) { g.strokeStyle = `rgba(${200 + Math.random() * 30},235,150,.28)`; g.lineWidth = 1.1; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 38, h / 2 + s * hw((x + 38) / w) * 1.05); g.stroke(); }); }
    g.restore();
    g.strokeStyle = '#c9de7a'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w * 0.97, h / 2); g.stroke();
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 16; i++) { const x = 30 + Math.random() * (w - 70), s = Math.random() < 0.5 ? -1 : 1, e = h / 2 + s * hw(x / w); g.beginPath(); g.moveTo(x, e); g.lineTo(x + 6, e - s * (10 + Math.random() * 22)); g.lineTo(x + 22, e + s * 2); g.closePath(); g.fill(); }
  }));
  const palmFrondTex = tex(canv(512, 128, (g, w, h) => {
    for (let x = 14; x < w - 6; x += 4.2) {
      const u = x / w, L = (h / 2 - 3) * (1 - Math.pow(u, 2.3) * 0.8);
      [-1, 1].forEach(s => { const gr = g.createLinearGradient(x, h / 2, x + 22, h / 2 + s * L); gr.addColorStop(0, '#3f7a2c'); gr.addColorStop(1, '#6fae45'); g.strokeStyle = gr; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, h / 2); g.quadraticCurveTo(x + 10, h / 2 + s * L * 0.55, x + 24, h / 2 + s * L); g.stroke(); });
    }
    g.strokeStyle = '#8a9a3e'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
  }));
  const papayaLeafTex = tex(canv(256, 256, (g, w, h) => {
    g.translate(w / 2, h / 2);
    for (let k = 0; k < 9; k++) { g.save(); g.rotate(k / 9 * TAU); const gr = g.createLinearGradient(0, 0, 0, -118); gr.addColorStop(0, '#3f8a35'); gr.addColorStop(1, '#78b84c'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(26, -30, 30, -80, 0, -120); g.bezierCurveTo(-30, -80, -26, -30, 0, 0); g.fill(); g.strokeStyle = 'rgba(220,240,160,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -108); g.stroke(); g.restore(); }
    g.fillStyle = '#3f8a35'; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.fill();
  }));
  const barkTex = tex(canv(128, 256, (g, w, h) => {
    g.fillStyle = '#6b5b49'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { const x = Math.random() * w, l = 20 + Math.random() * 80, y = Math.random() * h; g.strokeStyle = `hsla(${25 + Math.random() * 10},${12 + Math.random() * 12}%,${22 + Math.random() * 28}%,${0.4 + Math.random() * 0.4})`; g.lineWidth = 1 + Math.random() * 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 4, y + l); g.stroke(); }
  }), 2, 3);
  const ringTex = tex(canv(128, 64, (g, w, h) => {
    g.fillStyle = '#9a8a72'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, 'rgba(60,45,30,.0)'); gr.addColorStop(0.7, 'rgba(60,45,30,.12)'); gr.addColorStop(1, 'rgba(50,38,25,.55)'); g.fillStyle = gr; g.fillRect(x, 0, 16, h); }
    for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${90 + Math.random() * 60},${80 + Math.random() * 50},${60 + Math.random() * 40},.25)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  }));
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 1 });
  function foliageMat(map, amp) {
    const m = new THREE.MeshStandardMaterial({ map, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.78 });
    sway(m, amp, 0); const prev = m.onBeforeCompile;
    m.onBeforeCompile = function (sh) { prev(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = 1.0;')); };
    m.customProgramCacheKey = () => 'fol' + amp; return m;
  }
  function depthFor(map) { return new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.5 }); }
  // เรือนยอดจากการ์ดใบจำนวนมาก (ทิศแสงคิดจากกึ่งกลางเรือนยอด ให้มีมิติแบบก้อนใบ)
  function crownGeo(o) {
    const list = [], cTop = new THREE.Color(o.top), cBot = new THREE.Color(o.bot), cc = new THREE.Color();
    for (let i = 0; i < o.n; i++) {
      let dx, dy, dz, l; do { dx = rnd() * 2 - 1; dy = rnd() * 2 - 1; dz = rnd() * 2 - 1; l = dx * dx + dy * dy + dz * dz; } while (l > 1 || l < 0.05);
      const nl = Math.sqrt(l); dx /= nl; dy /= nl; dz /= nl; const rad = 0.5 + 0.5 * rnd();
      const p = [o.c[0] + dx * o.r[0] * rad, o.c[1] + dy * o.r[1] * rad, o.c[2] + dz * o.r[2] * rad], s = o.size * rr(0.8, 1.35), g = new THREE.PlaneGeometry(s, s);
      g.rotateX(rnd() * Math.PI); g.rotateY(rnd() * TAU); g.rotateZ(rnd() * TAU); g.translate(p[0], p[1], p[2]);
      let nx = dx / o.r[0], ny = dy / o.r[1], nz = dz / o.r[2]; const nn = Math.hypot(nx, ny, nz) || 1; nx /= nn; ny /= nn; nz /= nn;
      const nrm = new Float32Array(12), col = new Float32Array(12), t = Math.max(0, Math.min(1, (dy * rad + 1) / 2)), v = 0.8 + 0.3 * rnd(); cc.copy(cBot).lerp(cTop, t);
      for (let k = 0; k < 4; k++) { nrm[k * 3] = nx; nrm[k * 3 + 1] = ny; nrm[k * 3 + 2] = nz; col[k * 3] = cc.r * v; col[k * 3 + 1] = cc.g * v; col[k * 3 + 2] = cc.b * v; }
      g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); list.push(g);
    }
    return merge(list);
  }
  function trunkGeo(h, r0, r1, branches) {
    const list = [new THREE.CylinderGeometry(r1, r0, h, 10)]; list[0].translate(0, h / 2, 0);
    for (let i = 0; i < (branches || 0); i++) { const a = rnd() * TAU, y = h * rr(0.5, 0.85), len = rr(0.8, 1.6) * (h / 6), g = new THREE.CylinderGeometry(r1 * 0.5, r1 * 0.9, len, 6); g.translate(0, len / 2, 0); list.push(xf(g, 0, y, 0, a, 1, 1, 1, 0, -rr(0.6, 1.0))); }
    return merge(list);
  }

  /* ---------- แสง ท้องฟ้า หมอก ---------- */
  const hemi = new THREE.HemisphereLight(0xcfe8ff, 0x6b5a3a, 0.6); scene.add(hemi);
  const sunL = new THREE.DirectionalLight(0xfff0d0, 1.2); sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048);
  Object.assign(sunL.shadow.camera, { left: -48, right: 48, top: 30, bottom: -30, near: 1, far: 260 }); sunL.shadow.bias = -0.0007; sunL.shadow.normalBias = 0.04;
  scene.add(sunL); scene.add(sunL.target);
  scene.fog = new THREE.Fog(0xcfe6f5, 80, 380);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x5f9be0) }, hor: { value: new THREE.Color(0xcfe6f5) } },
    vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top;uniform vec3 hor;varying vec3 vP;void main(){float t=pow(clamp(vP.y,0.,1.),.55);gl_FragColor=vec4(mix(hor,top,t),1.);}'
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 12), skyMat); scene.add(sky);
  const clouds = [];
  for (let i = 0; i < 9; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.8, depthWrite: false, fog: false }));
    s.scale.set(120 + rnd() * 80, 50 + rnd() * 25, 1); s.position.set(rr(-300, 300), rr(70, 130), rr(-300, 100)); scene.add(s); clouds.push(s);
  }
  const stars = (function () {
    const n = 500, p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = rnd() * TAU, e = Math.acos(rnd()) * 0.9 + 0.1, r = 560; p[i * 3] = Math.cos(a) * Math.sin(e) * r; p[i * 3 + 1] = Math.cos(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.sin(e) * r; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const pt = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); scene.add(pt); return pt;
  })();

  /* ---------- พื้น นา คูน้ำ ---------- */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const riceMat = sway(VC({ roughness: 0.85 }), 1.1, 0);
  const riceGeo = (function () { const g = tint(blade(0.7, 0.05, 3, 0.35), 0xb5d36a, 0x3f7f2e); const b2 = tint(blade(0.56, 0.05, 3, -0.3), 0xa5c85e, 0x3a7a2b); xf(b2, 0.03, 0, 0.03, 1.9, 1, 1, 1); const b3 = tint(blade(0.62, 0.05, 3, 0.3), 0xb9d870, 0x417f30); xf(b3, -0.03, 0, 0.02, 3.8, 1, 1, 1); return merge([g, b2, b3]); })();
  function riceField(x0, x1, z0, z1, n) {
    const im = new THREE.InstancedMesh(riceGeo, riceMat, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    let k = 0; const nx = Math.floor((x1 - x0) / 0.26), nz = Math.floor((z1 - z0) / 0.3), step = Math.max(1, Math.ceil(nx * nz / n));
    for (let i = 0; i < nx && k < n; i++) for (let j = 0; j < nz && k < n; j++) {
      if (((i * 7 + j * 13) % step) !== 0) continue;
      e.set(0, rnd() * TAU, 0); q.setFromEuler(e); const s = 0.85 + rnd() * 0.4;
      m.compose(new THREE.Vector3(x0 + i * 0.26 + rnd() * 0.1, 0, z0 + j * 0.3 + rnd() * 0.12), q, new THREE.Vector3(s, s * (0.9 + rnd() * 0.3), s)); im.setMatrixAt(k++, m);
    }
    im.count = k; im.instanceMatrix.needsUpdate = true; scene.add(im);
  }
  [[-3, -60], [3, 60]].forEach(([a, b]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(190, 57), new THREE.MeshStandardMaterial({ color: 0x4d8a33, roughness: 1 })); p.rotation.x = -Math.PI / 2; p.position.set(-2, 0.012, (a + b) / 2); p.receiveShadow = true; scene.add(p); });
  riceField(-36, 32, -12, -4.3, 12000); riceField(-12, 32, 4.3, 12, 7000);
  const ditchTex = waterTex.clone(); ditchTex.needsUpdate = true; ditchTex.repeat.set(30, 1);
  const ditchMat = new THREE.MeshStandardMaterial({ map: ditchTex, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.92 });
  const ditch = new THREE.Mesh(new THREE.PlaneGeometry(52, 0.9), ditchMat); ditch.rotation.x = -Math.PI / 2; ditch.position.set(-3, 0.03, -3.45); scene.add(ditch);
  const ditch2 = new THREE.Mesh(new THREE.PlaneGeometry(40, 0.9), ditchMat); ditch2.rotation.x = -Math.PI / 2; ditch2.position.set(3, 0.03, 3.45); scene.add(ditch2);

  /* ---------- คันนา (ยกใหม่ สูงกว่าคันเดิม) ---------- */
  const BX0 = -28, BX1 = 22, BH = 0.9, BT = 1.2, BS = 1.6, BW = BT + BH * BS; // ฐานครึ่งกว้าง 2.64 ม.
  const bundSoil = soilTex.clone(); bundSoil.needsUpdate = true; bundSoil.repeat.set(1, 1);
  const bundMat = new THREE.MeshStandardMaterial({ map: bundSoil, vertexColors: true, roughness: 1, side: THREE.DoubleSide });
  (function bund() {
    const prof = [[-BW, 0], [-BT, BH], [BT, BH], [BW, 0]], pos = [], uv = [], idx = [], col = [], dark = new THREE.Color(0x7a5a3a), lite = new THREE.Color(0x9c7a52);
    prof.forEach(([z, y], i) => { [BX0, BX1].forEach(x => { pos.push(x, y, z); uv.push(x / 3, i * 0.5); const c = (i === 0 || i === 3) ? dark : lite; col.push(c.r, c.g, c.b); }); });
    for (let i = 0; i < 3; i++) { const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, bundMat); m.receiveShadow = true; m.castShadow = true; scene.add(m);
    [BX0, BX1].forEach(x => { const sh = new THREE.Shape(); sh.moveTo(-BW, 0); sh.lineTo(-BT, BH); sh.lineTo(BT, BH); sh.lineTo(BW, 0); const cg = new THREE.ShapeGeometry(sh); cg.rotateY(-Math.PI / 2); cg.translate(x, 0, 0); const cm = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 1, side: THREE.DoubleSide })); scene.add(cm); });
    const pad = new THREE.Mesh(new THREE.BoxGeometry(6.6, BH, 5.6), new THREE.MeshStandardMaterial({ map: bundSoil, color: 0xb59a74, roughness: 1 })); pad.position.set(-25.7, BH / 2, 0); pad.receiveShadow = true; pad.castShadow = true; scene.add(pad);
  })();
  const ZX = [-22, -11, 0, 11], ZL = 11, zoneCx = z => ZX[z] + ZL / 2;
  const strawMats = [], zonePatch = [];
  for (let z = 0; z < 4; z++) strawMats.push(new THREE.MeshStandardMaterial({ color: 0x2a190c, roughness: 1, transparent: true, opacity: 0.05, depthWrite: false }));

  /* ---------- ยางนา ---------- */
  const yangs = [], yangLeaf = foliageMat(leafTexBroad, 0.0035), yangDepth = depthFor(leafTexBroad);
  for (let i = 0; i < 9; i++) {
    const x = -19.6 + i * 4.7 + rr(-0.3, 0.3), H = rr(7, 9.2), g = new THREE.Group();
    const tr = new THREE.Mesh(trunkGeo(H * 0.86, 0.24, 0.1, 5), barkMat); tr.castShadow = true; g.add(tr);
    const cr = new THREE.Mesh(crownGeo({ c: [0, H * 0.76, 0], r: [H * 0.2, H * 0.28, H * 0.2], n: 90, size: 1.35, top: 0xe4f6c8, bot: 0x7d9c68 }), yangLeaf); cr.castShadow = true; cr.customDepthMaterial = yangDepth; g.add(cr);
    g.position.set(x, BH, -1.05 + rr(-0.08, 0.08)); scene.add(g); yangs.push(g);
  }

  /* ---------- ชุดสร้างพืช ---------- */
  function inst(geo, mat, pts, shadow) {
    const im = new THREE.InstancedMesh(geo, mat, pts.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    pts.forEach((p, i) => { e.set(0, p.ry != null ? p.ry : rnd() * TAU, 0); q.setFromEuler(e); const s = p.s || 1; m.compose(new THREE.Vector3(p.x, p.y, p.z), q, new THREE.Vector3(s, s * (p.sy || 1), s)); im.setMatrixAt(i, m); });
    im.castShadow = !!shadow; scene.add(im); return im;
  }
  const lemGeo = clump(18, 1.25, 0.05, 0.1, 0.55, 0xc4da72, 0x5f8f35);
  const vetGeo = clump(30, 1.15, 0.035, 0.14, 0.28, 0xa9c96a, 0x4e7e30, 0.35);
  const gingGeo = (function () { const list = []; for (let i = 0; i < 7; i++) { const b = tint(blade(0.85 * (0.7 + 0.3 * rnd()), 0.2, 5, 0.45), 0x71b84a, 0x3d7d2c), a = rnd() * TAU, r = rnd() * 0.15; list.push(xf(b, Math.cos(a) * r, 0, Math.sin(a) * r, rnd() * TAU, 1, 1, 1, 0, rr(-0.35, 0.35))); } return merge(list); })();
  const shaGeo = (function () { const list = []; for (let i = 0; i < 11; i++) { const g = jitter(new THREE.IcosahedronGeometry(1, 1), 0.5); const a = rnd() * TAU, r = rnd() * 0.32, y = rr(0.35, 1.45); tint(g, 0xb4d862, 0x6a9c38); list.push(xf(g, Math.cos(a) * r, y, Math.sin(a) * r, rnd() * TAU, rr(0.2, 0.36), rr(0.16, 0.26), rr(0.2, 0.36))); } list.push(flat(xf(new THREE.CylinderGeometry(0.02, 0.035, 1.2, 5), 0, 0.6, 0), 0x6f5a3a)); return merge(list); })();
  function moringa() {
    const list = [], Ht = rr(4.0, 5.0);
    list.push(flat(xf(new THREE.CylinderGeometry(0.035, 0.075, Ht, 6), 0, Ht / 2, 0), 0x9a8567));
    for (let b = 0; b < 7; b++) {
      const y = Ht * (0.45 + b * 0.075), a = rnd() * TAU, len = rr(0.8, 1.5), e = [Math.cos(a) * len, y + len * 0.5, Math.sin(a) * len];
      const dir = new THREE.Vector3(e[0], len * 0.5, e[2]).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const br2 = flat(new THREE.CylinderGeometry(0.01, 0.022, len, 4), 0x9a8567); br2.translate(0, len / 2, 0); br2.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q)); br2.translate(0, y, 0); list.push(br2);
      for (let k = 0; k < 4; k++) { const fo = tint(jitter(new THREE.IcosahedronGeometry(1, 0), 0.4), 0xc2dd80, 0x7fb04a); list.push(xf(fo, e[0] * rr(0.5, 1.05), e[1] + rr(-0.1, 0.25), e[2] * rr(0.5, 1.05), rnd() * TAU, rr(0.2, 0.34), rr(0.1, 0.16), rr(0.2, 0.34))); }
      if (rnd() > 0.35) for (let p = 0; p < 2; p++) { const pl = rr(0.35, 0.55), pd = flat(new THREE.CylinderGeometry(0.012, 0.016, pl, 5), 0x5d8f35); list.push(xf(pd, e[0] * rr(0.6, 0.95) + rr(-0.05, 0.05), e[1] - pl / 2 - 0.05, e[2] * rr(0.6, 0.95) + rr(-0.05, 0.05), 0, 1, 1, 1, rr(-0.15, 0.15), rr(-0.15, 0.15))); }
    }
    return merge(list);
  }
  const moGeos = [moringa(), moringa(), moringa()];
  function papayaParts() {
    const solid = [], leaves = [], H = rr(1.7, 2.2);
    solid.push(flat(xf(new THREE.CylinderGeometry(0.05, 0.085, H, 7), 0, H / 2, 0), 0x9bb36a));
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU + rr(-0.15, 0.15), L = rr(0.75, 1.0), pet = flat(new THREE.CylinderGeometry(0.01, 0.018, L, 4), 0x8fb058); pet.translate(0, L / 2, 0); xf(pet, 0, H, 0, a, 1, 1, 1, 0, -1.05); solid.push(pet);
      const ex = Math.cos(a) * Math.sin(1.05) * L, ez = -Math.sin(a) * Math.sin(1.05) * L, ey = H + Math.cos(1.05) * L, lf = new THREE.CircleGeometry(rr(0.42, 0.55), 18); lf.rotateX(-Math.PI / 2); flat(lf, 0xffffff); leaves.push(xf(lf, ex, ey, ez, a, 1, 1, 1, rr(-0.2, 0.1), rr(-0.25, 0.15)));
    }
    for (let k = 0; k < 5; k++) { const f = flat(new THREE.SphereGeometry(0.1, 8, 6), k % 2 ? 0xd9a441 : 0x9ab85a); solid.push(xf(f, Math.cos(k * 1.3) * 0.13, H - 0.12 - rnd() * 0.1, Math.sin(k * 1.3) * 0.13, 0, 1, 1.5, 1)); }
    return { solid: merge(solid), leaves: merge(leaves) };
  }
  function fruitParts(h, top, bot, fruitCol, nf) {
    const th = h * 0.42, solid = [trunkGeo(th, 0.09, 0.05, 3)];
    for (let i = 0; i < nf; i++) { const a = rnd() * TAU, r = h * 0.28 + rnd() * 0.1, f = flat(new THREE.SphereGeometry(0.055, 6, 5), fruitCol); solid.push(xf(f, Math.cos(a) * r, th + rr(0, 0.5) * h * 0.55, Math.sin(a) * r)); }
    return { solid: merge(solid), leaves: crownGeo({ c: [0, th + h * 0.3, 0], r: [h * 0.4, h * 0.3, h * 0.4], n: Math.round(26 + h * 12), size: h * 0.42, top, bot }) };
  }
  const chiliGeo = (function () {
    const list = [];
    for (let i = 0; i < 5; i++) { const a = rnd() * TAU, r = rnd() * 0.12, g = tint(jitter(new THREE.IcosahedronGeometry(1, 1), 0.35), 0x5fa83a, 0x2f6e2a); list.push(xf(g, Math.cos(a) * r, 0.22 + rnd() * 0.25, Math.sin(a) * r, rnd() * TAU, 0.15, 0.12, 0.15)); }
    list.push(flat(xf(new THREE.CylinderGeometry(0.012, 0.02, 0.45, 5), 0, 0.22, 0), 0x6f7f3a));
    for (let i = 0; i < 9; i++) { const a = rnd() * TAU, r = 0.1 + rnd() * 0.12, f = flat(new THREE.CylinderGeometry(0.008, 0.018, 0.11, 5), 0xd8261c); list.push(xf(f, Math.cos(a) * r, 0.2 + rnd() * 0.3, Math.sin(a) * r, a, 1, 1, 1, 0, rr(-0.3, 0.3))); }
    return merge(list);
  })();
  const eggGeo = (function () {
    const list = []; list.push(flat(xf(new THREE.CylinderGeometry(0.014, 0.022, 0.55, 5), 0, 0.27, 0), 0x6f7f3a));
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, y = 0.15 + rnd() * 0.45, lf = flat(new THREE.CircleGeometry(rr(0.13, 0.19), 8), i % 3 ? 0x4a8a3a : 0x3f7a3a); lf.rotateX(-Math.PI / 2); list.push(xf(lf, Math.cos(a) * 0.13, y, Math.sin(a) * 0.13, a, 1.3, 1, 1, rr(-0.5, 0.2), rr(-0.4, 0.2))); }
    for (let i = 0; i < 3; i++) { const a = i * 2.1, f = flat(new THREE.SphereGeometry(0.05, 8, 6), 0x4b1f5e); list.push(xf(f, Math.cos(a) * 0.1, 0.2 + i * 0.07, Math.sin(a) * 0.1, 0, 1, 2.2, 1)); }
    return merge(list);
  })();
  const bnLeafMat = new THREE.MeshStandardMaterial({ map: bananaLeafTex, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 }); sway(bnLeafMat, 0.09, 1);
  const bnDepth = depthFor(bananaLeafTex), bnStemMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
  function bananaPlant(Hs, nl) {
    const stem = [flat(xf(new THREE.CylinderGeometry(0.1, 0.17, Hs, 9), 0, Hs / 2, 0), 0xa9bf74)], leaves = [];
    for (let i = 0; i < nl; i++) { const L = rr(2.2, 2.8), lf = flat(leaf(L, 0.9, rr(0.9, 1.4), rr(1.2, 1.9), 10, true), 0xffffff); leaves.push(xf(lf, 0, Hs - 0.05, 0, (i / nl) * TAU + rr(-0.3, 0.3), 1, 1, 1)); }
    return { stem, leaves };
  }
  const bunchGeo = (function () { const len = 0.7, list = []; list.push(flat(xf(new THREE.CylinderGeometry(0.02, 0.03, len, 5), 0, -len / 2, 0), 0x7a8a3a));
    for (let h = 0; h < 8; h++) { const y = -0.1 - h * (len - 0.2) / 8; for (let f = 0; f < 8; f++) { const a = (f / 8) * TAU + h * 0.5, gg = flat(new THREE.CylinderGeometry(0.022, 0.03, 0.2, 5), h < 3 ? 0xb9cf5a : 0xa5c24a); xf(gg, Math.cos(a) * 0.09, y, Math.sin(a) * 0.09, a, 1, 1, 1, 0, 0.9); list.push(gg); } }
    list.push(flat(xf(new THREE.SphereGeometry(0.07, 8, 6), 0, -len - 0.05, 0, 0, 0.8, 1.6, 0.8), 0x6b2a4c)); return merge(list); })();
  const bunchMat = M(0xffffff, { vertexColors: true, roughness: 0.6 });
  function addBanana(x, z, n, y0) {
    const g = new THREE.Group(); g.position.set(x, y0 == null ? BH : y0, z);
    for (let k = 0; k < n; k++) {
      const Hs = k === 0 ? rr(2.1, 2.5) : rr(0.8, 1.7), pl = bananaPlant(Hs, k === 0 ? 8 : 5), a = k / n * TAU + rr(0, 1), ry = rnd() * TAU;
      const px = Math.cos(a) * 0.34 * (k ? 1 : 0), pz = Math.sin(a) * 0.34 * (k ? 1 : 0);
      const ms = new THREE.Mesh(merge(pl.stem), bnStemMat); ms.position.set(px, 0, pz); ms.rotation.y = ry; ms.castShadow = true; g.add(ms);
      const ml = new THREE.Mesh(merge(pl.leaves), bnLeafMat); ml.position.set(px, 0, pz); ml.rotation.y = ry; ml.castShadow = true; ml.customDepthMaterial = bnDepth; g.add(ml);
      if (k === 0) { const b = new THREE.Mesh(bunchGeo, bunchMat); b.position.set(Math.cos(ry) * 0.2, Hs - 0.25, -Math.sin(ry) * 0.2); b.rotation.y = rnd() * TAU; b.rotation.z = 0.12; b.castShadow = true; g.add(b); }
    }
    scene.add(g);
  }

  /* ---------- ท่อหลัก ท่อย่อยน้ำหยด เซนเซอร์ ---------- */
  const pipeM = M(0x15181b, { roughness: 0.55 }), pipeBlue = M(0x2f7fc4, { roughness: 0.5 });
  const MAIN_Y = BH + 0.04, zoneEm = [[], [], [], []], zoneWet = [[], [], [], []], sprinklers = [[], [], [], []], dripGeos = [];
  const PL = { banana: [], papaya: [], mango: [], guava: [], lime: [], chili: [], egg: [], lemon: [], gal: [], sha: [], moringa: [] }, firstPos = {};
  let brCount = 0;
  function plantAt(type, x, zz, noBranch) {
    const z = zz * 0.62, zone = Math.max(0, Math.min(3, Math.floor((x - ZX[0]) / ZL)));
    PL[type].push({ x, z, zone }); if (!firstPos[type]) firstPos[type] = [x, z];
    if (!noBranch) {
      const len = Math.abs(z) * 0.85, g = new THREE.CylinderGeometry(0.011, 0.011, len, 5); g.rotateX(Math.PI / 2); g.translate(x, BH + 0.03, Math.sign(z) * len / 2); dripGeos.push(g);
      const d = new THREE.CylinderGeometry(0.016, 0.016, 0.045, 6); d.translate(x, BH + 0.03, Math.sign(z) * len); dripGeos.push(d);
      zoneEm[zone].push([x, BH + 0.05, Math.sign(z) * len]);
    }
    const c = new THREE.CircleGeometry(type === 'lemon' || type === 'gal' ? 0.3 : 0.42, 14); c.rotateX(-Math.PI / 2); c.translate(x, BH + 0.008, z); zoneWet[zone].push(c);
  }
  // โซน 1: กล้วย + มะละกอ
  [[-20.5, 1], [-17.6, -1], [-14.8, 1], [-12.3, -1]].forEach(a => plantAt('banana', a[0], a[1]));
  [[-19.2, -1], [-16.2, 1], [-13.4, -1]].forEach(a => plantAt('papaya', a[0], a[1]));
  // โซน 2: มะม่วง ฝรั่ง มะนาว + พริก
  plantAt('mango', -9.6, 1); plantAt('guava', -7.0, -1); plantAt('lime', -4.6, 1); plantAt('lime', -2.7, -1); plantAt('guava', -1.7, 1);
  [[-8.5, -1], [-5.8, 1], [-3.6, -1]].forEach(a => plantAt('chili', a[0], a[1]));
  // โซน 3: ตะไคร้ ข่า/ขมิ้น พริก มะเขือ
  for (let k = 0, x = 0.8; x < 10.4; x += 1.3, k++) plantAt('lemon', x, -1, k % 2 === 1);
  for (let k = 0, x = 0.8; x < 5.2; x += 0.75, k++) plantAt('gal', x, 1, k % 3 !== 0);
  [6.2, 7.5, 8.8].forEach(x => plantAt('chili', x, 1)); [9.9, 10.7].forEach(x => plantAt('egg', x, 1));
  // โซน 4: กล้วย มะรุม มะเขือ พริก ชะอม
  [[12.6, -1], [15.8, 1], [19.2, -1]].forEach(a => plantAt('banana', a[0], a[1]));
  [[13.6, 1], [17.3, -1], [21, 1]].forEach(a => plantAt('moringa', a[0], a[1]));
  [[14.4, -1], [16.0, -1]].forEach(a => plantAt('egg', a[0], a[1])); [18.2, 19.6].forEach(x => plantAt('chili', x, 1));
  plantAt('sha', 11.8, 1); plantAt('sha', 20.8, -1);
  // สร้างวัตถุ
  PL.banana.forEach(p => addBanana(p.x, p.z, 3));
  const smallMat = sway(VC({ roughness: 0.8 }), 0.28, 0), treeMat = sway(VC({ roughness: 0.8 }), 0.05, 1);
  const P3 = (arr, y) => arr.map(p => ({ x: p.x, y: BH, z: p.z, s: rr(0.9, 1.15) }));
  const solidMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }); sway(solidMat, 0.02, 0);
  function pair(parts, pts, leafMat, depth) { inst(parts.solid, solidMat, pts, true); const b = inst(parts.leaves, leafMat, pts, true); if (depth) b.customDepthMaterial = depth; }
  const papayaLeafMat = new THREE.MeshStandardMaterial({ map: papayaLeafTex, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 }); sway(papayaLeafMat, 0.06, 1);
  const mangoMat = foliageMat(leafTexBroad, 0.02), smallLeafMat = foliageMat(leafTexSmall, 0.025);
  pair(papayaParts(), P3(PL.papaya), papayaLeafMat, depthFor(papayaLeafTex));
  pair(fruitParts(2.8, 0xdcf0c0, 0x6c8c58, 0xe3a537, 12), P3(PL.mango), mangoMat, depthFor(leafTexBroad));
  pair(fruitParts(2.1, 0xe8f6c8, 0x7b9a62, 0xcfe070, 10), P3(PL.guava), smallLeafMat, depthFor(leafTexSmall));
  pair(fruitParts(1.6, 0xd8f0b8, 0x6f9558, 0xb6d84a, 14), P3(PL.lime), smallLeafMat, depthFor(leafTexSmall));
  inst(chiliGeo, smallMat, P3(PL.chili).map(p => (p.s *= 1.2, p)), true);
  inst(eggGeo, smallMat, P3(PL.egg).map(p => (p.s *= 1.2, p)), true);
  inst(lemGeo, sway(VC({ roughness: 0.8 }), 0.55, 0), P3(PL.lemon), true);
  inst(gingGeo, sway(VC({ roughness: 0.8 }), 0.7, 0), P3(PL.gal), true);
  inst(shaGeo, sway(VC({ roughness: 0.75 }), 0.16, 1), P3(PL.sha), true);
  PL.moringa.forEach((p, i) => { const m = new THREE.Mesh(moGeos[i % 3], sway(VC({ roughness: 0.75 }), 0.045, 1)); m.position.set(p.x, BH, p.z); m.rotation.y = rnd() * TAU; m.castShadow = true; scene.add(m); });
  // หญ้าแฝกกันดินพัง ที่ไหล่และเชิงลาดทั้งสองข้าง
  const vetPts = [];
  for (let x = BX0 + 3; x < BX1 - 0.6; x += 0.45) [-1, 1].forEach(sd => [1.55, 2.2].forEach(az => { const zz = sd * (az + rr(-0.06, 0.06)); vetPts.push({ x: x + rr(-0.1, 0.1), y: Math.max(0, BH * (BW - Math.abs(zz)) / (BW - BT)) - 0.04, z: zz, s: rr(0.85, 1.25) }); }));
  inst(vetGeo, sway(VC({ roughness: 0.85 }), 0.6, 0), vetPts, false);
  // ท่อหลักและท่อน้ำหยด
  scene.add(tube([[-25.5, BH + 2.4, -0.57], [-25.5, BH + 2.0, -0.57], [-25.3, BH + 1.1, -0.3], [-24.4, MAIN_Y + 0.15, 0], [-23.2, MAIN_Y, 0]], 0.03, pipeM, 30, 8));
  const mainSeg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 44.6, 8), pipeM); mainSeg.rotation.z = Math.PI / 2; mainSeg.position.set(-0.9, MAIN_Y, 0); mainSeg.castShadow = true; scene.add(mainSeg);
  const dripMesh = new THREE.Mesh(merge(dripGeos), pipeM); dripMesh.castShadow = false; scene.add(dripMesh);
  for (let z = 0; z < 4; z++) {
    const m = new THREE.Mesh(merge(zoneWet[z]), strawMats[z]); m.renderOrder = 2; m.receiveShadow = true; scene.add(m); zonePatch.push(m);
    // หัวมินิสปริงเกลอร์ 2 หัว ต่อโซน
    [[zoneCx(z) - 2.2, 1], [zoneCx(z) + 2.2, -1]].forEach(([sx, sd]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 5), pipeM); post.position.set(sx, BH + 0.17, sd * 0.95); scene.add(post);
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.05, 8), M(0x2f7fc4)); head.position.set(sx, BH + 0.36, sd * 0.95); scene.add(head);
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.95, 5), pipeM); br.rotation.x = Math.PI / 2; br.position.set(sx, BH + 0.03, sd * 0.475); scene.add(br);
      sprinklers[z].push([sx, BH + 0.36, sd * 0.95]);
    });
  }
  const valveG = [], valveLed = [], valveMeshes = [];
  const ledOff = M(0x6a7279);
  for (let z = 0; z < 4; z++) {
    const g = new THREE.Group(); g.position.set(ZX[z] + 0.8, MAIN_Y, 0); scene.add(g); valveG.push(g);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.2), M(0xb8892b, { roughness: 0.35, metalness: 0.7 })); body.castShadow = true; g.add(body);
    const sol = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.14), M(0x1d2226, { roughness: 0.4, metalness: 0.4 })); sol.position.set(0, 0.2, 0); sol.castShadow = true; g.add(sol);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), ledOff.clone()); led.position.set(0, 0.36, 0); g.add(led); valveLed.push(led);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.2; hit.userData.zone = z; g.add(hit); valveMeshes.push(hit);
  }
  // เซนเซอร์ความชื้นดิน
  const sensors = [];
  for (let z = 0; z < 4; z++) {
    const g = new THREE.Group(); g.position.set(zoneCx(z) + 0.5, BH, 0.3); scene.add(g);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.014), M(0x2c6e49)); st.position.y = 0.0; g.add(st);
    const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.28, 8), M(0xb7bec4, { metalness: 0.6, roughness: 0.4 })); hd.position.y = 0.3; hd.castShadow = true; g.add(hd);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: wifiTex, color: 0x5ee6b0, transparent: true, depthWrite: false, fog: false, opacity: 0 })); sp.position.y = 0.75; sp.scale.set(0.55, 0.55, 1); g.add(sp);
    sensors.push({ g, sp });
  }

  /* ---------- สระ + ปั๊มโซลาร์ลอยน้ำ ---------- */
  const PC = { x: -27, z: 11.8, rx: 12, rz: 7.5 };
  const pondTex = waterTex.clone(); pondTex.needsUpdate = true;
  const waterU = { uT: U.uT, uTop: { value: new THREE.Color(0x5b9be6) }, uHor: { value: new THREE.Color(0xd2e8f6) }, uSun: { value: 1 }, uSunDir: { value: new THREE.Vector3(0.3, 0.8, 0.3) }, uDay: { value: 1 } };
  const pondMat = new THREE.ShaderMaterial({ uniforms: waterU, transparent: true,
    vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform float uT;uniform vec3 uTop;uniform vec3 uHor;uniform float uSun;uniform vec3 uSunDir;uniform float uDay;varying vec3 vW;
    void main(){vec3 V=normalize(cameraPosition-vW);vec2 p=vW.xz;
    float a=sin(p.x*1.3+uT*0.8)+sin(p.y*1.9-uT*0.6)+0.6*sin((p.x*0.7+p.y*1.1)*2.6+uT*1.4)+0.35*sin((p.x-p.y)*5.2+uT*2.1);
    float b=cos(p.x*1.6-uT*0.7)+cos(p.y*2.2+uT*0.9)+0.6*cos((p.x*1.2-p.y*0.8)*2.9-uT*1.2)+0.35*cos((p.x+p.y)*5.7-uT*1.8);
    vec3 N=normalize(vec3(a*0.035,1.0,b*0.035));float fr=pow(1.0-clamp(dot(N,V),0.0,1.0),3.0);
    vec3 deep=vec3(0.03,0.13,0.12)*(0.3+0.7*uDay);vec3 sh=vec3(0.07,0.22,0.18)*(0.3+0.7*uDay);
    vec3 skyc=mix(uHor,uTop,clamp(reflect(-V,N).y*1.4,0.0,1.0))*0.38*(0.25+0.75*uDay);
    vec3 col=mix(mix(deep,sh,0.5+0.4*sin(p.x*0.2+p.y*0.15)),skyc,clamp(0.1+0.85*fr,0.0,1.0));
    vec3 R=reflect(-uSunDir,N);float sp=pow(max(dot(R,V),0.0),140.0)*uSun;col+=vec3(1.0,0.93,0.78)*sp*1.2;
    gl_FragColor=vec4(col,0.97);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    }` });
  const pond = new THREE.Mesh(new THREE.CircleGeometry(1, 64), pondMat); pond.scale.set(PC.rx, PC.rz, 1); pond.rotation.x = -Math.PI / 2; pond.position.set(PC.x, 0.05, PC.z); pond.receiveShadow = true; scene.add(pond);
  const mud = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ color: 0x6d5236, roughness: 1 })); mud.scale.set(PC.rx + 1.6, PC.rz + 1.4, 1); mud.rotation.x = -Math.PI / 2; mud.position.set(PC.x, 0.02, PC.z); mud.receiveShadow = true; scene.add(mud);
  const bank = new THREE.Mesh(new THREE.RingGeometry(1.06, 1.16, 64), M(0x8b6a45)); bank.scale.set(PC.rx + 1.6, PC.rz + 1.4, 1); bank.rotation.x = -Math.PI / 2; bank.position.set(PC.x, 0.04, PC.z); scene.add(bank);
  const palmMat = new THREE.MeshStandardMaterial({ map: palmFrondTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75 }); sway(palmMat, 0.02, 1);
  const palmDepth = depthFor(palmFrondTex), frondGeo = leaf(3.8, 1.5, 1.5, 2.8, 12, true);
  ringTex.repeat.set(24, 1); const trunkRing = new THREE.MeshStandardMaterial({ map: ringTex, roughness: 1 });
  const pondTrees = [];
  function palm(x, z, H, lean) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([lean * t * t * 1.6, t * H, lean * 0.3 * t * t]); }
    g.add(tube(pts, 0.19, trunkRing, 20, 8));
    const top = new THREE.Group(); top.position.set(pts[8][0], pts[8][1], pts[8][2]); g.add(top);
    for (let i = 0; i < 16; i++) { const f = new THREE.Mesh(frondGeo, palmMat); f.rotation.y = i / 16 * TAU + rr(-0.12, 0.12); f.rotation.z = rr(-0.25, 0.2); f.scale.setScalar(rr(0.85, 1.3)); f.castShadow = true; f.customDepthMaterial = palmDepth; top.add(f); }
    for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), M(i % 3 ? 0x6d8a2a : 0x8a6a2a)); c.position.set(rr(-0.28, 0.28), -0.3, rr(-0.28, 0.28)); top.add(c); }
    scene.add(g); return g;
  }
  const bigLeaf = foliageMat(leafTexBroad, 0.004), bigDepth = depthFor(leafTexBroad);
  function bigTree(x, z, H) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const tr = new THREE.Mesh(trunkGeo(H * 0.55, 0.3, 0.12, 5), barkMat); tr.castShadow = true; g.add(tr);
    const cr = new THREE.Mesh(crownGeo({ c: [0, H * 0.72, 0], r: [H * 0.4, H * 0.27, H * 0.4], n: 120, size: 1.8, top: 0xdff2c4, bot: 0x6f9158 }), bigLeaf); cr.castShadow = true; cr.customDepthMaterial = bigDepth; g.add(cr);
    scene.add(g); return g;
  }
  const bambooLeaf = foliageMat(leafTexSmall, 0.006), bambooDepth = depthFor(leafTexSmall);
  function bamboo(x, z) {
    const solid = [], leaves = [];
    for (let i = 0; i < 14; i++) {
      const a = rnd() * TAU, r = rnd() * 0.9, h = rr(6, 9.5), t = rr(0.06, 0.16), culm = flat(new THREE.CylinderGeometry(0.03, 0.05, h, 6), 0x9aa84a); culm.translate(0, h / 2, 0); xf(culm, Math.cos(a) * r, 0, Math.sin(a) * r, a, 1, 1, 1, 0, -t); solid.push(culm);
      const tx = Math.cos(a) * r + Math.cos(a) * Math.sin(t) * h * 0.9, tz = Math.sin(a) * r - Math.sin(a) * Math.sin(t) * h * 0.9;
      leaves.push(crownGeo({ c: [tx, h * 0.86, tz], r: [1.0, 1.6, 1.0], n: 16, size: 0.6, top: 0xeaf4b8, bot: 0xa8c070 }));
    }
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const m1 = new THREE.Mesh(merge(solid), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); m1.castShadow = true; g.add(m1);
    const m2 = new THREE.Mesh(merge(leaves), bambooLeaf); m2.castShadow = true; m2.customDepthMaterial = bambooDepth; g.add(m2); scene.add(g);
  }
  // หญ้าและกกริมสระ
  (function pondEdge() {
    const vm = sway(VC({ roughness: 0.85 }), 0.6, 0), reedGeo = clump(16, 1.9, 0.03, 0.12, 0.2, 0xb8cf7a, 0x5e8a3a, 0.4), bank = [], reed = [];
    for (let i = 0; i < 170; i++) { const a = rnd() * TAU, f = 1.0 + rnd() * 0.25, x = PC.x + Math.cos(a) * (PC.rx + 1.6) * f, z = PC.z + Math.sin(a) * (PC.rz + 1.4) * f; if (z < 4.2) continue; bank.push({ x, y: 0.03, z, s: rr(0.9, 1.9) }); }
    for (let i = 0; i < 70; i++) { const a = rnd() * TAU, f = 0.84 + rnd() * 0.14, x = PC.x + Math.cos(a) * PC.rx * f, z = PC.z + Math.sin(a) * PC.rz * f; if (z < 5) continue; reed.push({ x, y: 0.0, z, s: rr(0.8, 1.4) }); }
    inst(vetGeo, vm, bank, false); inst(reedGeo, vm, reed, false);
  })();
  for (let k = 0; k < 10; k++) { const th = Math.PI * (-0.1 + 1.2 * k / 9), f = rr(1.3, 1.65); const p = palm(PC.x + Math.cos(th) * PC.rx * f, PC.z + Math.sin(th) * PC.rz * f, rr(8, 11), rr(-1, 1)); if (!pondTrees.length) pondTrees.push(p); }
  for (let k = 0; k < 5; k++) { const th = Math.PI * (-0.05 + 1.1 * (k + 0.5) / 5), f = rr(1.75, 2.05); bigTree(PC.x + Math.cos(th) * PC.rx * f, PC.z + Math.sin(th) * PC.rz * f, rr(7, 9)); }
  for (let k = 0; k < 5; k++) { const th = Math.PI * (0.15 + 0.7 * k / 4), f = 1.2; addBanana(PC.x + Math.cos(th) * PC.rx * f, PC.z + Math.sin(th) * PC.rz * f, 4, 0); }
  bamboo(PC.x - 17, PC.z + 4); bamboo(PC.x + 17, PC.z + 6);
  (function forest() {
    const tpl = []; for (let k = 0; k < 3; k++) { const H = rr(9, 14); tpl.push({ tr: trunkGeo(H * 0.7, 0.3, 0.12, 3), cr: crownGeo({ c: [0, H * 0.78, 0], r: [H * 0.3, H * 0.26, H * 0.3], n: 70, size: 2.2, top: 0xdcefc0, bot: 0x6f8f58 }) }); }
    const fm = foliageMat(leafTexBroad, 0.001), per = 70, mtx2 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
    tpl.forEach(t => {
      const it = new THREE.InstancedMesh(t.tr, barkMat, per), ic = new THREE.InstancedMesh(t.cr, fm, per);
      for (let i = 0; i < per; i++) { const a = rnd() * TAU, r = 58 + rnd() * 120, s = rr(0.8, 1.6); e.set(0, rnd() * TAU, 0); q.setFromEuler(e); mtx2.compose(new THREE.Vector3(-5 + Math.cos(a) * r * 1.35, 0, Math.sin(a) * r), q, new THREE.Vector3(s, s, s)); it.setMatrixAt(i, mtx2); ic.setMatrixAt(i, mtx2); const v = rr(0.7, 1.0); c.setRGB(v, v * rr(0.95, 1.05), v * rr(0.8, 1)); ic.setColorAt(i, c); }
      scene.add(it); scene.add(ic);
    });
  })();
  const panelTex = tex(canv(256, 128, (g, w, h) => {
    g.fillStyle = '#0f1d4f'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(150,180,255,.55)'; g.lineWidth = 1;
    for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(i * w / 12, 0); g.lineTo(i * w / 12, h); g.stroke(); }
    for (let j = 0; j <= 3; j++) { g.beginPath(); g.moveTo(0, j * h / 3); g.lineTo(w, j * h / 3); g.stroke(); }
    g.strokeStyle = '#cfd8e6'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
  }));
  const panelMat = new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.2, metalness: 0.55, emissive: 0x16306d, emissiveIntensity: 0 });
  const pump = new THREE.Group(); pump.position.set(-26, 0.05, 8.2); scene.add(pump);
  const pumpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 12), M(0x2e8bd6, { roughness: 0.4, metalness: 0.4 })); pumpBody.position.y = -0.12; pump.add(pumpBody);
  [-0.5, 0.5].forEach(x => { const pt = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 1.5), M(0xb9bec4, { roughness: 0.6 })); pt.position.set(x, 0.02, 0); pt.castShadow = true; pump.add(pt); });
  [-0.5, 0.5].forEach(x => { const pm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 1.3), panelMat); pm.position.set(x, 0.62, 0); pm.rotation.z = x < 0 ? 0.35 : -0.35; pm.castShadow = true; pump.add(pm); const fr = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.04), M(0x9aa3ab)); fr.position.set(x * 1.15, 0.35, 0.3); pump.add(fr); });
  const ripples = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.set(-26, 0.07, 8.2); scene.add(r); ripples.push(r); }

  /* ---------- ถังน้ำยกสูง บนหัวคัน ---------- */
  const TK = { x: -25.5, y: 2.4 }, tankWater = [];
  (function tanks() {
    const g = new THREE.Group(); g.position.set(TK.x, BH, 0); scene.add(g);
    const steel = M(0x8a949c, { roughness: 0.5, metalness: 0.7 });
    [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].forEach(([a, b]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.09, TK.y, 0.09), steel); l.position.set(a * 0.85, TK.y / 2, b * 1.0); l.castShadow = true; g.add(l); });
    [0.7, 1.7].forEach(y => { [-1, 1].forEach(s => { const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.05), steel); b.position.set(0, y, s * 1.0); g.add(b); const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 2.0), steel); b2.position.set(s * 0.68, y, 0); g.add(b2); }); });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 2.3), M(0x6d4a22)); deck.position.y = TK.y + 0.04; deck.castShadow = true; g.add(deck);
    for (let i = 0; i < 2; i++) {
      const z = i ? 0.57 : -0.57;
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 1.1, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x2b6db0, roughness: 0.3, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })); shell.position.set(0, TK.y + 0.08 + 0.55, z); g.add(shell);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.04, 24), M(0x1f4f86, { roughness: 0.4 })); cap.position.set(0, TK.y + 0.08 + 1.12, z); g.add(cap);
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 24), new THREE.MeshStandardMaterial({ color: 0x35b6d4, emissive: 0x0b4a5c, emissiveIntensity: 0.6, roughness: 0.2, transparent: true, opacity: 0.88 })); w.position.set(0, TK.y + 0.08, z); g.add(w); tankWater.push(w);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.03, 24), M(0x1f4f86)); base.position.set(0, TK.y + 0.1, z); g.add(base);
    }
  })();
  const hosePts = [[-26, 0.3, 7.6], [-26, 0.55, 6.0], [-26, 0.9, 4.2], [-25.9, 1.7, 2.8], [-25.6, BH + TK.y + 1.2, 1.1], [-25.5, BH + TK.y + 1.38, 0.57]];
  const hoseMesh = tube(hosePts, 0.034, pipeBlue, 40, 8); scene.add(hoseMesh);
  const hosePath = mkPath2(hosePts);
  function mkPath2(pts) { const lens = [], tot = pts.reduce((s, p, i) => { if (!i) return 0; const q = pts[i - 1], l = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); lens.push(l); return s + l; }, 0); return { pts, lens, tot }; }

  /* ---------- ตู้ควบคุมบนเสา + แผงเล็ก ---------- */
  let ctlLed, wifiCtl;
  (function ctl() {
    const g = new THREE.Group(); g.position.set(-23.5, BH, -1.9); scene.add(g);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.4, 8), M(0xaab2b9, { metalness: 0.6, roughness: 0.4 })); pole.position.y = 1.2; pole.castShadow = true; g.add(pole);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.24), M(0xdfe5ea, { roughness: 0.4 })); box.position.set(0.05, 1.5, 0.15); box.castShadow = true; g.add(box);
    ctlLed = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M(0x37e08a, { emissive: 0x37e08a, emissiveIntensity: 1.5 })); ctlLed.position.set(0.2, 1.68, 0.28); g.add(ctlLed);
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.04, 0.6), panelMat); sp.position.set(0, 2.45, 0); sp.rotation.x = -0.5; sp.castShadow = true; g.add(sp);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5), M(0x222222)); ant.position.set(-0.15, 1.95, 0.15); g.add(ant);
    wifiCtl = new THREE.Sprite(new THREE.SpriteMaterial({ map: wifiTex, color: 0x6fb2ff, transparent: true, depthWrite: false, fog: false })); wifiCtl.scale.set(0.55, 0.55, 1); wifiCtl.position.set(-0.15, 2.3, 0.3); g.add(wifiCtl);
  })();

  /* ---------- กล้องวงจรปิด 4G ---------- */
  const camPole = new THREE.Group(); camPole.position.set(-0.6, BH, 1.0); scene.add(camPole);
  const cpole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 4.4, 8), M(0xaab2b9, { metalness: 0.6, roughness: 0.4 })); cpole.position.y = 2.2; cpole.castShadow = true; camPole.add(cpole);
  const camHead = new THREE.Group(); camHead.position.y = 4.45; camHead.rotation.y = 3.04; camPole.add(camHead);
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.17, 0.17), M(0xf2f4f6, { roughness: 0.3 })); camBody.castShadow = true; camHead.add(camBody);
  const lensM = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12), M(0x0b0d10, { roughness: 0.1, metalness: 0.8 })); lensM.rotation.z = Math.PI / 2; lensM.position.x = 0.17; camHead.add(lensM);
  const camSolar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.2), panelMat); camSolar.position.set(-0.02, 0.14, 0); camSolar.rotation.z = 0.35; camHead.add(camSolar);
  const camLed = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), M(0xff3030, { emissive: 0xff2020, emissiveIntensity: 1.6 })); camLed.position.set(0.12, 0.05, 0.09); camHead.add(camLed);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(7, 22, 4, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }));
  cone.geometry.rotateZ(-Math.PI / 2); cone.geometry.translate(11, 0, 0); cone.visible = false; camHead.add(cone);
  const cctvCam = new THREE.PerspectiveCamera(62, 16 / 9, 0.3, 700);

  /* ---------- เสาตรวจอากาศ ---------- */
  const wx = new THREE.Group(); wx.position.set(6, 0, -9.5); scene.add(wx);
  const wp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.6, 8), M(0xb7bec4, { metalness: 0.6 })); wp.position.y = 1.3; wp.castShadow = true; wx.add(wp);
  const wbox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.4, 0.18), M(0xe9edf0)); wbox.position.set(0.1, 1.8, 0); wx.add(wbox);
  const wsol = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.3), panelMat); wsol.position.set(0.1, 2.7, 0); wsol.rotation.x = -0.4; wx.add(wsol);
  const cups = new THREE.Group(); cups.position.y = 2.58; wx.add(cups); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, c = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M(0xe6e6e6)); c.position.set(Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18); cups.add(c); const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.012, 0.012), M(0x666666)); arm.position.set(Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09); arm.rotation.y = -a; cups.add(arm); }
  const rainLed = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M(0x4a90ff, { emissive: 0x2060ff, emissiveIntensity: 0 })); rainLed.position.set(0.1, 2.05, 0.1); wx.add(rainLed);

  /* ---------- ไหลของน้ำ ---------- */
  const NP = 90, flowIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({ color: 0x7fe8ff }), NP); flowIM.frustumCulled = false; scene.add(flowIM);
  const hoseIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshBasicMaterial({ color: 0x9ff0ff }), 30); hoseIM.frustumCulled = false; scene.add(hoseIM);
  const ND = 220, dropIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.024, 6, 5), new THREE.MeshBasicMaterial({ color: 0x9fe6ff, transparent: true, opacity: 0.9 }), ND); dropIM.frustumCulled = false; scene.add(dropIM);
  const mtx = new THREE.Matrix4(), hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  function polyAt(pts, lens, total, d) { let k = 0; while (k < lens.length - 1 && d > lens[k]) { d -= lens[k]; k++; } const a = pts[k], b = pts[k + 1], t = Math.min(1, d / (lens[k] || 1)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  const outlet = [[-25.5, BH + TK.y + 0.0, -0.57], [-25.5, BH + TK.y - 0.4, -0.57], [-25.3, BH + 1.1, -0.3], [-24.4, MAIN_Y + 0.15, 0], [-23.2, MAIN_Y, 0]];
  const zonePaths = [0, 1, 2, 3].map(z => mkPath2([...outlet, [ZX[z] + 0.8, MAIN_Y, 0], [ZX[z] + ZL - 0.3, MAIN_Y, 0]]));

  /* ---------- ฝน ---------- */
  const NR = 1800, rainPos = new Float32Array(NR * 6);
  const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0, fog: false })); rainLines.frustumCulled = false; scene.add(rainLines);
  const rainSeed = []; for (let i = 0; i < NR; i++) rainSeed.push([rnd(), rnd(), rnd()]);

  /* ---------- ป้ายชื่อ (HTML) ---------- */
  const labelLayer = document.getElementById('lblLayer');
  const labels = [];
  function addLabel(txt, getPos, cls) { const el = document.createElement('div'); el.className = 'lbl3 ' + (cls || ''); el.textContent = txt; labelLayer.appendChild(el); labels.push({ el, get: getPos, base: txt }); return el; }
  addLabel('ปั๊มโซลาร์ลอยน้ำ', () => [-26, 1.5, 8.2]);
  addLabel('ถัง 1,000 ล. ×2', () => [TK.x, BH + TK.y + 1.9, 0]);
  addLabel('ตู้ควบคุม ESP32', () => [-23.5, BH + 2.9, -1.9]);
  for (let z = 0; z < 4; z++) ((zz) => addLabel('วาล์ว โซน ' + (zz + 1), () => [ZX[zz] + 0.8, BH + 1.0, 0], 'zl'))(z);
  for (let z = 0; z < 4; z++) ((zz) => addLabel('เซนเซอร์ดิน', () => [zoneCx(zz) + 0.5, BH + 1.15, 0.3], 'sl'))(z);
  addLabel('กล้อง 4G โซลาร์', () => [-0.6, BH + 5.0, 1.0]);
  addLabel('เสาตรวจฝน/ลม', () => [6, 3.1, -9.5]);
  addLabel('ยางนา (เดิม)', () => [yangs[4].position.x, 9.2, -1.05]);
  [['banana', 'กล้วยน้ำว้า', 3.6], ['papaya', 'มะละกอ', 3.1], ['mango', 'มะม่วง', 3.8], ['guava', 'ฝรั่ง', 3.0], ['lime', 'มะนาว', 2.5], ['chili', 'พริก', 1.6], ['egg', 'มะเขือ', 1.6], ['lemon', 'ตะไคร้', 2.1], ['gal', 'ข่า/ขมิ้น', 1.6], ['moringa', 'มะรุม', 5.9], ['sha', 'ชะอม', 2.4]].forEach(([k, n, h]) => { const p = firstPos[k]; if (p) addLabel(n, () => [p[0], BH + h, p[1]]); });
  addLabel('หญ้าแฝก', () => [-5, 1.6, -2.2]);
  addLabel('มะพร้าวรอบสระ', () => [pondTrees[0].position.x, 11, pondTrees[0].position.z]);
  let labelsOn = true;
  function updateLabels() {
    const w = canvas.clientWidth, h = canvas.clientHeight, v = new THREE.Vector3();
    labels.forEach(l => {
      if (!labelsOn) { l.el.style.display = 'none'; return; }
      const p = l.get(); v.set(p[0], p[1], p[2]).project(camera);
      const vis = v.z < 1 && v.z > -1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
      const d = camera.position.distanceTo(new THREE.Vector3(p[0], p[1], p[2]));
      if (!vis || d > (l.el.classList.contains('sl') || l.el.classList.contains('zl') ? 30 : 62)) { l.el.style.display = 'none'; return; }
      l.el.style.display = 'block'; l.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px,${(-v.y * 0.5 + 0.5) * h}px) translate(-50%,-100%)`; l.el.style.opacity = Math.max(0.35, Math.min(1, (62 - d) / 24));
    });
  }

  /* ---------- กล้อง และมุมมอง ---------- */
  const presets = {
    overview: { p: [-37, 8, -13], t: [-3, 0.4, 1.5] },
    station: { p: [-33, 4.2, 4], t: [-25.5, 2.0, 3.5] },
    bund: { p: [-24.5, 2.2, -0.1], t: [6, 1.0, 0] },
    top: { p: [-3, 42, 6], t: [-3, 0, 1] },
    tank: { p: [-18, 3.8, 6.5], t: [-25.5, 3.4, 0] }
  };
  let tween = null, walking = false, walkX = -22;
  function view(name) {
    const pr = presets[name]; if (!pr) return; walking = false;
    tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...pr.p), t1: new THREE.Vector3(...pr.t) };
  }
  function walk(on) { walking = on; if (on) { tween = null; walkX = -22; } }
  canvas.addEventListener('pointerdown', () => { walking = false; tween = null; if (Farm3D_onUserMove) Farm3D_onUserMove(); });
  let Farm3D_onUserMove = null;
  camera.position.set(-37, 8, -13); controls.target.set(-3, 0.4, 1.5); controls.update();

  /* ---------- คลิกวาล์ว = สั่งรดมือ ---------- */
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let downAt = null;
  canvas.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', e => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
    const r = canvas.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(mouse, camera); const hit = ray.intersectObjects(valveMeshes, false)[0];
    if (hit && api.onPick) api.onPick(hit.object.userData.zone);
  });

  /* ---------- ปรับขนาด ---------- */
  function resize() {
    const w = canvas.clientWidth || 800, h = canvas.clientHeight || 450;
    if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio())) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  }

  /* ---------- CCTV (จอมือถือ) ---------- */
  let r2 = null, cctvActive = false, cctvAcc = 0;
  const cctvCanvas = document.getElementById('cctv');
  function cctvOn(on) {
    cctvActive = on; if (on && !r2 && cctvCanvas) {
      try { r2 = new THREE.WebGLRenderer({ canvas: cctvCanvas, antialias: false }); r2.setPixelRatio(1); r2.outputEncoding = THREE.sRGBEncoding; r2.toneMapping = THREE.ACESFilmicToneMapping; r2.setSize(cctvCanvas.clientWidth || 300, cctvCanvas.clientHeight || 170, false); } catch (e) { r2 = null; }
    }
  }

  /* ---------- วงจรอัปเดตทุกเฟรม ---------- */
  const tmpC = new THREE.Color(), cTop = new THREE.Color(), cHor = new THREE.Color();
  const nightTop = new THREE.Color(0x070d24), nightHor = new THREE.Color(0x1d2b4d), dawnTop = new THREE.Color(0x4f78b5), dawnHor = new THREE.Color(0xf2a36e), dayTop = new THREE.Color(0x5b9be6), dayHor = new THREE.Color(0xd2e8f6), rainTop = new THREE.Color(0x5d6b7c), rainHor = new THREE.Color(0x9aa7b3);
  let flash = 0;
  let T = 0, smooth = { tank: 38, pond: 140, wet: [0.4, 0.4, 0.4, 0.4], rain: 0 };
  const flowOffs = [], hoseOffs = []; for (let i = 0; i < NP; i++) flowOffs.push(i / NP); for (let i = 0; i < 30; i++) hoseOffs.push(i / 30);
  const dropPh = []; for (let i = 0; i < ND; i++) dropPh.push(rnd());
  let lastLog = 0;

  function update(dt) {
    const S = Sim.S; T += dt; U.uT.value = T;
    resize();
    // เวลา → ดวงอาทิตย์
    const m = S.minute, sunH = Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, (m - 360) / 720)))), day = sunH, th = Math.PI * (m - 360) / 720;
    const rain = S.rain ? (0.35 + 0.65 * S.rainLevel) : 0; smooth.rain += (rain - smooth.rain) * Math.min(1, dt * 1.5);
    const cloud = S.inj.cloud ? 1 : 0;
    const elev = Math.asin(Math.min(1, Math.max(0.02, day))) * 0.92;
    const sx = Math.cos(th) * Math.cos(elev) * 120, sy = Math.sin(elev) * 120, sz = 36;
    const tgt = new THREE.Vector3(-12, 0, 0);
    if (m >= 345 && m <= 1095 && day > 0.02) { sunL.position.set(tgt.x + sx, sy, sz); sunL.color.setHex(day < 0.25 ? 0xffb070 : 0xfff0d0); sunL.intensity = (0.2 + 1.1 * Math.pow(day, 0.6)) * (1 - 0.7 * Math.max(smooth.rain, cloud * 0.8)); }
    else { sunL.position.set(tgt.x - 60, 70, 40); sunL.color.setHex(0x7f9bff); sunL.intensity = 0.28; }
    sunL.target.position.copy(tgt);
    const dayK = Math.min(1, day * 2.2);
    hemi.intensity = 0.16 + 0.55 * dayK * (1 - 0.35 * smooth.rain); hemi.color.setHex(day > 0.1 ? 0xcfe8ff : 0x5c70a8);
    // สีท้องฟ้า
    if (day <= 0.02) { cTop.copy(nightTop); cHor.copy(nightHor); }
    else if (day < 0.3) { const k = day / 0.3; cTop.copy(nightTop).lerp(dawnTop, Math.min(1, k * 1.4)).lerp(dayTop, Math.max(0, k - 0.6) * 1.2); cHor.copy(nightHor).lerp(dawnHor, Math.min(1, k * 1.5)).lerp(dayHor, Math.max(0, k - 0.55) * 1.3); }
    else { cTop.copy(dawnTop).lerp(dayTop, Math.min(1, (day - 0.3) / 0.3)); cHor.copy(dawnHor).lerp(dayHor, Math.min(1, (day - 0.3) / 0.25)); }
    const grey = Math.max(smooth.rain, cloud * 0.6); cTop.lerp(tmpC.copy(rainTop).multiplyScalar(0.35 + 0.65 * dayK), grey); cHor.lerp(tmpC.copy(rainHor).multiplyScalar(0.3 + 0.7 * dayK), grey);
    skyMat.uniforms.top.value.copy(cTop); skyMat.uniforms.hor.value.copy(cHor); scene.fog.color.copy(cHor); scene.fog.near = 80 - 40 * smooth.rain; scene.fog.far = 380 - 160 * smooth.rain;
    stars.material.opacity = Math.max(0, 1 - day * 5) * (1 - smooth.rain);
    renderer.toneMappingExposure = 0.55 + 0.55 * dayK;
    clouds.forEach((c, i) => { c.position.x += dt * (1.2 + i * 0.1); if (c.position.x > 320) c.position.x = -320; c.material.opacity = (0.35 + 0.5 * dayK) * (0.5 + 0.5 * Math.max(smooth.rain, cloud)); c.material.color.setScalar(1 - 0.5 * Math.max(smooth.rain, cloud)).multiplyScalar(0.35 + 0.65 * dayK); });
    // ลม
    U.uWind.value = 0.15 + S.wind * 3.4 + 0.25 * Math.sin(T * 0.3);
    if (S.rain && S.rainLevel > 0.7 && Math.random() < dt * 0.2) flash = 1; flash *= Math.exp(-dt * 7); hemi.intensity += flash * 1.6;
    cups.rotation.y += dt * (2 + 5 * U.uWind.value);
    // โซลาร์
    panelMat.emissiveIntensity = Math.min(0.9, day * (S.inj.cloud ? 0.25 : 1)) * 0.9;
    // LED
    const blink = (Math.sin(T * 3) > 0.7) ? 1 : 0.1; camLed.material.emissiveIntensity = (Math.floor(T * 1.2) % 2) ? 1.8 : 0.2;
    ctlLed.material.color.setHex((S.faults & 31) ? 0xff5050 : 0x37e08a); ctlLed.material.emissive.setHex((S.faults & 31) ? 0xff3030 : 0x37e08a); ctlLed.material.emissiveIntensity = 0.6 + 1.2 * blink;
    wifiCtl.material.opacity = 0.35 + 0.5 * ((Math.sin(T * 2.2) + 1) / 2);
    rainLed.material.emissiveIntensity = S.rain ? 2 : 0;
    // ถังน้ำและสระ
    smooth.tank += (S.tankPct - smooth.tank) * Math.min(1, dt * 3); smooth.pond += (S.pondCm - smooth.pond) * Math.min(1, dt * 3);
    tankWater.forEach(w => { const h = Math.max(0.001, smooth.tank / 100 * 1.04); w.scale.y = h; w.position.y = TK.y + 0.08 + h / 2; w.visible = smooth.tank > 0.3; w.material.emissiveIntensity = 0.3 + 0.5 * dayK; });
    const pk = Math.max(0.55, Math.min(1, smooth.pond / 140)); pond.scale.set(PC.rx * (0.82 + 0.18 * pk), PC.rz * (0.82 + 0.18 * pk), 1); pond.position.y = 0.05 - (1 - pk) * 0.1;
    pondTex.offset.x += dt * 0.012; pondTex.offset.y += dt * 0.006; ditchTex.offset.x -= dt * 0.04;
    waterU.uTop.value.copy(cTop); waterU.uHor.value.copy(cHor); waterU.uDay.value = dayK * (1 - 0.4 * smooth.rain); waterU.uSun.value = (day > 0.05 && !S.rain) ? sunL.intensity * (S.inj.cloud ? 0.1 : 1) : 0.05; waterU.uSunDir.value.copy(sunL.position).sub(sunL.target.position).normalize(); ditchMat.color.setScalar(0.45 + 0.7 * dayK);
    // ปั๊ม
    const pumping = S.pump && S.flow > 1;
    pump.position.y = Math.sin(T * 2) * 0.01; pumpBody.rotation.y += pumping ? dt * 30 : 0;
    ripples.forEach((r, i) => { if (pumping) { const k = ((T * 0.6 + i / 3) % 1); r.scale.setScalar(0.3 + k * 1.6); r.material.opacity = (1 - k) * 0.5; r.visible = true; } else r.visible = false; });
    hoseMesh.scale.setScalar(pumping ? 1 + Math.sin(T * 40) * 0.015 : 1);
    // วาล์ว
    for (let z = 0; z < 4; z++) { const on = S.valve[z]; const led = valveLed[z]; led.material.color.setHex(on ? 0x37e08a : 0x6a7279); led.material.emissive && led.material.emissive.setHex(on ? 0x37e08a : 0x000000); led.material.emissiveIntensity = on ? 1.4 : 0; }
    // อนุภาคน้ำ — จากสระขึ้นถัง
    for (let i = 0; i < 30; i++) {
      if (!pumping) { hoseIM.setMatrixAt(i, hidden); continue; }
      const d = ((hoseOffs[i] + T * 0.5 * Math.min(1, S.flow / 40)) % 1) * hosePath.tot, p = polyAt(hosePath.pts, hosePath.lens, hosePath.tot, d); mtx.makeTranslation(p[0], p[1], p[2]); hoseIM.setMatrixAt(i, mtx);
    }
    hoseIM.instanceMatrix.needsUpdate = true;
    // อนุภาคน้ำ — จากถังไปโซนที่เปิด
    const az = S.zoneActive, drawing = az >= 0 && S.tankL > 5;
    if (drawing) {
      const P = zonePaths[az];
      for (let i = 0; i < NP; i++) { const d = ((flowOffs[i] + T * 0.3) % 1) * P.tot, p = polyAt(P.pts, P.lens, P.tot, d); mtx.makeTranslation(p[0], p[1], p[2]); flowIM.setMatrixAt(i, mtx); }
      const E = zoneEm[az].length ? zoneEm[az] : [[ZX[az] + 1, BH + 0.05, 0]];
      for (let i = 0; i < 160; i++) { const e = E[i % E.length], ph = (dropPh[i] + T * 0.9) % 1; mtx.makeTranslation(e[0] + Math.sin(i) * 0.02, e[1] - 0.02 - ph * 0.16, e[2] + Math.cos(i) * 0.02); const sc = ph < 0.88 ? 1 - ph * 0.4 : 0; mtx.scale(new THREE.Vector3(sc, sc * 1.4, sc)); dropIM.setMatrixAt(i, mtx); }
      const SP = sprinklers[az];
      for (let i = 160; i < ND; i++) { const sp = SP[i % SP.length], ph = (dropPh[i] + T * 1.1) % 1, a = i * 2.39996, v = 0.4 + ((i * 37) % 10) / 10 * 0.9, y = sp[1] + 0.1 + 1.6 * ph - 2.2 * ph * ph; if (y < BH) dropIM.setMatrixAt(i, hidden); else { mtx.makeTranslation(sp[0] + Math.cos(a) * v * ph * 1.4, y, sp[2] + Math.sin(a) * v * ph * 1.4); dropIM.setMatrixAt(i, mtx); } }
    } else { for (let i = 0; i < NP; i++) flowIM.setMatrixAt(i, hidden); for (let i = 0; i < ND; i++) dropIM.setMatrixAt(i, hidden); }
    flowIM.instanceMatrix.needsUpdate = true; dropIM.instanceMatrix.needsUpdate = true;
    // ความชื้นดิน → สีฟางและเซนเซอร์
    for (let z = 0; z < 4; z++) {
      const target = Math.min(1, S.moist[z] / 60); smooth.wet[z] += (target - smooth.wet[z]) * Math.min(1, dt * 2);
      const w = smooth.wet[z]; strawMats[z].opacity = 0.04 + 0.5 * w;
      const bad = S.inj.sensor && z === 2; const sp = sensors[z].sp; const ph = (T * 0.5 + z * 0.25) % 1;
      sp.material.opacity = (ph < 0.6 ? Math.sin(ph / 0.6 * Math.PI) : 0) * 0.9; sp.material.color.setHex(bad ? 0xff5a5a : 0x5ee6b0); const sc = 0.4 + ph * 0.5; sp.scale.set(sc, sc, 1);
    }
    // ฝน
    const ra = smooth.rain; rainLines.material.opacity = Math.min(0.8, ra * 0.7); rainLines.visible = ra > 0.02;
    if (rainLines.visible) {
      const cx = controls.target.x, cz = controls.target.z, a = rainGeo.attributes.position.array, sl = 0.05 + S.wind * 0.6, fall = 18 + 12 * S.rainLevel, lenY = 0.5 + 0.7 * S.rainLevel;
      rainGeo.setDrawRange(0, Math.max(2, Math.floor(NR * (0.12 + 0.88 * S.rainLevel))) * 2);
      for (let i = 0; i < NR; i++) { const s = rainSeed[i], y = 18 - ((s[2] * 18 + T * fall) % 18), x = cx + (s[0] - 0.5) * 60 + y * sl, z = cz + (s[1] - 0.5) * 50; a[i * 6] = x; a[i * 6 + 1] = y; a[i * 6 + 2] = z; a[i * 6 + 3] = x - 0.04 - sl * 0.5; a[i * 6 + 4] = y - lenY; a[i * 6 + 5] = z; }
      rainGeo.attributes.position.needsUpdate = true;
    }
    // ใบไม้โยกทิศ
    // กล้อง: เดินชม / tween
    if (tween) { tween.t = Math.min(1, tween.t + dt / 1.3); const k = tween.t < 0.5 ? 2 * tween.t * tween.t : 1 - Math.pow(-2 * tween.t + 2, 2) / 2; camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k); if (tween.t >= 1) tween = null; }
    if (walking) { walkX += dt * 1.6; if (walkX > 29) walkX = -22; camera.position.set(walkX, BH + 1.5, 0.15); controls.target.set(walkX + 8, BH + 0.8, 0); }
    controls.update();
    // ป้าย: เปลี่ยนข้อความตามสถานะ
    if (T - lastLog > 0.25) { lastLog = T; labels.forEach(l => { if (/^วาล์ว โซน (\d)/.test(l.base)) { const z = +l.base.match(/(\d)$/)[1] - 1; l.el.classList.toggle('on', !!S.valve[z]); l.el.textContent = l.base + (S.valve[z] ? ' · เปิด' : ''); } if (l.base === 'เซนเซอร์ดิน') { const idx = labels.filter(x => x.base === 'เซนเซอร์ดิน').indexOf(l); l.el.textContent = (S.inj.sensor && idx === 2) ? 'เซนเซอร์ขาด!' : 'ดิน ' + Math.round(S.moist[idx]) + '%'; l.el.classList.toggle('bad', S.inj.sensor && idx === 2); } if (l.base === 'ถัง 1,000 ล. ×2') l.el.textContent = 'ถัง ' + Math.round(S.tankL) + ' ล.'; if (l.base === 'ปั๊มโซลาร์ลอยน้ำ') l.el.textContent = 'ปั๊มลอยน้ำ ' + (pumping ? 'กำลังสูบ' : S.pump ? 'รอแสง' : 'หยุด'); }); }
    updateLabels();
  }

  function render() {
    renderer.render(scene, camera);
    if (cctvActive && r2) {
      cctvAcc += 1;
      if (cctvAcc % 6 === 0) { const w = cctvCanvas.clientWidth || 300, h = cctvCanvas.clientHeight || 170; if (cctvCanvas.width !== w || cctvCanvas.height !== h) { r2.setSize(w, h, false); cctvCam.aspect = w / h; cctvCam.updateProjectionMatrix(); } cctvCam.position.set(-0.6, BH + 4.45, 1.0); cctvCam.lookAt(-14, 1.2, -0.3); r2.render(scene, cctvCam); }
    }
  }

  const api = {
    disabled: false, update, render, view, walk, cctvOn, onPick: null,
    setLabels(on) { labelsOn = on; },
    setCone(on) { cone.visible = on; },
    onUserMove(fn) { Farm3D_onUserMove = fn; }
  };
  return api;
})();
