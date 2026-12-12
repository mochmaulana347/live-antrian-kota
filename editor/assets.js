/* ============================================================
   TownAssets — paket aset Queue Town (Three.js r128, tanpa build step)
   Dipakai bersama oleh: editor map, aplikasi live, short animasi.
   Cara pakai:
     <script src="../public/three.min.js"></script>
     <script src="assets.js"></script>
     const base = TownAssets.createBase(scene);          // langit, tanah, jalan, lampu cahaya
     const kota = TownAssets.buildLayout(scene, layout); // semua objek dari JSON layout
     const fx   = new TownAssets.Effects(scene);         // confetti, debu, kupu-kupu, burung
     fx.setGate(kota.gate); fx.openGate(true); fx.burstConfetti(0,3.4,0);
     // tiap frame: fx.update(dt, now); TownAssets.animateCharacter(char, now, walking, dt);
   Layout JSON: {version:1, items:[{id,type,x,z,rotY,scale,props:{...}}]}
   ============================================================ */
(function (global) {
'use strict';
const THREE = global.THREE;
if (!THREE) throw new Error('TownAssets butuh THREE (three.min.js r128) dimuat lebih dulu');

/* ---------- helper bersama (material & geometry di-cache) ---------- */
/* tekstur bahan prosedural: noise halus + kotoran tipis di kaki permukaan.
   Dipakai sebagai map pengali di semua material solid supaya dinding/atap
   tidak mulus polos seperti plastik, tetap kartun vivid. */
let noiseTex = null;
function getNoiseTex() {
  if (noiseTex) return noiseTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 128, 128);
  let sd = 987654;
  const rnd = () => { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return sd / 0x7fffffff; };
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = rnd() < .5 ? 'rgba(40,30,20,.055)' : 'rgba(255,255,255,.07)';
    ctx.fillRect(rnd() * 128, rnd() * 128, 1.6, 1.6);
  }
  for (let i = 0; i < 26; i++) { // bercak belang sangat halus
    ctx.fillStyle = rnd() < .5 ? 'rgba(60,45,30,.045)' : 'rgba(255,250,240,.05)';
    ctx.beginPath(); ctx.ellipse(rnd() * 128, rnd() * 128, 6 + rnd() * 16, 4 + rnd() * 9, rnd() * 3, 0, 7); ctx.fill();
  }
  // kotoran di kaki: gelap tipis di dasar tekstur (v=0 = bawah sisi kotak)
  const gr = ctx.createLinearGradient(0, 128, 0, 104);
  gr.addColorStop(0, 'rgba(52,38,24,.20)'); gr.addColorStop(1, 'rgba(52,38,24,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 104, 128, 24);
  noiseTex = new THREE.CanvasTexture(cv);
  noiseTex.encoding = THREE.sRGBEncoding;
  noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
  return noiseTex;
}
const M = c => new THREE.MeshStandardMaterial({ color: c, map: getNoiseTex(), roughness: .88, metalness: 0 });
const matCache = new Map();
const SM = c => { if (!matCache.has(c)) matCache.set(c, M(c)); return matCache.get(c); };
/* AO palsu: bidang gelap lembut di kaki objek + tint pantulan warna dinding ke tanah */
let aoTex = null;
function getAoTex() {
  if (aoTex) return aoTex;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const ctx = cv.getContext('2d');
  const gr = ctx.createRadialGradient(64, 64, 18, 64, 64, 64);
  gr.addColorStop(0, 'rgba(24,20,14,.42)'); gr.addColorStop(.62, 'rgba(24,20,14,.20)');
  gr.addColorStop(1, 'rgba(24,20,14,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 128, 128);
  aoTex = new THREE.CanvasTexture(cv);
  return aoTex;
}
function aoSkirt(w, d, parent, tint) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.55, d * 1.55),
    new THREE.MeshBasicMaterial({ map: getAoTex(), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = .045; m.renderOrder = 1; parent.add(m);
  if (tint != null) { // rona pantulan warna bangunan ke tanah sekitarnya
    const t = new THREE.Mesh(new THREE.PlaneGeometry(w * 2.1, d * 2.1),
      new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: .13, depthWrite: false }));
    t.rotation.x = -Math.PI / 2; t.position.y = .035; t.renderOrder = 1; parent.add(t);
  }
  return m;
}
const geoCache = new Map();
const BG = (w, h, d) => { const k = w + 'x' + h + 'x' + d; if (!geoCache.has(k)) geoCache.set(k, new THREE.BoxGeometry(w, h, d)); return geoCache.get(k); };
function sbox(w, h, d, c, x, y, z, parent) {
  const m = new THREE.Mesh(BG(w, h, d), SM(c));
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  (parent || new THREE.Group()).add(m); return m;
}
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function signTex(txt, bg, fg) {
  return canvasTex(256, 64, (g, w, hh) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, hh);
    g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, hh - 8);
    g.fillStyle = fg; g.font = 'bold 34px sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, hh / 2 + 2);
  });
}
const pickA = a => a[Math.floor(Math.random() * a.length)];
const randA = (a, b) => a + Math.random() * (b - a);
const winLit = new THREE.MeshBasicMaterial({ color: 0xffe9a8 });
const winDark = new THREE.MeshBasicMaterial({ color: 0x2e4a5e });
function setNightWindows(on) {
  winDark.color.setHex(on ? 0xffd98a : 0x2e4a5e);
  lampGlow.color.setHex(on ? 0xffd98a : 0xffe9a8);
}
const winGeo = new THREE.PlaneGeometry(.55, .75);
const lampGlow = new THREE.MeshBasicMaterial({ color: 0xffe9a8 });

