const pool = require('../config/db');

async function findAll() {
    const [rows] = await pool.query(
        'SELECT id_libro, isbn, titulo, autor, editorial, anio_publicacion, stock FROM LIBROS ORDER BY id_libro DESC'
    );
    return rows;
}

async function findById(id) {
    const [rows] = await pool.query(
        'SELECT id_libro, isbn, titulo, autor, editorial, anio_publicacion, stock FROM LIBROS WHERE id_libro = ?',
        [id]
    );
    return rows[0] || null;
}

async function create({ isbn, titulo, autor, editorial, anio_publicacion, stock }) {
    const [result] = await pool.query(
        `INSERT INTO LIBROS (isbn, titulo, autor, editorial, anio_publicacion, stock)
     VALUES (?, ?, ?, ?, ?, ?)`,
        [isbn, titulo, autor, editorial, anio_publicacion, stock]
    );
    return findById(result.insertId);
}

async function update(id, { isbn, titulo, autor, editorial, anio_publicacion, stock }) {
    const [result] = await pool.query(
        `UPDATE LIBROS
     SET isbn = ?, titulo = ?, autor = ?, editorial = ?, anio_publicacion = ?, stock = ?
     WHERE id_libro = ?`,
        [isbn, titulo, autor, editorial, anio_publicacion, stock, id]
    );
    if (result.affectedRows === 0) return null;
    return findById(id);
}

async function remove(id) {
    const [result] = await pool.query('DELETE FROM LIBROS WHERE id_libro = ?', [id]);
    return result.affectedRows > 0;
}

module.exports = { findAll, findById, create, update, remove };