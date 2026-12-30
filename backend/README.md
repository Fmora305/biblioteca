================================================================================

DOCUMENTACIÓN OFICIAL DE ENDPOINTS - API REST BIBLIOGEST

================================================================================

Proyecto: BiblioGest (Sistema Web Full-Stack para Gestión de Préstamos)

Arquitectura: MVC adaptado a API REST (routes -> controllers -> models -> MySQL)

Base URL: http://localhost:3000/api

O probar en su defecto, ejecutando en una terminal dentro del proyecto:

```
npm run dev
```

# Y verificar la url: http://localhost:3000/api/health para comprobar que el servidor Express está activo.

Formato de intercambio: application/json (UTF-8)

CÓDIGOS DE ESTADO HTTP UTILIZADOS:

- 200 OK: Solicitud exitosa (lectura, actualización, devolución o eliminación).

- 201 Created: Recurso creado correctamente.

- 400 Bad Request: Datos de entrada inválidos, incompletos o ID no válido.

- 404 Not Found: Recurso (libro, usuario, préstamo o ruta) no encontrado.

- 409 Conflict: Regla de negocio o integridad referencial violada (duplicado,

  sin stock, préstamo ya devuelto o registro con préstamos asociados).

- 500 Internal Server Error: Error interno no controlado del servidor.

---

1. MÓDULO DE SALUD DEL SERVICIO

---

[GET] /api/health

- Descripción: Verifica que el servidor Express esté activo y respondiendo.

- Parámetros: Ninguno.

- Body de entrada: Ninguno.

- Respuesta exitosa (200 OK):

  {

  "ok": true,

  "service": "BiblioGest API"

  }

---

2. MÓDULO DE LIBROS (/api/libros)

---

[GET] /api/libros

- Descripción: Lista el catálogo completo de libros ordenado por id_libro DESC.

- Parámetros: Ninguno.

- Respuesta exitosa (200 OK):

  [

  {

      "id_libro": 1,

      "isbn": "978-0132350884",

      "titulo": "Clean Code",

      "autor": "Robert C. Martin",

      "editorial": "Prentice Hall",

      "anio_publicacion": 2008,

      "stock": 3

  }

  ]

[GET] /api/libros/:id

- Descripción: Consulta la información de un libro específico por su ID.

- Parámetros de ruta: id (entero positivo).

- Respuesta exitosa (200 OK): Objeto JSON del libro solicitado.

- Errores posibles:

  - 400 Bad Request: {"error": "ID de libro inválido."}

  - 404 Not Found: {"error": "Libro no encontrado."}

[POST] /api/libros

- Descripción: Registra un nuevo libro en el catálogo.

- Validaciones:

  - isbn, titulo, autor y editorial son obligatorios.

  - anio_publicacion debe ser entero entre 1000 y 2100.

  - stock debe ser entero >= 0.

  - isbn debe ser único en la base de datos.

- Body de entrada (JSON):

  {

  "isbn": "978-0134494166",

  "titulo": "Clean Architecture",

  "autor": "Robert C. Martin",

  "editorial": "Prentice Hall",

  "anio_publicacion": 2017,

  "stock": 2

  }

- Respuesta exitosa (201 Created): Objeto JSON del libro creado con id_libro.

- Errores posibles:

  - 400 Bad Request: Campos faltantes, año fuera de rango o stock negativo.

  - 409 Conflict: {"error": "Conflicto: ya existe un registro con un dato único duplicado (ISBN, documento o correo)."}

[PUT] /api/libros/:id

- Descripción: Actualiza todos los datos (incluido el stock) de un libro existente.

- Parámetros de ruta: id (entero positivo).

- Validaciones: Iguales a POST /api/libros.

- Body de entrada (JSON): Misma estructura que POST /api/libros.

- Respuesta exitosa (200 OK): Objeto JSON del libro actualizado.

- Errores posibles:

  - 400 Bad Request: ID inválido o datos con formato incorrecto.

  - 404 Not Found: {"error": "Libro no encontrado."}

  - 409 Conflict: El nuevo ISBN ya pertenece a otro libro.

[DELETE] /api/libros/:id

- Descripción: Elimina un libro si no tiene préstamos asociados (ON DELETE RESTRICT).

- Parámetros de ruta: id (entero positivo).

- Respuesta exitosa (200 OK):

  {

  "message": "Libro eliminado correctamente."

  }

- Errores posibles:

  - 400 Bad Request: {"error": "ID de libro inválido."}

  - 404 Not Found: {"error": "Libro no encontrado."}

  - 409 Conflict: {"error": "Conflicto: no se puede eliminar el registro porque tiene préstamos asociados."}

---

3. MÓDULO DE USUARIOS (/api/usuarios)

---

[GET] /api/usuarios

- Descripción: Lista todos los usuarios registrados ordenados por id_usuario DESC.

- Respuesta exitosa (200 OK): Arreglo de objetos JSON con id_usuario, nombre,

  documento, correo y telefono.

[GET] /api/usuarios/:id

- Descripción: Consulta los datos de un usuario específico por su ID.

- Parámetros de ruta: id (entero positivo).

- Respuesta exitosa (200 OK): Objeto JSON del usuario.

- Errores posibles:

  - 400 Bad Request: {"error": "ID de usuario inválido."}

  - 404 Not Found: {"error": "Usuario no encontrado."}