/* ---------- alas: langit, cahaya, tanah, jalan ---------- */
function createBase(scene) {
  scene.background = new THREE.Color(0x9fd8e8);
  scene.fog = new THREE.Fog(0xbfe3ec, 38, 95);
  scene.add(new THREE.HemisphereLight(0xeaf6ff, 0x8a7a5a, .75));
  const sun = new THREE.DirectionalLight(0xffffff, .8);
  sun.position.set(10, 20, 8); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25 });
  scene.add(sun);
  const g = new THREE.Group(); g.name = 'base'; scene.add(g);
  const skyTex = canvasTex(16, 256, (ctx, w, hh) => {
    const gr = ctx.createLinearGradient(0, 0, 0, hh);
    gr.addColorStop(0, '#5fb6dd'); gr.addColorStop(.55, '#9fd8e8'); gr.addColorStop(1, '#e8f3e2');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, hh);
  });
  g.add(new THREE.Mesh(new THREE.SphereGeometry(90, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })));
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(4, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff3b0, fog: false }));
  sunDisc.position.set(28, 34, -70); sunDisc.lookAt(0, 2, 10); g.add(sunDisc);
  const grassTex = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#55a83a'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = ['rgba(20,60,10,.28)', 'rgba(140,210,90,.30)', 'rgba(35,95,25,.35)'][i % 3];
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 3.2);
    }
  }); grassTex.repeat.set(18, 26);
  const ground = new THREE.Mesh(new THREE.BoxGeometry(80, .2, 80),
    new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 }));
  ground.position.y = -.1; ground.receiveShadow = true; ground.name = 'ground'; g.add(ground);
  const roadTex = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5d6679'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.10)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 3.2);
    }
  }); roadTex.repeat.set(2, 30);
  const road = new THREE.Mesh(new THREE.BoxGeometry(4, .05, 60),
    new THREE.MeshStandardMaterial({ map: roadTex, roughness: .95 }));
  road.position.set(0, .01, -5); road.receiveShadow = true; road.name = 'ground'; g.add(road);
  sbox(1.4, .14, 64, 0xd8d2c4, -2.75, .05, -4, g);
  sbox(1.4, .14, 64, 0xd8d2c4, 2.75, .05, -4, g);
  const dashM = SM(0xf7f3e2);
  for (let z = -30; z < 26; z += 3) {
    if (Math.abs(z - 2.5) < 2.4) continue;
    const d = new THREE.Mesh(BG(.22, .03, 1.4), dashM);
    d.position.set(0, .06, z); d.receiveShadow = true; g.add(d);
  }
  for (let x = -1.6; x <= 1.7; x += .8) {
    const d = new THREE.Mesh(BG(.5, .03, 1.6), dashM);
    d.position.set(x, .06, 2.5); d.receiveShadow = true; g.add(d);
  }
  // petak bunga + batu kecil (instanced, ringan)
  const dummyO = new THREE.Object3D();
  const flowers = new THREE.InstancedMesh(BG(.17, .17, .17),
    new THREE.MeshLambertMaterial({ color: 0xffffff }), 140);
  const cols = [0xe94f64, 0xffcf3f, 0xff8fab, 0xffffff, 0xb388ff, 0xff8c42].map(c => new THREE.Color(c));
  for (let i = 0; i < 140; i++) {
    const side = Math.random() < .5 ? -1 : 1;
    dummyO.position.set(side * (3.8 + Math.random() * 7), .14, -26 + Math.random() * 52);
    dummyO.rotation.set(0, Math.random() * 3, 0); dummyO.scale.set(1, 1, 1); dummyO.updateMatrix();
    flowers.setMatrixAt(i, dummyO.matrix); flowers.setColorAt(i, cols[i % 6]);
  }
  g.add(flowers);
  const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.22), SM(0x9aa0a3), 40);
  for (let i = 0; i < 40; i++) {
    const side = Math.random() < .5 ? -1 : 1;
    dummyO.position.set(side * (3.6 + Math.random() * 8), .1, -26 + Math.random() * 52);
    dummyO.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    const sc = .6 + Math.random() * 1.1; dummyO.scale.set(sc, sc * .7, sc); dummyO.updateMatrix();
    rocks.setMatrixAt(i, dummyO.matrix);
  }
  rocks.castShadow = true; g.add(rocks);
  return g;
}

