# MySQL 8 y Spring Data JPA

El perfil predeterminado conecta con MySQL. Inicia el servicio y usa 2_MYSQL.cmd. El perfil demo usa H2 en memoria, por lo que no genera tablas en Workbench.

## Configuración local

| Variable | Valor inicial | Uso |
| --- | --- | --- |
| DB_HOST | localhost | Dirección del servidor MySQL |
| DB_PORT | 3306 | Puerto de la instancia |
| DB_NAME | campus | Nombre del esquema |
| DB_USER | root | Usuario de la instalación local |
| DB_PASSWORD | Vacía | Contraseña de ese usuario |
| JWT_SECRET | Aleatoria en cada inicio | Clave de firma con al menos 32 bytes si se establece |
| SERVER_PORT | 8080 | Puerto HTTP |

Usa una base separada para la práctica. Las credenciales de conexión se pasan al proceso. No las guardes en archivos versionados. Los iniciadores funcionan con el servidor local.

Con permisos suficientes, el controlador crea la base y Hibernate crea o actualiza las tablas. Como alternativa, abre inicializar.sql con una cuenta administradora y ejecútalo en MySQL Workbench. Concede al usuario de la aplicación permisos sobre ese esquema. Si prefieres crear las tablas exclusivamente con el script, inicia Spring con el argumento `--spring.jpa.hibernate.ddl-auto=validate` para comprobar la estructura.

## Modelo

Una cuenta puede tener muchos estudiantes. Cada estudiante tiene un propietario obligatorio, que se obtiene del identificador sujeto del JWT. El navegador nunca elige el propietario.

| Propiedad de Estudiante | Columna | Tipo | Regla |
| --- | --- | --- | --- |
| id | id | BIGINT | Clave primaria autoincremental |
| usuario | usuario_id | BIGINT | Clave foránea a usuarios.id |
| codigo | codigo | VARCHAR(20) | Único por cuenta, incluye letras |
| dni | dni | VARCHAR(8) | Ocho dígitos, admite ceros iniciales |
| nombres | nombres | VARCHAR(80) | Obligatorio |
| apellidos | apellidos | VARCHAR(90) | Obligatorio |
| correo | correo | VARCHAR(150) | Único por cuenta |
| carreraProfesional | carrera_profesional | VARCHAR(100) | Obligatoria |

Usuarios guarda el nombre, correo único y hash BCrypt. No es necesario mostrar la columna de contraseña al exponer.

## Prueba de persistencia

1. Registra una cuenta de la aplicación en el modo MySQL.
2. Carga los 18 ejemplos en un directorio vacío. Abre verificar.sql y cambia únicamente el correo de prueba al comienzo. Ejecuta el archivo completo en la misma conexión.
3. Deben aparecer 18 estudiantes y 7 carreras. Ingeniería de Sistemas reúne 5 estudiantes, equivalentes al 27,8 % del total. La consulta de duplicados debe devolver cero filas.
4. Cambia la carrera de uno de esos estudiantes a Arquitectura. Comprueba los totales en la vista Estadísticas y repite las consultas. Habrá 4 en Ingeniería de Sistemas y 3 en Arquitectura.
5. Detén y vuelve a iniciar el servidor con el mismo esquema, inicia sesión otra vez y comprueba que se conservaron los cambios.
6. Elimina un registro de prueba y vuelve a ejecutar el archivo. Quedarán 17 filas en esa cuenta.

Si se indica «Revisa el correo de prueba», comprueba el correo de la cuenta administradora del directorio. El correo individual de un estudiante corresponde a otra tabla.
