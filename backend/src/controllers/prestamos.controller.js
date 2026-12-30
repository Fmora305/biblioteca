const Prestamo = require('../models/prestamo.model');

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function parseId(raw) {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function isValidDateString(value) {
    if (typeof value !== 'string' || !DATE_REGEX.test(value)) return false;
    const [y, m, d] = value.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
        dt.getUTCFullYear() === y &&
        dt.getUTCMonth() === m - 1 &&
        dt.getUTCDate() === d
    );
}

async function list(req, res, next) {
    try {
        const data = await Prestamo.findAll();
        res.status(200).json(data);
    } catch (err) {
        next(err);
    }
}

async function getById(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ error: 'ID de préstamo inválido.' });

        const prestamo = await Prestamo.findById(id);
        if (!prestamo) return res.status(404).json({ error: 'Préstamo no encontrado.' });

        res.status(200).json(prestamo);
    } catch (err) {
        next(err);
    }
}

async function create(req, res, next) {
    try {
        const id_libro = parseId(req.body.id_libro);
        const id_usuario = parseId(req.body.id_usuario);
        const { fecha_prestamo, fecha_devolucion_prevista } = req.body;

        if (!id_libro || !id_usuario || !fecha_prestamo || !fecha_devolucion_prevista) {
            return res.status(400).json({
                error: 'id_libro, id_usuario, fecha_prestamo y fecha_devolucion_prevista son obligatorios.'
            });
        }
        if (!isValidDateString(fecha_prestamo) || !isValidDateString(fecha_devolucion_prevista)) {
            return res.status(400).json({
                error: 'Las fechas deben tener formato válido YYYY-MM-DD.'
            });
        }
        if (fecha_devolucion_prevista < fecha_prestamo) {
            return res.status(400).json({
                error: 'fecha_devolucion_prevista no puede ser anterior a fecha_prestamo.'
            });
        }

        const created = await Prestamo.createWithStockTransaction({
            id_libro,
            id_usuario,
            fecha_prestamo,
            fecha_devolucion_prevista
        });
        res.status(201).json(created);
    } catch (err) {
        next(err);
    }
}

async function devolver(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ error: 'ID de préstamo inválido.' });

        const fechaReal =
            req.body?.fecha_devolucion_real || new Date().toISOString().slice(0, 10);

        if (!isValidDateString(fechaReal)) {
            return res.status(400).json({
                error: 'fecha_devolucion_real debe tener formato válido YYYY-MM-DD.'
            });
        }

        const updated = await Prestamo.devolverWithStockTransaction(id, fechaReal);
        res.status(200).json(updated);
    } catch (err) {
        next(err);
    }
}

async function remove(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ error: 'ID de préstamo inválido.' });

        const deleted = await Prestamo.removeWithStockTransaction(id);
        if (!deleted) return res.status(404).json({ error: 'Préstamo no encontrado.' });

        res.status(200).json({ message: 'Préstamo eliminado correctamente.' });
    } catch (err) {
        next(err);
    }
}

module.exports = { list, getById, create, devolver, remove };