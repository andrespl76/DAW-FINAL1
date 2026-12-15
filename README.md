# Campus UNCP

Directorio de estudiantes para el curso de Desarrollo de Aplicaciones Web de la Universidad Nacional del Centro del Perú.

El frontend usa React y Fetch. La API de Spring Boot autentica mediante JWT y guarda los estudiantes en MySQL con Spring Data JPA. Cada cuenta puede registrar, consultar, modificar y eliminar sus propios estudiantes.

## Ejecución local

Necesitas JDK 17 o 21, Maven 3.9, Node.js 22.12 o posterior y MySQL 8.

1. Inicia MySQL. La aplicación usa por defecto `localhost`, el puerto `3306` y la base `campus`. Si tu usuario no puede crear bases, crea `campus` previamente y dale permisos sobre ella. Hibernate genera las tablas al iniciar.
2. Configura las variables de entorno `DB_USER` y `DB_PASSWORD` con los datos de tu instalación. Puedes cambiar la conexión con `DB_HOST`, `DB_PORT` y `DB_NAME`.
3. Desde la carpeta principal, ejecuta los comandos en orden.

```sh
cd frontend
npm ci
npm run build
cd ..
mvn clean package
java -jar target/campus.jar
```

Abre [Campus UNCP](http://127.0.0.1:8080) y crea una cuenta. El servidor sirve la interfaz y la API en el mismo puerto.

## API

| Método | Ruta | Operación |
| --- | --- | --- |
| POST | `/register` | Crear cuenta |
| POST | `/login` | Iniciar sesión y obtener el JWT |
| GET | `/students` | Listar estudiantes |
| POST | `/students` | Registrar un estudiante |
| PUT | `/students/{id}` | Actualizar un estudiante |
| DELETE | `/students/{id}` | Eliminar un estudiante |

Las rutas de estudiantes requieren el encabezado `Authorization: Bearer <token>`.

## Autoría

El código base se generó con OpenAI Codex. El [historial original](https://github.com/andrespl76/DAW-FINAL1/blob/respaldo-historial/Historial.txt) se conserva en la rama de respaldo.
