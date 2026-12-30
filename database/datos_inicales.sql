USE bibliogest;

INSERT INTO LIBROS (isbn, titulo, autor, editorial, anio_publicacion, stock) VALUES
  ('978-0132350884', 'Clean Code', 'Robert C. Martin', 'Prentice Hall', 2008, 3),
  ('978-1260084504', 'Fundamentos de Bases de Datos', 'Abraham Silberschatz', 'McGraw-Hill', 2019, 2),
  ('978-0596517748', 'JavaScript: The Good Parts', 'Douglas Crockford', 'O''Reilly Media', 2008, 1);

INSERT INTO USUARIOS (nombre, documento, correo, telefono) VALUES
  ('Camila Rojas', '1085234901', 'camila.rojas@correo.com', '3004567890'),
  ('Andrés Morales', '1085998123', 'andres.morales@correo.com', '3127894561');

INSERT INTO PRESTAMOS (
  id_libro, id_usuario, fecha_prestamo, fecha_devolucion_prevista, fecha_devolucion_real, estado
) VALUES
  (1, 1, '2026-12-10', '2026-12-20', NULL, 'activo'),
  (2, 2, '2026-12-01', '2026-12-10', '2026-12-09', 'devuelto');