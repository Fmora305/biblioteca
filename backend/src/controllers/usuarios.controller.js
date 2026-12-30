const Usuario = require('../models/usuario.model');

function parseId(raw) {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function validateUsuarioPayload(body) {
    const { nombre, documento, correo, telefono } = body;
    if (!nombre || !documento || !correo || !telefono) {
        return 'nombre, documento, correo y telefono son obligatorios.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(correo).trim())) {
        return 'El formato de correo electrónico no es válido.';
    }
    return null;
}

async function list(req, res, next) {
    try {
        const data = await Usuario.findAll();
        res.status(200).json(data);
    } catch (err) {
        next(err);
    }
}

async function getById(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ error: 'ID de usuario inválido.' });

        const usuario = await Usuario.findById(id);
        if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado.' });

        res.status(200).json(usuario);
    } catch (err) {
        next(err);
    }
}

async function create(req, res, next) {
    try {
        const error = validateUsuarioPayload(req.body);
        if (error) return res.status(400).json({ error });

        const created = await Usuario.create({
            nombre: String(req.body.nombre).trim(),
            documento: String(req.body.documento).trim(),
            correo: String(req.body.correo).trim().toLowerCase(),
            telefono: String(req.body.telefono).trim()
        });
        res.status(201).json(created);
    } catch (err) {
        next(err);
    }
}

async function update(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ error: 'ID de usuario inválido.' });

        const error = validateUsuarioPayload(req.body);
        if (error) return res.status(400).json({ error });

        const updated = await Usuario.update(id, {
            nombre: String(req.body.nombre).trim(),
            documento: String(req.body.documento).trim(),
            correo: String(req.body.correo).trim().toLowerCase(),
            telefono: String(req.body.telefono).trim()
        });
        if (!updated) return res.status(404).json({ error: 'Usuario no encontrado.' });

        res.status(200).json(updated);
    } catch (err) {
        next(err);
    }
}

async function remove(req, res, next) {
    try {
        const id = parseId(req.params.id);
        if (!id) return res.status(400).json({ error: 'ID de usuario inválido.' });

        const deleted = await Usuario.remove(id);
        if (!deleted) return res.status(404).json({ error: 'Usuario no encontrado.' });

        res.status(200).json({ message: 'Usuario eliminado correctamente.' });
    } catch (err) {
        next(err);
    }
}

module.exports = { list, getById, create, update, remove };