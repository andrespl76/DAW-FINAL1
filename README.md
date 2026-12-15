# Campus UNCP · Directorio estudiantil

**Universidad Nacional del Centro del Perú**  
Facultad de Ingeniería de Sistemas · Desarrollo de Aplicaciones Web · IX semestre

Aplicación académica para registrar, buscar, actualizar y eliminar estudiantes. Cada cuenta tiene un directorio independiente. Incluye búsqueda sin tildes, filtros por carrera, ordenamiento, paginación, exportación CSV y estadísticas que permiten abrir el listado de cada carrera.

![Directorio de estudiantes con datos ficticios](docs/directorio.png)

## Inicio rápido en Windows

Extrae el ZIP completo en una carpeta nueva y abre la carpeta **Campus** en VS Code. Mantén la carpeta oculta `.git` para conservar el historial.

| Paso | Archivo | Qué hace |
| --- | --- | --- |
| 1 | VER_HISTORIAL.cmd | Muestra fechas, autores y tiempo entre commits. |
| 2 | COMPILAR.cmd | Instala las dependencias, compila React, ejecuta las pruebas y genera target/campus.jar. |
| 3 | 2_MYSQL.cmd | Inicia la aplicación contra MySQL 8 con tus credenciales locales. |
| Alternativa de ensayo | 1_DEMO.cmd | Inicia una base H2 temporal con 18 registros ficticios. |
| Durante el trabajo | INICIAR_COMMITS.cmd | Revisa cada cinco minutos si hay cambios locales para guardar. |

Para compilar necesitas JDK 17 o 21, Node.js 22.12 o posterior e Internet la primera vez. El proyecto incluye Maven Wrapper. Para usar el historial necesitas Git. Si ya descargaste el paquete ejecutable, puedes iniciar su JAR con Java 17 o superior sin instalar las herramientas de desarrollo.

