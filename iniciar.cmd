@echo off
setlocal
cd /d "%~dp0"
title Campus UNCP
where java >nul 2>nul
if errorlevel 1 (
  echo Instala Java 17 o 21 y vuelve a abrir el iniciador.
  pause
  exit /b 1
)
set "JAR=campus.jar"
if not exist "%JAR%" set "JAR=target\campus.jar"
if not exist "%JAR%" (
  echo No se encontro campus.jar. Extrae todo el ZIP o ejecuta COMPILAR.cmd.
  pause
  exit /b 1
)
set "SERVER_ADDRESS=127.0.0.1"
if not defined SERVER_PORT set "SERVER_PORT=8080"
set "SPRING_PROFILES_ACTIVE="
echo.
echo  CAMPUS UNCP   http://127.0.0.1:%SERVER_PORT%
echo  Mantener abierta la ventana. Detener con Ctrl+C.
echo.
if /I "%~1"=="demo" (
  echo  Modo temporal. Pulsa Explorar la demo en el navegador.
  call :navegador
  java -jar "%JAR%" --spring.profiles.active=demo
) else (
  echo  Modo MySQL. Inicia el servicio de MySQL antes de continuar.
  if not defined DB_USER set "DB_USER=root"
  if not defined DB_PORT set "DB_PORT=3306"
  set /p "DB_USER=Usuario de MySQL [root]: "
  set /p "DB_PORT=Puerto de MySQL [3306]: "
  powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $p=Read-Host 'Clave de MySQL (Enter si esta vacia)' -AsSecureString; $env:DB_PASSWORD=[System.Net.NetworkCredential]::new('', $p).Password; $job=Start-Job -ArgumentList $env:SERVER_PORT -ScriptBlock {param($port) $u='http://127.0.0.1:'+$port; for($i=0;$i -lt 70;$i++){Start-Sleep -Seconds 1;try{Invoke-RestMethod -Uri ($u+'/config') -TimeoutSec 2 -ErrorAction Stop | Out-Null; Start-Process $u;break}catch{}}}; try { & java -jar $env:JAR } finally { Stop-Job $job; Remove-Job $job }"
)
echo.
echo  Servidor detenido. Si hubo un error, revisa el mensaje anterior.
pause
exit /b
:navegador
start "" /b powershell.exe -NoProfile -Command "$u='http://127.0.0.1:'+$env:SERVER_PORT; for($i=0;$i -lt 60;$i++){ Start-Sleep -Seconds 1; try {Invoke-RestMethod -Uri ($u+'/config') -TimeoutSec 2 -ErrorAction Stop | Out-Null; Start-Process $u; break} catch {} }"
exit /b
