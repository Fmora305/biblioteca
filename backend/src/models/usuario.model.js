const pool = require('../config/db');

async function findAll() {
    const [rows] = await pool.query(
        'SELECT id_usuario, nombre, documento, correo, telefono FROM USUARIOS ORDER BY id_usuario DESC'
    );
    return rows;
}

async function findById(id) {
    const [rows] = await pool.query(
        'SELECT id_usuario, nombre, documento, correo, telefono FROM USUARIOS WHERE id_usuario = ?',
        [id]
    );
    return rows[0] || null;
}

async function create({ nombre, documento, correo, telefono }) {
    const [result] = await pool.query(
        `INSERT INTO USUARIOS (nombre, documento, correo, telefono)
     VALUES (?, ?, ?, ?)`,
        [nombre, documento, correo, telefono]
    );
    return findById(result.insertId);
}

async function update(id, { nombre, documento, correo, telefono }) {
    const [result] = await pool.query(
        `UPDATE USUARIOS
     SET nombre = ?, documento = ?, correo = ?, telefono = ?
     WHERE id_usuario = ?`,
        [nombre, documento, correo, telefono, id]
    );
    if (result.affectedRows === 0) return null;
    return findById(id);
}

async function remove(id) {
    const [result] = await pool.query('DELETE FROM USUARIOS WHERE id_usuario = ?', [id]);
    return result.affectedRows > 0;
}

module.exports = { findAll, findById, create, update, remove };