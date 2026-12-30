@echo off
cd /d %~dp0

echo ====================================================
echo   Experiment 06 - Mall Shop Management System
echo   Spring Boot + MyBatis + HTML/CSS/JS
echo ====================================================
echo.

set JAR=target\mall-comprehensive-backend-1.0.0.jar

if not exist "%JAR%" (
    echo [ERROR] Jar not found: %JAR%
    echo         Please build the project first:
    echo         mvn clean package -DskipTests
    echo.
    pause
    exit /b 1
)

set JAVA_EXE=java
if exist "%USERPROFILE%\.jdks\openjdk-25.0.1\bin\java.exe" (
    set JAVA_EXE="%USERPROFILE%\.jdks\openjdk-25.0.1\bin\java.exe"
)

echo Starting backend on port 8086 ...
echo Open in browser manually: http://localhost:8086
echo Press Ctrl+C to stop.
echo.

%JAVA_EXE% -jar "%JAR%"
pause
