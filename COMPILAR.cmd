@echo off
setlocal
cd /d "%~dp0"
title Campus UNCP - Compilacion
where javac >nul 2>nul
if errorlevel 1 (
 echo Necesitas un JDK 17 o 21. Verifica java -version y javac -version.
 goto error
)
where npm.cmd >nul 2>nul
if errorlevel 1 (
 echo Instala Node.js 22.12 o posterior y abre otra terminal.
 goto error
)
echo 1 de 3 - Dependencias y pruebas de React
pushd frontend
call npm.cmd ci --no-audit --no-fund
if errorlevel 1 goto error_frontend
call npm.cmd test
if errorlevel 1 goto error_frontend
echo 2 de 3 - Compilacion de React
call npm.cmd run build
if errorlevel 1 goto error_frontend
popd
echo 3 de 3 - Pruebas de Spring y generacion del ejecutable
where mvn.cmd >nul 2>nul
if errorlevel 1 (
 call mvnw.cmd clean package
) else (
 call mvn.cmd clean package
)
if errorlevel 1 goto error
echo Listo: target\campus.jar
echo Ahora puedes elegir 1_DEMO.cmd o 2_MYSQL.cmd.
pause
exit /b 0
:error_frontend
popd
:error
echo No se completo la compilacion. Revisa la salida anterior.
pause
exit /b 1
