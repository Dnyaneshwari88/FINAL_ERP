@echo off
echo Starting MySQL80 service...
net start MYSQL80
if %errorlevel% == 0 (
    echo.
    echo ✅ MySQL service started successfully!
    echo.
    echo You can now run: npm run dev
) else (
    echo.
    echo ❌ Failed to start MySQL service.
    echo.
    echo Please run this file as Administrator:
    echo 1. Right-click on start-mysql.bat
    echo 2. Select "Run as administrator"
)
pause