[POST] /api/usuarios

- Descripción: Registra un nuevo lector. Normaliza el correo a minúsculas.

- Validaciones:

  - nombre, documento, correo y telefono son obligatorios.

  - correo debe cumplir formato válido de email.

  - documento y correo deben ser únicos en MySQL.

- Body de entrada (JSON):

  {

  "nombre": "Laura Gómez",

  "documento": "1099887766",

  "correo": "laura.gomez@correo.com",

  "telefono": "3150001122"

  }

- Respuesta exitosa (201 Created): Objeto JSON del usuario creado con id_usuario.

- Errores posibles:

  - 400 Bad Request: Campos faltantes o formato de correo inválido.

  - 409 Conflict: documento o correo ya registrados.

[PUT] /api/usuarios/:id

- Descripción: Actualiza los datos de un usuario existente.

- Parámetros de ruta: id (entero positivo).

- Validaciones: Iguales a POST /api/usuarios.

- Body de entrada (JSON): Misma estructura que POST /api/usuarios.

- Respuesta exitosa (200 OK): Objeto JSON del usuario actualizado.

- Errores posibles: 400, 404, 409.

[DELETE] /api/usuarios/:id

- Descripción: Elimina un usuario si no tiene préstamos asociados.

- Parámetros de ruta: id (entero positivo).

- Respuesta exitosa (200 OK):

  {

  "message": "Usuario eliminado correctamente."

  }

- Errores posibles: 400, 404, 409 (tiene préstamos asociados).

---

4. MÓDULO DE PRÉSTAMOS (/api/prestamos)

---

[GET] /api/prestamos

- Descripción: Sincroniza automáticamente los préstamos vencidos (cambia estado

  de 'activo' a 'vencido' si fecha_devolucion_prevista < CURDATE() y no tienen

  fecha_devolucion_real) y retorna el listado con INNER JOIN a LIBROS y USUARIOS.

- Respuesta exitosa (200 OK):

  [

  {

      "id_prestamo": 1,

      "id_libro": 1,

      "id_usuario": 1,

      "libro_titulo": "Clean Code",

      "libro_isbn": "978-0132350884",

      "usuario_nombre": "Camila Rojas",

      "usuario_documento": "1085234901",

      "fecha_prestamo": "2026-12-10",

      "fecha_devolucion_prevista": "2026-12-20",

      "fecha_devolucion_real": null,

      "estado": "activo"

  }

  ]

[GET] /api/prestamos/:id

- Descripción: Consulta un préstamo específico por su ID.

- Parámetros de ruta: id (entero positivo).

- Respuesta exitosa (200 OK): Objeto JSON de la tabla PRESTAMOS.

- Errores posibles: 400, 404.

[POST] /api/prestamos

- Descripción: Registra un nuevo préstamo usando transacción SQL (BEGIN/COMMIT/

  ROLLBACK) con bloqueo FOR UPDATE sobre el libro. Verifica que el libro y el

  usuario existan, exige stock > 0, crea el préstamo en estado 'activo' y

  descuenta 1 al stock del libro.

- Validaciones:

  - id_libro, id_usuario, fecha_prestamo y fecha_devolucion_prevista obligatorios.

  - Fechas deben tener formato real válido YYYY-MM-DD.

  - fecha_devolucion_prevista >= fecha_prestamo.

- Body de entrada (JSON):

  {

  "id_libro": 1,

  "id_usuario": 1,

  "fecha_prestamo": "2026-12-23",

  "fecha_devolucion_prevista": "2026-12-30"

  }

- Respuesta exitosa (201 Created): Objeto JSON del préstamo creado (estado: "activo").

- Errores posibles:

  - 400 Bad Request: IDs o fechas inválidas o fecha prevista anterior al préstamo.

  - 404 Not Found: El libro o usuario no existe.

  - 409 Conflict: {"error": "No hay ejemplares disponibles (stock = 0) para realizar el préstamo."}

[PATCH] /api/prestamos/:id/devolver

- Descripción: Registra la devolución de un préstamo ('activo' o 'vencido') en

  una transacción SQL. Asigna fecha_devolucion_real (si no se envía, toma la

  fecha actual del servidor), cambia estado a 'devuelto' y suma +1 al stock.

- Parámetros de ruta: id (entero positivo).

- Body de entrada (JSON opcional):

  {

  "fecha_devolucion_real": "2026-12-24"

  }

- Respuesta exitosa (200 OK): Objeto JSON del préstamo actualizado (estado: "devuelto").

- Errores posibles:

  - 400 Bad Request: ID inválido o fecha_devolucion_real sin formato YYYY-MM-DD.

  - 404 Not Found: {"error": "Préstamo no encontrado."}

  - 409 Conflict: {"error": "El préstamo ya fue devuelto anteriormente."}

[DELETE] /api/prestamos/:id

- Descripción: Elimina un registro de préstamo mediante transacción SQL. Si el

  préstamo NO estaba en estado 'devuelto', repone automáticamente +1 al stock

  del libro asociado para mantener consistente el inventario.

- Parámetros de ruta: id (entero positivo).

- Respuesta exitosa (200 OK):

  {

  "message": "Préstamo eliminado correctamente."

  }

- Errores posibles:

  - 400 Bad Request: {"error": "ID de préstamo inválido."}

  - 404 Not Found: {"error": "Préstamo no encontrado."}
