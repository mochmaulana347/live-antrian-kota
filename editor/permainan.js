/* ============================================================
   PermainanWarga — sistem permainan "Jadi Warga Kota" untuk
   editor/avatar.html. Terstruktur: kartu warga, jurnal tugas
   7 zona berurutan, bintang + koin, tingkat warga, ekonomi
   pasar/toko, energi + jam hari, rumah pemain (indoor),
   tugas harian, papan peringkat multiplayer.
   Progres tersimpan di localStorage pemain.
   Dipakai avatar.html lewat BuatPermainan(ctx).
   ============================================================ */
(function (global) {
'use strict';

/* ---------- definisi tugas utama: 7 zona berurutan membuka ---------- */
const TUGAS = [
  { id:'lapor', zona:'1 • Alun-alun', judul:'Lapor ke petugas gerbang',
    desc:'Kamu pendatang baru. Lapor ke Petugas Laras di gerbang untuk dapat kartu warga sementara.',
    npc:'Petugas Laras', bintang:2, koin:20 },
  { id:'kenalan', zona:'1 • Alun-alun', judul:'Kenalan dengan 3 warga',
    desc:'Ngobrol dengan 3 warga berbeda supaya kenal lingkungan barumu.',
    jenis:'kenalan', target:3, bintang:3, koin:10 },
  { id:'ambil-peti', zona:'2 • Pasar', judul:'Ambil peti sayur di pasar',
    desc:'Bu Sari butuh bantuan. Ambil peti sayur di dekat warung barat pasar.',
    titik:{x:-49,z:29.6,label:'Peti sayur'}, bintang:2, koin:0 },
  { id:'antar-peti', zona:'2 • Pasar', judul:'Antar peti sayur ke Bu Sari',
    desc:'Bawa peti sayur itu ke lapak Bu Sari di tengah pasar.',
    npc:'Bu Sari', bintang:3, koin:25 },
  { id:'beli-bahan', zona:'2 • Pasar', judul:'Beli bahan masakan',
    desc:'Beli 1 bahan masakan di pasar buat bekal di rumah. Buka lapak Bu Sari lalu pilih bahan masakan.',
    npc:'Bu Sari', bintang:2, koin:0 },
  { id:'ambil-paket', zona:'3 • Jalan Toko', judul:'Ambil paket di jalan toko',
    desc:'Ada paket tertinggal di depan toko. Ambil paketnya.',
    titik:{x:5.5,z:29.5,label:'Paket'}, bintang:2, koin:0 },
  { id:'antar-paket', zona:'3 • Jalan Toko', judul:'Antar paket ke Mas Budi',
    desc:'Serahkan paket itu ke Mas Budi di jalan toko.',
    npc:'Mas Budi', bintang:3, koin:30 },
  { id:'kuis', zona:'4 • Sekolah', judul:'Ikuti kuis Pak Dedi',
    desc:'Pak Dedi mengadakan kuis pengetahuan kota. Jawab 3 pertanyaan dengan benar.',
    npc:'Pak Dedi', jenis:'kuis', bintang:5, koin:20 },
  { id:'bersihkan', zona:'5 • Taman & Sungai', judul:'Bersihkan taman',
    desc:'Pungut 3 sampah yang berserakan di taman.',
    jenis:'sampah', target:3, bintang:3, koin:15 },
  { id:'mancing', zona:'5 • Taman & Sungai', judul:'Tangkap 2 ikan di sungai',
    desc:'Mancing di tepian sungai dekat Sinta. Tekan E untuk melempar kail, tekan E lagi tepat saat ikan menggigit.',
    titik:{x:62.5,z:8,label:'Tepian sungai'}, jenis:'ikan', target:2, bintang:5, koin:0 },
  { id:'panen', zona:'6 • Sawah & Bukit', judul:'Panen padi di sawah',
    desc:'Bantu Kakek Wiryo memanen 4 rumpun padi keemasan di sawah.',
    jenis:'panen', target:4, bintang:4, koin:0 },
  { id:'jual', zona:'6 • Sawah & Bukit', judul:'Jual hasil panen & ikan',
    desc:'Jual ikan dan hasil panenmu ke Bu Sari di pasar. Harga berubah tiap hari, cek dulu sebelum jual.',
    npc:'Bu Sari', bintang:4, koin:0 },
  { id:'bukit', zona:'6 • Sawah & Bukit', judul:'Naik bukit, temui Tania',
    desc:'Tania menunggu di bukit pohon besar. Sapa dia dan lihat kota dari atas.',
    npc:'Tania', bintang:3, koin:15 },
  { id:'cap', zona:'7 • Stasiun & Pantai', judul:'Kumpulkan 7 cap zona',
    desc:'Datangi tiang cap di tiap zona: alun-alun, pasar, jalan toko, sekolah, taman, sawah, dan pantai.',
    jenis:'cap', target:7, bintang:8, koin:40 },
  { id:'upacara', zona:'7 • Stasiun & Pantai', judul:'Upacara di gerbang',
    desc:'Semua cap terkumpul. Kembali ke Petugas Laras untuk upacara pengangkatan warga.',
    npc:'Petugas Laras', bintang:12, koin:100 },
];
const TIANG_CAP = [
  { id:'alun', nama:'Alun-alun', x:3.4, z:12.2 },
  { id:'pasar', nama:'Pasar', x:-33.5, z:31.5 },
  { id:'toko', nama:'Jalan Toko', x:-4.4, z:38 },
  { id:'sekolah', nama:'Sekolah', x:42, z:-23.5 },
  { id:'taman', nama:'Taman', x:36.5, z:27.5 },
  { id:'sawah', nama:'Sawah', x:-38, z:62 },
  { id:'pantai', nama:'Pantai', x:24, z:76.5 },
];
const SAMPAH = [
  { id:'s1', x:38, z:10 }, { id:'s2', x:51, z:22 }, { id:'s3', x:43, z:27 },
  { id:'s4', x:34, z:18 }, { id:'s5', x:55, z:13 },
];
const PANEN = [
  { id:'p1', x:-58, z:46 }, { id:'p2', x:-49, z:50 }, { id:'p3', x:-40, z:46 },
  { id:'p4', x:-58, z:55 }, { id:'p5', x:-49, z:59 }, { id:'p6', x:-40, z:55 },
  { id:'p7', x:-53, z:67 }, { id:'p8', x:-44, z:67 },
];
const KUIS = [
  { t:'Pertanyaan 1: gerbang kota kita namanya apa?',
    pilihan:['QUEUE TOWN','Kota Luas','Gerbang Biru'], benar:0 },
  { t:'Pertanyaan 2: di mana warga belanja sayur segar pagi-pagi?',
    pilihan:['Stasiun','Pasar tradisional','Pantai'], benar:1 },
  { t:'Pertanyaan 3: kalau malam tiba dan lelah, warga sebaiknya apa?',
    pilihan:['Terus lari keliling kota','Mancing sampai pagi','Pulang, makan, lalu tidur'], benar:2 },
];
const BARANG = [
  { id:'roti', nama:'🍞 Roti', harga:8, jenis:'makanan', energi:30, desc:'+30 energi saat dimakan' },
  { id:'nasi', nama:'🍱 Nasi bungkus', harga:15, jenis:'makanan', energi:70, desc:'+70 energi saat dimakan' },
  { id:'bahan', nama:'🥕 Bahan masakan', harga:10, jenis:'bahan', desc:'Masak di dapur rumah: energi penuh' },
  { id:'topi', nama:'👒 Topi jerami', harga:60, jenis:'aksesori', desc:'Dipakai di kepala karaktermu' },
  { id:'mahkota', nama:'🌸 Mahkota bunga', harga:120, jenis:'aksesori', desc:'Dipakai di kepala karaktermu' },
  { id:'kacamata', nama:'🕶️ Kacamata keren', harga:90, jenis:'aksesori', desc:'Dipakai di wajah karaktermu' },
  { id:'tanaman', nama:'🪴 Tanaman hias', harga:50, jenis:'perabot', desc:'Tampil di rumahmu' },
  { id:'lukisan', nama:'🖼️ Lukisan senja', harga:80, jenis:'perabot', desc:'Tampil di dinding rumahmu' },
  { id:'rak', nama:'📚 Rak buku mini', harga:100, jenis:'perabot', desc:'Tampil di rumahmu' },
  { id:'sofa', nama:'🛋️ Sofa mini', harga:150, jenis:'perabot', desc:'Tampil di rumahmu' },
  { id:'lampu', nama:'💡 Lampu meja', harga:70, jenis:'perabot', desc:'Tampil di rumahmu' },
];
const TINGKAT = [
  { bintang:75, nama:'👑 Walikota' },
  { bintang:40, nama:'🏅 Warga Teladan' },
  { bintang:8, nama:'🏠 Warga' },
  { bintang:0, nama:'🧳 Pendatang' },
];
const NPC_MALAM_PULANG = { 'Bu Sari':[-28,-24], 'Pak Dedi':[-52,-44], 'Kakek Wiryo':[-52,-24] };
const KUNCI_SIMPAN = 'queue-town-jadi-warga-v1';

function tingkatDari(bintang) {
  for (const t of TINGKAT) if (bintang >= t.bintang) return t.nama;
  return TINGKAT[TINGKAT.length - 1].nama;
}
function hargaHari(hari) {
  const acak = n => { const x = Math.sin(hari * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
  return { ikan: 12 + Math.floor(acak(1) * 13), panen: 8 + Math.floor(acak(2) * 9) };
}

global.BuatPermainan = function (ctx) {
  const THREE = ctx.THREE, scene = ctx.scene, camera = ctx.camera;
  const $ = id => document.getElementById(id);
  const pemain = () => ctx.getPlayer();

  /* ---------- keadaan tersimpan ---------- */
  const bawaan = () => ({
    bintang: 0, koin: 30, energi: 100, hari: 1, menit: 8 * 60,
    tugasIdx: 0, progres: { hitung: 0, ids: [] }, selesai: [],
    tas: { ikan: 0, panen: 0, roti: 0, nasi: 0, bahan: 0 },
    milik: [], aksesoriDipakai: null, cap: [], panenDiambil: {}, sampahDiambil: {},
    harianSelesaiHari: 0, harianHitung: 0, kartu: false,
  });
  let S = bawaan();
  try {
    const mentah = localStorage.getItem(KUNCI_SIMPAN);
    if (mentah) S = Object.assign(bawaan(), JSON.parse(mentah));
  } catch (e) { /* localStorage tidak tersedia, main tanpa simpan */ }
  S.tas = Object.assign(bawaan().tas, S.tas || {});
  S.progres = Object.assign({ hitung: 0, ids: [] }, S.progres || {});
  function simpan() { try { localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(S)); } catch (e) {} }

  let dimulai = false, dialogAktif = false, diDalam = false;
  let posisiLuar = null, sceneDalam = null, ruangDalam = null, perabotGrup = null;
  let faseMancing = null, kuisIdx = -1, aksesoriObj = null;
  let toastTimer = null, uiTimer = 0, faseVisual = '';
  const peringkatRemote = new Map();

  /* ---------- DOM + gaya ---------- */
  const gaya = document.createElement('style');
  gaya.textContent = `
  #gameHud{position:fixed;top:112px;left:10px;z-index:21;background:rgba(16,38,46,.92);border:1px solid #33505a;border-radius:12px;padding:8px 12px;font-size:13px;min-width:210px}
  #gameHud .baris{display:flex;gap:10px;flex-wrap:wrap;font-weight:700}
  #energiBar{height:9px;background:#223;border-radius:99px;margin-top:6px;overflow:hidden}
  #energiIsi{height:100%;background:linear-gradient(90deg,#57c84e,#ffcf3f);border-radius:99px;transition:width .3s}
  #tracker{position:fixed;top:202px;left:10px;z-index:21;background:rgba(16,38,46,.92);border:1px solid #ffcf3f;border-radius:12px;padding:9px 12px;max-width:270px;font-size:13px}
  #tracker b{color:#ffcf3f}#tracker .zona{opacity:.75;font-size:11.5px}
  #panah{display:inline-block;font-size:17px;color:#ffcf3f;transition:transform .15s}
  .panelGame{position:fixed;top:64px;right:10px;z-index:32;width:min(380px,94vw);max-height:calc(100vh - 150px);overflow:auto;background:rgba(14,34,42,.97);border:1px solid #33505a;border-radius:16px;padding:14px 16px;display:none;box-shadow:0 14px 44px rgba(0,0,0,.4)}
  .panelGame h2{margin:0 0 8px;font-size:17px;color:#ffcf3f}
  .panelGame h3{margin:14px 0 6px;font-size:14px;color:#ffcf3f}
  .tugasItem{padding:8px 10px;border:1px solid #33505a;border-radius:10px;margin:6px 0;font-size:13px}
  .tugasItem.aktif{border-color:#ffcf3f;background:rgba(255,207,63,.08)}
  .tugasItem.selesai{opacity:.55}.tugasItem.terkunci{opacity:.45}
  .tugasItem .zona{font-size:11px;opacity:.75}
  .barang{display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid #2a4652;font-size:13.5px}
  .barang .info{flex:1}.barang .desc{opacity:.75;font-size:12px}
  .barang button{padding:6px 12px;white-space:nowrap}
  .barang button:disabled{opacity:.4;cursor:default}
  #toastGame{position:fixed;top:118px;left:50%;transform:translateX(-50%);z-index:40;background:#ffcf3f;color:#2a1d00;font-weight:800;border-radius:999px;padding:11px 20px;display:none;box-shadow:0 8px 28px rgba(0,0,0,.3);max-width:94vw;text-align:center}
  #fadeGame{position:fixed;inset:0;background:#06121a;opacity:0;pointer-events:none;transition:opacity .7s;z-index:45}
  @media(max-width:700px){#gameHud{top:150px;min-width:0}#tracker{top:244px;max-width:210px}.panelGame{top:118px}}
  `;
  document.head.appendChild(gaya);
  const wadah = document.createElement('div');
  wadah.innerHTML = `
  <div id="gameHud" style="display:none">
    <div class="baris"><span id="hudTingkat"></span><span id="hudBintang"></span><span id="hudKoin"></span></div>
    <div class="baris" style="margin-top:3px"><span id="hudJam"></span><span id="hudTas"></span></div>
    <div id="energiBar"><div id="energiIsi"></div></div>
  </div>
  <div id="tracker" style="display:none"></div>
  <div id="toastGame"></div><div id="fadeGame"></div>
  <section class="panelGame" id="jurnalPanel"></section>
  <section class="panelGame" id="tokoPanel"></section>
  <section class="panelGame" id="peringkatPanel"></section>`;
  document.body.appendChild(wadah);
  const hud = $('hud');
  const tombolBaru = [];
  [['jurnalBtn', '📖 Jurnal (J)'], ['tokoBtn', '🛒 Toko'], ['peringkatBtn', '🏆 Peringkat']].forEach(([id, teks]) => {
    const b = document.createElement('button'); b.id = id; b.textContent = teks;
    hud.insertBefore(b, $('onlineBtn')); tombolBaru.push(b);
  });

  function toast(teks, ms) {
    const el = $('toastGame'); el.textContent = teks; el.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.display = 'none'; }, ms || 3600);
  }
  const jamTeks = () => {
    const j = Math.floor(S.menit / 60), m = Math.floor(S.menit % 60);
    return '📅 Hari ' + S.hari + ' • ' + String(j).padStart(2, '0') + '.' + String(m).padStart(2, '0');
  };
  const faseDariJam = () => S.menit >= 18.5 * 60 ? 'malam' : S.menit >= 16 * 60 ? 'sore' : 'siang';

  /* ---------- tugas aktif (utama, lalu harian) ---------- */
  function tugasHarian() {
    const jenis = ['ikan', 'panen', 'sampah', 'antar'][S.hari % 4];
    const peta = {
      ikan: { judul: 'Tugas harian: tangkap 3 ikan', desc: 'Mancing di sungai, lalu jual ikannya di pasar.', target: 3,
        titik: { x: 62.5, z: 8, label: 'Tepian sungai' } },
      panen: { judul: 'Tugas harian: panen 4 padi', desc: 'Panen rumpun padi keemasan di sawah, jual hasilnya di pasar.', target: 4,
        titik: { x: -49, z: 54, label: 'Sawah' } },
      sampah: { judul: 'Tugas harian: bersihkan taman', desc: 'Pungut 3 sampah di taman.', target: 3,
        titik: { x: 44, z: 16, label: 'Taman' } },
      antar: { judul: 'Tugas harian: antar paket', desc: 'Ambil paket di jalan toko, antar ke Bu Sari di pasar.', target: 2,
        titik: { x: 5.5, z: 29.5, label: 'Paket' } },
    };
    return Object.assign({ id: 'harian-' + jenis, zona: '⭐ Tugas harian', jenisHarian: jenis,
      bintang: 5, koin: 25 }, peta[jenis]);
  }
  function tugasAktif() {
    if (S.tugasIdx < TUGAS.length) return TUGAS[S.tugasIdx];
    if (S.harianSelesaiHari === S.hari) return null;
    return tugasHarian();
  }
  function progresTugas(t) {
    if (!t) return '';
    if (t.id.indexOf('harian-') === 0) return ' (' + Math.min(S.harianHitung, t.target) + '/' + t.target + ')';
    if (t.target) return ' (' + Math.min(S.progres.hitung, t.target) + '/' + t.target + ')';
    return '';
  }
  function targetTugas(t) {
    if (!t) return null;
    if (t.jenis === 'sampah' || t.jenisHarian === 'sampah') {
      const s = SAMPAH.find(x => !S.sampahDiambil[x.id + '-' + S.hari] &&
        !(t.id === 'bersihkan' && S.progres.ids.includes(x.id)));
      return s ? { x: s.x, z: s.z, label: 'Sampah' } : { x: 44, z: 16, label: 'Taman' };
    }
    if (t.jenis === 'panen' || t.jenisHarian === 'panen') {
      const p = PANEN.find(x => !S.panenDiambil[x.id + '-' + S.hari]);
      return p ? { x: p.x, z: p.z, label: 'Rumpun padi' } : { x: -49, z: 54, label: 'Sawah' };
    }
    if (t.jenis === 'cap') {
      const c = TIANG_CAP.find(x => !S.cap.includes(x.id));
      return c ? { x: c.x, z: c.z, label: 'Tiang cap ' + c.nama } : null;
    }
    if (t.jenisHarian === 'antar' && S.harianHitung >= 1) {
      const n = cariNpc('Bu Sari');
      return n ? { x: n.k.group.position.x, z: n.k.group.position.z, label: 'Bu Sari' } : null;
    }
    if (t.npc) {
      const n = cariNpc(t.npc);
      return n ? { x: n.k.group.position.x, z: n.k.group.position.z, label: t.npc } : null;
    }
    return t.titik || null;
  }
  function cariNpc(nama) { return ctx.npcs.find(n => n.name === nama) || null; }

  function selesaikanTugas(t, pesan) {
    const tingkatLama = tingkatDari(S.bintang);
    S.bintang += t.bintang; S.koin += t.koin;
    if (t.id.indexOf('harian-') === 0) { S.harianSelesaiHari = S.hari; S.harianHitung = 0; }
    else { S.selesai.push(t.id); S.tugasIdx++; S.progres = { hitung: 0, ids: [] }; }
    if (t.id === 'lapor') S.kartu = true;
    simpan(); perbaruiUI(); perbaruiPenanda();
    toast('✅ Tugas selesai: ' + t.judul + '  +' + t.bintang + '⭐' + (t.koin ? ' +' + t.koin + '🪙' : ''), 4600);
    if (pesan && pemain()) ctx.say(pemain(), pesan, 4200);
    const tingkatBaru = tingkatDari(S.bintang);
    if (tingkatBaru !== tingkatLama)
      setTimeout(() => toast('🎉 Tingkat naik: kamu sekarang ' + tingkatBaru + '!', 5200), 1400);
    if (t.id === 'upacara')
      setTimeout(() => toast('🏅 Selamat! Kamu resmi Warga Teladan Queue Town. Tugas harian menanti tiap hari!', 6500), 1400);
  }
  function tambahProgres(t, n) {
    if (t.id.indexOf('harian-') === 0) {
      S.harianHitung += n;
      if (S.harianHitung >= t.target) { selesaikanTugas(t); return true; }
    } else {
      S.progres.hitung += n;
      if (t.target && S.progres.hitung >= t.target) { selesaikanTugas(t); return true; }
    }
    simpan(); perbaruiUI(); perbaruiPenanda();
    return false;
  }

  /* ---------- penanda target + properti dunia ---------- */
  const penanda = new THREE.Group();
  const berkasPenanda = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 7, 20, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffcf3f, transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false }));
  berkasPenanda.position.y = 3.5; penanda.add(berkasPenanda);
  const kerucutPenanda = new THREE.Mesh(new THREE.ConeGeometry(.55, 1.2, 4),
    new THREE.MeshBasicMaterial({ color: 0xffcf3f }));
  kerucutPenanda.rotation.x = Math.PI; kerucutPenanda.position.y = 4.4; penanda.add(kerucutPenanda);
  const cincinPenanda = new THREE.Mesh(new THREE.TorusGeometry(1.25, .09, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xffcf3f }));
  cincinPenanda.rotation.x = Math.PI / 2; cincinPenanda.position.y = .16; penanda.add(cincinPenanda);
  scene.add(penanda);
  function perbaruiPenanda() {
    const t = tugasAktif(), target = !diDalam && t ? targetTugas(t) : null;
    penanda.visible = !!target;
    if (target) penanda.position.set(target.x, 0, target.z);
  }

  function kotakDunia(w, h, d, warna, x, y, z, induk) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
      new THREE.MeshLambertMaterial({ color: warna }));
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
    (induk || scene).add(m); return m;
  }
  // Tiang cap tiap zona
  const tiangCapObj = {};
  TIANG_CAP.forEach(c => {
    const g = new THREE.Group(); g.position.set(c.x, 0, c.z); scene.add(g);
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(.09, .11, 2.2, 10),
      new THREE.MeshLambertMaterial({ color: 0x6d4c41 }));
    tiang.position.y = 1.1; tiang.castShadow = true; g.add(tiang);
    const papan = kotakDunia(.95, .7, .1, 0xffcf3f, 0, 2.15, 0, g);
    kotakDunia(.7, .45, .12, 0x14532d, 0, 2.15, 0, g);
    tiangCapObj[c.id] = papan;
  });
  // Sampah taman (kantung + kaleng)
  const sampahObj = {};
  SAMPAH.forEach(s => {
    const g = new THREE.Group(); g.position.set(s.x, 0, s.z); scene.add(g);
    const kantung = new THREE.Mesh(new THREE.SphereGeometry(.34, 10, 8),
      new THREE.MeshLambertMaterial({ color: 0x37474f }));
    kantung.scale.y = .85; kantung.position.y = .3; kantung.castShadow = true; g.add(kantung);
    const kaleng = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .3, 10),
      new THREE.MeshLambertMaterial({ color: 0xd33a30 }));
    kaleng.position.set(.42, .15, .18); kaleng.rotation.z = 1.2; g.add(kaleng);
    sampahObj[s.id] = g;
  });
  // Rumpun padi keemasan siap panen
  const panenObj = {};
  PANEN.forEach(p => {
    const g = new THREE.Group(); g.position.set(p.x, 0, p.z); scene.add(g);
    for (let i = 0; i < 7; i++) {
      const batang = new THREE.Mesh(new THREE.ConeGeometry(.16, 1.15, 6),
        new THREE.MeshLambertMaterial({ color: 0xe8b93e }));
      batang.position.set((i % 3 - 1) * .3, .75, (Math.floor(i / 3) - 1) * .3);
      batang.rotation.z = (i % 3 - 1) * .16; batang.castShadow = true; g.add(batang);
    }
    panenObj[p.id] = g;
  });
  // Papan RUMAHKU di depan rumah pemain (perumahan, rumah timur)
  (function papanRumah() {
    const g = new THREE.Group(); g.position.set(-29.6, 0, -31.2); g.rotation.y = -Math.PI / 2; scene.add(g);
    kotakDunia(.12, 1.5, .12, 0x6d4c41, -.7, .75, 0, g);
    kotakDunia(.12, 1.5, .12, 0x6d4c41, .7, .75, 0, g);
    kotakDunia(1.9, .62, .1, 0x14532d, 0, 1.55, 0, g);
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 84;
    const g2 = cv.getContext('2d');
    g2.fillStyle = '#14532d'; g2.fillRect(0, 0, 256, 84);
    g2.fillStyle = '#ffe9a8'; g2.font = 'bold 40px sans-serif';
    g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('🏠 RUMAHKU', 128, 44);
    const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
    const muka = new THREE.Mesh(new THREE.PlaneGeometry(1.85, .6),
      new THREE.MeshBasicMaterial({ map: tex }));
    muka.position.set(0, 1.55, .06); g.add(muka);
  })();
  function perbaruiProperti() {
    SAMPAH.forEach(s => {
      const t = tugasAktif();
      const diambil = S.sampahDiambil[s.id + '-' + S.hari] ||
        (t && t.id === 'bersihkan' && S.progres.ids.includes(s.id));
      sampahObj[s.id].visible = !diambil;
    });
    PANEN.forEach(p => { panenObj[p.id].visible = !S.panenDiambil[p.id + '-' + S.hari]; });
    TIANG_CAP.forEach(c => {
      tiangCapObj[c.id].material.color.setHex(S.cap.includes(c.id) ? 0x57c84e : 0xffcf3f);
    });
  }

  /* ---------- UI: HUD, tracker, jurnal, toko, peringkat ---------- */
  function perbaruiUI() {
    if (!dimulai) return;
    $('gameHud').style.display = 'block';
    $('hudTingkat').textContent = tingkatDari(S.bintang);
    $('hudBintang').textContent = '⭐ ' + S.bintang;
    $('hudKoin').textContent = '🪙 ' + S.koin;
    $('hudJam').textContent = jamTeks() + (faseDariJam() === 'malam' ? ' 🌙' : faseDariJam() === 'sore' ? ' 🌇' : ' ☀️');
    $('hudTas').textContent = '🎒 🐟' + S.tas.ikan + ' 🌾' + S.tas.panen +
      ' 🍞' + S.tas.roti + ' 🍱' + S.tas.nasi + ' 🥕' + S.tas.bahan;
    $('energiIsi').style.width = Math.max(0, Math.min(100, S.energi)) + '%';
    const t = tugasAktif(), tracker = $('tracker');
    tracker.style.display = 'block';
    if (diDalam) {
      tracker.innerHTML = '<b>🏠 Di rumah</b><br>Kasur = tidur & ganti hari<br>Dapur = masak bahan<br>Pintu depan = keluar';
    } else if (!t) {
      tracker.innerHTML = '<b>⭐ Tugas hari ini selesai</b><br>Tidur di rumah untuk hari berikutnya, atau jualan & belanja santai.';
    } else {
      const target = targetTugas(t);
      let jarak = '';
      if (target && pemain()) {
        const d = Math.hypot(target.x - pemain().group.position.x, target.z - pemain().group.position.z);
        jarak = ' • <span id="panah">➤</span> ' + Math.round(d) + ' m ke ' + target.label;
      }
      tracker.innerHTML = '<span class="zona">' + t.zona + '</span><br><b>📋 ' + t.judul +
        progresTugas(t) + '</b>' + jarak + '<br><span style="opacity:.85">' + t.desc + '</span>';
    }
    if ($('jurnalPanel').style.display === 'block') gambarJurnal();
    if ($('tokoPanel').style.display === 'block') gambarToko(tokoMode);
    if ($('peringkatPanel').style.display === 'block') gambarPeringkat();
  }
  function tutupPanel() {
    ['jurnalPanel', 'tokoPanel', 'peringkatPanel'].forEach(id => { $(id).style.display = 'none'; });
  }
  function bukaPanel(id) {
    const el = $(id), tampil = el.style.display === 'block';
    tutupPanel();
    if (!tampil) el.style.display = 'block';
    perbaruiUI();
  }
  $('jurnalBtn').onclick = () => bukaPanel('jurnalPanel');
  $('peringkatBtn').onclick = () => bukaPanel('peringkatPanel');
  let tokoMode = 'toko';
  $('tokoBtn').onclick = () => {
    if (!dimulai) return;
    const dekat = npcDekat(['Bu Sari', 'Mas Budi'], 6);
    if (!dekat && !diDalam) { toast('🛒 Toko ada di pasar (Bu Sari) dan jalan toko (Mas Budi). Ikuti penanda tugas atau jalan ke sana.'); return; }
    tokoMode = dekat && dekat.name === 'Bu Sari' ? 'pasar' : 'toko';
    bukaPanel('tokoPanel');
  };
  function npcDekat(namaList, maks) {
    if (!pemain() || diDalam) return null;
    return ctx.npcs.find(n => namaList.includes(n.name) &&
      Math.hypot(n.k.group.position.x - pemain().group.position.x,
        n.k.group.position.z - pemain().group.position.z) < maks) || null;
  }
  function gambarJurnal() {
    const t = tugasAktif(), harga = hargaHari(S.hari);
    let html = '<h2>📖 Jurnal Warga</h2>' +
      '<div>' + tingkatDari(S.bintang) + ' • ⭐ ' + S.bintang + ' bintang • 🪙 ' + S.koin + ' koin' +
      (S.kartu ? ' • 🪪 Kartu warga sementara' : '') + '</div>' +
      '<div style="opacity:.85;font-size:13px">' + jamTeks() + ' • Energi ' + Math.round(S.energi) + '/100' +
      ' • Harga hari ini: 🐟 ' + harga.ikan + '🪙 🌾 ' + harga.panen + '🪙</div>' +
      '<h3>🎒 Tas</h3><div style="font-size:13.5px">🐟 Ikan ' + S.tas.ikan + ' • 🌾 Panen ' + S.tas.panen +
      ' • 🥕 Bahan ' + S.tas.bahan + '<br>' +
      '<button id="makanRoti" ' + (S.tas.roti ? '' : 'disabled') + '>🍞 Makan roti (' + S.tas.roti + ') +30⚡</button> ' +
      '<button id="makanNasi" ' + (S.tas.nasi ? '' : 'disabled') + '>🍱 Makan nasi (' + S.tas.nasi + ') +70⚡</button></div>' +
      '<h3>🏅 Cap zona (' + S.cap.length + '/7)</h3><div style="font-size:13.5px">' +
      TIANG_CAP.map(c => (S.cap.includes(c.id) ? '✅ ' : '⬜ ') + c.nama).join(' • ') + '</div>' +
      '<h3>📋 Rangkaian tugas jadi warga</h3>';
    TUGAS.forEach((x, i) => {
      const kelas = i < S.tugasIdx ? 'selesai' : i === S.tugasIdx ? 'aktif' : 'terkunci';
      const ikon = i < S.tugasIdx ? '✅' : i === S.tugasIdx ? '👉' : '🔒';
      html += '<div class="tugasItem ' + kelas + '"><span class="zona">' + x.zona + '</span><br>' +
        ikon + ' <b>' + x.judul + '</b>' + (i === S.tugasIdx ? progresTugas(x) : '') +
        '<br><span style="opacity:.85">' + x.desc + '</span>' +
        '<br><span style="opacity:.75">Hadiah +' + x.bintang + '⭐' + (x.koin ? ' +' + x.koin + '🪙' : '') + '</span></div>';
    });
    if (S.tugasIdx >= TUGAS.length) {
      html += '<div class="tugasItem aktif">⭐ <b>' +
        (t ? t.judul + progresTugas(t) : 'Tugas harian hari ini sudah selesai') + '</b><br>' +
        '<span style="opacity:.85">' + (t ? t.desc : 'Tidur di rumah, besok ada tugas baru. Kumpulkan bintang sampai 👑 Walikota (75⭐).') +
        '</span></div>';
    }
    html += '<p style="font-size:12px;opacity:.7">Progres tersimpan otomatis di perangkat ini. ' +
      '<button id="resetGame">↺ Ulang permainan dari awal</button></p>';
    $('jurnalPanel').innerHTML = html;
    const makan = (jenis, energi) => {
      if (!S.tas[jenis]) return;
      S.tas[jenis]--; S.energi = Math.min(100, S.energi + energi);
      simpan(); perbaruiUI(); toast('😋 Energi +' + energi + ' (sekarang ' + Math.round(S.energi) + ')');
    };
    $('makanRoti').onclick = () => makan('roti', 30);
    $('makanNasi').onclick = () => makan('nasi', 70);
    $('resetGame').onclick = () => {
      if (!confirm('Ulang permainan dari awal? Bintang, koin, dan tugas akan dihapus.')) return;
      S = bawaan(); simpan(); perbaruiProperti(); perbaruiPenanda(); perbaruiUI();
      pasangAksesori(); toast('↺ Permainan diulang. Lapor ke Petugas Laras di gerbang!');
    };
  }
  function gambarToko(mode) {
    tokoMode = mode;
    const harga = hargaHari(S.hari);
    const daftar = BARANG.filter(b => mode === 'pasar'
      ? ['makanan', 'bahan'].includes(b.jenis) : true);
    let html = '<h2>' + (mode === 'pasar' ? '🧺 Lapak Bu Sari — Pasar' : '🛒 Toko Mas Budi — Jalan Toko') + '</h2>' +
      '<div>🪙 Koinmu: <b>' + S.koin + '</b></div>';
    if (mode === 'pasar') {
      html += '<h3>💰 Jual hasilmu (harga hari ini)</h3>' +
        '<div class="barang"><div class="info">🐟 Ikan ×' + S.tas.ikan +
        '<div class="desc">' + harga.ikan + '🪙 per ekor</div></div>' +
        '<button id="jualIkan" ' + (S.tas.ikan ? '' : 'disabled') + '>Jual semua (+' + S.tas.ikan * harga.ikan + '🪙)</button></div>' +
        '<div class="barang"><div class="info">🌾 Hasil panen ×' + S.tas.panen +
        '<div class="desc">' + harga.panen + '🪙 per rumpun</div></div>' +
        '<button id="jualPanen" ' + (S.tas.panen ? '' : 'disabled') + '>Jual semua (+' + S.tas.panen * harga.panen + '🪙)</button></div>';
    }
    html += '<h3>🛍️ Beli</h3>';
    daftar.forEach(b => {
      const punya = S.milik.includes(b.id);
      const label = punya ? (b.jenis === 'aksesori'
        ? (S.aksesoriDipakai === b.id ? 'Lepas' : 'Pakai') : 'Sudah punya ✓')
        : 'Beli ' + b.harga + '🪙';
      html += '<div class="barang"><div class="info">' + b.nama +
        '<div class="desc">' + b.desc + '</div></div>' +
        '<button data-beli="' + b.id + '" ' + ((punya && b.jenis === 'perabot') || (!punya && S.koin < b.harga) ? 'disabled' : '') +
        '>' + label + '</button></div>';
    });
    html += '<p style="font-size:12px;opacity:.7">Makanan masuk tas, makan lewat 📖 Jurnal. ' +
      'Perabot tampil di rumahmu di perumahan (papan 🏠 RUMAHKU).</p>';
    $('tokoPanel').innerHTML = html;
    const jual = (jenis, hargaSatuan) => {
      if (!S.tas[jenis]) return;
      const dapat = S.tas[jenis] * hargaSatuan, jumlah = S.tas[jenis];
      S.tas[jenis] = 0; S.koin += dapat;
      const t = tugasAktif();
      simpan(); perbaruiUI();
      toast('💰 Terjual ' + jumlah + ' ' + jenis + ', dapat +' + dapat + '🪙');
      if (t && t.id === 'jual') selesaikanTugas(t, 'Hasil pertama terjual!');
    };
    if ($('jualIkan')) $('jualIkan').onclick = () => jual('ikan', harga.ikan);
    if ($('jualPanen')) $('jualPanen').onclick = () => jual('panen', harga.panen);
    $('tokoPanel').querySelectorAll('[data-beli]').forEach(btn => {
      btn.onclick = () => beliBarang(BARANG.find(b => b.id === btn.dataset.beli));
    });
  }
  function beliBarang(b) {
    if (!b) return;
    if (S.milik.includes(b.id) && b.jenis === 'aksesori') {
      S.aksesoriDipakai = S.aksesoriDipakai === b.id ? null : b.id;
      simpan(); pasangAksesori(); perbaruiUI();
      toast(S.aksesoriDipakai ? '✨ Memakai ' + b.nama : 'Aksesori dilepas');
      return;
    }
    if (S.koin < b.harga) { toast('🪙 Koin tidak cukup. Selesaikan tugas atau jual ikan/panen dulu.'); return; }
    S.koin -= b.harga;
    if (b.jenis === 'makanan' || b.jenis === 'bahan') S.tas[b.id]++;
    else {
      S.milik.push(b.id);
      if (b.jenis === 'aksesori') { S.aksesoriDipakai = b.id; pasangAksesori(); }
      if (b.jenis === 'perabot') perbaruiPerabotRumah();
    }
    simpan(); perbaruiUI();
    toast('🛍️ Membeli ' + b.nama + ' (-' + b.harga + '🪙)');
    const t = tugasAktif();
    if (t && t.id === 'beli-bahan' && b.id === 'bahan') selesaikanTugas(t, 'Bahan masakan siap!');
  }
  function gambarPeringkat() {
    const baris = [{ nama: (ctx.getName() || 'Kamu') + ' (kamu)', bintang: S.bintang, tingkat: tingkatDari(S.bintang) }];
    const sekarang = Date.now();
    peringkatRemote.forEach((r, id) => {
      if (sekarang - r.terakhir > 15000) { peringkatRemote.delete(id); return; }
      baris.push(r);
    });
    baris.sort((a, b) => b.bintang - a.bintang);
    $('peringkatPanel').innerHTML = '<h2>🏆 Papan Peringkat Bintang</h2>' +
      (baris.length > 1 ? '' : '<p style="opacity:.85;font-size:13px">Belum ada pemain lain online. ' +
        'Bagikan link halaman ini, bintang mereka akan muncul di sini.</p>') +
      baris.map((r, i) => '<div class="barang"><div class="info">' +
        (['🥇', '🥈', '🥉'][i] || (i + 1) + '.') + ' <b>' + String(r.nama).replace(/</g, '&lt;') + '</b>' +
        '<div class="desc">' + r.tingkat + '</div></div><b>⭐ ' + r.bintang + '</b></div>').join('') +
      '<p style="font-size:12px;opacity:.7">Tingkat: 🧳 Pendatang → 🏠 Warga (8⭐) → 🏅 Warga Teladan (40⭐) → 👑 Walikota (75⭐)</p>';
  }

  /* ---------- dialog permainan (memakai kotak dialog avatar) ---------- */
  function tampilDialog(nama, zona, teks, pilihan, npc) {
    dialogAktif = true;
    if (npc && pemain()) {
      const p = pemain().group.position, n = npc.k.group.position;
      npc.k.group.rotation.y = Math.atan2(p.x - n.x, p.z - n.z);
      pemain().group.rotation.y = Math.atan2(n.x - p.x, n.z - p.z);
      ctx.say(npc.k, teks, 5200);
    }
    $('dialog').style.display = 'block';
    $('dlgName').textContent = nama + (zona ? ' • ' + zona : '');
    $('dlgText').textContent = teks;
    const box = $('choices'); box.innerHTML = '';
    (pilihan || []).forEach(p => {
      const b = document.createElement('button'); b.textContent = p.t;
      b.onclick = () => { if (p.aksi) p.aksi(); };
      box.appendChild(b);
    });
    const tutup = document.createElement('button'); tutup.textContent = '✕ Tutup';
    tutup.onclick = tutupDialog; box.appendChild(tutup);
  }
  function tutupDialog() {
    dialogAktif = false; kuisIdx = -1;
    $('dialog').style.display = 'none';
  }

  /* ---------- aksesori karakter ---------- */
  function pasangAksesori() {
    const p = pemain(); if (!p) return;
    if (aksesoriObj) { p.group.remove(aksesoriObj); aksesoriObj = null; }
    if (!S.aksesoriDipakai) return;
    const g = new THREE.Group();
    const bahan = warna => new THREE.MeshLambertMaterial({ color: warna });
    if (S.aksesoriDipakai === 'topi') {
      const lebar = new THREE.Mesh(new THREE.CylinderGeometry(.62, .66, .07, 20), bahan(0xe8c96a));
      lebar.position.y = 2.52; g.add(lebar);
      const atas = new THREE.Mesh(new THREE.CylinderGeometry(.34, .4, .34, 16), bahan(0xd9b84f));
      atas.position.y = 2.7; g.add(atas);
    } else if (S.aksesoriDipakai === 'mahkota') {
      const lingkar = new THREE.Mesh(new THREE.TorusGeometry(.36, .07, 8, 20), bahan(0x57c84e));
      lingkar.rotation.x = Math.PI / 2; lingkar.position.y = 2.58; g.add(lingkar);
      [0xe94f64, 0xffcf3f, 0xff8fab, 0xb388ff, 0xffffff].forEach((warna, i) => {
        const a = i / 5 * Math.PI * 2;
        const bunga = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), bahan(warna));
        bunga.position.set(Math.cos(a) * .36, 2.66, Math.sin(a) * .36); g.add(bunga);
      });
    } else if (S.aksesoriDipakai === 'kacamata') {
      [-.17, .17].forEach(x => {
        const lensa = new THREE.Mesh(new THREE.TorusGeometry(.15, .035, 8, 18), bahan(0x22262b));
        lensa.position.set(x, 2.34, .34); g.add(lensa);
      });
      kotakDunia(.2, .05, .05, 0x22262b, 0, 2.38, .34, g);
    }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    aksesoriObj = g; p.group.add(g);
  }

  /* ---------- rumah pemain (indoor Rumah Kecil) ---------- */
  async function siapkanDalam() {
    if (sceneDalam) return;
    const modul = await import('./indoor.js');
    sceneDalam = new THREE.Scene();
    sceneDalam.background = new THREE.Color(0x2a3d47);
    ruangDalam = modul.bangunRuangan(sceneDalam, { basePath: 'models/packs/' });
    perabotGrup = new THREE.Group(); sceneDalam.add(perabotGrup);
    perbaruiPerabotRumah();
  }
  function perbaruiPerabotRumah() {
    if (!perabotGrup) return;
    while (perabotGrup.children.length) perabotGrup.remove(perabotGrup.children[0]);
    const punya = id => S.milik.includes(id);
    if (punya('tanaman')) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(.26, .2, .42, 14),
        new THREE.MeshLambertMaterial({ color: 0xc96f4a }));
      pot.position.set(1.9, .21, 3.3); pot.castShadow = true; perabotGrup.add(pot);
      const daun = new THREE.Mesh(new THREE.SphereGeometry(.48, 12, 10),
        new THREE.MeshLambertMaterial({ color: 0x4e7d46 }));
      daun.position.set(1.9, .85, 3.3); daun.castShadow = true; perabotGrup.add(daun);
    }
    if (punya('lukisan')) {
      kotakDunia(1.5, 1.05, .08, 0x6f4a2e, 3.4, 2.8, -4.42, perabotGrup);
      kotakDunia(1.3, .86, .09, 0xf7b267, 3.4, 2.8, -4.42, perabotGrup);
      const matahari = new THREE.Mesh(new THREE.CircleGeometry(.2, 18),
        new THREE.MeshBasicMaterial({ color: 0xfff3b0 }));
      matahari.position.set(3.4, 2.95, -4.36); perabotGrup.add(matahari);
    }
    if (punya('rak')) {
      kotakDunia(1.5, 2.1, .42, 0x8a5a3b, -5.55, 1.05, 1.6, perabotGrup);
      [0xe94f64, 0x3b6ea5, 0x57c84e, 0xffcf3f, 0xb388ff].forEach((warna, i) => {
        kotakDunia(.16, .55, .3, warna, -5.5, .62 + (i > 2 ? .72 : 0), 1.25 + (i % 3) * .34, perabotGrup);
      });
    }
    if (punya('sofa')) {
      kotakDunia(2.1, .55, .95, 0x4f7d74, 3.6, .42, 2.6, perabotGrup);
      kotakDunia(2.1, .85, .28, 0x436b63, 3.6, .95, 3.0, perabotGrup);
      kotakDunia(.3, .75, .95, 0x436b63, 2.62, .72, 2.6, perabotGrup);
      kotakDunia(.3, .75, .95, 0x436b63, 4.58, .72, 2.6, perabotGrup);
    }
    if (punya('lampu')) {
      const tiang = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, 1.25, 10),
        new THREE.MeshLambertMaterial({ color: 0x37474f }));
      tiang.position.set(-.9, .62, 3.4); perabotGrup.add(tiang);
      const kap = new THREE.Mesh(new THREE.ConeGeometry(.34, .42, 16),
        new THREE.MeshBasicMaterial({ color: 0xffe2a8 }));
      kap.position.set(-.9, 1.42, 3.4); perabotGrup.add(kap);
      const cahaya = new THREE.PointLight(0xffc98a, .8, 7, 1.8);
      cahaya.position.set(-.9, 1.35, 3.4); perabotGrup.add(cahaya);
    }
  }
  async function masukRumah() {
    await siapkanDalam();
    const p = pemain(); if (!p) return;
    posisiLuar = p.group.position.clone();
    scene.remove(p.group); sceneDalam.add(p.group);
    p.group.position.set(0, 0, 2.6); p.group.rotation.y = Math.PI;
    diDalam = true; ctx.cam.dist = 10.5; ctx.cam.pitch = 1.02; ctx.cam.yaw = 0;
    ruangDalam.setWaktu(faseDariJam());
    perbaruiPenanda(); perbaruiUI();
    toast('🏠 Selamat datang di rumahmu! Kasur untuk tidur, dapur untuk masak.');
  }
  function keluarRumah() {
    const p = pemain(); if (!p) return;
    sceneDalam.remove(p.group); scene.add(p.group);
    if (posisiLuar) p.group.position.copy(posisiLuar);
    diDalam = false; ctx.cam.dist = 15;
    perbaruiPenanda(); perbaruiUI();
  }
  function tidur() {
    tampilDialog('🛏️ Kasur', 'Rumahmu',
      'Tidur sampai besok pagi? Energi pulih penuh, harga pasar berubah, tugas harian baru muncul.',
      [{ t: '😴 Tidur', aksi: () => {
          tutupDialog();
          const fade = $('fadeGame'); fade.style.opacity = '1';
          setTimeout(() => {
            S.hari++; S.menit = 7 * 60; S.energi = 100; S.harianHitung = 0;
            simpan(); perbaruiProperti(); perbaruiPenanda();
            if (ruangDalam) ruangDalam.setWaktu('siang');
            faseVisual = ''; perbaruiWaktuVisual(); perbaruiNpcMalam(true);
            perbaruiUI();
            fade.style.opacity = '0';
            const harga = hargaHari(S.hari);
            toast('🌅 Hari ' + S.hari + '! Harga hari ini: 🐟 ' + harga.ikan + '🪙 🌾 ' + harga.panen + '🪙', 5200);
          }, 800);
        } }]);
  }
  function masak() {
    if (!S.tas.bahan) {
      tampilDialog('🍳 Dapur', 'Rumahmu',
        'Dapurmu siap, tapi belum ada bahan masakan. Beli di pasar dari Bu Sari (10🪙).', []);
      return;
    }
    tampilDialog('🍳 Dapur', 'Rumahmu',
      'Masak 1 bahan masakan jadi makanan rumahan? Energi pulih penuh.',
      [{ t: '🍳 Masak sekarang', aksi: () => {
          S.tas.bahan--; S.energi = 100; simpan(); tutupDialog(); perbaruiUI();
          toast('😋 Masakan rumahan matang! Energi penuh.');
          if (pemain()) pemain().mainkan('emote-yes');
        } }]);
  }

  /* ---------- titik interaksi dunia ---------- */
  function titikInteraksi() {
    const daftar = [];
    if (diDalam) {
      daftar.push({ id: 'keluar', x: 0, z: 4.15, label: '🚪 Keluar rumah (E)', aksi: keluarRumah });
      daftar.push({ id: 'kasur', x: -4.1, z: -2.1, label: '🛏️ Tidur (E)', aksi: tidur });
      daftar.push({ id: 'dapur', x: 4.1, z: -3.1, label: '🍳 Masak di dapur (E)', aksi: masak });
      daftar.push({ id: 'sofa', x: -1.65, z: -.6, label: '🛋️ Duduk santai (E)', aksi: () => {
        if (pemain()) pemain().mainkan('sit');
        S.energi = Math.min(100, S.energi + 8); simpan(); perbaruiUI();
        toast('🛋️ Santai sebentar… energi +8');
      } });
      return daftar;
    }
    const t = tugasAktif();
    daftar.push({ id: 'rumah', x: -29.2, z: -34, label: '🏠 Masuk rumahku (E)', aksi: masukRumah });
    daftar.push({ id: 'mancing', x: 62.5, z: 8, label: faseMancing ? '🎣 Tekan E saat ikan menggigit!' : '🎣 Mancing (E)', aksi: mancing });
    PANEN.forEach(p => {
      if (!S.panenDiambil[p.id + '-' + S.hari])
        daftar.push({ id: 'panen-' + p.id, x: p.x, z: p.z, label: '🌾 Panen padi (E)', aksi: () => panen(p) });
    });
    SAMPAH.forEach(s => {
      const diambil = S.sampahDiambil[s.id + '-' + S.hari] ||
        (t && t.id === 'bersihkan' && S.progres.ids.includes(s.id));
      if (!diambil)
        daftar.push({ id: 'sampah-' + s.id, x: s.x, z: s.z, label: '🗑️ Pungut sampah (E)', aksi: () => pungutSampah(s) });
    });
    TIANG_CAP.forEach(c => {
      daftar.push({ id: 'cap-' + c.id, x: c.x, z: c.z,
        label: (S.cap.includes(c.id) ? '✅ Cap ' : '🏅 Tiang cap ') + c.nama + ' (E)',
        aksi: () => ambilCap(c) });
    });
    if (t && t.id === 'ambil-peti')
      daftar.push({ id: 'peti', x: -49, z: 29.6, label: '📦 Ambil peti sayur (E)', aksi: () => {
        kurangiEnergi(3); selesaikanTugas(t, 'Peti sayur terangkat!');
      } });
    if (t && (t.id === 'ambil-paket' || (t.jenisHarian === 'antar' && S.harianHitung === 0)))
      daftar.push({ id: 'paket', x: 5.5, z: 29.5, label: '📦 Ambil paket (E)', aksi: () => {
        kurangiEnergi(2);
        if (t.id === 'ambil-paket') selesaikanTugas(t, 'Paket di tangan!');
        else { tambahProgres(t, 1); toast('📦 Paket diambil. Antar ke Bu Sari di pasar!'); }
      } });
    return daftar;
  }
  function titikTerdekat(maks) {
    if (!pemain()) return null;
    let terbaik = null, jarakTerbaik = maks;
    titikInteraksi().forEach(titik => {
      const d = Math.hypot(titik.x - pemain().group.position.x, titik.z - pemain().group.position.z);
      if (d < jarakTerbaik) { jarakTerbaik = d; terbaik = titik; }
    });
    return terbaik;
  }
  function kurangiEnergi(n) {
    S.energi = Math.max(0, S.energi - n); simpan(); perbaruiUI();
    if (S.energi <= 0) toast('🥱 Energi habis! Makan dari tas (📖 Jurnal) atau tidur di rumah.', 5200);
  }
  function panen(p) {
    S.panenDiambil[p.id + '-' + S.hari] = true;
    S.tas.panen++; kurangiEnergi(3);
    perbaruiProperti(); simpan(); perbaruiUI(); perbaruiPenanda();
    toast('🌾 Panen +1 (di tas: ' + S.tas.panen + '). Jual ke Bu Sari di pasar.');
    if (pemain()) pemain().mainkan('interact-right');
    const t = tugasAktif();
    if (t && (t.jenis === 'panen' || t.jenisHarian === 'panen')) tambahProgres(t, 1);
  }
  function pungutSampah(s) {
    const t = tugasAktif();
    if (t && t.id === 'bersihkan') S.progres.ids.push(s.id);
    S.sampahDiambil[s.id + '-' + S.hari] = true;
    kurangiEnergi(2);
    perbaruiProperti(); simpan(); perbaruiUI(); perbaruiPenanda();
    toast('🗑️ Sampah terpungut. Taman makin bersih!');
    if (t && (t.jenis === 'sampah' || t.jenisHarian === 'sampah')) tambahProgres(t, 1);
  }
  function ambilCap(c) {
    const t = tugasAktif();
    if (S.cap.includes(c.id)) {
      tampilDialog('🏅 Tiang cap ' + c.nama, 'Cap zona',
        'Cap zona ' + c.nama + ' sudah kamu kumpulkan. Total cap: ' + S.cap.length + '/7.', []);
      return;
    }
    if (!t || t.jenis !== 'cap') {
      tampilDialog('🏅 Tiang cap ' + c.nama, 'Cap zona',
        'Ini tiang cap zona ' + c.nama + '. Cap baru bisa diambil saat tugas cap zona terbuka, setelah tugas sawah dan bukit selesai.', []);
      return;
    }
    S.cap.push(c.id); kurangiEnergi(1);
    perbaruiProperti(); simpan(); perbaruiUI(); perbaruiPenanda();
    toast('🏅 Cap ' + c.nama + ' terkumpul! (' + S.cap.length + '/7)');
    if (pemain()) pemain().mainkan('emote-yes');
    tambahProgres(t, 1);
  }
  function mancing() {
    if (faseMancing) {
      if (faseMancing.fase === 'gigit') {
        faseMancing = null;
        S.tas.ikan++; kurangiEnergi(3);
        simpan(); perbaruiUI(); perbaruiPenanda();
        toast('🐟 Dapat ikan! (di tas: ' + S.tas.ikan + '). Jual ke Bu Sari di pasar.');
        if (pemain()) pemain().mainkan('emote-yes');
        const t = tugasAktif();
        if (t && (t.jenis === 'ikan' || t.jenisHarian === 'ikan')) tambahProgres(t, 1);
      } else {
        toast('🎣 Sabar… tunggu sampai ada tanda ikan menggigit, baru tekan E.');
      }
      return;
    }
    faseMancing = { fase: 'menunggu', waktu: 1.2 + Math.random() * 2.2 };
    if (pemain()) pemain().mainkan('interact-right');
    toast('🎣 Kail dilempar… tunggu ikan menggigit.');
  }

  /* ---------- ngobrol NPC: intersepsi tugas ---------- */
  function npcTidur(npc) { return !!npc._pulangMalam; }
  function intersepsiNgobrol(npc) {
    if (diDalam) return true;
    const t = tugasAktif();
    if (npcTidur(npc)) {
      tampilDialog(npc.name, npc.zone,
        'Sudah malam, ' + npc.name + ' sudah pulang istirahat. Kembali besok pagi, atau tidur dulu di rumahmu.', [], npc);
      return true;
    }
    if (t && t.id === 'kenalan') {
      if (!S.progres.ids.includes(npc.name)) {
        S.progres.ids.push(npc.name);
        const selesai = tambahProgres(t, 1);
        tampilDialog(npc.name, npc.zone,
          'Halo, pendatang baru! Senang kenalan. (' + Math.min(S.progres.hitung, 3) + '/3 warga dikenal)' +
          (selesai ? ' Kamu sudah dikenal warga, lanjut ke pasar ya!' : ''),
          [{ t: 'Senang kenalan juga!', aksi: tutupDialog }], npc);
        return true;
      }
    }
    if (t && t.npc === npc.name) {
      if (t.id === 'lapor') {
        tampilDialog(npc.name, 'Gerbang Queue Town',
          'Selamat datang di Queue Town! Ini kartu warga sementaramu. Selesaikan tugas di jurnal (tombol 📖 Jurnal / J), kumpulkan bintang, dan naik tingkat dari Pendatang jadi Warga, Warga Teladan, sampai Walikota. Rumahmu ada di perumahan, papan 🏠 RUMAHKU.',
          [{ t: '🪪 Terima kartu warga', aksi: () => { tutupDialog(); selesaikanTugas(t, 'Kartu warga di tangan!'); } }], npc);
        return true;
      }
      if (t.id === 'antar-peti') {
        tampilDialog(npc.name, npc.zone, 'Nah, peti sayurnya sampai juga. Terima kasih banyak, Nak!',
          [{ t: '📦 Serahkan peti', aksi: () => { tutupDialog(); selesaikanTugas(t); } }], npc);
        return true;
      }
      if (t.id === 'beli-bahan') {
        tampilDialog(npc.name, npc.zone,
          'Mau beli bahan masakan? Harganya 10🪙. Pilih di lapakku ini, nanti masak di dapur rumahmu biar energi penuh.',
          [{ t: '🧺 Buka lapak Bu Sari', aksi: () => { tutupDialog(); tokoMode = 'pasar'; bukaPanel('tokoPanel'); } }], npc);
        return true;
      }
      if (t.id === 'antar-paket') {
        tampilDialog(npc.name, npc.zone, 'Paketku! Untung ketemu. Ini upah antarnya, terima kasih ya.',
          [{ t: '📦 Serahkan paket', aksi: () => { tutupDialog(); selesaikanTugas(t); } }], npc);
        return true;
      }
      if (t.id === 'kuis') { mulaiKuis(npc, t); return true; }
      if (t.id === 'jual') {
        tampilDialog(npc.name, npc.zone,
          'Hasil panen dan ikanmu kubeli. Harga hari ini: 🐟 ' + hargaHari(S.hari).ikan +
          '🪙 per ekor, 🌾 ' + hargaHari(S.hari).panen + '🪙 per rumpun. Jual lewat lapakku ya.',
          [{ t: '🧺 Buka lapak & jual', aksi: () => { tutupDialog(); tokoMode = 'pasar'; bukaPanel('tokoPanel'); } }], npc);
        return true;
      }
      if (t.id === 'bukit') {
        tampilDialog(npc.name, npc.zone,
          'Kamu sampai juga ke bukit! Lihat, seluruh kota kelihatan: gerbang, pasar, sawah, sampai pantai. Kota ini sekarang rumahmu juga.',
          [{ t: '🌄 Pemandangannya keren!', aksi: () => { tutupDialog(); selesaikanTugas(t); } }], npc);
        return true;
      }
      if (t.id === 'upacara') {
        tampilDialog(npc.name, 'Gerbang Queue Town',
          'Tujuh cap zona lengkap, semua tugas selesai. Dengan ini kamu resmi diangkat jadi Warga Teladan Queue Town. Selamat! Terus kumpulkan bintang lewat tugas harian kalau mau jadi Walikota.',
          [{ t: '🏅 Terima pengangkatan', aksi: () => { tutupDialog(); selesaikanTugas(t, 'Aku Warga Teladan!'); } }], npc);
        return true;
      }
    }
    if (t && t.jenisHarian === 'antar' && S.harianHitung >= 1 && npc.name === 'Bu Sari') {
      tampilDialog(npc.name, npc.zone, 'Paket hariannya sampai. Terima kasih, ini upahnya!',
        [{ t: '📦 Serahkan paket', aksi: () => { tutupDialog(); selesaikanTugas(t); } }], npc);
      return true;
    }
    if (npc.name === 'Bu Sari' || npc.name === 'Mas Budi') {
      const mode = npc.name === 'Bu Sari' ? 'pasar' : 'toko';
      tampilDialog(npc.name, npc.zone,
        npc.name === 'Bu Sari'
          ? 'Silakan lihat-lihat. Aku juga membeli ikan dan hasil panen, harganya berubah tiap hari.'
          : 'Halo! Tokoku jual makanan, aksesori, dan perabot rumah. Silakan dipilih.',
        [{ t: mode === 'pasar' ? '🧺 Buka lapak' : '🛒 Buka toko',
           aksi: () => { tutupDialog(); tokoMode = mode; bukaPanel('tokoPanel'); } },
         { t: '💬 Ngobrol santai', aksi: () => { tutupDialog(); ctx.ngobrolBiasa(npc); } }], npc);
      return true;
    }
    return false;
  }
  function mulaiKuis(npc, t) {
    kuisIdx = 0;
    const tampilSoal = () => {
      const soal = KUIS[kuisIdx];
      tampilDialog(npc.name, 'Kuis Sekolah', soal.t,
        soal.pilihan.map((teks, i) => ({ t: teks, aksi: () => {
          if (i === soal.benar) {
            kuisIdx++;
            if (kuisIdx >= KUIS.length) {
              tutupDialog(); selesaikanTugas(t, 'Kuis lulus!');
              ctx.say(npc.k, 'Hebat, semua benar! Kamu memang cocok jadi warga sini.', 4600);
            } else tampilSoal();
          } else {
            tampilDialog(npc.name, 'Kuis Sekolah', 'Belum tepat, coba lagi ya. ' + soal.t,
              soal.pilihan.map((teks2, j) => ({ t: teks2, aksi: () => {
                if (j === soal.benar) { kuisIdx++; kuisIdx >= KUIS.length
                  ? (tutupDialog(), selesaikanTugas(t, 'Kuis lulus!')) : tampilSoal(); }
                else tampilSoal();
              } })), npc);
          }
        } })), npc);
    };
    tampilSoal();
  }

  /* ---------- waktu, energi, NPC malam ---------- */
  function perbaruiWaktuVisual() {
    const fase = faseDariJam();
    if (fase === faseVisual) return;
    faseVisual = fase;
    ctx.setWaktuVisual(fase);
    if (ruangDalam) ruangDalam.setWaktu(fase);
    perbaruiNpcMalam(false);
  }
  function perbaruiNpcMalam(paksa) {
    const malam = faseDariJam() === 'malam';
    ctx.npcs.forEach(npc => {
      const rumahNpc = NPC_MALAM_PULANG[npc.name];
      if (!rumahNpc) return;
      if (malam && !npc._pulangMalam) {
        npc._pulangMalam = true;
        clearTimeout(npc.timer);
        npc.k.jalanKe(rumahNpc[0], rumahNpc[1], { selesai: () => npc.k.mainkan('idle') });
      } else if (!malam && npc._pulangMalam) {
        npc._pulangMalam = false;
        npc.k.jalanKe(npc.home[0], npc.home[1], { selesai: () => ctx.patrol(npc) });
      } else if (paksa && !malam && npc._pulangMalam) {
        npc._pulangMalam = false;
        npc.k.group.position.set(npc.home[0], 0, npc.home[1]);
      }
    });
    if (malam && dimulai) toast('🌙 Malam tiba. Sebagian warga pulang, lapak pasar & sekolah tutup. Tidur di rumah untuk besok pagi.', 5200);
  }
  function aturJamManual(mode) {
    S.menit = mode === 'malam' ? 20 * 60 : mode === 'sore' ? 17 * 60 : 10 * 60;
    faseVisual = ''; simpan(); perbaruiWaktuVisual(); perbaruiUI();
  }

  /* ---------- lingkaran update ---------- */
  let simpanTimer = 0;
  function update(dt) {
    if (ruangDalam && diDalam) ruangDalam.update(dt);
    // penanda target berdenyut
    if (penanda.visible) {
      const t = performance.now() / 1000;
      kerucutPenanda.position.y = 4.4 + Math.sin(t * 3.2) * .35;
      kerucutPenanda.rotation.y = t * 2.2;
      cincinPenanda.scale.setScalar(1 + Math.sin(t * 3.2) * .12);
    }
    if (!dimulai) return;
    // jam hari: 1 detik nyata = 2 menit permainan (sehari ±9 menit)
    if (S.menit < 23 * 60 + 59) S.menit = Math.min(23 * 60 + 59, S.menit + dt * 2);
    perbaruiWaktuVisual();
    // mancing
    if (faseMancing) {
      faseMancing.waktu -= dt;
      if (faseMancing.fase === 'menunggu' && faseMancing.waktu <= 0) {
        faseMancing = { fase: 'gigit', waktu: .95 };
        toast('🎣 IKAN MENGGIGIT! Tekan E sekarang!', 1200);
        if (pemain()) ctx.say(pemain(), '🎣 Kena!', 1100);
      } else if (faseMancing.fase === 'gigit' && faseMancing.waktu <= 0) {
        faseMancing = null;
        toast('🐟 Ikannya lepas… coba lempar kail lagi.');
      }
      if (pemain() && Math.hypot(62.5 - pemain().group.position.x, 8 - pemain().group.position.z) > 7) {
        faseMancing = null;
      }
    }
    simpanTimer += dt;
    if (simpanTimer > 5) { simpanTimer = 0; simpan(); }
    uiTimer += dt;
    if (uiTimer > .25) { uiTimer = 0; perbaruiUI(); perbaruiPenanda(); }
    // panah arah ke target relatif kamera
    const panah = $('panah'), t = tugasAktif();
    if (panah && t && pemain() && !diDalam) {
      const target = targetTugas(t);
      if (target) {
        const dx = target.x - pemain().group.position.x, dz = target.z - pemain().group.position.z;
        const arahTarget = Math.atan2(dx, dz);
        const arahKamera = Math.atan2(-Math.sin(ctx.cam.yaw), -Math.cos(ctx.cam.yaw));
        let beda = arahTarget - arahKamera;
        panah.style.transform = 'rotate(' + (-beda * 180 / Math.PI - 90) + 'deg)';
      }
    }
  }

  /* ---------- API untuk avatar.html ---------- */
  return {
    get dialogAktif() { return dialogAktif; },
    get diDalam() { return diDalam; },
    get sceneDalam() { return sceneDalam; },
    mulai() {
      dimulai = true;
      perbaruiProperti(); perbaruiPenanda(); pasangAksesori();
      faseVisual = ''; perbaruiWaktuVisual(); perbaruiUI();
      const t = tugasAktif();
      if (t) toast('📋 Tugas: ' + t.judul + ' — ikuti penanda kuning. Jurnal: tombol 📖 / J', 5600);
    },
    setelahSpawn() {
      pasangAksesori();
      const p = pemain();
      if (p && diDalam && sceneDalam) { scene.remove(p.group); sceneDalam.add(p.group); }
    },
    ringkasanAwal() {
      if (!S.bintang && !S.selesai.length) return '';
      return 'Progres tersimpan: ' + tingkatDari(S.bintang) + ' • ⭐ ' + S.bintang +
        ' • 🪙 ' + S.koin + ' • Hari ' + S.hari + ' • tugas selesai ' + S.selesai.length + '/' + TUGAS.length;
    },
    tombolE() {
      if (!dimulai || dialogAktif) return dialogAktif;
      if (faseMancing) { mancing(); return true; }
      const titik = titikTerdekat(3.4);
      if (titik) { titik.aksi(); return true; }
      return false;
    },
    updatePrompt(nearNpc) {
      if (!dimulai || dialogAktif) return false;
      const titik = titikTerdekat(3.4);
      const prompt = $('prompt');
      if (titik) {
        prompt.style.display = 'block';
        prompt.textContent = titik.label;
        return true;
      }
      if (diDalam) { prompt.style.display = 'none'; return true; }
      return false;
    },
    intersepsiNgobrol, npcTidur, tutupDialog,
    gerak(lari, dt) {
      if (!dimulai) return;
      S.energi = Math.max(0, S.energi - dt * (lari ? .85 : .16));
      if (S.energi <= 0 && !this._peringatanGerak) {
        this._peringatanGerak = true;
        toast('🥱 Energi habis, jalannya melambat. Makan atau tidur di rumah.', 5200);
      }
      if (S.energi > 15) this._peringatanGerak = false;
    },
    pengaliKecepatan() { return S.energi <= 0 ? .45 : 1; },
    batasiPosisi(pos) {
      if (diDalam) {
        pos.x = Math.max(-5.4, Math.min(5.4, pos.x));
        pos.z = Math.max(-3.9, Math.min(4.25, pos.z));
      } else {
        pos.x = Math.max(-102, Math.min(102, pos.x));
        pos.z = Math.max(-102, Math.min(104, pos.z));
      }
    },
    aturJamManual, update,
    dataSiaran() { return { bintang: S.bintang, tingkat: tingkatDari(S.bintang) }; },
    posisiSiaran() {
      if (diDalam && posisiLuar) return { x: posisiLuar.x, z: posisiLuar.z };
      const p = pemain();
      return p ? { x: p.group.position.x, z: p.group.position.z } : { x: 0, z: 10 };
    },
    terimaPemain(msg) {
      if (msg && typeof msg.bintang === 'number') {
        peringkatRemote.set(msg.id, {
          nama: String(msg.name || 'Pemain').slice(0, 20),
          bintang: msg.bintang, tingkat: String(msg.tingkat || ''),
          terakhir: Date.now(),
        });
      }
    },
    tombolJurnal() { if (dimulai) bukaPanel('jurnalPanel'); },
    // untuk pengujian otomatis
    _keadaan: () => S,
    _tugasAktif: tugasAktif,
    _masukRumah: masukRumah, _keluarRumah: keluarRumah,
  };
};
})(typeof window !== 'undefined' ? window : globalThis);
