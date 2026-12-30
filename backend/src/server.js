const app = require('./app');
const pool = require('./config/db');
require('dotenv').config();

const PORT = Number(process.env.PORT) || 3000;

(async () => {
    try {
        const conn = await pool.getConnection();
        conn.release();
        app.listen(PORT, () => {
            console.log(`BiblioGest API corriendo en http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('Error conectando a MySQL:', err.message);
        process.exit(1);
    }
})();