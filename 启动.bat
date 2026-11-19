@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start_local.ps1"
if errorlevel 1 (
    echo.
    echo Startup failed. Check the error above and the .data logs.
    pause
    exit /b 1
)
start "" "http://127.0.0.1:3000"
exit /b 0
