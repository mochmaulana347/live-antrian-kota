/*
 * Karakter low-poly beranimasi untuk scene animasi.
 *
 * Model: Kenney "Mini Characters" 2.0 — lisensi CC0 1.0
 * (https://kenney.nl/assets/mini-characters). Tekstur colormap sudah
 * ditanam ke dalam tiap GLB, jadi file-nya mandiri.
 *
 * Butuh THREE r128 + GLTFLoader lokal dimuat lebih dulu:
 *   <script src="../public/three.min.js"></script>
 *   <script src="GLTFLoader.js"></script>
 *   <script src="karakter.js"></script>
 *
 * Contoh:
 *   const hero = await KarakterLowPoly.muat('female-a', { tinggi: 2.6 });
 *   scene.add(hero.group);
 *   hero.mainkan('walk');
 *   hero.jalanKe(6, 10);              // jalan ke titik (x,z), lalu idle
 *   // tiap frame:
 *   hero.update(dt);
 */
(function (global) {
  'use strict';
  if (!global.THREE) throw new Error('KarakterLowPoly butuh THREE (three.min.js r128) dimuat lebih dulu');
  if (!global.THREE.GLTFLoader) throw new Error('KarakterLowPoly butuh GLTFLoader.js lokal dimuat lebih dulu');
  const THREE = global.THREE;

  const VARIAN = {
    'female-a': { nama: 'Perempuan A', file: 'character-female-a.glb' },
    'female-d': { nama: 'Perempuan D', file: 'character-female-d.glb' },
    'male-a':   { nama: 'Laki-laki A', file: 'character-male-a.glb' },
    'worker':   { nama: 'Pekerja / petugas', file: 'character-worker.glb' },
  };

  // Label Indonesia untuk klip bawaan model (nama asli tetap dipakai di API).
  const LABEL = {
    'static': 'Diam (pose)', 'idle': 'Idle', 'walk': 'Jalan', 'sprint': 'Lari',
    'jump': 'Lompat', 'fall': 'Jatuh', 'crouch': 'Jongkok', 'sit': 'Duduk',
    'drive': 'Menyetir', 'die': 'Pingsan', 'pick-up': 'Mengambil',
    'emote-yes': 'Mengangguk', 'emote-no': 'Menggeleng',
    'holding-right': 'Memegang kanan', 'holding-left': 'Memegang kiri',
    'holding-both': 'Memegang dua tangan',
    'holding-right-shoot': 'Membidik kanan', 'holding-left-shoot': 'Membidik kiri',
    'holding-both-shoot': 'Membidik dua tangan',
    'attack-melee-right': 'Pukul kanan', 'attack-melee-left': 'Pukul kiri',
    'attack-kick-right': 'Tendang kanan', 'attack-kick-left': 'Tendang kiri',
    'interact-right': 'Melambai / interaksi kanan',
    'interact-left': 'Interaksi kiri',
    'wheelchair-sit': 'Duduk kursi roda',
    'wheelchair-look-left': 'Kursi roda lihat kiri',
    'wheelchair-look-right': 'Kursi roda lihat kanan',
    'wheelchair-move-forward': 'Kursi roda maju',
    'wheelchair-move-back': 'Kursi roda mundur',
    'wheelchair-move-left': 'Kursi roda ke kiri',
    'wheelchair-move-right': 'Kursi roda ke kanan',
  };
  // Klip sekali jalan: selesai -> kembali ke idle otomatis.
  const SEKALI = new Set(['jump', 'pick-up', 'emote-yes', 'emote-no',
    'attack-melee-right', 'attack-melee-left', 'attack-kick-right',
    'attack-kick-left', 'interact-right', 'interact-left', 'die']);

  const loader = new THREE.GLTFLoader();
  const cache = new Map(); // file -> Promise<gltf> (model mentah, di-clone per karakter)

  function muatMentah(file) {
    if (!cache.has(file)) {
      cache.set(file, new Promise((resolve, reject) => {
        loader.load(file, resolve, undefined, reject);
      }));
    }
    return cache.get(file);
  }

  // Clone scene skinned mesh: salin node + ikat ulang skeleton ke tulang hasil clone.
  function cloneSkinned(source) {
    const clone = source.clone(true);
    const tulangAsli = {}, tulangClone = {};
    source.traverse(n => { if (n.isBone) tulangAsli[n.name] = n; });
    clone.traverse(n => { if (n.isBone) tulangClone[n.name] = n; });
    source.traverse(n => {
      if (!n.isSkinnedMesh) return;
      let pasangan = null;
      clone.traverse(c => { if (!pasangan && c.isSkinnedMesh && c.name === n.name) pasangan = c; });
      if (!pasangan) return;
      const bones = n.skeleton.bones.map(b => tulangClone[b.name] || b);
      pasangan.bind(new THREE.Skeleton(bones, n.skeleton.boneInverses), pasangan.matrixWorld);
    });
    return clone;
  }

  class Karakter {
    constructor(gltf, opsi) {
      opsi = opsi || {};
      this.group = new THREE.Group();
      this.model = cloneSkinned(gltf.scene);
      this.group.add(this.model);
      this.model.traverse(n => {
        if (n.isMesh) { n.castShadow = true; n.receiveShadow = false; n.frustumCulled = false; }
      });
      // Skala supaya tinggi karakter = opsi.tinggi (satuan map; warga blocky ±2,6).
      const box = new THREE.Box3().setFromObject(this.model);
      const tinggiAsli = Math.max(0.001, box.max.y - box.min.y);
      const s = (opsi.tinggi || 2.6) / tinggiAsli;
      this.model.scale.setScalar(s);
      this.model.position.y = -box.min.y * s;

      this.mixer = new THREE.AnimationMixer(this.model);
      this.klip = {};
      (gltf.animations || []).forEach(clip => { this.klip[clip.name] = clip; });
      this.aksi = {};
      this.saatIni = null;
      this.tujuan = null;          // {x, z, kecepatan, lari, selesai}
      this.kecepatanPutar = opsi.kecepatanPutar || 10;
      this.mixer.addEventListener('finished', e => {
        if (this.saatIni && e.action === this.aksi[this.saatIni] && SEKALI.has(this.saatIni)) {
          this.mainkan('idle');
        }
      });
      if (this.klip.idle) this.mainkan('idle', 0);
    }

    daftarAnimasi() {
      return Object.keys(this.klip).map(nama => ({ nama, label: LABEL[nama] || nama }));
    }

    mainkan(nama, fade) {
      const clip = this.klip[nama];
      if (!clip) { console.warn('[KarakterLowPoly] animasi tidak ada:', nama); return false; }
      if (this.saatIni === nama && this.aksi[nama] && this.aksi[nama].isRunning()) return true;
      if (!this.aksi[nama]) this.aksi[nama] = this.mixer.clipAction(clip);
      const berikut = this.aksi[nama];
      const sebelum = this.saatIni ? this.aksi[this.saatIni] : null;
      berikut.reset();
      berikut.setLoop(SEKALI.has(nama) ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
      berikut.clampWhenFinished = SEKALI.has(nama);
      berikut.enabled = true;
      berikut.setEffectiveWeight(1);
      berikut.play();
      const durasi = fade == null ? 0.3 : fade;
      if (sebelum && sebelum !== berikut) {
        if (durasi > 0) berikut.crossFadeFrom(sebelum, durasi, true);
        else sebelum.stop();
      }
      this.saatIni = nama;
      return true;
    }

    // Jalan (atau lari) menuju titik (x,z) di tanah, menghadap arah jalan.
    // opsi: {lari:boolean, kecepatan:number, selesai:function}
    jalanKe(x, z, opsi) {
      opsi = opsi || {};
      this.tujuan = {
        x, z,
        lari: !!opsi.lari,
        kecepatan: opsi.kecepatan || (opsi.lari ? 7 : 3.2),
        selesai: opsi.selesai || null,
      };
      this.mainkan(this.tujuan.lari ? 'sprint' : 'walk');
      return this;
    }

    berhenti() {
      this.tujuan = null;
      this.mainkan('idle');
      return this;
    }

    update(dt) {
      if (this.tujuan) {
        const dx = this.tujuan.x - this.group.position.x;
        const dz = this.tujuan.z - this.group.position.z;
        const jarak = Math.hypot(dx, dz);
        const langkah = this.tujuan.kecepatan * dt;
        if (jarak <= Math.max(langkah, 0.05)) {
          this.group.position.x = this.tujuan.x;
          this.group.position.z = this.tujuan.z;
          const selesai = this.tujuan.selesai;
          this.tujuan = null;
          this.mainkan('idle');
          if (selesai) selesai(this);
        } else {
          // Model Kenney menghadap +Z saat rotasi 0.
          const target = Math.atan2(dx, dz);
          let beda = target - this.group.rotation.y;
          while (beda > Math.PI) beda -= Math.PI * 2;
          while (beda < -Math.PI) beda += Math.PI * 2;
          this.group.rotation.y += beda * Math.min(1, this.kecepatanPutar * dt);
          this.group.position.x += (dx / jarak) * langkah;
          this.group.position.z += (dz / jarak) * langkah;
        }
      }
      this.mixer.update(dt);
    }
  }

  // muat('female-a' | 'female-d' | 'male-a' | 'worker', {tinggi, baseUrl})
  // baseUrl: folder models/ relatif halaman (bawaan 'models/').
  async function muat(varian, opsi) {
    opsi = opsi || {};
    const info = VARIAN[varian];
    if (!info) throw new Error('Varian tidak dikenal: ' + varian + ' (pilihan: ' + Object.keys(VARIAN).join(', ') + ')');
    const base = opsi.baseUrl == null ? 'models/' : opsi.baseUrl;
    const gltf = await muatMentah(base + info.file);
    const k = new Karakter(gltf, opsi);
    k.varian = varian;
    k.nama = info.nama;
    return k;
  }

  global.KarakterLowPoly = { VARIAN, LABEL, muat, Karakter };
})(window);