/* ---------- bangunan & properti map ---------- */
function buildBuilding(p) {
  const w = p.w || 4, hh = p.h || 5, d = p.d || 4.5;
  const color = p.color != null ? p.color : 0xf2a65a;
  const roof = p.roof != null ? p.roof : 0xb84a39;
  const face = p.face === -1 ? -1 : 1; // arah muka bangunan (+1 ke kanan, -1 ke kiri)
  const g = new THREE.Group();
  aoSkirt(w, d, g, color);
  const trim = p.trim != null ? p.trim : 0xfff6e3;
  sbox(w + .3, .55, d + .3, 0x8a6a4f, 0, .27, 0, g);              // plinth batu
  sbox(w, hh, d, color, 0, hh / 2, 0, g);
  [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([cx, cz]) =>
    sbox(.26, hh, .26, trim, cx, hh / 2, cz, g));                 // pilaster sudut
  sbox(w + .16, .3, d + .16, trim, 0, Math.min(hh - .4, 2.95), 0, g); // lis lantai dasar
  sbox(w + .4, .3, d + .4, trim, 0, hh + .12, 0, g);              // lis atap
  const rf = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * .8, 1.6, 4), SM(roof));
  rf.position.y = hh + 1.05; rf.rotation.y = Math.PI / 4;
  rf.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); rf.castShadow = true; g.add(rf);
  sbox(.34, .22, .34, trim, 0, hh + 1.92, 0, g);                  // puncak atap
  if (hh >= 5) sbox(.45, .95, .45, 0xb85c38, w * .28, hh + 1.15, -d * .22, g); // cerobong
  const fx = face * (w / 2 + .03);
  const cols = Math.max(2, Math.floor(d / 1.3)), rows = Math.max(1, Math.floor(hh / 1.7));
  const frameGeo = new THREE.PlaneGeometry(.72, .92);
  for (let r2 = 0; r2 < rows; r2++) for (let c2 = 0; c2 < cols; c2++) {
    const wz = -d / 2 + .85 + c2 * ((d - 1.7) / Math.max(1, cols - 1) || 0);
    const wy = 1.45 + r2 * 1.7;
    if (r2 === 0 && Math.abs(wz) < .75) continue;                 // ruang pintu
    const fr = new THREE.Mesh(frameGeo, SM(trim));
    fr.position.set(fx, wy, wz); fr.rotation.y = face * Math.PI / 2; g.add(fr);
    const win = new THREE.Mesh(winGeo, Math.random() < .16 ? winLit : winDark);
    win.position.set(fx + face * .015, wy, wz);
    win.rotation.y = face * Math.PI / 2; g.add(win);
    sbox(.08, .1, .78, trim, fx, wy - .5, wz, g);
    sbox(.06, .8, .3, roof, fx, wy, wz - .52, g);                 // daun jendela
    sbox(.06, .8, .3, roof, fx, wy, wz + .52, g);
  }
  // jendela samping (sisi z) supaya bangunan tidak polos dari samping
  [-1, 1].forEach(sz => {
    for (let r2 = 0; r2 < rows; r2++) {
      const wy = 1.45 + r2 * 1.7;
      const fr = new THREE.Mesh(frameGeo, SM(trim));
      fr.position.set(0, wy, sz * (d / 2 + .03)); fr.rotation.y = sz > 0 ? 0 : Math.PI; g.add(fr);
      const win = new THREE.Mesh(winGeo, Math.random() < .16 ? winLit : winDark);
      win.position.set(0, wy, sz * (d / 2 + .045)); win.rotation.y = sz > 0 ? 0 : Math.PI; g.add(win);
    }
  });
  sbox(.1, 2.1, 1.2, trim, fx, 1.05, 0, g);                       // kusen pintu
  sbox(.12, 1.95, 1, roof, fx + face * .01, .98, 0, g);
  sbox(.7, .16, 1.5, 0xcbb894, fx + face * .35, .08, 0, g);       // undakan
  // awning belang di atas pintu/jendela dasar
  const awnTex = canvasTex(128, 64, (ctx, cw, ch) => {
    const hex = '#' + new THREE.Color(roof).getHexString();
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? hex : '#fff6e3'; ctx.fillRect(i * cw / 8, 0, cw / 8, ch); }
  });
  const awn = new THREE.Mesh(new THREE.BoxGeometry(.95, .09, Math.min(d - .4, 3.4)),
    new THREE.MeshStandardMaterial({ map: awnTex, roughness: .9 }));
  awn.position.set(fx + face * .48, 2.32, 0); awn.rotation.z = face * -.32;
  awn.castShadow = true; g.add(awn);
  if (p.sign) {
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .6),
      new THREE.MeshBasicMaterial({ map: signTex(p.sign[0], p.sign[1], p.sign[2]) }));
    sp.position.set(fx + face * .06, 2.65, 0); sp.rotation.y = face * Math.PI / 2; g.add(sp);
  }
  return g;
}
function buildClockTower() {
  const tw = new THREE.Group();
  sbox(3.4, 13, 3.4, 0xf5e6c8, 0, 6.5, 0, tw);
  sbox(4, .5, 4, 0xb84a39, 0, 13.2, 0, tw);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(2.6, 4, 4), SM(0x2f6f79));
  sp.position.y = 15.4; sp.rotation.y = Math.PI / 4; sp.castShadow = true; tw.add(sp);
  const clockTex = canvasTex(256, 256, (ctx) => {
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(128, 128, 120, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 10; ctx.stroke(); ctx.fillStyle = '#333';
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2; ctx.save();
      ctx.translate(128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98); ctx.rotate(a);
      ctx.fillRect(-4, -12, 8, 24); ctx.restore();
    }
    ctx.strokeStyle = '#222'; ctx.lineCap = 'round'; ctx.lineWidth = 13;
    ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128 + 52, 128 - 38); ctx.stroke();
    ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128 - 14, 128 - 84); ctx.stroke();
  });
  const clock = new THREE.Mesh(new THREE.CircleGeometry(1.35, 32),
    new THREE.MeshBasicMaterial({ map: clockTex, transparent: true }));
  clock.position.set(0, 11, 1.73); tw.add(clock);
  for (let i = 0; i < 4; i++) {
    const win = new THREE.Mesh(winGeo, winLit); win.position.set(0, 3 + i * 2.2, 1.73); tw.add(win);
  }
  return tw;
}
function buildGate() {
  const g = new THREE.Group();
  g.name = 'gerbang-queue-town';
  const gateLight = new THREE.PointLight(0xffc873, .22, 15);
  gateLight.position.set(0, 2.7, -2.4); g.add(gateLight);
  const gateGlow = new THREE.Mesh(new THREE.PlaneGeometry(4.55, 3.95),
    new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0, depthWrite: false }));
  gateGlow.position.set(0, 2, -.72); g.add(gateGlow);

  const flags = [], lanterns = [];
  const gold = SM(0xd9a441), iron = SM(0x37474f), cream = 0xf5ead2;
  // undakan batu di ambang gerbang
  sbox(5.7, .18, 1.65, 0xcbb894, 0, .09, .18, g);
  sbox(5.15, .16, 1.3, 0xe2d2ae, 0, .25, .08, g);
  sbox(4.55, .07, .18, 0xd9a441, 0, .36, .72, g);

  [-2.35, 2.35].forEach((px, side) => {
    const dir = side ? 1 : -1;
    // alas berundak + badan pilar batu
    sbox(1.28, .34, 1.28, 0xbfa77e, px, .34, 0, g);
    sbox(1.08, .3, 1.08, 0xd8c49c, px, .64, 0, g);
    sbox(.9, 3.72, .9, 0xe8dcc4, px, 2.62, 0, g);
    // panel muka + lis vertikal/horizontal (detail batu, bukan polos)
    sbox(.58, 3.05, .07, 0xf2e7cf, px, 2.58, .49, g);
    sbox(.09, 3.25, .09, 0xc9ad7d, px - .36, 2.58, .5, g);
    sbox(.09, 3.25, .09, 0xc9ad7d, px + .36, 2.58, .5, g);
    [.98, 2.58, 4.18].forEach(y => sbox(1.02, .17, 1.02, 0xd8c49c, px, y, 0, g));
    // medali emas kecil di muka pilar
    const medal = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .07, 18), gold);
    medal.rotation.x = Math.PI / 2; medal.position.set(px, 3.55, .56); medal.castShadow = true; g.add(medal);
    const medalDot = new THREE.Mesh(new THREE.SphereGeometry(.065, 10, 8), SM(0x0b4d45));
    medalDot.position.set(px, 3.55, .62); g.add(medalDot);
    // kapital + finial, tanpa kanopi yang menutup papan
    sbox(1.16, .28, 1.16, 0xff6b5a, px, 4.62, 0, g);
    sbox(1.3, .18, 1.3, cream, px, 4.84, 0, g);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(.19, 14, 10), gold);
    finial.position.set(px, 5.12, 0); finial.castShadow = true; g.add(finial);
    // tanaman rambat + bunga di sisi luar muka pilar (tidak menutup jalan/papan)
    for (let i = 0; i < 12; i++) {
      const y = .82 + i * .29;
      const x = px + dir * (.43 + Math.sin(i * 1.35) * .07);
      sbox(.2, .17, .12, i % 2 ? 0x3e9c35 : 0x57b84a, x, y, .5, g);
      if (i % 3 === 1) sbox(.14, .14, .14, [0xe94f64, 0xffcf3f, 0xff8fab][(i / 3 | 0) % 3],
        x + dir * .1, y + .08, .58, g);
    }
    // tiang umbul-umbul di atas pilar
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.035, .045, 1.55, 8), iron);
    pole.position.set(px, 5.85, 0); pole.castShadow = true; g.add(pole);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(.075, 10, 8), gold);
    tip.position.set(px, 6.66, 0); g.add(tip);
    const flagPivot = new THREE.Group();
    flagPivot.position.set(px, 6.42, 0); g.add(flagPivot);
    const flag = new THREE.Mesh(new THREE.ConeGeometry(.27, 1.28, 4),
      SM(side ? 0x2f9e8f : 0xe94f64));
    flag.rotation.z = -dir * Math.PI / 2;
    flag.scale.set(1, 1, .18);
    flag.position.set(dir * .66, -.08, 0);
    flag.castShadow = true; flagPivot.add(flag);
    const flagStripe = sbox(.12, .34, .05, 0xffd94d, dir * .18, -.08, .035, flagPivot);
    flagStripe.rotation.z = dir * .12;
    flags.push({ pivot: flagPivot, phase: side * 1.7, dir });
  });

  // balok atas berlapis: coral, lis krem, aksen teal
  sbox(6.25, .86, 1.08, 0xff6b5a, 0, 4.83, 0, g);
  sbox(6.5, .2, 1.24, cream, 0, 5.34, 0, g);
  sbox(6.42, .16, 1.18, 0x0b4d45, 0, 4.34, 0, g);
  sbox(4.35, .82, .09, 0x0b4d45, 0, 4.84, .57, g);
  const gt = new THREE.Mesh(new THREE.PlaneGeometry(3.95, .68),
    new THREE.MeshBasicMaterial({ map: signTex('QUEUE TOWN', '#0b4d45', '#ffd98a') }));
  gt.position.set(0, 4.84, .635); gt.name = 'papan-queue-town'; g.add(gt);
  // paku/medali emas di lis atas, jauh dari teks papan
  [-2.85, -2.35, 2.35, 2.85].forEach(x => {
    const stud = new THREE.Mesh(new THREE.SphereGeometry(.085, 10, 8), gold);
    stud.position.set(x, 5.34, .64); g.add(stud);
  });
  // ornamen lengkung tipis di bawah balok, tidak menghalangi pintu
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.82, .065, 8, 36, Math.PI), gold);
  arch.position.set(0, 4.28, .56); arch.rotation.z = Math.PI; arch.scale.y = .28; arch.castShadow = true; g.add(arch);

  // lentera hangat menggantung di kedua sisi papan
  [-2.35, 2.35].forEach((px, side) => {
    const dir = side ? 1 : -1;
    sbox(.58, .09, .12, 0x37474f, px - dir * .18, 4.3, .72, g);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .34, 6), iron);
    chain.position.set(px - dir * .42, 4.1, .72); g.add(chain);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(.34, .3, 8), SM(0x2f6f79));
    cap.position.set(px - dir * .42, 3.98, .72); cap.castShadow = true; g.add(cap);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffdf9e });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.23, 14, 10), bulbMat);
    bulb.position.set(px - dir * .42, 3.7, .72); g.add(bulb);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(.2, .24, .1, 10), iron);
    base.position.set(px - dir * .42, 3.45, .72); g.add(base);
    lanterns.push({ bulb, mat: bulbMat, phase: side * 2.1 });
  });

  // kisi transom di atas daun pintu
  sbox(3.9, .14, .16, 0x6d4c41, 0, 3.82, 0, g);
  for (let i = 0; i < 9; i++) sbox(.07, .48, .09, 0xd9a441, -1.72 + i * .43, 4.08, 0, g);

  const doorL = new THREE.Group(), doorR = new THREE.Group();
  doorL.position.set(-1.92, 0, 0); doorR.position.set(1.92, 0, 0); g.add(doorL, doorR);
  [[doorL, 1], [doorR, -1]].forEach(([door, dir]) => {
    // papan vertikal dengan rona bergantian
    for (let i = 0; i < 5; i++) {
      sbox(.36, 3.62, .15, i % 2 ? 0x845231 : 0x744326,
        dir * (.2 + i * .375), 1.98, 0, door);
    }
    // palang besi horizontal + diagonal
    [.72, 1.98, 3.24].forEach(y => sbox(1.86, .17, .07, 0x37474f, dir * .95, y, .12, door));
    const brace = sbox(2.25, .15, .06, 0x5d3820, dir * .95, 1.98, .16, door);
    brace.rotation.z = dir * .72;
    // engsel besi + paku emas
    [.72, 3.24].forEach(y => {
      sbox(.48, .24, .09, 0x263238, dir * .22, y, .17, door);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .34, 10), gold);
      pin.position.set(dir * .03, y, .18); door.add(pin);
    });
    [.35, .95, 1.55].forEach(x => [.72, 3.24].forEach(y => {
      const stud = new THREE.Mesh(new THREE.SphereGeometry(.055, 8, 6), gold);
      stud.position.set(dir * x, y, .2); door.add(stud);
    }));
    // cincin kenop emas
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .07, 14), gold);
    mount.rotation.x = Math.PI / 2; mount.position.set(dir * 1.68, 1.98, .17); door.add(mount);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.17, .035, 8, 20), gold);
    ring.position.set(dir * 1.68, 1.78, .23); ring.castShadow = true; door.add(ring);
  });
  g.userData.gate = { doorL, doorR, gateLight, gateGlow, flags, lanterns };
  return g;
}
function buildTree() {
  const g = new THREE.Group();
  const blob = new THREE.Mesh(new THREE.CircleGeometry(1.05, 18),
    new THREE.MeshBasicMaterial({ color: 0x1c3d14, transparent: true, opacity: .2, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = .04; g.add(blob); // bayangan kontak
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(.16, .24, 1.5, 7), SM(0x6d4c41));
  tr.position.y = .75; tr.castShadow = true; g.add(tr);
  const greens = [[0x2e7d32, 0x388e3c, 0x27692b, 0x43a047], [0x357a2e, 0x43a047, 0x2e6b28, 0x57b04a],
    [0x2f7a4d, 0x3d995e, 0x276b40, 0x4cb06a]][Math.floor(Math.random() * 3)];
  [[0, 2.1, 0, 1.7], [.55, 2.7, .2, 1.25], [-.5, 2.8, -.15, 1.15], [0, 3.4, 0, .95]]
    .forEach(([tx, ty, tz, ts], i) => sbox(ts, ts, ts, greens[i], tx, ty, tz, g));
  if (Math.random() < .3) for (let i = 0; i < 5; i++)           // buah merah
    sbox(.17, .17, .17, 0xe94f64, randA(-.8, .8), randA(1.9, 3.1), randA(-.8, .8), g);
  return g;
}
function buildLamp(p) {
  const g = new THREE.Group();
  const dir = p && p.face === -1 ? -1 : 1; // arah lengan lampu
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, 3.4, 8), SM(0x37474f));
  pole.position.y = 1.7; pole.castShadow = true; g.add(pole);
  sbox(.7, .1, .14, 0x37474f, dir * .3, 3.4, 0, g);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 10), lampGlow);
  bulb.position.set(dir * .62, 3.22, 0); g.add(bulb);
  return g;
}
function buildBench() {
  const g = new THREE.Group();
  sbox(1.7, .1, .5, 0x8a5a3b, 0, .48, 0, g);
  sbox(1.7, .45, .09, 0x8a5a3b, 0, .85, -.24, g);
  sbox(.12, .48, .45, 0x37474f, -.7, .24, 0, g);
  sbox(.12, .48, .45, 0x37474f, .7, .24, 0, g);
  return g;
}
function buildFlowerPot() {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.34, .26, .5, 10), SM(0xb85c38));
  pot.position.y = .25; pot.castShadow = true; g.add(pot);
  sbox(.55, .3, .55, 0x3e9c35, 0, .62, 0, g);
  [0xe94f64, 0xffcf3f, 0xff8fab, 0xffffff].forEach((c, i) =>
    sbox(.16, .16, .16, c, (i % 2 ? .2 : -.2), .85, (i < 2 ? .18 : -.18), g));
  return g;
}
function buildJail() {
  const g = new THREE.Group();
  sbox(3, .15, 2.4, 0x6d6d73, 0, .07, 0, g);
  sbox(3.2, .2, 2.6, 0x45454c, 0, 2.6, 0, g);
  const barM = M(0x2b2b30), geo = new THREE.CylinderGeometry(.05, .05, 2.5, 6);
  for (let i = 0; i <= 10; i++) {
    const x = -1.5 + i * .3;
    [[x, 1.2], [x, -1.2]].forEach(([bx, bz]) => {
      const b = new THREE.Mesh(geo, barM); b.position.set(bx, 1.3, bz); g.add(b);
    });
  }
  for (let i = 0; i <= 8; i++) {
    const z = -1.2 + i * .3;
    [-1.5, 1.5].forEach(bx => {
      const b = new THREE.Mesh(geo, barM); b.position.set(bx, 1.3, z); g.add(b);
    });
  }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .45),
    new THREE.MeshBasicMaterial({ map: signTex('JAIL', '#c0392b', '#ffffff') }));
  sign.position.set(0, 3, 1.31); g.add(sign);
  return g;
}
function buildCloud() {
  const cl = new THREE.Group();
  const cm = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const cmShade = new THREE.MeshLambertMaterial({ color: 0xdcecf5 });
  const puffs = 5 + Math.floor(Math.random() * 3);
  for (let j = 0; j < puffs; j++) {
    const r = 1.1 + Math.random() * 1.15;
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), j % 3 === 2 ? cmShade : cm);
    b.position.set(j * 1.55 - puffs * .75, Math.random() * .55, Math.random() * 1.1 - .55);
    b.scale.y = .58; cl.add(b);
  }
  const base = new THREE.Mesh(new THREE.SphereGeometry(2.6, 14, 10), cmShade);
  base.position.y = -.42; base.scale.set(1.5, .34, .8); cl.add(base);
  cl.userData.cloudSpeed = .25 + Math.random() * .35;
  cl.userData.cloudMats = [cm, cmShade];
  return cl;
}
function buildPodium() {
  const g = new THREE.Group();
  sbox(.9, 1, .6, 0x6b4f3a, 0, .5, 0, g);
  return g;
}

