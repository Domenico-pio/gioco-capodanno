@echo off
title Veglione in Famiglia - Server Locale Capodanno 2027
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERRORE] Node.js non trovato nel sistema!
  pause
  exit /b 1
)

echo Avvio del server locale Veglione in Famiglia (porta 3000)...
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:3000/"
node server\server.js
pause
