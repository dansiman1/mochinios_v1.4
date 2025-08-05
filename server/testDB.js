import pool from './config/db.js';

async function testConnection() {
  try {
    const res = await pool.query('SELECT NOW()');
    console.log('✅ Conexión exitosa:', res.rows[0]);
  } catch (err) {
    console.error('❌ Error al conectar a la base de datos:', err.message);
  }
}

testConnection();
