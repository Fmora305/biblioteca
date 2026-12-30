CREATE DATABASE IF NOT EXISTS bibliogest
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE bibliogest;

CREATE TABLE IF NOT EXISTS LIBROS (
  id_libro INT AUTO_INCREMENT PRIMARY KEY,
  isbn VARCHAR(20) NOT NULL,
  titulo VARCHAR(180) NOT NULL,
  autor VARCHAR(140) NOT NULL,
  editorial VARCHAR(120) NOT NULL,
  anio_publicacion INT NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  CONSTRAINT uq_libros_isbn UNIQUE (isbn),
  CONSTRAINT chk_libros_anio CHECK (anio_publicacion BETWEEN 1000 AND 2100),
  CONSTRAINT chk_libros_stock CHECK (stock >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS USUARIOS (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(140) NOT NULL,
  documento VARCHAR(40) NOT NULL,
  correo VARCHAR(140) NOT NULL,
  telefono VARCHAR(30) NOT NULL,
  CONSTRAINT uq_usuarios_documento UNIQUE (documento),
  CONSTRAINT uq_usuarios_correo UNIQUE (correo)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS PRESTAMOS (
  id_prestamo INT AUTO_INCREMENT PRIMARY KEY,
  id_libro INT NOT NULL,
  id_usuario INT NOT NULL,
  fecha_prestamo DATE NOT NULL,
  fecha_devolucion_prevista DATE NOT NULL,
  fecha_devolucion_real DATE NULL,
  estado ENUM('activo', 'devuelto', 'vencido') NOT NULL DEFAULT 'activo',
  CONSTRAINT fk_prestamos_libro
    FOREIGN KEY (id_libro) REFERENCES LIBROS(id_libro)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_prestamos_usuario
    FOREIGN KEY (id_usuario) REFERENCES USUARIOS(id_usuario)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT chk_prestamos_fechas CHECK (fecha_devolucion_prevista >= fecha_prestamo)
) ENGINE=InnoDB;