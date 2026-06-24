@echo off
title HireMatrix AI Frontend
echo ===================================================
echo Starting HireMatrix AI Frontend (Vite Client)...
echo ===================================================
cd /d "%~dp0frontend"

if not exist node_modules (
    echo Installing node modules (npm install)...
    call npm install
)

echo Launching client on http://localhost:5173 ...
call npm run dev
pause
