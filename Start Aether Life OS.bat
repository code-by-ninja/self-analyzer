@echo off
setlocal
cd /d "%~dp0"

echo ========================================
echo          AETHER LIFE OS
echo ========================================
echo.

if not exist "node_modules\.bin\vite.cmd" (
  echo First launch: installing required packages...
  call npm install
  if errorlevel 1 (
    echo.
    echo Installation failed. Check your internet connection and Node.js installation.
    pause
    exit /b 1
  )
)

echo Starting Aether Life OS...
echo Your browser will open automatically when Vite is ready.
echo Keep this window open while using the application.
echo Press Ctrl+C here to stop the local server.
echo.
call npm run dev -- --open
pause
