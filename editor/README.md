# Editor Map Queue Town

Editor drag-and-drop untuk menyusun map kota, plus paket aset yang sama
untuk dipakai di live dan short animasi. Tanpa build step, Three.js r128 lokal.

## Cara buka

- Jalankan aplikasi seperti biasa (`jalankan.bat`), lalu buka
  **http://localhost:3000/editor**
- Atau buka file `editor/index.html` langsung di browser (klik 2x).
  Three.js diambil dari `../public/three.min.js`, jadi foldernya jangan dipisah.

## Cara pakai (ala Blender ringan)

- **Tambah aset**: klik aset di panel kiri (muncul di tengah map),
  atau seret aset dari panel lalu lepas di titik map yang diinginkan.
- **Pilih objek**: klik objeknya. Kotak kuning = terpilih.
- **Pindah**: seret objek terpilih di atas tanah. Centang *Snap grid 0,5*
  supaya posisinya rapi kelipatan 0,5.
- **Kamera**: seret area kosong atau klik tengah = putar kamera,
  roda mouse = zoom, Shift+seret atau klik kanan+seret = geser kamera.
- **Putar / skala / duplikat / hapus**: tombol di panel kanan, atau shortcut:
  `R` putar 15°, `Ctrl+D` duplikat, `Delete` hapus,
  tombol panah geser objek (Shift = lebih jauh).
- **Undo/redo**: `Ctrl+Z` / `Ctrl+Y`.
- **Bangunan** bisa diganti papan nama toko, warna, dan tingginya
  di panel kanan saat bangunan terpilih.
- **Pratinjau efek** di panel kiri bawah: confetti, debu, buka/tutup
  gerbang, dan karakter jalan — buat cek rasa adegannya.
- Layout **tersimpan otomatis** di browser (localStorage), jadi tutup
  tab lalu buka lagi layoutmu tetap ada. Tombol *Layout bawaan*
  mengembalikan map seperti live saat ini.

## Simpan / muat layout

- **Export JSON** mengunduh `queue-town-layout.json` — ini file layout-nya:
  daftar objek berisi tipe, posisi, putaran, skala, dan properti.
- **Import JSON** memuat lagi file layout tersebut.
- Layout ini yang nanti dipakai short animasi (dan live bila dihubungkan):
  muat dengan `TownAssets.buildLayout(scene, layout)` dari `assets.js`.

## Buka di Three.js Editor resmi (threejs.org/editor)

File `queue-town-scene.json` di folder ini adalah scene lengkap
(map + karakter contoh, tekstur sudah tertanam) dalam format JSON
Three.js (ObjectLoader):

1. Buka https://threejs.org/editor
2. Menu **File > Import**, pilih `queue-town-scene.json`.
3. Map Queue Town muncul lengkap; objek bisa dipilih dari outliner
   kanan (namanya seperti `building item-3`, `gate item-14`, `officer ...`).

Catatan: di editor resmi objeknya sudah jadi mesh biasa (bukan aset
parametrik), cocok buat utak-atik bebas / render. Buat menyusun ulang
map dengan aset yang sama, pakai editor drag-and-drop di folder ini.
Tombol **Scene Three.js Editor** di editor kami juga bisa mengunduh
scene dari layout terbarumu kapan saja.

## Paket aset untuk short animasi (`assets.js`)

```html
<script src="../public/three.min.js"></script>
<script src="assets.js"></script>
<script>
  const scene = new THREE.Scene();
  TownAssets.createBase(scene);                    // langit, tanah, jalan, cahaya
  const kota = TownAssets.buildLayout(scene, layoutJson); // objek dari layout
  const fx = new TownAssets.Effects(scene);        // confetti, debu, kupu-kupu, burung
  fx.setGate(kota.gate);
  fx.openGate(true);                               // gerbang membuka + cahaya hangat
  fx.burstConfetti(0, 3.4, 0);
  // tiap frame:
  fx.update(dt, now, kota.clouds);
  kota.characters.forEach(c => TownAssets.animateCharacter(c, now, walking, dt));
</script>
```

