# Comprobar la aplicación

Los ejemplos usan personas ficticias. Para ensayar con una base aislada, inicia el perfil demo. Los datos de la demo desaparecen al cerrar el servidor.

## Contratos HTTP

Con el servidor demo activo en el puerto 8080, abre otra terminal en la raíz del repositorio.

```console
node pruebas/validar-api.mjs
```

El programa comprueba 23 respuestas HTTP, entre ellas las cuatro operaciones del directorio, la firma alterada, los duplicados, la separación de dos cuentas y la carga de ejemplos. Si detecta MySQL, se detiene antes de escribir datos.

## Postman

1. Importa la colección JSON de esta carpeta. Selecciona el entorno local y comprueba que la variable de colección `baseURL` apunte a `http://127.0.0.1:8080`.
2. Ejecuta las diez solicitudes en orden con el corredor de colecciones. La solicitud de registro genera un correo de prueba y una contraseña aleatoria. El inicio de sesión almacena el token automáticamente.
3. Revisa los resultados de las pruebas. Los estados 401, 400 y 409 corresponden a casos de rechazo intencionales. La última solicitud verifica que el estudiante creado se eliminó y limpia las variables de sesión.
4. En MySQL quedará una cuenta de prueba por ejecución. Usa la demo si deseas evitar registros permanentes.

## Pruebas del proyecto

Para comprobar Spring con una base H2 temporal, ejecuta `mvnw.cmd test` en Windows o `sh ./mvnw test` en Linux o macOS. Para el cliente, abre la carpeta frontend y ejecuta `npm ci` y `npm test`. El iniciador de compilación incluye los dos grupos.

## Demostración visual

1. Registra una cuenta y confirma que el directorio esté vacío.
2. Carga ejemplos y busca «huaman». La búsqueda debe encontrar a Camila Torres Huamán e Iván Huamán Peña. Al elegir Ingeniería Civil debe quedar solo Camila.
3. Exporta el resultado y revisa la fila en el CSV. Para conservar los ceros iniciales de un DNI al importar en Excel, define la columna como texto.
4. Abre Estadísticas y selecciona Ingeniería de Sistemas. Con los 18 ejemplos originales deben aparecer cinco estudiantes.
5. Agrega un estudiante, edita sus apellidos y cancela una eliminación. Comprueba que el registro siga visible antes de confirmar su borrado.
6. Cierra sesión desde el perfil e intenta abrir el directorio. La aplicación debe pedir las credenciales.

Para demostrar la persistencia, repite el alta y la edición con MySQL, detén Spring Boot y vuelve a iniciarlo con las mismas variables. Ingresa con la misma cuenta y comprueba que se conservan los cambios.
