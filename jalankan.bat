@echo off
cd /d "%~dp0"
echo Cek paket...
call npm install --no-audit --no-fund
node server.js
pause
