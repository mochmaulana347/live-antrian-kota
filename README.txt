LIVE ANTRIAN KOTA - cara jalanin (Windows)

Sekali aja:
1. Install Node.js versi LTS dari https://nodejs.org
2. Buka folder ini, klik 2x "jalankan.bat" (pertama kali dia otomatis install paket).

Tiap mau live:
1. Klik 2x "jalankan.bat". Biarkan jendela hitamnya tetap terbuka.
   Panel (/panel) dan layar live (/) langsung terbuka otomatis di browser.
   (Kalau tidak mau otomatis: set BUKA_BROWSER=0 sebelum menjalankan.)
2. Tes di browser: http://localhost:3000
   (klik halaman sekali biar browser ngizinin suara)
3. Di OBS / TikTok LIVE Studio: tambah "Browser Source"
   URL: http://localhost:3000/?obs   Lebar 1080, Tinggi 1920
   (?obs = tanpa panel kontrol, layar penuh)
   Kalau localhost tidak kebuka, pakai http://127.0.0.1:3000/?obs
   Centang "Control audio via OBS" kalau mau suara masuk ke live.

Panel pengaturan:
- Buka http://localhost:3000/panel (terbuka otomatis saat server jalan)
- Username TikTok: isi username akun yang mau live (tanpa @), lalu Simpan.
  Server langsung menyambung ulang ke username baru tanpa restart.
  Status koneksi tampil di panel (menyambung / terhubung live / belum live)
  dan ter-update otomatis. Kosongkan username = mode tes tanpa TikTok.
- Provider: DeepSeek (bawaan) atau Custom endpoint (OpenAI-compatible).
- Isi Base URL, API Key, dan Model, lalu klik "Tes Koneksi LLM" buat cek,
  kemudian "Simpan". Pengaturan tersimpan di config.json di folder ini.
- API key yang sudah tersimpan tampil tersamar (••••1234). Kalau kolom key
  dibiarkan tersamar/kosong saat Simpan, key lama tidak diganti.
- Cara lama lewat file .env (DEEPSEEK_API_KEY, DEEPSEEK_MODEL,
  TIKTOK_USERNAME) tetap bisa dan jadi nilai awal panel.
- Kalau key kosong/salah, pengurus otomatis pakai template balasan.
- AI mendeteksi bahasa komen: balas + suara ikut bahasa viewer.
- Ubah gaya balasan di server.js bagian SYSTEM.

Suara:
- Pengurus: id-ID-ArdiNeural (cowok), viewer: id-ID-GadisNeural (cewek).
  Ganti di server.js bagian VOICES.
- Butuh internet (Edge TTS punya Microsoft).

Karakter:
- Model blocky gaya Town Gate: rambut berjumbai, baju bertekstur kain
  (kotak-kotak/garis/batik/koko/rompi), mata besar alis tebal, kedip,
  mulut bergerak saat bicara. Pengurus pakai topi officer + dasi.

Mematikan server:
- Tutup jendela CMD (atau Ctrl+C di jendela itu) = server berhenti total.
  Tidak ada proses yang jalan diam-diam di latar; port 3000 bebas lagi.
  Browser Source di OBS akan berhenti menerima gambar sampai server
  dijalankan lagi.

Musik latar:
- Instrumental loop dibuat sendiri oleh aplikasi (tanpa file, bebas lisensi),
  volumenya kecil dan otomatis mengecil saat pengurus/viewer bicara.
- Atur on/off + volume di panel kontrol halaman live, atau permanen di /panel.
- Di browser biasa musik mulai setelah klik pertama di halaman (aturan
  browser). Di OBS Browser Source musik langsung jalan; centang "Control
  audio via OBS" supaya masuk ke live.

Pindah tab / minimize:
- Antrean, suara, dan musik tetap jalan walau tab browser di background
  (logika digerakkan timer worker, bukan animasi layar). Balik ke tab-nya,
  tidak ada lompatan.
- Di OBS memang tidak pernah pause: Browser Source tidak di-throttle.

Keamanan (sudah aktif otomatis):
- AI tidak punya akses/alat apa pun ke laptop: cuma terima teks, balas teks.
- Server hanya bisa dibuka dari laptop ini (127.0.0.1), Host wajib localhost.
  Satu-satunya POST yang diterima adalah simpan/tes pengaturan dari panel.
- /keeper, /tts, /events, dan /api/* butuh token acak yang dibuat ulang tiap
  server dijalankan, jadi website lain yang kamu buka di browser tidak bisa
  memakainya. Panel juga hanya jalan dari laptop ini.
- Komen berisi link, kata kasar, atau < > ditolak sebelum sampai ke AI; balasan AI juga disaring.
- Maksimal 300 panggilan AI per jam (anti spam kuras saldo).
- three.js disimpan lokal (tidak diambil dari internet saat live).
- Jangan bagikan isi folder ini / API key / config.json ke orang lain.
  Jangan port-forward port 3000.

Editor map (drag-and-drop):
- Buka http://localhost:3000/editor saat server jalan, atau klik 2x
  editor/index.html. Seret aset ke map, klik objek untuk memindah,
  putar, duplikat, hapus. Export/Import layout JSON.
- Mau buka di Three.js Editor resmi (threejs.org/editor): File > Import,
  pilih editor/queue-town-scene.json. Panduan lengkap: editor/README.md.
