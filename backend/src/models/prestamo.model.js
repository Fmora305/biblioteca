const pool = require('../config/db');

async function syncVencidos() {
    await pool.query(`
    UPDATE PRESTAMOS
    SET estado = 'vencido'
    WHERE estado = 'activo'
      AND fecha_devolucion_real IS NULL
      AND fecha_devolucion_prevista < CURDATE()
  `);
}

async function findAll() {
    await syncVencidos();

    const [rows] = await pool.query(`
    SELECT
      p.id_prestamo, p.id_libro, p.id_usuario,
      l.titulo AS libro_titulo, l.isbn AS libro_isbn,
      u.nombre AS usuario_nombre, u.documento AS usuario_documento,
      p.fecha_prestamo, p.fecha_devolucion_prevista, p.fecha_devolucion_real, p.estado
    FROM PRESTAMOS p
    INNER JOIN LIBROS l ON p.id_libro = l.id_libro
    INNER JOIN USUARIOS u ON p.id_usuario = u.id_usuario
    ORDER BY p.id_prestamo DESC
  `);
    return rows;
}

async function findById(id) {
    const [rows] = await pool.query(
        'SELECT * FROM PRESTAMOS WHERE id_prestamo = ?',
        [id]
    );
    return rows[0] || null;
}

async function createWithStockTransaction({ id_libro, id_usuario, fecha_prestamo, fecha_devolucion_prevista }) {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [libros] = await conn.query(
            'SELECT id_libro, stock FROM LIBROS WHERE id_libro = ? FOR UPDATE',
            [id_libro]
        );
        if (libros.length === 0) {
            const err = new Error('El libro especificado no existe.');
            err.statusCode = 404;
            throw err;
        }
        if (libros[0].stock <= 0) {
            const err = new Error('No hay ejemplares disponibles (stock = 0) para realizar el préstamo.');
            err.statusCode = 409;
            throw err;
        }

        const [usuarios] = await conn.query(
            'SELECT id_usuario FROM USUARIOS WHERE id_usuario = ?',
            [id_usuario]
        );
        if (usuarios.length === 0) {
            const err = new Error('El usuario especificado no existe.');
            err.statusCode = 404;
            throw err;
        }

        const [ins] = await conn.query(
            `INSERT INTO PRESTAMOS (id_libro, id_usuario, fecha_prestamo, fecha_devolucion_prevista, fecha_devolucion_real, estado)
       VALUES (?, ?, ?, ?, NULL, 'activo')`,
            [id_libro, id_usuario, fecha_prestamo, fecha_devolucion_prevista]
        );

        await conn.query(
            'UPDATE LIBROS SET stock = stock - 1 WHERE id_libro = ?',
            [id_libro]
        );

        await conn.commit();
        return findById(ins.insertId);
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}

async function devolverWithStockTransaction(id_prestamo, fecha_devolucion_real) {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [rows] = await conn.query(
            'SELECT id_prestamo, id_libro, estado FROM PRESTAMOS WHERE id_prestamo = ? FOR UPDATE',
            [id_prestamo]
        );
        if (rows.length === 0) {
            const err = new Error('Préstamo no encontrado.');
            err.statusCode = 404;
            throw err;
        }
        if (rows[0].estado === 'devuelto') {
            const err = new Error('El préstamo ya fue devuelto anteriormente.');
            err.statusCode = 409;
            throw err;
        }

        await conn.query(
            `UPDATE PRESTAMOS
       SET estado = 'devuelto', fecha_devolucion_real = ?
       WHERE id_prestamo = ?`,
            [fecha_devolucion_real, id_prestamo]
        );

        await conn.query(
            'UPDATE LIBROS SET stock = stock + 1 WHERE id_libro = ?',
            [rows[0].id_libro]
        );

        await conn.commit();
        return findById(id_prestamo);
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}

async function removeWithStockTransaction(id) {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [rows] = await conn.query(
            'SELECT id_prestamo, id_libro, estado FROM PRESTAMOS WHERE id_prestamo = ? FOR UPDATE',
            [id]
        );
        if (rows.length === 0) {
            await conn.rollback();
            return false;
        }

        if (rows[0].estado !== 'devuelto') {
            await conn.query(
                'UPDATE LIBROS SET stock = stock + 1 WHERE id_libro = ?',
                [rows[0].id_libro]
            );
        }

        await conn.query('DELETE FROM PRESTAMOS WHERE id_prestamo = ?', [id]);
        await conn.commit();
        return true;
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}

module.exports = {
    findAll,
    findById,
    createWithStockTransaction,
    devolverWithStockTransaction,
    removeWithStockTransaction
};