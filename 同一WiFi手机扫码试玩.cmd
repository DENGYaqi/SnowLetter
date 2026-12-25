@echo off
cd /d "%~dp0"
for /f "delims=" %%a in ('powershell.exe -NoProfile -Command "(Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq 'Up' -and $_.NetAdapter.HardwareInterface -and $_.IPv4Address.IPAddress -match '^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.)' } | Select-Object -First 1).IPv4Address.IPAddress"') do set "LAN_GAME=%%a"
node server.mjs --lan
if errorlevel 1 pause
