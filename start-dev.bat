@echo off
title CohortX - One-Click Launcher
echo ===================================================
echo           Starting CohortX Environment
echo ===================================================

echo [1/2] Starting Backend API Server (Port 10000, Neon Cloud DB)...
start "CohortX Backend (Port 10000)" cmd /k "cd /d "%~dp0server" && node src/server.js"

echo.
echo [2/2] Starting Frontend Vite Server (Port 5173)...
start "CohortX Frontend (Port 5173)" cmd /k "cd /d "%~dp0client" && npm run dev"

echo.
echo ===================================================
echo CohortX is running!
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:10000
echo ===================================================
timeout /t 2 >nul
start http://localhost:5173/login
