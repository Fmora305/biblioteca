const express = require('express');
const cors = require('cors');
const librosRoutes = require('./routes/libros.routes');
const usuariosRoutes = require('./routes/usuarios.routes');
const prestamosRoutes = require('./routes/prestamos.routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.status(200).json({ ok: true, service: 'BiblioGest API' });
});

app.use('/api/libros', librosRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/prestamos', prestamosRoutes);

app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use(errorHandler);

module.exports = app;