Aset yang tersedia: bangunan toko (papan nama/warna/tinggi bisa diatur),
menara jam, gerbang QUEUE TOWN gaya baru (pilar batu berlis/ornamen,
lentera hangat, umbul-umbul berkibar, tanaman rambat berbunga, pintu
kayu berengsel besi + cincin kenop emas, papan nama terbaca penuh tanpa
kanopi), pohon, lampu jalan, bangku,
pot bunga, penjara, podium, awan, karakter pengurus (officer) dan warga
blocky dengan variasi rambut (acak/klimis/pendek/panjang/hijab/peci)
dan baju bertekstur (kotak/garis/batik/koko/rompi/polos).

## Kota Luas — map multi-guna untuk scene animasi

Selain map antrean kota, ada **Kota Luas**: satu kota blocky luas
(±210×210) dengan banyak zona latar, buat dipakai bergantian di
naskah-naskah animasi ke depan. Map live antrean kota tidak berubah.

Buka pratinjaunya di **http://localhost:3000/editor/kota**
(atau file `editor/kota.html` langsung). Klik zona di panel kiri
untuk melompat ke sana, tombol **Siang / Sore / Malam** mengganti
suasana cahaya. Parameter URL juga bisa: `kota.html?zona=pasar&waktu=malam`.

Zona-zonanya:

| Zona | Isi | Cocok buat adegan |
|---|---|---|
| Alun-alun & Gerbang | air mancur, gerbang QUEUE TOWN, menara jam, halte | pembuka, pengumuman, antrean |
| Jalan Toko | toko KOPI/ROTI/MIE/BUKU/BUNGA/TOKO, mobil parkir | belanja, jalan-jalan, ketemuan |
| Pasar Tradisional | 12 lapak bertenda warna-warni, gerbang PASAR | tawar-menawar, keramaian pagi |
| Perumahan | 8 rumah berpagar, pos ronda + kentongan | pulang kampung, ronda malam |
| Sekolah | gedung SEKOLAH, lapangan, ring basket, bendera | upacara, jam istirahat, olahraga |
| Taman & Kolam | kolam + jembatan kecil, gazebo, bebek | santai, piknik, galau di bangku |
| Sungai & Jembatan | sungai ke laut, 2 jembatan, perahu | menyeberang, mancing, banjir |
| Bukit Pohon Besar | bukit, jalan setapak, pohon raksasa di puncak | naik bukit, lihat matahari terbit |
| Sawah | petak berundak, gubuk, orang-orangan sawah | panen, pulang ke desa |
| Stasiun | gedung STASIUN, peron, kereta 3 gerbong, palang | berangkat/pulang, perpisahan |
| Pantai | pasir, laut berombak, payung, kelapa, menara penjaga, dermaga | liburan, senja, main air |

### Pakai di scene animasi (`kota-luas.js`)

```html
<script src="../public/three.min.js"></script>
<script src="assets.js"></script>
<script src="kota-luas.js"></script>
<script>
  const kota = KotaLuas.buildKotaLuas(scene);
  kota.setTimeOfDay('sore');              // 'siang' | 'sore' | 'malam'
  // pilih zona latar + kamera yang disarankan:
  const zona = KotaLuas.ZONES.find(z => z.id === 'pasar');
  camera.position.set(...zona.camera.pos);
  camera.lookAt(...zona.camera.target);
  // tiap frame:
  kota.update(dt, now);                   // awan, air sungai/laut, air mancur, bendera
  kota.characters.forEach(c => TownAssets.animateCharacter(c, now, false, dt));
</script>
```

`KotaLuas.ZONES` berisi daftar zona `{id, name, desc, center, camera:{pos, target}}`
— scene tinggal pilih zona, kamera langsung pas. Karakter contoh
sudah tersebar di tiap zona (`kota.characters`), gerbang alun-alun
bisa dibuka lewat `TownAssets.Effects` + `fx.setGate(kota.gate)`.