/* ---------- karakter blocky ---------- */
const SKINS = ['#f6cfa5', '#eebd93', '#d99e6a', '#b97a4e', '#8c5a36', '#f9dcbc'];
const HAIRC = [0x26221f, 0x4a3220, 0x8a5a2b, 0xd9b36a, 0xb03a2e, 0xe550a5, 0x3b6ea5, 0x27ae60];
const PANTS = [0x2c3e50, 0x34495e, 0x5d4037, 0x37474f, 0x4a4a68, 0x6d4c41];
const FABRICS = [
  { j: 'kotak', w1: '#4a8ad8', w2: '#1d4f9e', w3: 'rgba(230,240,255,.65)' },
  { j: 'kotak', w1: '#c8423a', w2: '#7a1e1a', w3: 'rgba(255,230,220,.55)' },
  { j: 'garis', w1: '#f2f0ea', w2: '#d33a30' }, { j: 'garis', w1: '#f2f0ea', w2: '#2f5fb0' },
  { j: 'batik', w1: '#6b3a1e', w2: '#e8cf9a', w3: '#2a160a' },
  { j: 'batik', w1: '#24406e', w2: '#e3d6b0', w3: '#101c33' },
  { j: 'koko', w1: '#f0ebde', w2: '#c9a64a' }, { j: 'rompi', w1: '#e8742a', w2: '#e9e6a6' },
  { j: 'polos', w1: '#27ae60' }, { j: 'polos', w1: '#8e44ad' }, { j: 'polos', w1: '#16a3a3' }];
