-- =====================================================
-- BEAUTY STUDIO — ESQUEMA DE BASE DE DATOS
-- Base de datos: Estetica
-- Ejecutar en phpMyAdmin o MySQL CLI
-- =====================================================

CREATE DATABASE IF NOT EXISTS Estetica
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE Estetica;

-- =====================================================
-- TABLA: usuarios
-- =====================================================
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario      INT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo VARCHAR(200) NOT NULL,
    email           VARCHAR(200) NOT NULL UNIQUE,
    foto_perfil     TEXT,
    google_id       VARCHAR(100) DEFAULT NULL,
    rol             ENUM('cliente', 'admin') DEFAULT 'cliente',
    fecha_registro  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: reservaciones
-- =====================================================
CREATE TABLE IF NOT EXISTS reservaciones (
    id_reservacion  INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario      INT NOT NULL,
    servicio        VARCHAR(200) NOT NULL,
    estilista       VARCHAR(200) NOT NULL,
    fecha           DATE NOT NULL,
    hora            TIME NOT NULL,
    precio_total    DECIMAL(10,2) DEFAULT 0.00,
    anticipo        DECIMAL(10,2) DEFAULT 0.00,
    estatus         ENUM('pendiente_pago', 'pagada', 'completada', 'cancelada') DEFAULT 'pendiente_pago',
    fecha_creacion  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: pagos
-- =====================================================
CREATE TABLE IF NOT EXISTS pagos (
    id_pago             INT AUTO_INCREMENT PRIMARY KEY,
    id_reservacion      INT NOT NULL,
    id_usuario          INT NOT NULL,
    monto               DECIMAL(10,2) NOT NULL,
    moneda              VARCHAR(10) DEFAULT 'mxn',
    stripe_payment_id   VARCHAR(200) DEFAULT NULL,
    ultimos4            VARCHAR(4) DEFAULT NULL,
    marca_tarjeta       VARCHAR(30) DEFAULT NULL,
    estatus_pago        ENUM('pendiente', 'exitoso', 'fallido', 'reembolsado') DEFAULT 'pendiente',
    fecha_pago          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_reservacion) REFERENCES reservaciones(id_reservacion) ON DELETE CASCADE,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- TABLA: productos (catálogo)
-- =====================================================
CREATE TABLE IF NOT EXISTS productos (
    id_producto     INT AUTO_INCREMENT PRIMARY KEY,
    nombre          VARCHAR(200) NOT NULL,
    descripcion     TEXT,
    precio          DECIMAL(10,2) NOT NULL,
    categoria       ENUM('herramientas', 'cuidado', 'accesorios') DEFAULT 'accesorios',
    imagen          VARCHAR(300) DEFAULT NULL,
    rating          DECIMAL(2,1) DEFAULT 4.5,
    num_reviews     INT DEFAULT 0,
    popular         TINYINT(1) DEFAULT 0,
    activo          TINYINT(1) DEFAULT 1,
    fecha_creacion  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- DATOS INICIALES: Productos del catálogo
-- =====================================================
INSERT INTO productos (nombre, descripcion, precio, categoria, imagen, rating, num_reviews, popular) VALUES
('Kit Acrílico Básico', 'Kit profesional con polvo acrílico, monómero y accesorios esenciales para aplicación.', 500.00, 'herramientas', 'img/prod-kit-acrilico.jpg', 5.0, 24, 1),
('Aceite Cutícula Fresa', 'Aceite nutritivo con vitamina E y aroma a fresa para cutículas suaves e hidratadas.', 120.00, 'cuidado', 'img/prod-aceite-cuticula.jpg', 4.0, 18, 0),
('Set Pinceles Kolinsky', 'Pinceles de pelo natural Kolinsky para un acabado impecable en aplicaciones de acrílico.', 350.00, 'herramientas', 'img/prod-brochas-pinceles.jpg', 5.0, 31, 0),
('Lámpara UV/LED 48W', 'Lámpara profesional dual UV/LED, secado rápido en 30 segundos con sensor automático.', 600.00, 'herramientas', 'img/prod-lampara-uv.jpg', 5.0, 42, 1),
('Gama 6 Geles Semipermanentes', 'Pack de 6 colores en tendencia con acabado gel espejo de larga duración.', 400.00, 'accesorios', 'img/prod-geles-gama.jpg', 4.0, 15, 0),
('Carrusel Cristales Swarovski', 'Cristales Swarovski originales en carrusel de 12 colores para decoración de uñas.', 150.00, 'accesorios', 'img/prod-decoracion-cristales.jpg', 5.0, 27, 0);


-- =====================================================
-- ALTER TABLE reservaciones ADD COLUMN IF NOT EXISTS precio_total DECIMAL(10,2) DEFAULT 0.00 AFTER hora;
-- ALTER TABLE reservaciones ADD COLUMN IF NOT EXISTS anticipo DECIMAL(10,2) DEFAULT 0.00 AFTER precio_total;
-- ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS google_id VARCHAR(100) DEFAULT NULL AFTER foto_perfil;
