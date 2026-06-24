@echo off
title HireMatrix AI Backend
echo ===================================================
echo Starting HireMatrix AI Backend (Uvicorn Server)...
echo ===================================================
cd /d "%~dp0backend"

if not exist venv (
    echo Creating python virtual environment...
    py -m venv venv
)

echo Installing/Verifying requirements...
.\venv\Scripts\python.exe -m pip install -r requirements.txt

echo Launching server on http://localhost:8000 ...
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
pause
