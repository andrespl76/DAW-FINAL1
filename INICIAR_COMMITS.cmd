@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Instala Node.js y vuelve a abrir este archivo.
 pause
 exit /b 1
)
node commits.cjs
pause
