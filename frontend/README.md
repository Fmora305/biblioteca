# BiblioGest - Frontend

Esta aplicación funciona como una _Single Page Application_ (SPA) desacoplada que consume la API REST del Backend en Node.js/Express para administrar el catálogo de libros, usuarios y préstamos con control de inventario en tiempo real.

---

## Contexto y Características

El frontend está diseñado bajo un enfoque limpio, legible y responsivo (adaptable a escritorio y dispositivos móviles), priorizando la usabilidad y la validación en cliente:

- **Panel de control (Inicio):** Tarjetas de métricas diferenciadas por color (títulos registrados, ejemplares disponibles, usuarios y préstamos activos), alerta de préstamos vencidos y resumen de movimientos recientes.

- **Módulo de Libros:** Operaciones CRUD completas, buscador en tiempo real por título, autor o ISBN, y control visual de `stock` (los libros con `stock = 0` se muestran atenuados y con el botón **Prestar** deshabilitado).

- **Módulo de Usuarios:** Gestión CRUD de lectores con validación de campos obligatorios y formato de correo electrónico.

- **Módulo de Préstamos y Devoluciones:** Registro de préstamos con filtro de disponibilidad, validación de fechas (`YYYY-MM-DD`), seguimiento de estados (`activo`, `vencido`, `devuelto`) y botón de devolución que repone el stock automáticamente.

---

## Requisitos Previos

Antes de ejecutar el frontend, asegúrate de contar con:

1. **Node.js** (versión 18 o superior recomendada) y **npm**.

2. **Backend de BiblioGest** en ejecución en `http://localhost:3000/api`.

3. **Base de datos MySQL** activa con el esquema `bibliogest` cargado (`LIBROS`, `USUARIOS`, `PRESTAMOS`).

---

## Estructura del Proyecto

```text

frontend/

├── .env.example

├── index.html

├── package.json

├── vite.config.js

└── src/

    ├── index.css                 # Estilos base y configuración de Tailwind CSS

    ├── main.jsx                  # Punto de entrada de React

    ├── App.jsx                   # Estado global, navegación y carga inicial

    ├── services/

    │   └── api.js                # Cliente fetch centralizado hacia la API REST

    ├── components/

    │   ├── Navbar.jsx            # Barra de navegación responsiva

    │   ├── Toast.jsx             # Mensajes contextuales (éxito / error)

    │   └── ConfirmModal.jsx      # Modal de confirmación para eliminaciones

    └── pages/

        ├── DashboardPage.jsx     # Vista 1: Panel de control

        ├── LibrosPage.jsx        # Vista 2: Catálogo de libros + stock

        ├── UsuariosPage.jsx      # Vista 3: Gestión de usuarios

        └── PrestamosPage.jsx     # Vista 4: Préstamos y devoluciones

```

---

## Tecnologías Utilizadas

- **React** (componentes y manejo de estado)

- **Vite** (entorno de desarrollo y empaquetado)

- **Tailwind CSS** (diseño responsivo y utilidades de alto contraste)

- **Lucide React** (iconografía)

- **Fetch API** (comunicación HTTP en formato JSON con el Backend)

---

## Cómo Ejecutar el Frontend

1. **Ir a la carpeta del frontend:**

   ```bash

   cd frontend

   ```

2. **Instalar dependencias:**

   ```bash

   npm install

   ```

3. **Configurar y verificar variables de entorno:**

Verifica que el archivo `.env` contenga la URL correcta de la API REST del backend:

```env

VITE_API_URL=http://localhost:3000/api

```

4. **Iniciar el servidor de desarrollo:**

   ```bash

   npm run dev

   ```

5. **Abrir en el navegador:**

   Accede a la URL que muestre la terminal (por defecto `http://localhost:5173`).

---

## Scripts Disponibles

- `npm run dev` — Inicia el servidor local de desarrollo con Vite.

- `npm run build` — Genera la versión optimizada para producción en la carpeta `dist/`.

- `npm run preview` — Previsualiza localmente el resultado de `npm run build`.
