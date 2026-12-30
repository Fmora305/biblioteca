function errorHandler(err, req, res, next) {
    if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
            error: 'Conflicto: ya existe un registro con un dato único duplicado (ISBN, documento o correo).'
        });
    }

    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({
            error: 'Conflicto: no se puede eliminar el registro porque tiene préstamos asociados.'
        });
    }

    if (err.statusCode) {
        return res.status(err.statusCode).json({ error: err.message });
    }

    console.error('Error interno:', err);
    return res.status(500).json({ error: 'Error interno del servidor' });
}

module.exports = errorHandler;