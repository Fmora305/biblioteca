const Libro = require('../models/libro.model');

function parseId(raw) {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function validateLibroPayload(body) {
    const { isbn, titulo, autor, editorial, anio_publicacion, stock } = body;
    const anio = Number(anio_publicacion);
    const stockNum = Number(stock);

    if (!isbn || !titulo || !autor || !editorial) {
        return 'isbn, titulo, autor y editorial son obligatorios.';
    }
    if (!Number.isInteger(anio) || anio < 1000 || anio > 2100) {
        return 'anio_publicacion debe ser un entero entre 1000 y 2100.';
    }
    if (!Number.isInteger(stockNum) || stockNum < 0) {
        return 'stock debe ser un entero mayor o igual a 0.';
    }
    return null;
}

async function list(req, res, next) {
    try {
        const data = await Libro.findAll();
        res.status(200).json(data);
    } catch (err) {
        next(err);
    }
}

async function getById(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ error: 'ID de libro inválido.' });

        const libro = await Libro.findById(id);
        if (!libro) return res.status(404).json({ error: 'Libro no encontrado.' });

        res.status(200).json(libro);
    } catch (err) {
        next(err);
    }
}

async function create(req, res, next) {
    try {
        const error = validateLibroPayload(req.body);
        if (error) return res.status(400).json({ error });

        const created = await Libro.create({
            isbn: String(req.body.isbn).trim(),
            titulo: String(req.body.titulo).trim(),
            autor: String(req.body.autor).trim(),
            editorial: String(req.body.editorial).trim(),
            anio_publicacion: Number(req.body.anio_publicacion),
            stock: Number(req.body.stock)
        });
        res.status(201).json(created);
    } catch (err) {
        next(err);
    }
}

async function update(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ error: 'ID de libro inválido.' });

        const error = validateLibroPayload(req.body);
        if (error) return res.status(400).json({ error });

        const updated = await Libro.update(id, {
            isbn: String(req.body.isbn).trim(),
            titulo: String(req.body.titulo).trim(),
            autor: String(req.body.autor).trim(),
            editorial: String(req.body.editorial).trim(),
            anio_publicacion: Number(req.body.anio_publicacion),
            stock: Number(req.body.stock)
        });
        if (!updated) return res.status(404).json({ error: 'Libro no encontrado.' });

        res.status(200).json(updated);
    } catch (err) {
        next(err);
    }
}

async function remove(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ error: 'ID de libro inválido.' });

        const deleted = await Libro.remove(id);
        if (!deleted) return res.status(404).json({ error: 'Libro no encontrado.' });

        res.status(200).json({ message: 'Libro eliminado correctamente.' });
    } catch (err) {
        next(err);
    }
}

module.exports = { list, getById, create, update, remove };