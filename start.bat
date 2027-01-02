@echo off
setlocal
cd /d "%~dp0"

if errorlevel 1 exit /b 1
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||a===22&&b>=12?0:1)" >nul 2>nul
if errorlevel 1 (
  echo Node.js 22.12.0+ is required. Install it from https://nodejs.org/
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing dependencies...
  call npm ci --ignore-scripts
  if errorlevel 1 (
    echo Failed to install dependencies.
    pause
    exit /b 1
  )
)

node bin/maze.js start %*