function fabricTex(f) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = f.w1; g.fillRect(0, 0, w, h);
    if (f.j === 'kotak') {
      const p = 64; g.globalAlpha = .5; g.fillStyle = f.w2;
      for (let x = 0; x < w; x += p) g.fillRect(x, 0, p * .4, h);
      for (let y = 0; y < h; y += p) g.fillRect(0, y, w, p * .4);
      g.globalAlpha = 1; g.fillStyle = f.w3;
      for (let x = p * .62; x < w; x += p) g.fillRect(x, 0, 3, h);
      for (let y = p * .62; y < h; y += p) g.fillRect(0, y, w, 3);
    } else if (f.j === 'garis') { g.fillStyle = f.w2; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 16); }
    else if (f.j === 'batik') {
      const p = 64; g.lineWidth = 3;
      for (let y = 0; y < h + 1; y += p) for (let x = 0; x < w + 1; x += p) {
        g.fillStyle = f.w2; g.strokeStyle = f.w3;
        [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy]) => {
          g.beginPath();
          g.ellipse(x + p / 2 + dx * p * .21, y + p / 2 + dy * p * .21, p * (dx ? .17 : .09), p * (dy ? .17 : .09), 0, 0, 7);
          g.fill(); g.stroke();
        });
        g.beginPath(); g.arc(x + p / 2, y + p / 2, p * .05, 0, 7); g.fillStyle = f.w3; g.fill();
      }
    } else if (f.j === 'rompi') { g.fillStyle = f.w2; g.fillRect(0, h * .3, w, h * .08); g.fillRect(0, h * .62, w, h * .08); }
    else if (f.j === 'koko') {
      g.fillStyle = 'rgba(0,0,0,.05)'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 1, h);
      g.fillStyle = f.w2; g.fillRect(w / 2 - 10, 0, 20, h * .6);
    }
  });
}
function drawFace(u) {
  const g = u.faceCtx; g.clearRect(0, 0, 256, 256);
  g.strokeStyle = '#141414'; g.fillStyle = '#141414'; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const x of [80, 176]) {
    if (u.blink > 0) { g.lineWidth = 9; g.beginPath(); g.arc(x, 104, 19, Math.PI * .15, Math.PI * .85); g.stroke(); }
    else { g.beginPath(); g.ellipse(x, 112, 15, 27, 0, 0, Math.PI * 2); g.fill(); }
  }
  g.lineWidth = 13;
  g.beginPath(); g.moveTo(44, 71); g.quadraticCurveTo(80, 61, 114, 73); g.stroke();
  g.beginPath(); g.moveTo(212, 71); g.quadraticCurveTo(176, 61, 142, 73); g.stroke();
  const cx = 128, cy = 176; g.lineWidth = 8;
  if (u.talking) { g.fillStyle = '#e11a22'; g.beginPath(); g.ellipse(cx, cy + 4, 20, 26, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  else { g.beginPath(); g.moveTo(cx - 26, cy - 8); g.quadraticCurveTo(cx, cy + 22, cx + 26, cy - 8); g.stroke(); }
  u.faceTex.needsUpdate = true;
}
/* style: {role:'officer'|'citizen', skin, hair, hairStyle, pants, fabric|fabricIndex, height} */
function createCharacter(style) {
  style = style || {};
  const officer = style.role === 'officer';
  const skin = style.skin || (officer ? '#eebd93' : pickA(SKINS));
  const hairC = style.hair != null ? style.hair : pickA(HAIRC);
  const pants = style.pants != null ? style.pants : (officer ? 0x1d2b53 : pickA(PANTS));
  const fabric = style.fabric || (officer ? { j: 'garis', w1: '#2f5fb0', w2: '#1d3f7a' }
    : FABRICS[style.fabricIndex != null ? style.fabricIndex % FABRICS.length
      : Math.floor(Math.random() * FABRICS.length)]);
  const g = new THREE.Group();
  const limb = (w, hh, d, mat, x, y) => {
    const pv = new THREE.Group(); pv.position.set(x, y, 0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), mat);
    m.position.y = -hh / 2; m.castShadow = true; pv.add(m); g.add(pv); return pv;
  };
  const legL = limb(.44, .92, .48, M(pants), -.27, .96);
  const legR = limb(.44, .92, .48, M(pants), .27, .96);
  for (const leg of [legL, legR]) {
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(.46, .17, .64),
      M(pickA([0xffffff, 0x222222, 0xe94f64, 0x2f6fd0])));
    shoe.position.set(0, -.9, .08); shoe.castShadow = true; leg.add(shoe);
  }
  const fabMat = new THREE.MeshStandardMaterial({ map: fabricTex(fabric), roughness: .9 });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.14, 1.08, .6), fabMat);
  torso.position.y = 1.5; torso.castShadow = torso.receiveShadow = true; g.add(torso);
  const armL = limb(.36, .98, .42, fabMat, -.74, 1.96);
  const armR = limb(.36, .98, .42, fabMat, .74, 1.96);
  for (const arm of [armL, armR]) {
    const hand = new THREE.Mesh(new THREE.BoxGeometry(.34, .3, .4), M(new THREE.Color(skin).getHex()));
    hand.position.y = -.98; hand.castShadow = true; arm.add(hand);
  }
  const head = new THREE.Group(); head.position.y = 2.12; g.add(head);
  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(1.02, .96, .94), M(new THREE.Color(skin).getHex()));
  headMesh.position.y = .42; headMesh.castShadow = true; head.add(headMesh);
  const faceCv = document.createElement('canvas'); faceCv.width = faceCv.height = 256;
  const faceTex = new THREE.CanvasTexture(faceCv); faceTex.encoding = THREE.sRGBEncoding;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(.98, .92),
    new THREE.MeshStandardMaterial({ map: faceTex, transparent: true, roughness: .9 }));
  face.position.set(0, .42, .478); head.add(face);
  const hairStyle = officer ? 'none'
    : (style.hairStyle || pickA(['acak', 'klimis', 'pendek', 'panjang', 'acak', 'hijab', 'peci', 'panjang']));
  if (hairStyle !== 'none') {
    const hairMat = M(hairC);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, .42, 1.02), hairMat);
    cap.position.y = .86; cap.castShadow = true; head.add(cap);
    const clumps = hairStyle === 'pendek' ? 14 : 18;
    const longHair = hairStyle === 'panjang' || hairStyle === 'hijab';
    for (let i = 0; i < clumps; i++) {
      const a = i / clumps * Math.PI * 2, front = Math.cos(a) > .55;
      const len = longHair && !front ? randA(.9, 1.35) : randA(.34, .62);
      const cl = new THREE.Mesh(new THREE.ConeGeometry(.17, len, 6), hairMat);
      cl.position.set(Math.sin(a) * .5, .92 - len / 2 + randA(-.05, .08), Math.cos(a) * .47);
      cl.rotation.set(Math.cos(a) * .35 + Math.PI, 0, -Math.sin(a) * .35);
      cl.castShadow = true; head.add(cl);
    }
    for (let i = 0; i < 5; i++) {
      const fr = new THREE.Mesh(new THREE.ConeGeometry(.15, randA(.3, .48), 6), hairMat);
      fr.position.set(-.38 + i * .19, .78, .5); fr.rotation.x = Math.PI + randA(-.15, .15);
      fr.castShadow = true; head.add(fr);
    }
    if (hairStyle === 'peci') {
      const peci = new THREE.Mesh(new THREE.CylinderGeometry(.56, .6, .42, 18), M(0x1c1c22));
      peci.position.y = 1.12; peci.castShadow = true; head.add(peci);
    } else if (hairStyle === 'hijab') {
      const drape = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.15, .22), hairMat);
      drape.position.set(0, .05, -.5); head.add(drape);
      for (const sx of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.BoxGeometry(.2, 1.25, .95), hairMat);
        side.position.set(sx * .57, .12, -.02); head.add(side);
      }
    }
  }
  if (officer) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.06, .36, 1), M(0x1d2b53));
    cap.position.y = .94; head.add(cap);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(1, .09, .54), M(0x16223f));
    brim.position.set(0, .79, .68); head.add(brim);
    const bd = new THREE.Mesh(new THREE.BoxGeometry(.27, .27, .06), M(0xffd94d));
    bd.position.set(0, .96, .52); head.add(bd);
    const mu = new THREE.Mesh(new THREE.BoxGeometry(.54, .13, .06), M(0x26221f));
    mu.position.set(0, .2, .5); head.add(mu);
    const tie = new THREE.Mesh(new THREE.BoxGeometry(.2, .85, .05), M(0xc0392b));
    tie.position.set(0, 1.52, .32); g.add(tie);
  }
  const h = style.height || (officer ? 1.8 : 1.6);
  const sc = h / 3.05; g.scale.setScalar(sc);
  g.userData.character = true;
  g.userData.anim = {
    armL, armR, legL, legR, head, torso, phase: Math.random() * 10, headY: 3.05 * sc,
    blink: 0, blinkT: randA(1.2, 3.6), talking: false,
    faceCtx: faceCv.getContext('2d'), faceTex
  };
  drawFace(g.userData.anim);
  return g;
}
function animateCharacter(g, now, walking, dt) {
  const u = g && g.userData && g.userData.anim; if (!u) return;
  const stride = walking ? Math.sin(now * 8.4 + u.phase) : Math.sin(now * 1.6 + u.phase) * .09;
  const sw = stride * (walking ? .62 : 1);
  u.armL.rotation.x = sw; u.armR.rotation.x = -sw;
  u.legL.rotation.x = -sw * .92; u.legR.rotation.x = sw * .92;
  u.armL.rotation.z = .07 + (walking ? Math.cos(now * 8.4 + u.phase) * .05 : 0);
  u.armR.rotation.z = -.07 - (walking ? Math.cos(now * 8.4 + u.phase) * .05 : 0);
  if (u.torso) {
    u.torso.position.y = 1.5 + (walking ? Math.abs(Math.cos(now * 8.4 + u.phase)) * .055 : Math.sin(now * 1.7 + u.phase) * .018);
    u.torso.rotation.z = walking ? Math.sin(now * 8.4 + u.phase) * .035 : 0;
    u.torso.rotation.y = walking ? Math.sin(now * 8.4 + u.phase) * .055 : 0;
  }
  u.head.rotation.z = Math.sin(now * .9 + u.phase) * .045;
  u.head.rotation.x = walking ? Math.sin(now * 16.8 + u.phase) * .025 : Math.sin(now * 1.2 + u.phase) * .018;
  u.blinkT -= dt;
  if (u.blinkT <= 0) {
    if (u.blink > 0) { u.blink = 0; u.blinkT = randA(2.2, 4.6); }
    else { u.blink = 1; u.blinkT = .13; }
    drawFace(u);
  }
}
function setTalking(g, on) {
  const u = g && g.userData && g.userData.anim; if (!u) return;
  u.talking = !!on; drawFace(u);
}
function randomCitizenProps() {
  return {
    role: 'citizen', skin: pickA(SKINS), hair: pickA(HAIRC), pants: pickA(PANTS),
    hairStyle: pickA(['acak', 'klimis', 'pendek', 'panjang', 'hijab', 'peci']),
    fabricIndex: Math.floor(Math.random() * FABRICS.length)
  };
}

