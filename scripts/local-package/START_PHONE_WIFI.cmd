@echo off
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Node.js 18 or later is required. Install Node.js LTS first.
  pause
  exit /b 1
)
node local-preview.cjs --lan
pause
