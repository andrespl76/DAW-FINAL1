# Historial y trabajo en pareja

Abre la carpeta que contiene pom.xml. Comprueba con `git status` que estás en la rama main. La base preparada con asistencia de Codex conserva sus autores y fechas reales. Cada integrante debe poder explicar lo que hizo e identificar sus propios cambios.

## Comprobar el historial

En Windows, abre VER_HISTORIAL.cmd. En cualquier terminal con Node.js, puedes ejecutar lo siguiente.

```console
node herramientas/historial.cjs
git log --reverse --format="%h  %ai  %an  %s"
git rev-list --count HEAD
```

La primera orden compara la fecha de cada commit con la del anterior. El primer registro es la referencia inicial. Diez commits generan nueve intervalos. El informe no modifica el repositorio.

## Guardar nuevos avances

1. En tu propia copia, revisa `git config user.name` y `git config user.email`. Si faltan, configura tu identidad real para este repositorio con `git config --local user.name "Tu nombre"` y `git config --local user.email "tu-correo"`.
2. Abre INICIAR_COMMITS.cmd o ejecuta `node commits.cjs`. El temporizador opera en tu computadora mientras la ventana esté abierta y el equipo siga activo. No abras dos temporizadores sobre la misma carpeta.
3. Antes de la próxima revisión, guarda tus archivos en el editor. Escribe una descripción breve del cambio en la ventana del temporizador y pulsa Enter. Si no escribes un mensaje, se usarán los nombres de los archivos.
4. El script comprueba el árbol de trabajo cada 300 segundos. En un repositorio sin historial intenta un primer commit al arrancar. Si no hay cambios nuevos, omite el intervalo. Ante conflictos o archivos ya preparados con git add, detiene ese intento para que los revises. No altera las fechas.
5. El temporizador incluye cambios locales y eliminaciones que detecte. Revisa `git status --short` y mantén fuera de la carpeta las claves y datos personales. La exclusión de .env, certificados y artefactos compilados es una ayuda parcial.
6. Termina con Ctrl+C antes de cambiar de rama, fusionar o sincronizar. No hace push. Revisa siempre el diff antes de publicar.

## Subir a un repositorio vacío

Si el equipo dispone de un repositorio vacío autorizado, ejecuta estos comandos en la carpeta Campus. Sustituye el texto entre comillas por tu dirección real. Verifica primero que no exista ya un remoto llamado origin.

```console
git status
git remote -v
git remote add origin "URL_DEL_REPOSITORIO_VACIO"
git push -u origin main
```

Si el repositorio ya contiene trabajo, clónalo por separado y coordina la integración con tu compañero. Evita sobrescribir su historial. El segundo integrante puede clonar el proyecto compartido, crear una rama y enviar sus propios cambios mediante un pull request. Para una sesión de trabajo en pareja, registra como coautor solo a quien haya participado efectivamente.

## Recuperar una copia sin la carpeta .git

El paquete del proyecto contiene un archivo de respaldo, Campus.bundle. Desde la carpeta donde está el archivo, reconstruye el repositorio en otra carpeta vacía. El respaldo representa el momento de la entrega y no incluye cambios posteriores.

```console
git clone Campus.bundle Campus_recuperado
cd Campus_recuperado
git log --oneline --reverse
git remote rename origin respaldo
```

Al renombrar el origen local a respaldo, queda libre el nombre origin para un repositorio remoto del equipo.
