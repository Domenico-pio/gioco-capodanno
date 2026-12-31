@echo off
title Apri Porta 3000 - Firewall Windows
echo =================================================================
echo   Apertura porta TCP 3000 per gli smartphone sul Wi-Fi di casa
echo =================================================================
echo.
net session >nul 2>&1
if errorlevel 1 (
  echo [ATTENZIONE] Fai clic destro su APRI-FIREWALL.bat e scegli:
  echo   "Esegui come amministratore"
  echo.
  pause
  exit /b 1
)

netsh advfirewall firewall delete rule name="Veglione Capodanno 2027 (Porta 3000)" >nul 2>&1
netsh advfirewall firewall add rule name="Veglione Capodanno 2027 (Porta 3000)" dir=in action=allow protocol=TCP localport=3000 profile=private,domain
if errorlevel 1 (
  echo [ERRORE] Impossibile aggiungere la regola firewall.
) else (
  echo [OK] Porta 3000 aperta con successo! Ora gli smartphone possono collegarsi.
)
echo.
pause