Abre [http://127.0.0.1:8080](http://127.0.0.1:8080). En MySQL, crea una cuenta de la aplicación. En la demo, el botón **Explorar la demo** inicia una sesión con datos ficticios. Detén el servidor con Ctrl+C antes de cambiar de modo.

**Para la demostración evaluada, usa MySQL.** La base de ensayo se borra al detener el proceso. En MySQL puedes cargar datos de ejemplo desde un directorio vacío si deseas mostrar el gráfico y los filtros. Esos datos se guardan en tu cuenta hasta que los elimines.

## Estructura y rúbrica

| Criterio | Evidencia de implementación | Puntos |
| --- | --- | ---: |
| Autenticación y seguridad | [Autenticación](src/main/java/pe/edu/uncp/campus/auth/Autenticacion.java) y [filtros de Spring Security](src/main/java/pe/edu/uncp/campus/auth/Seguridad.java) | 4 |
| Modelo y persistencia | [Entidad Estudiante](src/main/java/pe/edu/uncp/campus/students/Estudiante.java), [repositorio JPA](src/main/java/pe/edu/uncp/campus/students/Estudiantes.java) y [modelo MySQL](database/README.md) | 4 |
| CRUD REST | [Controlador](src/main/java/pe/edu/uncp/campus/students/EstudianteController.java) y [servicio transaccional](src/main/java/pe/edu/uncp/campus/students/Directorio.java) | 4 |
| Frontend React | [Acceso](frontend/src/Auth.jsx), [directorio](frontend/src/Workspace.jsx) y [formulario](frontend/src/Editor.jsx) | 4 |
| Integración y experiencia de usuario | [Fetch y LocalStorage](frontend/src/api.js), [sesión](frontend/src/main.jsx) y [estilos responsive](frontend/src/style.css) | 4 |

La tabla refleja la ponderación de la consigna. El docente determina la calificación y evalúa también el trabajo en pareja.

## Flujo de datos

1. React solicita el registro de una cuenta e inicia sesión con el correo y la contraseña. El servidor verifica la contraseña con BCrypt y firma un JWT HS256 con una vigencia de una hora.
2. El cliente guarda el token, su vencimiento y el perfil en LocalStorage. Solo adjunta el encabezado `Authorization: Bearer <token>` al consultar o modificar el directorio.
3. El servidor comprueba la firma, el emisor y el vencimiento. El servicio usa el identificador de cuenta incluido en el token para limitar las operaciones al propietario.
4. JPA aplica el cambio en MySQL. La respuesta JSON actualiza la tabla y las estadísticas. Cuando la API devuelve 401 en una ruta privada, la interfaz limpia la sesión.
5. El DNI se guarda como texto para conservar los ceros iniciales. La aplicación normaliza el código y el correo y rechaza valores duplicados dentro de cada cuenta.

| Método | Ruta | Resultado correcto |
| --- | --- | --- |
| POST | /register | 201 con perfil sin contraseña |
| POST | /login | 200 con token, expira y usuario |
| GET | /students | 200 con arreglo de estudiantes |
| POST | /students | 201 con el registro y su ID |
| PUT | /students/{id} | 200 con los seis campos actualizados |
| DELETE | /students/{id} | 204 sin cuerpo |

Ejemplo de cuerpo para crear o editar un registro ficticio.

```json
{
  "codigo": "2022200723E",
  "dni": "01234567",
  "nombres": "Inés",
  "apellidos": "López García",
  "correo": "ines@example.org",
  "carreraProfesional": "Ingeniería de Sistemas"
}
```

Los estados 400, 401, 404 y 409 identifican datos inválidos, falta de autenticación, un registro no disponible en la cuenta o un conflicto de unicidad. El modo se consulta mediante GET /config. POST /students/examples requiere sesión y funciona únicamente en un directorio vacío.

## Desarrollo y pruebas

En macOS o Linux, desde la carpeta del proyecto, ejecuta estos comandos en orden.

```sh
sh compilar.sh
java -jar target/campus.jar --spring.profiles.active=demo
```

Para usar MySQL, configura las variables de conexión de [database/README.md](database/README.md) y ejecuta `java -jar target/campus.jar`. Si el servidor no tiene permiso para crear el esquema, aplica [inicializar.sql](database/inicializar.sql) con una cuenta administradora.

Para desarrollo con recarga de React, deja Spring Boot en el puerto 8080. Desde una segunda terminal entra en frontend y ejecuta `npm ci` y `npm run dev`. Abre [http://127.0.0.1:5173](http://127.0.0.1:5173). Vite reenvía las solicitudes a Spring. En el JAR, ambos se sirven en el puerto 8080.

| Verificación | Cómo repetirla |
| --- | --- |
| 6 pruebas de integración de Spring | En Windows usa `mvnw.cmd test`. En Linux o macOS usa `sh ./mvnw test`. |
| 9 pruebas del cliente | Ejecuta `npm test` dentro de frontend tras instalar dependencias. |
| 23 comprobaciones HTTP | Inicia la demo y usa `node pruebas/validar-api.mjs` desde la raíz. |
| 10 solicitudes de Postman | Importa la [colección](pruebas/Campus_UNCP.postman_collection.json) y ejecútala en orden. |
| Persistencia y restricciones | Cambia el correo de prueba en [verificar.sql](database/verificar.sql) y ejecuta el archivo en Workbench. |

Consulta las [instrucciones de prueba](pruebas/LEEME.md) y la [guía de Git para el equipo](herramientas/GIT.md). El temporizador no publica en GitHub. El historial inicial identifica a Codex como autor de la base asistida. Cada integrante debe registrar y explicar sus contribuciones reales.

## Alcance del entorno

El servidor se vincula por defecto a 127.0.0.1. Usa datos ficticios en la evaluación. Si no defines JWT_SECRET, cada reinicio invalida los tokens anteriores. El cierre de sesión elimina la copia local y los JWT ya emitidos conservan su validez hasta vencer. La cuenta de ejemplo se crea solo en el perfil demo.

## Otras vistas

[Acceso en escritorio](docs/acceso.png) · [Directorio en celular](docs/movil.png)

La ilustración del campus se construye en [Panorama.jsx](frontend/src/Panorama.jsx). Es una interpretación del paisaje andino. La aplicación usa la familia Manrope e iconos Lucide incluidos en la compilación.