/* ---------- efek: confetti, debu, kupu-kupu/daun, burung, gerbang ---------- */
class Effects {
  constructor(scene) {
    this.scene = scene;
    this.gate = null; this.gateOpen = 0; this.gateTarget = 0; this.shakeT = 0;
    const CONF_N = 140; this.confN = CONF_N;
    this.confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(.13, .02, .09),
      new THREE.MeshBasicMaterial({ color: 0xffffff }), CONF_N);
    this.confetti.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.confetti.frustumCulled = false; scene.add(this.confetti);
    this.confP = [];
    const cols = [0xff3d7f, 0xffcf3f, 0x3fe0c5, 0x7b5cff, 0xff8c42, 0x4cb944].map(c => new THREE.Color(c));
    for (let i = 0; i < CONF_N; i++) {
      this.confP.push({ p: new THREE.Vector3(0, -10, 0), v: new THREE.Vector3(), r: Math.random() * 7, rv: 0, life: 0 });
      this.confetti.setColorAt(i, cols[i % 6]);
    }
    const DUST_N = 70; this.dustN = DUST_N;
    this.dustPos = new Float32Array(DUST_N * 3); this.dustVel = [];
    for (let i = 0; i < DUST_N; i++) { this.dustPos[i * 3 + 1] = -10; this.dustVel.push(new THREE.Vector3()); }
    this.dustGeo = new THREE.BufferGeometry();
    this.dustGeo.setAttribute('position', new THREE.BufferAttribute(this.dustPos, 3));
    this.dust = new THREE.Points(this.dustGeo, new THREE.PointsMaterial({
      color: 0xb8a88f, size: .34, transparent: true, opacity: .55, depthWrite: false }));
    this.dust.frustumCulled = false; scene.add(this.dust);
    this.dustLife = 0;
    const AMB_N = 70; this.ambN = AMB_N;
    this.ambPos = new Float32Array(AMB_N * 3); this.ambSeed = [];
    const ambCols = new Float32Array(AMB_N * 3);
    const pal = [[1, .75, .3], [.55, .85, .4], [1, .55, .7], [.6, .8, 1]];
    for (let i = 0; i < AMB_N; i++) {
      this.ambPos[i * 3] = -14 + Math.random() * 28;
      this.ambPos[i * 3 + 1] = .5 + Math.random() * 5;
      this.ambPos[i * 3 + 2] = -24 + Math.random() * 44;
      this.ambSeed.push(Math.random() * 10);
      const c = pal[i % 4]; ambCols.set(c, i * 3);
    }
    this.ambGeo = new THREE.BufferGeometry();
    this.ambGeo.setAttribute('position', new THREE.BufferAttribute(this.ambPos, 3));
    this.ambGeo.setAttribute('color', new THREE.BufferAttribute(ambCols, 3));
    this.ambient = new THREE.Points(this.ambGeo, new THREE.PointsMaterial({
      size: .16, vertexColors: true, transparent: true, opacity: .9, depthWrite: false }));
    this.ambient.frustumCulled = false; scene.add(this.ambient);
    this.birds = [];
    for (let i = 0; i < 5; i++) {
      const b = new THREE.Group();
      const w1 = sbox(.7, .06, .2, 0x33505e, -.35, 0, 0, b);
      const w2 = sbox(.7, .06, .2, 0x33505e, .35, 0, 0, b);
      b.userData = { w1, w2, a: Math.random() * 7, r: 26 + Math.random() * 14,
        h: 15 + Math.random() * 7, sp: .05 + Math.random() * .04 };
      scene.add(b); this.birds.push(b);
    }
    this._m4 = new THREE.Matrix4(); this._q = new THREE.Quaternion();
    this._e = new THREE.Euler(); this._s1 = new THREE.Vector3(1, 1, 1);
    this._hide = new THREE.Vector3(0, -10, 0);
  }
  setGate(gateGroup) { this.gate = gateGroup && gateGroup.userData.gate; }
  openGate(open) { this.gateTarget = open ? 1 : 0; }
  burstConfetti(x, y, z) {
    for (const c of this.confP) {
      c.p.set(x + (Math.random() - .5) * .6, y, z + (Math.random() - .5) * .6);
      const a = Math.random() * Math.PI * 2, sp = 1.2 + Math.random() * 2.6;
      c.v.set(Math.cos(a) * sp, 3.4 + Math.random() * 3, Math.sin(a) * sp);
      c.rv = (Math.random() - .5) * 14; c.life = 2.2 + Math.random() * .8;
    }
  }
  puffDust(x, y, z) {
    this.dustLife = 1.1;
    for (let i = 0; i < this.dustN; i++) {
      this.dustPos[i * 3] = x + (Math.random() - .5) * .8;
      this.dustPos[i * 3 + 1] = y + Math.random() * .5;
      this.dustPos[i * 3 + 2] = z + (Math.random() - .5) * .8;
      this.dustVel[i].set((Math.random() - .5) * 2.4, .6 + Math.random() * 1.4, (Math.random() - .5) * 2.4);
    }
    this.dustGeo.attributes.position.needsUpdate = true;
  }
  update(dt, now, clouds) {
    if (this.gate) {
      // pintu bergerak dengan redaman halus + ayunan kecil di akhir bukaan
      this.gateOpen += (this.gateTarget - this.gateOpen) * (1 - Math.exp(-dt * 2.15));
      if (Math.abs(this.gateTarget - this.gateOpen) < .001) this.gateOpen = this.gateTarget;
      const ease = this.gateOpen * this.gateOpen * (3 - 2 * this.gateOpen);
      const swing = ease * 1.92 + Math.sin(ease * Math.PI) * .045;
      this.gate.doorL.rotation.y = -swing;
      this.gate.doorR.rotation.y = swing;
      const flicker = .92 + Math.sin(now * 7.3) * .045 + Math.sin(now * 13.7) * .03;
      this.gate.gateLight.intensity = (.22 + ease * 1.45) * flicker;
      this.gate.gateGlow.material.opacity = ease * .34;
      (this.gate.flags || []).forEach(f => {
        f.pivot.rotation.y = Math.sin(now * 2.4 + f.phase) * .22;
        f.pivot.rotation.z = Math.sin(now * 3.1 + f.phase) * .07;
      });
      (this.gate.lanterns || []).forEach(l => {
        const pulse = 1 + Math.sin(now * 6.4 + l.phase) * .045;
        l.bulb.scale.setScalar(pulse);
      });
    }
    let anyConf = false;
    this.confP.forEach((c, i) => {
      if (c.life > 0) {
        anyConf = true; c.life -= dt; c.v.y -= 6.5 * dt;
        c.v.x *= (1 - dt * .7); c.v.z *= (1 - dt * .7);
        c.p.addScaledVector(c.v, dt); c.r += c.rv * dt;
        if (c.p.y < .05) { c.p.y = .05; c.v.set(0, 0, 0); }
      }
      this._e.set(c.r, c.r * 1.3, 0); this._q.setFromEuler(this._e);
      this._m4.compose(c.life > 0 ? c.p : this._hide, this._q, this._s1);
      this.confetti.setMatrixAt(i, this._m4);
    });
    if (anyConf || this.wasConf) this.confetti.instanceMatrix.needsUpdate = true;
    this.wasConf = anyConf;
    if (this.dustLife > 0) {
      this.dustLife -= dt;
      for (let i = 0; i < this.dustN; i++) {
        this.dustPos[i * 3] += this.dustVel[i].x * dt;
        this.dustPos[i * 3 + 1] += this.dustVel[i].y * dt;
        this.dustPos[i * 3 + 2] += this.dustVel[i].z * dt;
        this.dustVel[i].multiplyScalar(1 - dt * 1.6);
      }
      this.dust.material.opacity = Math.max(0, this.dustLife) * .5;
      this.dustGeo.attributes.position.needsUpdate = true;
    }
    for (let i = 0; i < this.ambN; i++) {
      const sd = this.ambSeed[i];
      this.ambPos[i * 3] += Math.sin(now * .7 + sd) * dt * .55 + .18 * dt;
      this.ambPos[i * 3 + 1] += Math.sin(now * 1.3 + sd * 2) * dt * .35;
      this.ambPos[i * 3 + 2] += Math.cos(now * .5 + sd) * dt * .4;
      if (this.ambPos[i * 3] > 15) this.ambPos[i * 3] = -15;
      if (this.ambPos[i * 3 + 1] < .3) this.ambPos[i * 3 + 1] = .3;
      if (this.ambPos[i * 3 + 1] > 6) this.ambPos[i * 3 + 1] = 6;
    }
    this.ambGeo.attributes.position.needsUpdate = true;
    if (clouds) for (const cl of clouds) {
      cl.position.x += (cl.userData.cloudSpeed || .3) * dt;
      if (cl.position.x > 40) cl.position.x = -40;
    }
    for (const b of this.birds) {
      const u = b.userData; u.a += u.sp * dt;
      b.position.set(Math.cos(u.a) * u.r, u.h + Math.sin(now + u.a * 7) * .6, -18 + Math.sin(u.a) * u.r * .55);
      b.rotation.y = -u.a;
      const flap = Math.sin(now * 9 + u.a * 20) * .55;
      u.w1.rotation.z = flap; u.w2.rotation.z = -flap;
    }
    if (this.shakeT > 0) this.shakeT = Math.max(0, this.shakeT - dt * 2.2);
  }
}

