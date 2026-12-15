-- Alternativa opcional para MySQL 8. Ejecutar como administrador si el
-- usuario de la aplicación no tiene permiso para crear la base de datos.
CREATE DATABASE IF NOT EXISTS campus
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE campus;

-- El mismo modelo se genera al iniciar Spring Boot con ddl-auto=update.
CREATE TABLE IF NOT EXISTS usuarios (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(90) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    clave_hash VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS estudiantes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    codigo VARCHAR(20) NOT NULL,
    dni VARCHAR(8) NOT NULL,
    nombres VARCHAR(80) NOT NULL,
    apellidos VARCHAR(90) NOT NULL,
    correo VARCHAR(150) NOT NULL,
    carrera_profesional VARCHAR(100) NOT NULL,
    CONSTRAINT uk_cuenta_codigo UNIQUE (usuario_id, codigo),
    CONSTRAINT uk_cuenta_dni UNIQUE (usuario_id, dni),
    CONSTRAINT uk_cuenta_correo UNIQUE (usuario_id, correo),
    CONSTRAINT fk_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB;
