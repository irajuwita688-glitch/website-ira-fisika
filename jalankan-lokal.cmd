@echo off
setlocal
cd /d "%~dp0"

rem Gunakan Node portable bila tersedia, lalu fallback ke Node sistem.
if exist "%~dp0.tools\node-v24.22.3-win-x64\node.exe" (
  set "PATH=%~dp0.tools\node-v24.22.3-win-x64;%PATH%"
)

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js tidak ditemukan. Pasang Node.js terlebih dahulu.
  pause
  exit /b 1
)

if not exist node_modules (
  echo Memasang dependensi...
  call npm.cmd install
  if errorlevel 1 (
    echo Gagal memasang dependensi.
    pause
    exit /b 1
  )
)

rem Kalau server sudah hidup, cukup buka browser.
powershell -NoProfile -Command "try { (Invoke-WebRequest -Uri 'http://localhost:3000' -UseBasicParsing -TimeoutSec 2).StatusCode | Out-Null; exit 0 } catch { exit 1 }"
if not errorlevel 1 (
  echo Server sudah berjalan di http://localhost:3000
  start "" http://localhost:3000
  timeout /t 3 >nul
  exit /b 0
)

start "" http://localhost:3000
call npm.cmd run dev
pause
