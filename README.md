# BiblioGest — Sistema Web Full-Stack para Gestión de Biblioteca

**BiblioGest** es una aplicación web **Full-Stack** desarrollada como **Actividad de Conocimiento Aplicado (ACA)** para la asignatura **Desarrollo Web** de la **Corporación Unificada Nacional de Educación Superior (CUN)**.

Permite gestionar el catálogo de **libros**, el registro de **usuarios** y el control de **préstamos y devoluciones** mediante transacciones SQL que aseguran la consistencia del inventario (`stock`) en tiempo real.

---

## Estructura del Repositorio

```text
biblioteca-aca/
├── .gitignore                        # Ignora node_modules, .env, dist y archivos locales
├── README.md                         # Guía principal del proyecto (este archivo)
├── database/
│   └── schema.sql                    # Script de creación de la base de datos MySQL
├── postman/
│   └── biblioteca-api.postman_collection.json  # Suite de 20 pruebas QA en Postman
├── backend/                          # API REST (Node.js + Express + MySQL / MVC)
│   ├── .env.example
│   ├── package.json
│   └── src/
└── frontend/                         # SPA (React + Vite + Tailwind CSS)
    ├── .env.example
    ├── package.json
    └── src/
```

---

## Requisitos Previos

Antes de ejecutar el proyecto en tu equipo, verifica que tienes instalado:

- **Node.js** (versión 18 o superior) y **npm**.
- **MySQL** (versión 8.0 o superior) activo localmente.
- **Postman** (opcional, para importar y ejecutar la suite de pruebas QA).
- **Git** (para clonar y versionar el repositorio).

---

## Guía de Ejecución Completa (Paso a Paso)

### 1. Configurar la Base de Datos (MySQL)

1. Asegúrate de que el servicio de MySQL esté encendido.
2. Abre tu cliente de MySQL (Workbench, phpMyAdmin, DBeaver o consola) y ejecuta el script `database/schema.sql`.
3. Verifica que se haya creado la base de datos `bibliogest` con las tablas: `LIBROS`, `USUARIOS` y `PRESTAMOS`.

---

### 2. Ejecutar el Backend (Puerto `3000`)

Abre una **primera terminal** en la carpeta `backend/`:

```bash
cd backend
npm install
```

Crea o modifica el archivo `.env` tomando como base `.env.example` y coloca tus credenciales locales de MySQL:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_password_mysql
DB_NAME=bibliogest
CORS_ORIGIN=http://localhost:5173
```

Inicia el servidor:

```bash
npm run dev
```

_(Si tu versión de Node.js no soporta `--watch`, ejecuta `npm start`.)_

- **Verificación:** Abre `http://localhost:3000/api/health` en el navegador. Debe responder:
  ```json
  { "ok": true, "service": "BiblioGest API" }
  ```

---

### 3. Ejecutar el Frontend (Puerto `5173`)

Abre una **segunda terminal** en la carpeta `frontend/`:

```bash
cd frontend
npm install
```

Crea o modifica el archivo `.env` tomando como base `.env.example`:

```env
VITE_API_URL=http://localhost:3000/api
```

Inicia la aplicación web:

```bash
npm run dev
```

- **Verificación:** Abre la URL que muestre la terminal (por defecto `http://localhost:5173`).

---

### 4. Ejecutar las Pruebas de QA (Postman)

1. Mantén corriendo **MySQL** y el **Backend** en `http://localhost:3000`.
2. En Postman, ve a **Import → Files** y selecciona `postman/biblioteca-api.postman_collection.json`.
3. Ejecuta la colección con **Collection Runner** para validar los **20 casos de prueba** (CRUD, duplicados `409`, validaciones `400`, recursos inexistentes `404`, transacciones de stock y devoluciones).

---

## Puntos Importantes a Tener en Cuenta

- **Orden de arranque:** Siempre inicia primero **MySQL**, luego el **Backend** y por último el **Frontend**.
- **No subir archivos `.env`:** Nunca subas contraseñas reales a GitHub/GitLab. Sube únicamente `.env.example` como plantilla.
- **CORS:** Si ejecutas el Frontend en un puerto distinto a `5173`, actualiza `CORS_ORIGIN` en `backend/.env` y reinicia el servidor.
- **Control de inventario (`stock`):**
  - No se pueden prestar libros con `stock = 0` (en el Frontend se ven atenuados y con el botón **Prestar** deshabilitado; en el Backend responde `HTTP 409`).
  - Al registrar o devolver un préstamo, el `stock` se descuenta o repone dentro de una transacción SQL.
  - Al eliminar un préstamo que no esté en estado `devuelto`, el Backend repone `+1` al `stock`.
- **Préstamos vencidos:** Al consultar `GET /api/prestamos`, el Backend sincroniza automáticamente a estado `vencido` los préstamos activos cuya `fecha_devolucion_prevista` sea anterior a la fecha actual.