/* ---------- katalog aset & layout ---------- */
const CATALOG = [
  { type: 'building', label: 'Bangunan toko', icon: '🏪' },
  { type: 'clocktower', label: 'Menara jam', icon: '🕰️' },
  { type: 'gate', label: 'Gerbang kota', icon: '⛩️' },
  { type: 'tree', label: 'Pohon', icon: '🌳' },
  { type: 'lamp', label: 'Lampu jalan', icon: '💡' },
  { type: 'bench', label: 'Bangku', icon: '🪑' },
  { type: 'flowerpot', label: 'Pot bunga', icon: '🪴' },
  { type: 'jail', label: 'Penjara', icon: '⛓️' },
  { type: 'podium', label: 'Podium', icon: '🗄️' },
  { type: 'cloud', label: 'Awan', icon: '☁️' },
  { type: 'officer', label: 'Pengurus (officer)', icon: '👮' },
  { type: 'citizen', label: 'Warga', icon: '🧍' }
];
const BUILDING_PRESETS = [
  { w: 4, h: 5, d: 4.5, color: 0xf2a65a, roof: 0xb84a39, sign: ['KOPI', '#5d4037', '#ffe9a8'] },
  { w: 4, h: 7, d: 4.5, color: 0x7fb7be, roof: 0x2f6f79, sign: ['TOKO', '#14532d', '#ffffff'] },
  { w: 4.5, h: 4, d: 5, color: 0xd3e298, roof: 0x6b8e3d, sign: ['ROTI', '#8a4b1f', '#fff3d6'] },
  { w: 4.5, h: 6, d: 5, color: 0xee9a7d, roof: 0x9c3d2e, sign: ['BUKU', '#2b3a67', '#ffe9a8'] },
  { w: 4, h: 5.5, d: 4.5, color: 0xf7d154, roof: 0xc47b1e, sign: ['MIE', '#b00020', '#ffffff'] },
  { w: 4, h: 4.5, d: 4.5, color: 0xf4b8c1, roof: 0xa34a63, sign: ['BUNGA', '#7a2e4d', '#ffffff'] },
  { w: 4, h: 9, d: 4.5, color: 0xb8a1d9, roof: 0x5e4b8b, sign: null },
  { w: 5, h: 6, d: 5, color: 0x8fd0c5, roof: 0x2f7f6f, sign: null }
];
let idSeq = 1;
function makeItem(type, x, z, props) {
  const item = { id: 'item-' + (idSeq++) + '-' + Math.random().toString(36).slice(2, 7),
    type, x: x || 0, z: z || 0, rotY: 0, scale: 1, props: props || {} };
  if (type === 'building' && !props) {
    item.props = JSON.parse(JSON.stringify(pickA(BUILDING_PRESETS)));
    item.props.face = item.x < 0 ? 1 : -1;
  }
  if (type === 'lamp' && item.props.face == null) item.props.face = item.x < 0 ? 1 : -1;
  if (type === 'citizen' && !props) item.props = randomCitizenProps();
  if (type === 'officer' && !props) item.props = { role: 'officer' };
  if (type === 'cloud') item.y = 18 + Math.random() * 6;
  return item;
}
function buildItem(item) {
  const p = item.props || {};
  let g;
  switch (item.type) {
    case 'building': g = buildBuilding(p); break;
    case 'clocktower': g = buildClockTower(); break;
    case 'gate': g = buildGate(); break;
    case 'tree': g = buildTree(); break;
    case 'lamp': g = buildLamp(p); break;
    case 'bench': g = buildBench(); break;
    case 'flowerpot': g = buildFlowerPot(); break;
    case 'jail': g = buildJail(); break;
    case 'podium': g = buildPodium(); break;
    case 'cloud': g = buildCloud(); break;
    case 'officer': g = createCharacter(Object.assign({}, p, { role: 'officer' })); break;
    case 'citizen': g = createCharacter(Object.assign({}, p, { role: 'citizen' })); break;
    default: g = new THREE.Group();
  }
  g.position.set(item.x || 0, item.y || 0, item.z || 0);
  g.rotation.y = item.rotY || 0;
  const s = item.scale || 1;
  if (g.userData.character) g.scale.multiplyScalar(s); else g.scale.setScalar(s);
  g.userData.itemId = item.id;
  g.userData.itemType = item.type;
  g.traverse(o => { o.userData.itemId = item.id; });
  return g;
}
/* Bangun semua objek layout ke scene. Mengembalikan {group, objects:Map, gate, clouds, characters} */
function buildLayout(scene, layout) {
  const group = new THREE.Group(); group.name = 'queue-town-layout'; scene.add(group);
  const objects = new Map(); const clouds = []; const characters = []; let gate = null;
  for (const item of (layout && layout.items) || []) {
    const obj = buildItem(item);
    group.add(obj); objects.set(item.id, obj);
    if (item.type === 'gate') gate = obj;
    if (item.type === 'cloud') clouds.push(obj);
    if (obj.userData.character) characters.push(obj);
  }
  return { group, objects, gate, clouds, characters };
}
function B(x, z, preset, extra) {
  const props = JSON.parse(JSON.stringify(preset));
  props.face = x < 0 ? 1 : -1;
  return Object.assign({ type: 'building', x, z, rotY: 0, scale: 1, props }, extra || {});
}
/* Layout bawaan = map live saat ini */
function defaultLayout() {
  idSeq = 1;
  const items = [];
  const add = (type, x, z, props, extra) => {
    const it = makeItem(type, x, z, props);
    Object.assign(it, extra || {}); items.push(it); return it;
  };
  const bp = i => JSON.parse(JSON.stringify(BUILDING_PRESETS[i]));
  items.push(B(-7, -6, bp(0)), B(7, -4, bp(1)), B(-8, 6, bp(2)), B(8, 8, bp(3)),
    B(-6.5, -18, { w: 4, h: 9, d: 4.5, color: 0xb8a1d9, roof: 0x5e4b8b, sign: null }),
    B(6.5, -20, bp(4)),
    B(-9, 15, { w: 5, h: 6, d: 5, color: 0x8fd0c5, roof: 0x2f7f6f, sign: null }),
    B(9, -13, bp(5)),
    B(-10, -26, { w: 5, h: 11, d: 5, color: 0xa8c6e8, roof: 0x3d5a80, sign: null }),
    B(10, -28, { w: 5, h: 8, d: 5, color: 0xf2c894, roof: 0xa85f2a, sign: null }),
    B(9.5, 17, { w: 5, h: 7, d: 5, color: 0xc5e0a8, roof: 0x5d7d2e, sign: null }),
    B(-10, 24, { w: 5, h: 8, d: 5, color: 0xe8b4a0, roof: 0x8c4a34, sign: null }));
  items.forEach(it => { it.id = 'item-' + (idSeq++); });
  add('clocktower', -6.2, -23);
  add('gate', 0, 0);
  add('jail', -4.6, .4);
  add('podium', -1, 2.4);
  [[-5.4, 23, 1.2], [5.4, -26, 1.1], [-5.2, -23, 1]] // pohon hanya di ujung kota
    .forEach(([x, z, s]) => add('tree', x, z, {}, { scale: s }));
  [-16, -8, 10, 19].forEach(z => { add('lamp', -3.3, z, { face: 1 }); add('lamp', 3.3, z + 4, { face: -1 }); });
  add('bench', -3.7, 6.5, {}, { rotY: Math.PI / 2 });
  add('bench', 3.7, -9.5, {}, { rotY: -Math.PI / 2 });
  add('bench', -3.7, -16, {}, { rotY: Math.PI / 2 });
  [[-3.2, -3.4], [3.2, -3.4], [-3.2, 8.5], [3.2, 9.5], [-3.4, -12], [3.4, 14]]
    .forEach(([x, z]) => add('flowerpot', x, z));
  for (let i = 0; i < 9; i++) {
    const c = add('cloud', -32 + Math.random() * 64, -45 + Math.random() * 55);
    c.y = 17 + Math.random() * 9;
  }
  add('officer', 0, 2, { role: 'officer' });
  add('citizen', 0, 4, { role: 'citizen', skin: '#d99e6a', hair: 0x26221f, hairStyle: 'acak',
    pants: 0x2c3e50, fabricIndex: 0 }, { rotY: Math.PI });
  add('citizen', .3, 5.4, { role: 'citizen', skin: '#f6cfa5', hair: 0xe550a5, hairStyle: 'panjang',
    pants: 0x34495e, fabricIndex: 1 }, { rotY: Math.PI });
  add('citizen', -.3, 6.8, { role: 'citizen', skin: '#b97a4e', hair: 0x1c1c22, hairStyle: 'peci',
    pants: 0x5d4037, fabricIndex: 6 }, { rotY: Math.PI });
  return { version: 1, name: 'Queue Town (bawaan live)', items };
}

global.TownAssets = {
  createBase, buildItem, buildLayout, makeItem, defaultLayout,
  createCharacter, animateCharacter, setTalking, randomCitizenProps,
  Effects, CATALOG, BUILDING_PRESETS, FABRICS, SKINS, HAIRC, PANTS, setNightWindows, aoSkirt
};
})(typeof window !== 'undefined' ? window : globalThis);
