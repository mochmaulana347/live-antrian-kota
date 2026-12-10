@echo off
cd /d "%~dp0"
echo Mematikan server lama di port 3000 (kalau ada)...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000" ^| findstr LISTENING') do taskkill /PID %%a /F >nul 2>&1
timeout /t 1 /nobreak >nul
echo Cek paket...
call npm install --no-audit --no-fund
node server.js
pause
