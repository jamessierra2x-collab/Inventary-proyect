CREATE DATABASE IF NOT EXISTS login_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE login_db;

DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    cantidad INT DEFAULT 0,
    precio DECIMAL(12, 2) DEFAULT 0.00,
    proveedor VARCHAR(100),
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO usuarios (usuario, password) VALUES ('admin', '$2b$10$5df2aaQH9uZBAIW2PMv91.KH6tJiy38x9ZjdDxHQbJH/at4AQDqae');

INSERT INTO productos (nombre, categoria, cantidad, precio, proveedor) VALUES 
('Laptop Dell', 'Electrónica', 42, 2500000.00, 'Tech S.A.'),
('Silla ergonómica', 'Mobiliario', 5, 350000.00, 'Muebles S.A.'),
('Teclado mecánico', 'Periféricos', 0, 180000.00, 'Accesorios S.A.'),
('Monitor 27"', 'Electrónica', 18, 1200000.00, 'Tech S.A.'),
('Mouse inalámbrico', 'Periféricos', 34, 85000.00, 'Accesorios S.A.');

SELECT '--- USUARIOS ---' AS info;
SELECT * FROM usuarios;
SELECT '--- PRODUCTOS ---' AS info;
SELECT * FROM productos;