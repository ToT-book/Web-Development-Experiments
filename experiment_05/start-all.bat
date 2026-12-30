@echo off
title Mall Shop Management (MyBatis) - Launcher

echo ==========================================
echo   Mall Shop Management System (MyBatis)
echo ==========================================
echo.

if not exist "target\mall-shop-mybatis-backend-1.0.0.jar" (
    echo [ERROR] Backend jar not found: target\mall-shop-mybatis-backend-1.0.0.jar
    echo         Run "mvn package" in this folder first.
    echo.
    pause
    exit /b 1
)

echo [1/2] Starting backend (port 8080) ...
set "JAVA_EXE=java"
if exist "%USERPROFILE%\.jdks\openjdk-25.0.1\bin\java.exe" set "JAVA_EXE=%USERPROFILE%\.jdks\openjdk-25.0.1\bin\java.exe"
start "mall-shop-mybatis-backend" cmd /k ""%JAVA_EXE%" -jar target\mall-shop-mybatis-backend-1.0.0.jar"

echo       Waiting for backend to start (about 15s) ...
timeout /t 15 /nobreak >nul

echo [2/2] Starting frontend (npm run dev) ...
start "mall-shop-frontend" cmd /k "cd /d %~dp0..\experiment_03 && npm run dev"

echo.
echo ==========================================
echo   Done! Open in browser: http://localhost:5173
echo   Close the two windows to stop.
echo ==========================================
echo.
pause
