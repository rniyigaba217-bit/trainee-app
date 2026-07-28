@echo off
cd /d "%~dp0"
start "Trainee App Server" powershell -NoExit -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
timeout /t 2 /nobreak >nul
start "" "http://localhost:8825"
