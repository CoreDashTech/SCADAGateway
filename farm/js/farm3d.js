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
  controls.maxPolarAngle = Math.PI / 2 - 0.03; controls.minDistance = 3; controls.maxDistance = 140;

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
    const P = [], N = [], C = [], I = []; let off = 0;
    list.forEach(g => {
      if (!g.attributes.normal) g.computeVertexNormals();
      const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color;
      for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); if (c) C.push(c.getX(i), c.getY(i), c.getZ(i)); else C.push(1, 1, 1); }
      if (g.index) for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + off); else for (let i = 0; i < p.count; i++) I.push(i + off);
      off += p.count;
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I); return geo;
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

  // ข้าว (instanced)
  const riceMat = sway(VC({ roughness: 0.85 }), 1.1, 0);
  const riceGeo = (function () { const g = tint(blade(0.62, 0.05, 3, 0.35), 0xb5d36a, 0x3f7f2e); const b2 = tint(blade(0.5, 0.05, 3, -0.3), 0xa5c85e, 0x3a7a2b); xf(b2, 0.03, 0, 0.03, 1.9, 1, 1, 1); const b3 = tint(blade(0.56, 0.05, 3, 0.3), 0xb9d870, 0x417f30); xf(b3, -0.03, 0, 0.02, 3.8, 1, 1, 1); return merge([g, b2, b3]); })();
  function riceField(x0, x1, z0, z1, n) {
    const im = new THREE.InstancedMesh(riceGeo, riceMat, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    // เป็นแถวปักดำ ระยะ ~0.25 ม.
    let k = 0; const nx = Math.floor((x1 - x0) / 0.26), nz = Math.floor((z1 - z0) / 0.3);
    const step = Math.max(1, Math.ceil(nx * nz / n));
    for (let i = 0; i < nx && k < n; i++) for (let j = 0; j < nz && k < n; j += 1) {
      if (((i * 7 + j * 13) % step) !== 0) continue;
      e.set(0, rnd() * TAU, 0); q.setFromEuler(e); const s = 0.85 + rnd() * 0.35;
      m.compose(new THREE.Vector3(x0 + i * 0.26 + rnd() * 0.1, 0, z0 + j * 0.3 + rnd() * 0.12), q, new THREE.Vector3(s, s * (0.9 + rnd() * 0.3), s)); im.setMatrixAt(k++, m);
    }
    im.count = k; im.instanceMatrix.needsUpdate = true; im.receiveShadow = false; scene.add(im);
  }
  // ผืนนาเป็นพื้นเขียวเข้มใต้ใบข้าว (ให้ดูแน่น) + ใบข้าวเฉพาะใกล้คัน
  [[-4.2, -36, '#4d7f33'], [3.2, 36, '#4d7f33']].forEach(([a, b, c]) => {
    const z0 = Math.min(a, b), z1 = Math.max(a, b);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(130, z1 - z0), new THREE.MeshStandardMaterial({ color: c, roughness: 1 })); p.rotation.x = -Math.PI / 2; p.position.set(5, 0.012, (z0 + z1) / 2); p.receiveShadow = true; scene.add(p);
  });
  riceField(-48, 42, -17, -3.9, 15000); riceField(-48, 42, 3.4, 17, 15000);
  // คูน้ำข้างคัน
  const ditchTex = waterTex.clone(); ditchTex.needsUpdate = true; ditchTex.repeat.set(30, 1);
  const ditch = new THREE.Mesh(new THREE.PlaneGeometry(70, 0.9), new THREE.MeshStandardMaterial({ map: ditchTex, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.92 }));
  ditch.rotation.x = -Math.PI / 2; ditch.position.set(2, 0.03, -3.0); scene.add(ditch);

  /* ---------- คันนา ---------- */
  const BX0 = -33, BX1 = 32, BH = 0.8, BT = 1.0, BS = 1.5, BW = BT + BH * BS; // ครึ่งฐาน = 2.2
  (function bund() {
    const prof = [[-BW, 0], [-BT, BH], [BT, BH], [BW, 0]];
    const pos = [], uv = [], idx = [], col = [];
    const dark = new THREE.Color(0x7d5c3c), lite = new THREE.Color(0x9a7a52);
    prof.forEach(([z, y], i) => { [BX0, BX1].forEach((x, k) => { pos.push(x, y, z); uv.push(x / 4, i * 0.6); const c = i === 0 || i === 3 ? dark : lite; col.push(c.r, c.g, c.b); }); });
    for (let i = 0; i < 3; i++) { const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.getY(2) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); }
    const t2 = soilTex.clone(); t2.needsUpdate = true; t2.repeat.set(1, 1);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t2, vertexColors: true, roughness: 1, side: THREE.DoubleSide })); m.receiveShadow = true; m.castShadow = true; scene.add(m);
  })();
  // ปลายคัน
  const ZX = [-30, -15, 0, 15], ZL = 15, zoneCx = z => ZX[z] + ZL / 2;
  const strawMats = [], zonePatch = [];
  for (let z = 0; z < 4; z++) {
    const t = strawTex.clone(); t.needsUpdate = true; t.repeat.set(7, 1);
    const mt = new THREE.MeshStandardMaterial({ map: t, roughness: 1, color: 0xffffff }); strawMats.push(mt);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(ZL - 0.04, 2 * BT - 0.1), mt); p.rotation.x = -Math.PI / 2; p.position.set(zoneCx(z), BH + 0.004, 0); p.receiveShadow = true; scene.add(p); zonePatch.push(p);
  }

  /* ---------- ยางนา ---------- */
  const yangMats = [sway(M(0x4f8a3a, { side: THREE.DoubleSide, roughness: 0.8 }), 0.012, 0), sway(M(0x6aa244, { roughness: 0.8 }), 0.012, 0), sway(M(0x3f7633, { roughness: 0.8 }), 0.012, 0), sway(M(0xb2b548, { roughness: 0.8 }), 0.012, 0)];
  const barkM = M(0x7e6e5a, { roughness: 1 });
  const yangs = [];
  for (let i = 0; i < 11; i++) {
    const x = -27 + i * 5.4 + rr(-0.5, 0.5), H = rr(4.6, 7.2), g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.15, H, 8), barkM); trunk.position.y = H / 2; trunk.castShadow = true; g.add(trunk);
    const crown = new THREE.Group(); crown.position.y = H * 0.74; g.add(crown);
    const R = H * 0.3;
    for (let k = 0; k < 9; k++) { const geo = jitter(new THREE.IcosahedronGeometry(1, 1), 0.35), s = new THREE.Mesh(geo, yangMats[k % 4 === 3 && rnd() > 0.5 ? 3 : k % 3]); const a = rnd() * TAU, r = k === 0 ? 0 : R * (0.35 + rnd() * 0.6); s.position.set(Math.cos(a) * r, rr(-0.2, 0.55) * R, Math.sin(a) * r); s.scale.set(R * rr(0.45, 0.7), R * rr(0.34, 0.5), R * rr(0.45, 0.7)); s.castShadow = true; crown.add(s); }
    g.position.set(x, BH, rr(-0.15, 0.15)); scene.add(g); yangs.push(g);
  }

  /* ---------- พืชบนคัน ---------- */
  const lemMat = sway(VC({ roughness: 0.8 }), 0.55, 0);
  const lemGeo = clump(16, 1.15, 0.045, 0.1, 0.55, 0xc4da72, 0x5f8f35);
  const vetGeo = clump(24, 0.95, 0.03, 0.12, 0.25, 0xa9c96a, 0x4e7e30, 0.35);
  const gingGeo = (function () { const list = []; for (let i = 0; i < 7; i++) { const b = tint(blade(0.85 * (0.7 + 0.3 * rnd()), 0.2, 5, 0.45), 0x71b84a, 0x3d7d2c), a = rnd() * TAU, r = rnd() * 0.15; list.push(xf(b, Math.cos(a) * r, 0, Math.sin(a) * r, rnd() * TAU, 1, 1, 1, 0, rr(-0.35, 0.35))); } return merge(list); })();
  function inst(geo, mat, pts, shadow) {
    const im = new THREE.InstancedMesh(geo, mat, pts.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    pts.forEach((p, i) => { e.set(0, p.ry != null ? p.ry : rnd() * TAU, 0); q.setFromEuler(e); const s = p.s || 1; m.compose(new THREE.Vector3(p.x, p.y, p.z), q, new THREE.Vector3(s, s * (p.sy || 1), s)); im.setMatrixAt(i, m); });
    im.castShadow = !!shadow; im.receiveShadow = false; scene.add(im); return im;
  }
  // หญ้าแฝก ตามไหล่คันและเชิงลาด
  const vetPts = [];
  for (let x = BX0 + 1; x < BX1 - 1; x += 0.42) { [[-1, 0.28], [1, 0.28]].forEach(([s, yy]) => vetPts.push({ x: x + rr(-0.05, 0.05), y: yy - 0.02, z: s * (1.35 + rr(-0.05, 0.05)), s: rr(0.8, 1.15) })); }
  inst(vetGeo, sway(VC({ roughness: 0.85 }), 0.6, 0), vetPts, false);
  // ตะไคร้ แถวไหล่คันด้านเหนือ โซน 1 และโซน 3
  const lemPts = [];
  [0, 2].forEach(z => { for (let x = ZX[z] + 1; x < ZX[z] + ZL - 0.5; x += 1.35) lemPts.push({ x: x + rr(-0.1, 0.1), y: BH, z: -0.78 + rr(-0.06, 0.06), s: rr(0.85, 1.2) }); });
  inst(lemGeo, lemMat, lemPts, true);
  // ขมิ้น/กระชายใต้ร่ม โซน 3 (ด้านใต้) และโซน 4
  const gingPts = [];
  for (let x = ZX[2] + 1; x < ZX[2] + ZL; x += 0.7) gingPts.push({ x: x + rr(-0.08, 0.08), y: BH, z: 0.72 + rr(-0.08, 0.08), s: rr(0.85, 1.2) });
  for (let x = ZX[3] + 0.6; x < ZX[3] + ZL - 0.4; x += 0.55) [-0.55, 0.15, 0.7].forEach(zz => { if (rnd() > 0.12) gingPts.push({ x: x + rr(-0.1, 0.1), y: BH, z: zz + rr(-0.08, 0.08), s: rr(0.8, 1.25) }); });
  inst(gingGeo, sway(VC({ roughness: 0.8 }), 0.7, 0), gingPts, true);

  // กล้วยน้ำว้า
  const bananaVariants = [];
  const bnLeafMat = sway(VC({ roughness: 0.7 }), 0.09, 1);
  function bananaPlant(Hs, nl) {
    const list = [];
    list.push(flat(xf(new THREE.CylinderGeometry(0.1, 0.17, Hs, 9), 0, Hs / 2, 0), 0xa9bf74));
    for (let i = 0; i < nl; i++) { const L = rr(2.1, 2.7), lf = tint(leaf(L, 0.78, rr(0.9, 1.4), rr(1.2, 1.9), 10, true), 0x78bb48, 0x3f8a2e); list.push(xf(lf, 0, Hs - 0.05, 0, (i / nl) * TAU + rr(-0.3, 0.3), 1, 1, 1)); }
    return list;
  }
  function bunch(len) {
    const list = [];
    list.push(flat(xf(new THREE.CylinderGeometry(0.02, 0.03, len, 5), 0, -len / 2, 0), 0x7a8a3a));
    for (let h = 0; h < 8; h++) { const y = -0.1 - h * (len - 0.2) / 8; for (let f = 0; f < 8; f++) { const a = (f / 8) * TAU + h * 0.5; const gg = flat(new THREE.CylinderGeometry(0.022, 0.03, 0.2, 5), h < 3 ? 0xb9cf5a : 0xa5c24a); xf(gg, Math.cos(a) * 0.09, y, Math.sin(a) * 0.09, a, 1, 1, 1, 0, 0.9); list.push(gg); } }
    const bud = flat(new THREE.SphereGeometry(0.07, 8, 6), 0x6b2a4c); xf(bud, 0, -len - 0.05, 0, 0, 0.8, 1.6, 0.8); list.push(bud);
    return merge(list);
  }
  const bunchGeo = bunch(0.7);
  const bunchMat = M(0xffffff, { vertexColors: true, roughness: 0.6 });
  const bananaStems = [];
  function addBanana(x, z, n) {
    const g = new THREE.Group(); g.position.set(x, BH, z);
    for (let k = 0; k < n; k++) {
      const Hs = k === 0 ? rr(2.1, 2.5) : rr(0.7, 1.7), geo = merge(bananaPlant(Hs, k === 0 ? 8 : 5));
      const m = new THREE.Mesh(geo, bnLeafMat); const a = k / n * TAU + rr(0, 1); m.position.set(Math.cos(a) * 0.34 * (k ? 1 : 0), 0, Math.sin(a) * 0.34 * (k ? 1 : 0)); m.rotation.y = rnd() * TAU; m.castShadow = true; g.add(m);
      if (k === 0 && rnd() > 0.25) { const b = new THREE.Mesh(bunchGeo, bunchMat); b.position.set(Math.cos(m.rotation.y) * 0.2, Hs - 0.25, -Math.sin(m.rotation.y) * 0.2); b.rotation.y = rnd() * TAU; b.rotation.z = 0.12; b.castShadow = true; g.add(b); }
    }
    scene.add(g); bananaStems.push(g);
  }
  // โซน 1: กล้วย 5 กอ ไหล่ใต้ ; โซน 2: กล้วย 3 กอ ; โซน 4: กล้วย 4 กอ
  [-27.5, -23.5, -19.5, -16.8, -12.5].forEach(x => addBanana(x, 0.62 + rr(-0.05, 0.05), 3));
  [-5.5, -1.8].forEach(x => addBanana(x, -0.62, 3));
  [17.5, 22, 26.5, 30].forEach((x, i) => addBanana(x, i % 2 ? -0.65 : 0.65, 3));

  // ชะอมไร้หนาม โซน 2 แถวไหล่เหนือ
  const shaMat = sway(VC({ roughness: 0.75 }), 0.16, 1);
  const shaGeo = (function () { const list = []; for (let i = 0; i < 11; i++) { const g = jitter(new THREE.IcosahedronGeometry(1, 1), 0.5); const a = rnd() * TAU, r = rnd() * 0.32, y = rr(0.35, 1.45); tint(g, 0xb4d862, 0x6a9c38); list.push(xf(g, Math.cos(a) * r, y, Math.sin(a) * r, rnd() * TAU, rr(0.2, 0.36), rr(0.16, 0.26), rr(0.2, 0.36))); } list.push(flat(xf(new THREE.CylinderGeometry(0.02, 0.035, 1.2, 5), 0, 0.6, 0), 0x6f5a3a)); return merge(list); })();
  const shaPts = []; for (let x = ZX[1] + 1; x < ZX[1] + ZL - 3.5; x += 1.15) shaPts.push({ x: x + rr(-0.06, 0.06), y: BH, z: 0.62 + rr(-0.05, 0.05), s: rr(0.85, 1.2) });
  inst(shaGeo, shaMat, shaPts, true);

  // มะรุม โซน 3 (ไหล่เหนือ)
  const moMat = sway(VC({ roughness: 0.75 }), 0.045, 1);
  function moringa() {
    const list = [], Ht = rr(4.0, 5.0);
    list.push(flat(xf(new THREE.CylinderGeometry(0.035, 0.075, Ht, 6), 0, Ht / 2, 0), 0x9a8567));
    for (let b = 0; b < 7; b++) {
      const y = Ht * (0.45 + b * 0.075), a = rnd() * TAU, len = rr(0.8, 1.5), e = [Math.cos(a) * len, y + len * 0.5, Math.sin(a) * len];
      const br = flat(xf(new THREE.CylinderGeometry(0.012, 0.025, len * 1.1, 4), e[0] / 2, y + len * 0.25, e[2] / 2, -a + Math.PI / 2 * 0, 1, 1, 1, 0, 0), 0x9a8567);
      br.translate(0, 0, 0); // ก้านบาง ๆ
      const dir = new THREE.Vector3(e[0], len * 0.5, e[2]).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const br2 = flat(new THREE.CylinderGeometry(0.01, 0.022, len, 4), 0x9a8567); br2.translate(0, len / 2, 0); br2.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q)); br2.translate(0, y, 0); list.push(br2);
      for (let k = 0; k < 4; k++) { const fo = tint(jitter(new THREE.IcosahedronGeometry(1, 0), 0.4), 0xc2dd80, 0x7fb04a); list.push(xf(fo, e[0] * rr(0.5, 1.05), e[1] + rr(-0.1, 0.25), e[2] * rr(0.5, 1.05), rnd() * TAU, rr(0.2, 0.34), rr(0.1, 0.16), rr(0.2, 0.34))); }
      if (rnd() > 0.35) for (let p = 0; p < 2; p++) { const pl = rr(0.35, 0.55), pd = flat(new THREE.CylinderGeometry(0.012, 0.016, pl, 5), 0x5d8f35); list.push(xf(pd, e[0] * rr(0.6, 0.95) + rr(-0.05, 0.05), e[1] - pl / 2 - 0.05, e[2] * rr(0.6, 0.95) + rr(-0.05, 0.05), 0, 1, 1, 1, rr(-0.15, 0.15), rr(-0.15, 0.15))); }
    }
    return merge(list);
  }
  const moGeos = [moringa(), moringa(), moringa()];
  [3.4, 7.0, 10.6, 13.6].forEach((x, i) => { const m = new THREE.Mesh(moGeos[i % 3], moMat); m.position.set(x, BH, -0.65 + rr(-0.05, 0.05)); m.rotation.y = rnd() * TAU; m.castShadow = true; scene.add(m); });

  /* ---------- สระ + มะพร้าว ---------- */
  const PC = { x: -53, z: 0, rx: 15, rz: 10 };
  const pondTex = waterTex.clone(); pondTex.needsUpdate = true;
  const pondMat = new THREE.MeshStandardMaterial({ map: pondTex, roughness: 0.12, metalness: 0.2, transparent: true, opacity: 0.96 });
  const pond = new THREE.Mesh(new THREE.CircleGeometry(1, 64), pondMat); pond.scale.set(PC.rx, PC.rz, 1); pond.rotation.x = -Math.PI / 2; pond.position.set(PC.x, 0.05, PC.z); pond.receiveShadow = true; scene.add(pond);
  const mud = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ color: 0x6d5236, roughness: 1 })); mud.scale.set(PC.rx + 1.6, PC.rz + 1.4, 1); mud.rotation.x = -Math.PI / 2; mud.position.set(PC.x, 0.02, PC.z); mud.receiveShadow = true; scene.add(mud);
  const bank = new THREE.Mesh(new THREE.RingGeometry(1.06, 1.16, 64), M(0x8b6a45)); bank.scale.set(PC.rx + 1.6, PC.rz + 1.4, 1); bank.rotation.x = -Math.PI / 2; bank.position.set(PC.x, 0.04, PC.z); scene.add(bank);
  // ถนนดินบนคันสระต่อกับคันนา
  const link = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.2), M(0x9a8058, { roughness: 1 })); link.rotation.x = -Math.PI / 2; link.position.set(-35.8, 0.03, -0.2); link.receiveShadow = true; scene.add(link);

  const frondMat = sway(new THREE.MeshStandardMaterial({ map: frondTex, color: 0x4d8a3a, side: THREE.DoubleSide, alphaTest: 0.45, roughness: 0.8 }), 0.025, 1);
  const frondGeo = leaf(2.7, 0.9, 1.1, 2.0, 8, false);
  function palm(x, z, H, lean) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push([lean * t * t * 1.4, t * H, lean * 0.3 * t * t]); }
    g.add(tube(pts, 0.17, M(0x8a7a62, { roughness: 1 }), 14, 7));
    const top = new THREE.Group(); top.position.set(pts[6][0], pts[6][1], pts[6][2]); g.add(top);
    for (let i = 0; i < 12; i++) { const f = new THREE.Mesh(frondGeo, frondMat); f.rotation.y = i / 12 * TAU + rr(-0.1, 0.1); f.rotation.z = rr(-0.15, 0.2); f.scale.setScalar(rr(0.9, 1.25)); f.castShadow = true; top.add(f); }
    for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), M(0x6d8a2a)); c.position.set(rr(-0.25, 0.25), -0.25, rr(-0.25, 0.25)); top.add(c); }
    scene.add(g);
  }
  [[-66, -9, 9, 1], [-63, 8.6, 8, -1], [-44.5, 9.2, 10, 0.7], [-41.2, -10.2, 9.5, -0.8], [-72, 1, 8.5, 1.1], [-58, -13.4, 7.5, 0.6]].forEach(a => palm(a[0], a[1], a[2], a[3]));

  /* ---------- ป่า ฉากหลัง ---------- */
  (function forest() {
    const n = 420, im = new THREE.InstancedMesh(jitter(new THREE.IcosahedronGeometry(1, 2), 0.3), M(0xffffff, { roughness: 1 }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
    for (let i = 0; i < n; i++) { const a = rnd() * TAU, r = 110 + rnd() * 110, s = rr(3, 6.5); m.compose(new THREE.Vector3(Math.cos(a) * r - 10, s * 0.7, Math.sin(a) * r - 10), q, new THREE.Vector3(s, s * rr(0.8, 1.2), s)); im.setMatrixAt(i, m); c.setHSL(0.27 + rnd() * 0.06, 0.4, 0.22 + rnd() * 0.12); im.setColorAt(i, c); }
    scene.add(im);
  })();

  /* ---------- ถังน้ำยกสูง ---------- */
  const TK = { x: -31, y: 2.5 }, tankWater = [], tankShell = [];
  (function tanks() {
    const g = new THREE.Group(); g.position.set(TK.x, 0, -2.4); scene.add(g);
    const steel = M(0x8a949c, { roughness: 0.5, metalness: 0.7 });
    [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].forEach(([a, b]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(0.09, TK.y, 0.09), steel); l.position.set(a * 0.85, TK.y / 2, b * 1.0); l.castShadow = true; g.add(l); });
    [0.7, 1.7].forEach(y => { [-1, 1].forEach(s => { const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.05), steel); b.position.set(0, y, s * 1.0); g.add(b); const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 2.0), steel); b2.position.set(s * 0.68, y, 0); g.add(b2); }); });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 2.3), M(0x6d4a22)); deck.position.y = TK.y + 0.04; deck.castShadow = true; g.add(deck);
    for (let i = 0; i < 2; i++) {
      const z = i ? 0.57 : -0.57;
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 1.1, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x2b6db0, roughness: 0.3, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false })); shell.position.set(0, TK.y + 0.08 + 0.55, z); shell.castShadow = false; g.add(shell); tankShell.push(shell);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.04, 24), M(0x1f4f86, { roughness: 0.4 })); cap.position.set(0, TK.y + 0.08 + 1.12, z); g.add(cap);
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 24), new THREE.MeshStandardMaterial({ color: 0x35b6d4, emissive: 0x0b4a5c, emissiveIntensity: 0.6, roughness: 0.2, transparent: true, opacity: 0.88 })); w.position.set(0, TK.y + 0.08, z); g.add(w); tankWater.push(w);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.03, 24), M(0x1f4f86)); base.position.set(0, TK.y + 0.1, z); g.add(base);
    }
  })();

  /* ---------- ท่อหลัก วาล์ว สายน้ำหยด ---------- */
  const pipeM = M(0x15181b, { roughness: 0.55 }), pipeBlue = M(0x2f7fc4, { roughness: 0.5 });
  const MAIN_Z = -0.22, MAIN_Y = BH + 0.05;
  const mainPts = [[TK.x, TK.y, -2.4 + 0.0], [TK.x, TK.y - 0.2, -2.4], [TK.x + 0.7, 1.0, -1.5], [TK.x + 1.4, MAIN_Y, MAIN_Z], [31, MAIN_Y, MAIN_Z]];
  scene.add(tube([[TK.x, TK.y + 0.0, -1.83], [TK.x, TK.y - 0.35, -1.83], [TK.x + 0.45, 1.3, -1.2], [TK.x + 0.9, 0.9, -0.5], [TK.x + 1.5, MAIN_Y, MAIN_Z]], 0.022, pipeM, 40, 8));
  scene.add(tube([[TK.x + 1.5, MAIN_Y, MAIN_Z], [31, MAIN_Y, MAIN_Z]], 0.02, pipeM, 4, 8));
  const valveG = [], valveLed = [], valveMeshes = [];
  const ledOff = M(0x6a7279), ledOnMat = () => M(0x37e08a, { emissive: 0x37e08a, emissiveIntensity: 1.2 });
  const laterals = [];
  for (let z = 0; z < 4; z++) {
    const vx = ZX[z] + 1.2, g = new THREE.Group(); g.position.set(vx, MAIN_Y, MAIN_Z); scene.add(g); valveG.push(g);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.17, 0.17), M(0x2a2f33, { roughness: 0.4, metalness: 0.5 })); body.castShadow = true; g.add(body);
    const sol = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.17, 12), M(0xc9a227, { roughness: 0.4, metalness: 0.6 })); sol.position.set(0, 0.15, 0); sol.castShadow = true; g.add(sol);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), ledOff.clone()); led.position.set(0, 0.26, 0); g.add(led); valveLed.push(led);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.15; hit.userData.zone = z; g.add(hit); valveMeshes.push(hit);
    // สายน้ำหยดโซนละเส้น ไหล่ใต้ของคัน
    const lx0 = vx + 0.2, lx1 = ZX[z] + ZL - 0.4, lz = 0.2;
    scene.add(tube([[vx, MAIN_Y, MAIN_Z], [vx + 0.15, MAIN_Y - 0.02, lz - 0.1], [lx0, BH + 0.025, lz]], 0.011, pipeM, 6, 6));
    scene.add(tube([[lx0, BH + 0.025, lz], [lx1, BH + 0.025, lz]], 0.009, pipeM, 4, 6));
    const em = []; for (let x = lx0 + 0.6; x < lx1; x += 0.9) em.push({ x, y: BH + 0.02, z: lz });
    em.forEach(p => { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.035, 6), M(0x3a3f45)); d.position.set(p.x, p.y, p.z); scene.add(d); });
    laterals.push({ x0: lx0, x1: lx1, z: lz, vx, em });
  }

  /* ---------- ไหลของน้ำ (อนุภาคเรืองแสงตามเส้นทาง) ---------- */
  const NP = 70, flowIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.028, 6, 5), new THREE.MeshBasicMaterial({ color: 0x7fe8ff }), NP); flowIM.frustumCulled = false; scene.add(flowIM);
  const hoseIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({ color: 0x9ff0ff }), 30); hoseIM.frustumCulled = false; scene.add(hoseIM);
  const dropIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 6, 5), new THREE.MeshBasicMaterial({ color: 0x8fe0ff, transparent: true, opacity: 0.9 }), 120); dropIM.frustumCulled = false; scene.add(dropIM);
  const mtx = new THREE.Matrix4(), hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  function polyAt(pts, lens, total, d) { // จุดที่ระยะ d ตามเส้นหลายส่วน
    let k = 0; while (k < lens.length - 1 && d > lens[k]) { d -= lens[k]; k++; }
    const a = pts[k], b = pts[k + 1], t = Math.min(1, d / (lens[k] || 1)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function mkPath(pts) { const lens = [], tot = pts.reduce((s, p, i) => { if (!i) return 0; const q = pts[i - 1], l = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); lens.push(l); return s + l; }, 0); return { pts, lens, tot }; }
  const zonePaths = laterals.map((L, z) => mkPath([[TK.x, TK.y - 0.3, -1.83], [TK.x + 0.45, 1.3, -1.2], [TK.x + 1.5, MAIN_Y, MAIN_Z], [L.vx, MAIN_Y, MAIN_Z], [L.vx + 0.15, MAIN_Y - 0.02, L.z - 0.1], [L.x0, BH + 0.025, L.z], [L.x1, BH + 0.025, L.z]]));

  /* ---------- สถานีสูบ: โซลาร์ ศาลา ตู้ควบคุม ปั๊ม ---------- */
  let ctlLed, wifiCtl;
  const station = new THREE.Group(); scene.add(station);
  const panelTex = tex(canv(256, 128, (g, w, h) => {
    g.fillStyle = '#0f1d4f'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(150,180,255,.55)'; g.lineWidth = 1;
    for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(i * w / 12, 0); g.lineTo(i * w / 12, h); g.stroke(); }
    for (let j = 0; j <= 3; j++) { g.beginPath(); g.moveTo(0, j * h / 3); g.lineTo(w, j * h / 3); g.stroke(); }
    g.strokeStyle = '#cfd8e6'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
  }));
  const panelMat = new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.2, metalness: 0.55, emissive: 0x16306d, emissiveIntensity: 0 });
  (function solar() {
    const g = new THREE.Group(); g.position.set(-34, 0, 6.2); station.add(g);
    const steel = M(0x9aa3ab, { roughness: 0.5, metalness: 0.7 });
    [-1.2, 1.2].forEach(x => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.1, 0.07), steel); p.position.set(x, 0.55, 0.2); p.castShadow = true; g.add(p); const q = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.6, 0.07), steel); q.position.set(x, 0.3, -0.55); q.rotation.x = -0.25; g.add(q); });
    for (let i = 0; i < 2; i++) { const pm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.04, 1.35), panelMat); pm.position.set(-0.6 + i * 1.2, 1.2, -0.05); pm.rotation.x = -0.32; pm.castShadow = true; g.add(pm); }
  })();
  (function shed() {
    const g = new THREE.Group(); g.position.set(-36.2, 0, 2.6); station.add(g);
    const wood = M(0x7a5532);
    [[-1.4, -1.0], [1.4, -1.0], [-1.4, 1.0], [1.4, 1.0]].forEach(([a, b]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.4, 0.12), wood); p.position.set(a, 1.2, b); p.castShadow = true; g.add(p); });
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.07, 2.7), M(0x2a62c9, { roughness: 0.5, metalness: 0.3 })); roof.position.set(0, 2.5, 0); roof.rotation.z = 0.08; roof.castShadow = true; g.add(roof);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.12, 2.0), M(0xbdb3a0, { roughness: 1 })); floor.position.y = 0.06; g.add(floor);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.28), M(0xdfe5ea, { roughness: 0.4 })); box.position.set(-1.25, 1.35, -0.85); box.castShadow = true; g.add(box);
    ctlLed = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M(0x37e08a, { emissive: 0x37e08a, emissiveIntensity: 1.5 })); ctlLed.position.set(-1.1, 1.6, -0.7); g.add(ctlLed);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5), M(0x222)); ant.position.set(-1.0, 1.9, -0.85); g.add(ant);
    const bat = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.2), M(0x1b1f24)); bat.position.set(0.3, 0.23, -0.8); g.add(bat);
    wifiCtl = new THREE.Sprite(new THREE.SpriteMaterial({ map: wifiTex, color: 0x6fb2ff, transparent: true, depthWrite: false, fog: false })); wifiCtl.scale.set(0.5, 0.5, 1); wifiCtl.position.set(-1.25, 2.15, -0.85); g.add(wifiCtl);
  })();
  // ปั๊มในสระ + สายส่ง
  const pump = new THREE.Group(); pump.position.set(-40.2, 0.0, 0.8); scene.add(pump);
  const pumpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 12), M(0x2e8bd6, { roughness: 0.4, metalness: 0.4 })); pumpBody.position.y = -0.05; pump.add(pumpBody);
  const float = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 16), M(0xe8a22c, { roughness: 0.6 })); float.rotation.x = Math.PI / 2; float.position.y = 0.06; pump.add(float);
  const ripples = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 28), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.set(-40.2, 0.07, 0.8); scene.add(r); ripples.push(r); }
  const hosePts = [[-40.2, 0.1, 0.8], [-39.0, 0.35, 0.4], [-37.2, 0.5, -0.4], [-34.5, 1.2, -1.2], [-32.5, 2.2, -1.8], [TK.x - 0.4, TK.y + 1.35, -1.83], [TK.x, TK.y + 1.38, -1.83]];
  const hoseMesh = tube(hosePts, 0.032, pipeBlue, 40, 8); scene.add(hoseMesh);
  const hosePath = mkPath(hosePts);
  // สายไฟโซลาร์ จากแผงไปตู้ควบคุม และปั๊ม
  scene.add(tube([[-34, 1.0, 5.4], [-35, 0.2, 4.2], [-35.2, 0.15, 3.0], [-36.2, 0.5, 2.0]], 0.012, M(0x1a1a1a), 12, 5));
  scene.add(tube([[-37.4, 0.8, 1.9], [-38.4, 0.15, 1.6], [-39.6, 0.1, 1.1], [-40.2, 0.05, 0.9]], 0.011, M(0x1a1a1a), 12, 5));

  /* ---------- กล้องวงจรปิด 4G เสาสูง ---------- */
  const camPole = new THREE.Group(); camPole.position.set(-27.5, 0, 4.6); scene.add(camPole);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 4.4, 8), M(0xaab2b9, { metalness: 0.6, roughness: 0.4 })); pole.position.y = 2.2; pole.castShadow = true; camPole.add(pole);
  const camHead = new THREE.Group(); camHead.position.y = 4.45; camHead.rotation.y = -1.9; camPole.add(camHead);
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.17, 0.17), M(0xf2f4f6, { roughness: 0.3 })); camBody.castShadow = true; camHead.add(camBody);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12), M(0x0b0d10, { roughness: 0.1, metalness: 0.8 })); lens.rotation.z = Math.PI / 2; lens.position.x = 0.17; camHead.add(lens);
  const camSolar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.2), panelMat); camSolar.position.set(-0.02, 0.14, 0); camSolar.rotation.z = 0.35; camHead.add(camSolar);
  const camLed = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), M(0xff3030, { emissive: 0xff2020, emissiveIntensity: 1.6 })); camLed.position.set(0.12, 0.05, 0.09); camHead.add(camLed);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(7, 22, 4, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }));
  cone.geometry.rotateZ(-Math.PI / 2); cone.geometry.translate(11, 0, 0); cone.visible = false; camHead.add(cone);
  const cctvCam = new THREE.PerspectiveCamera(62, 16 / 9, 0.3, 700); cctvCam.position.set(-27.4, 4.45, 4.6); cctvCam.lookAt(-18, 1.6, -0.2);

  /* ---------- เสาตรวจอากาศ + ถังวัดฝน ---------- */
  const wx = new THREE.Group(); wx.position.set(-22.5, 0, -4.6); scene.add(wx);
  const wp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.6, 8), M(0xb7bec4, { metalness: 0.6 })); wp.position.y = 1.3; wp.castShadow = true; wx.add(wp);
  const wbox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.4, 0.18), M(0xe9edf0)); wbox.position.set(0.1, 1.8, 0); wx.add(wbox);
  const wsol = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.3), panelMat); wsol.position.set(0.1, 2.7, 0); wsol.rotation.x = -0.4; wx.add(wsol);
  const cups = new THREE.Group(); cups.position.y = 2.58; wx.add(cups); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, c = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M(0xe6e6e6)); c.position.set(Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18); cups.add(c); const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.012, 0.012), M(0x666)); arm.position.set(Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09); arm.rotation.y = -a; cups.add(arm); }
  const rainLed = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M(0x4a90ff, { emissive: 0x2060ff, emissiveIntensity: 0 })); rainLed.position.set(0.1, 2.05, 0.1); wx.add(rainLed);

  /* ---------- เซนเซอร์ความชื้นดิน 4 โซน ---------- */
  const sensors = [];
  for (let z = 0; z < 4; z++) {
    const g = new THREE.Group(); g.position.set(zoneCx(z), BH, 0.35); scene.add(g);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.28, 0.012), M(0x2c6e49)); st.position.y = 0.0; g.add(st);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.05), M(0x23272b)); hd.position.y = 0.17; hd.castShadow = true; g.add(hd);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.45, 5), M(0xaab2b9)); post.position.set(0, 0.22, 0); g.add(post);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: wifiTex, color: 0x5ee6b0, transparent: true, depthWrite: false, fog: false, opacity: 0 })); sp.position.y = 0.55; sp.scale.set(0.5, 0.5, 1); g.add(sp);
    sensors.push({ g, sp });
  }

  /* ---------- ฝน ---------- */
  const NR = 1800, rainPos = new Float32Array(NR * 6);
  const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0, fog: false })); rainLines.frustumCulled = false; scene.add(rainLines);
  const rainSeed = []; for (let i = 0; i < NR; i++) rainSeed.push([rnd(), rnd(), rnd()]);
  const splash = new THREE.Group(); scene.add(splash);

  /* ---------- ป้ายชื่อ (HTML) ---------- */
  const labelLayer = document.getElementById('lblLayer');
  const labels = [];
  function addLabel(txt, getPos, cls) { const el = document.createElement('div'); el.className = 'lbl3 ' + (cls || ''); el.textContent = txt; labelLayer.appendChild(el); labels.push({ el, get: getPos, base: txt }); return el; }
  addLabel('ปั๊มจุ่ม DC ในสระ', () => [-40.2, 0.9, 0.8]);
  addLabel('แผงโซลาร์ 12 V', () => [-34, 2.0, 6.2]);
  addLabel('ตู้ควบคุม ESP32', () => [-37.4, 2.3, 1.8]);
  addLabel('ถัง 1,000 ล. ×2', () => [TK.x, TK.y + 1.9, -2.4]);
  for (let z = 0; z < 4; z++) ((zz) => addLabel('วาล์ว โซน ' + (zz + 1), () => [ZX[zz] + 1.2, 1.5, MAIN_Z], 'zl'))(z);
  for (let z = 0; z < 4; z++) ((zz) => addLabel('เซนเซอร์ดิน', () => [zoneCx(zz), BH + 0.95, 0.35], 'sl'))(z);
  addLabel('กล้อง 4G โซลาร์', () => [-27.5, 4.9, 4.6]);
  addLabel('เสาตรวจฝน/ลม', () => [-22.4, 3.0, -4.6]);
  addLabel('ยางนา (เดิม)', () => [yangs[3].position.x, 7.8, 0]);
  addLabel('กล้วยน้ำว้า', () => [-23.5, 3.2, 0.6]);
  addLabel('ชะอม', () => [-8.5, 2.0, 0.6]);
  addLabel('มะรุม', () => [7, 5.4, -0.6]);
  addLabel('ขมิ้น/กระชาย', () => [22, 1.8, 0.2]);
  addLabel('ตะไคร้', () => [-24, 2.1, -0.8]);
  let labelsOn = true;
  function updateLabels() {
    const w = canvas.clientWidth, h = canvas.clientHeight, v = new THREE.Vector3();
    labels.forEach(l => {
      if (!labelsOn) { l.el.style.display = 'none'; return; }
      const p = l.get(); v.set(p[0], p[1], p[2]).project(camera);
      const vis = v.z < 1 && v.z > -1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
      const d = camera.position.distanceTo(new THREE.Vector3(p[0], p[1], p[2]));
      if (!vis || d > 70) { l.el.style.display = 'none'; return; }
      l.el.style.display = 'block'; l.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px,${(-v.y * 0.5 + 0.5) * h}px) translate(-50%,-100%)`; l.el.style.opacity = Math.max(0.35, Math.min(1, (70 - d) / 30));
    });
  }

  /* ---------- กล้อง และมุมมอง ---------- */
  const presets = {
    overview: { p: [-6, 15, 30], t: [-14, 1.2, -1] },
    station: { p: [-27, 5.2, 14], t: [-37, 1.4, 1.5] },
    bund: { p: [-34, 2.4, 6.5], t: [0, 0.9, -0.5] },
    top: { p: [-12, 46, 5], t: [-12, 0, -1] },
    tank: { p: [-24.5, 3.6, 3.6], t: [-31, 2.9, -2.2] }
  };
  let tween = null, walking = false, walkX = -29;
  function view(name) {
    const pr = presets[name]; if (!pr) return; walking = false;
    tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...pr.p), t1: new THREE.Vector3(...pr.t) };
  }
  function walk(on) { walking = on; if (on) { tween = null; walkX = -29; } }
  canvas.addEventListener('pointerdown', () => { walking = false; tween = null; if (Farm3D_onUserMove) Farm3D_onUserMove(); });
  let Farm3D_onUserMove = null;
  camera.position.set(-6, 15, 30); controls.target.set(-14, 1.2, -1); controls.update();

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
  let T = 0, smooth = { tank: 38, pond: 140, wet: [0.4, 0.4, 0.4, 0.4], rain: 0 };
  const flowOffs = [], hoseOffs = []; for (let i = 0; i < NP; i++) flowOffs.push(i / NP); for (let i = 0; i < 30; i++) hoseOffs.push(i / 30);
  const dropPh = []; for (let i = 0; i < 120; i++) dropPh.push(rnd());
  let lastLog = 0;

  function update(dt) {
    const S = Sim.S; T += dt; U.uT.value = T;
    resize();
    // เวลา → ดวงอาทิตย์
    const m = S.minute, sunH = Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, (m - 360) / 720)))), day = sunH, th = Math.PI * (m - 360) / 720;
    const rain = S.rain ? 1 : 0; smooth.rain += (rain - smooth.rain) * Math.min(1, dt * 1.5);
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
    U.uWind.value = 0.8 + 0.5 * Math.sin(T * 0.3) + smooth.rain * 1.4;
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
    pondMat.color.setScalar(0.45 + 0.7 * dayK * (1 - 0.3 * smooth.rain)); ditch.material.color.setScalar(0.45 + 0.7 * dayK);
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
      const L = laterals[az];
      for (let i = 0; i < 120; i++) { const e = L.em[i % L.em.length], ph = (dropPh[i] + T * 0.9) % 1; if (!e) { dropIM.setMatrixAt(i, hidden); continue; } mtx.makeTranslation(e.x + Math.sin(i) * 0.03, e.y - ph * 0.22, e.z + 0.03 + Math.cos(i) * 0.03); const sc = ph < 0.9 ? 1 - ph * 0.5 : 0; mtx.scale(new THREE.Vector3(sc, sc * 1.4, sc)); dropIM.setMatrixAt(i, mtx); }
    } else { for (let i = 0; i < NP; i++) flowIM.setMatrixAt(i, hidden); for (let i = 0; i < 120; i++) dropIM.setMatrixAt(i, hidden); }
    flowIM.instanceMatrix.needsUpdate = true; dropIM.instanceMatrix.needsUpdate = true;
    // ความชื้นดิน → สีฟางและเซนเซอร์
    for (let z = 0; z < 4; z++) {
      const target = Math.min(1, S.moist[z] / 60); smooth.wet[z] += (target - smooth.wet[z]) * Math.min(1, dt * 2);
      const w = smooth.wet[z]; strawMats[z].color.setRGB(1 - 0.52 * w, 1 - 0.55 * w, 1 - 0.5 * w);
      const bad = S.inj.sensor && z === 2; const sp = sensors[z].sp; const ph = (T * 0.5 + z * 0.25) % 1;
      sp.material.opacity = (ph < 0.6 ? Math.sin(ph / 0.6 * Math.PI) : 0) * 0.9; sp.material.color.setHex(bad ? 0xff5a5a : 0x5ee6b0); const sc = 0.4 + ph * 0.5; sp.scale.set(sc, sc, 1);
    }
    // ฝน
    const ra = smooth.rain; rainLines.material.opacity = ra * 0.55; rainLines.visible = ra > 0.02;
    if (rainLines.visible) {
      const cx = controls.target.x, cz = controls.target.z, a = rainGeo.attributes.position.array;
      for (let i = 0; i < NR; i++) { const s = rainSeed[i], y = 18 - ((s[2] * 18 + T * 22) % 18), x = cx + (s[0] - 0.5) * 60 + y * 0.12, z = cz + (s[1] - 0.5) * 50; a[i * 6] = x; a[i * 6 + 1] = y; a[i * 6 + 2] = z; a[i * 6 + 3] = x - 0.04; a[i * 6 + 4] = y - 0.6; a[i * 6 + 5] = z; }
      rainGeo.attributes.position.needsUpdate = true;
    }
    // ใบไม้โยกทิศ
    // กล้อง: เดินชม / tween
    if (tween) { tween.t = Math.min(1, tween.t + dt / 1.3); const k = tween.t < 0.5 ? 2 * tween.t * tween.t : 1 - Math.pow(-2 * tween.t + 2, 2) / 2; camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k); if (tween.t >= 1) tween = null; }
    if (walking) { walkX += dt * 1.6; if (walkX > 29) walkX = -29; camera.position.set(walkX, 1.85, 1.9); controls.target.set(walkX + 8, 1.1, -0.3); }
    controls.update();
    // ป้าย: เปลี่ยนข้อความตามสถานะ
    if (T - lastLog > 0.25) { lastLog = T; labels.forEach(l => { if (/^วาล์ว โซน (\d)/.test(l.base)) { const z = +l.base.match(/(\d)$/)[1] - 1; l.el.classList.toggle('on', !!S.valve[z]); l.el.textContent = l.base + (S.valve[z] ? ' · เปิด' : ''); } if (l.base === 'เซนเซอร์ดิน') { const idx = labels.filter(x => x.base === 'เซนเซอร์ดิน').indexOf(l); l.el.textContent = (S.inj.sensor && idx === 2) ? 'เซนเซอร์ขาด!' : 'ดิน ' + Math.round(S.moist[idx]) + '%'; l.el.classList.toggle('bad', S.inj.sensor && idx === 2); } if (l.base === 'ถัง 1,000 ล. ×2') l.el.textContent = 'ถัง ' + Math.round(S.tankL) + ' ล.'; if (l.base === 'ปั๊มจุ่ม DC ในสระ') l.el.textContent = 'ปั๊ม ' + (pumping ? 'กำลังสูบ' : S.pump ? 'รอแสง' : 'หยุด'); }); }
    updateLabels();
  }

  function render() {
    renderer.render(scene, camera);
    if (cctvActive && r2) {
      cctvAcc += 1;
      if (cctvAcc % 6 === 0) { const w = cctvCanvas.clientWidth || 300, h = cctvCanvas.clientHeight || 170; if (cctvCanvas.width !== w || cctvCanvas.height !== h) { r2.setSize(w, h, false); cctvCam.aspect = w / h; cctvCam.updateProjectionMatrix(); } cctvCam.position.set(-27.4, 4.5, 4.6); cctvCam.lookAt(-14, 1.0, -0.4); r2.render(scene, cctvCam); }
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
