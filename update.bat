@echo off
cd /d "%~dp0"
echo Mengambil versi terbaru dari GitHub...
if not exist ".git" (
  git init
  git remote add origin https://github.com/mochmaulana347/live-antrian-kota.git
)
git fetch origin
git reset --hard origin/master
echo Pengaturan lokal (config.json dan .env) tidak disentuh.
call npm install --no-audit --no-fund
echo Selesai. Jalankan jalankan.bat untuk mulai.
pause
