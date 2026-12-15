-- Campus UNCP. Solo consulta información y define variables de esta sesión.
-- En MySQL Workbench, cambia el correo por el de tu cuenta de PRUEBA.
USE campus;
SET @correo_prueba = 'demo-local@example.org';
SET @cuenta = (SELECT id FROM usuarios WHERE correo = @correo_prueba);

-- 1. Verificar la conexión y el motor.
SELECT DATABASE() AS base_actual, VERSION() AS version_mysql,
       IF(@cuenta IS NULL, 'Revisa el correo de prueba', 'Cuenta localizada') AS estado;

-- 2. Comprobar los campos y tipos definidos por JPA.
SELECT table_name AS tabla, column_name AS campo, column_type AS tipo,
       is_nullable AS admite_nulos, extra
FROM information_schema.columns
WHERE table_schema = DATABASE() AND table_name IN ('usuarios', 'estudiantes')
ORDER BY table_name DESC, ordinal_position;

-- 3. Mostrar las restricciones del esquema sin leer credenciales.
SELECT table_name AS tabla, constraint_name AS restriccion, constraint_type AS tipo
FROM information_schema.table_constraints
WHERE table_schema = DATABASE() AND table_name IN ('usuarios', 'estudiantes')
ORDER BY table_name, constraint_type, constraint_name;

-- 4. Identificar la fila guardada sin mostrar el correo ni el DNI completos.
SELECT id, codigo, CONCAT(LEFT(nombres, 1), '.', LEFT(apellidos, 1), '.') AS iniciales,
       CONCAT('******', RIGHT(dni, 2)) AS dni_parcial, carrera_profesional
FROM estudiantes
WHERE usuario_id = @cuenta
ORDER BY id DESC
LIMIT 30;

-- 5. Contrastar el listado con las cantidades de Estadísticas.
SELECT COUNT(*) AS estudiantes, COUNT(DISTINCT carrera_profesional) AS carreras
FROM estudiantes WHERE usuario_id = @cuenta;

SELECT carrera_profesional, COUNT(*) AS estudiantes,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS porcentaje
FROM estudiantes
WHERE usuario_id = @cuenta
GROUP BY carrera_profesional
ORDER BY estudiantes DESC, carrera_profesional;

-- 6. Esperado: cero filas. Cada dato único se evalúa dentro de una cuenta.
SELECT 'codigo' AS campo, COUNT(*) AS repeticiones
FROM estudiantes WHERE usuario_id = @cuenta GROUP BY codigo HAVING COUNT(*) > 1
UNION ALL
SELECT 'dni', COUNT(*) FROM estudiantes WHERE usuario_id = @cuenta GROUP BY dni HAVING COUNT(*) > 1
UNION ALL
SELECT 'correo', COUNT(*) FROM estudiantes WHERE usuario_id = @cuenta GROUP BY correo HAVING COUNT(*) > 1;