File `kota-luas-scene.json` adalah scene lengkapnya untuk
**threejs.org/editor** (File > Import), sama seperti scene Queue Town.

## Karakter low-poly beranimasi (`karakter.js`)

Buat scene animasi, sekarang ada karakter low-poly sungguhan dengan
animasi jadi yang halus (bukan prosedural). Aplikasi live antrean kota
tidak berubah; karakter blocky lama tetap ada.

- **Sumber model**: Kenney — paket *Mini Characters* 2.0,
  https://kenney.nl/assets/mini-characters
- **Lisensi**: **CC0 1.0** (domain publik; boleh komersial, kredit
  tidak wajib). Teks lisensi aslinya ada di
  `models/LICENSE-Kenney-Mini-Characters.txt`.
- **Varian di repo** (`editor/models/`, tekstur sudah ditanam ke GLB):
  `female-a` (Perempuan A), `female-d` (Perempuan D),
  `male-a` (Laki-laki A), `worker` (Pekerja/petugas).
- **32 klip animasi per karakter**: `idle`, `walk`, `sprint` (lari),
  `jump`, `fall`, `crouch`, `sit`, `drive`, `die`, `pick-up`,
  `emote-yes` (mengangguk), `emote-no` (menggeleng),
  `interact-right` (melambai/interaksi), `interact-left`,
  `holding-*`, `attack-melee-*`, `attack-kick-*`, `wheelchair-*`,
  dan `static`.

Pratinjau: **http://localhost:3000/editor/karakter** — empat karakter
jalan-jalan di alun-alun Kota Luas, tombol semua animasi, klik tanah
untuk menyuruh karakter terpilih jalan ke sana.

Pakai di scene animasi:

```html
<script src="../public/three.min.js"></script>
<script src="GLTFLoader.js"></script>   <!-- loader lokal r128 -->
<script src="karakter.js"></script>
<script>
  const hero = await KarakterLowPoly.muat('female-a', { tinggi: 2.6 });
  scene.add(hero.group);
  hero.daftarAnimasi();        // [{nama:'idle', label:'Idle'}, ...]
  hero.mainkan('interact-right'); // melambai, crossfade halus, lalu idle
  hero.jalanKe(6, 10);            // jalan ke titik (x,z) sambil menghadap arah
  hero.jalanKe(-8, 0, { lari: true });
  // tiap frame:
  hero.update(dt);
</script>
```

`baseUrl` bisa diatur bila folder `models/` tidak sejajar halaman
(bawaan `models/`). Di server lokal, model dilayani dari
`/editor/models/*.glb`, jadi halaman di `/editor/karakter` langsung jalan.


## Game Avatar multiplayer (`avatar.html`) — Jadi Warga Kota

Permainan terstruktur di Kota Luas: kamu pendatang baru, lapor ke
petugas gerbang, lalu selesaikan rangkaian tugas di 7 zona yang
berurutan membuka (alun-alun → pasar → jalan toko → sekolah →
taman/sungai → sawah/bukit → stasiun/pantai + cap zona + upacara).
Kumpulkan ⭐ bintang dan 🪙 koin, naik tingkat 🧳 Pendatang →
🏠 Warga (8⭐) → 🏅 Warga Teladan (40⭐) → 👑 Walikota (75⭐).
Buka **http://localhost:3000/editor/avatar** (atau file
`editor/avatar.html` langsung), isi nama, pilih karakter, mulai.
Progres tersimpan otomatis di localStorage perangkat pemain.

- **Jurnal + penanda**: tombol 📖 Jurnal / tombol J berisi daftar
  tugas aktif/selesai/terkunci, tas, cap zona, harga hari ini.
  Penanda kuning + panah arah + jarak menuntun ke target tugas.
