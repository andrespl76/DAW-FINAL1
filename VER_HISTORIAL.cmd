@echo off
setlocal
cd /d "%~dp0"
title Campus UNCP - Historial de Git
where node >nul 2>&1
if errorlevel 1 (
 echo Para la vista detallada, instala Node.js. Mostrando git log.
 git log --reverse --format="%%h  %%ai  %%an  %%s"
) else (
 node herramientas\historial.cjs
)
pause
