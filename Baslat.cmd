@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 goto nonode

node server.js
if errorlevel 1 pause
exit /b 0

:nonode
echo Node.js bulunamadi. Panel dogrudan tarayicida aciliyor...
start "" "%~dp0index.html"
exit /b 0