- **Ekonomi**: koin dari tugas dan jualan 🐟 ikan / 🌾 hasil panen
  ke Bu Sari di pasar (harga berubah tiap hari). Beli makanan,
  bahan masakan, aksesori karakter (topi/mahkota/kacamata), dan
  perabot rumah di lapak pasar / toko Mas Budi.
- **Energi + waktu**: hari berjalan siang-sore-malam otomatis
  (sehari ±9 menit). Lari dan bekerja menguras ⚡ energi; makan
  dari tas, masak di dapur, atau tidur memulihkannya. Malam hari
  Bu Sari, Pak Dedi, dan Kakek Wiryo pulang — lapak/sekolah tutup.
- **Rumah pemain**: rumah berpapan 🏠 RUMAHKU di perumahan bisa
  dimasuki (lokasi indoor Rumah Kecil): tidur ganti hari, masak
  bahan jadi energi penuh, perabot yang dibeli tampil di dalam.
- **Tugas harian**: setelah upacara warga, tiap hari ada tugas baru
  (mancing/panen/bersih-bersih/antar paket) untuk mengejar Walikota.
- **Papan peringkat**: tombol 🏆 menampilkan bintangmu dan pemain
  lain yang sedang online (disiarkan lewat relay multiplayer).

- **Gerak**: WASD / tombol panah, Shift = lari. Seret mouse = putar
  kamera, roda mouse = zoom. Di HP ada joystick sentuh + tombol lari.
- **Ngobrol NPC**: dekati warga (nama tampil di atas kepala), tekan
  **E** atau tombol Ngobrol — percakapan bercabang sesuai zonanya
  (pasar, sekolah, taman, stasiun, pantai, sawah, bukit, dll).
- **Chat bebas**: ketik di kotak bawah, pesan muncul sebagai bubble di
  atas karakter; NPC terdekat membalas. Emote: melambai, mengangguk,
  menggeleng, lompat, duduk. Mode siang/sore/malam + musik latar
  prosedural (tombol on/off, mulai setelah klik pertama).
- **Demo Aset CC0**: model paket baru tersebar di kota sebagai demo
  bahan animasi — gedung & mobil City Builder Bits di Jalan Toko,
  warung Restaurant Bits di barat Pasar, furnitur Furniture Bits dekat
  Pos Ronda, pohon/batu/tenda Nature Kit di Taman-Sungai-Bukit-Pantai.
  Efek `editor/effects/`: awan, air kartun sungai/kolam, api unggun,
  asap cerobong, tombol cuaca cerah/hujan/salju. Panel "Demo Aset"
  bisa disembunyikan; katalog lengkap model di
  **http://localhost:3000/editor/aset**. Sumber + lisensi CC0 tiap
  paket ada di `editor/models/packs/README.md` (72 model tersimpan,
  total ±1,9 MB).

### Multiplayer online — semua orang bisa join

Semua yang membuka halaman yang sama muncul sebagai avatar di kota
yang sama: posisi, animasi, emote, dan chat bubble terlihat semua
orang. Pemain yang keluar otomatis hilang. NPC tetap lokal di tiap
pemain.

- **Mode online bawaan (tanpa server sendiri)**: halaman tersambung ke
  broker MQTT publik lewat WebSocket (broker.emqx.io, cadangan
  HiveMQ/Mosquitto), topik `queue-town-avatar-v1`. Tinggal bagikan
  link halamannya; siapa pun yang membuka langsung join.
  **Batasnya jujur**: relay publik berarti siapa pun bisa masuk dan
  membaca pesan di topik itu — jangan kirim data pribadi lewat chat.
  Broker publik juga bisa lambat/penuh sewaktu-waktu.
- **Mode server sendiri**: jalankan `node server-avatar.js` (relay
  WebSocket kecil, port 3001), lalu buka
  `editor/avatar.html?server=ws://localhost:3001`. Cocok untuk main
  bareng di jaringan lokal / server pribadi.
