@echo off
cd /d "%~dp0"
node server.mjs --open
if errorlevel 1 start "" http://127.0.0.1:4173/?look=1
