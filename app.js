const express = require('express');
const pool = require('./db'); // Importa tu conexión existente
require('dotenv').config();

const app = express();
app.use(express.json());

// --- RUTAS ---

// Listar productos
app.get('/productos', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM productos');
    res.json({ productos: rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Estadísticas (necesario para que test-api.js funcione)
app.get('/estadisticas', async (req, res) => {
  try {
    const [u] = await pool.query('SELECT COUNT(*) AS total FROM usuarios');
    const [p] = await pool.query('SELECT COUNT(*) AS total FROM productos');
    res.json({ usuarios: u[0].total, productos: p[0].total });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Crear usuario
app.post('/usuarios', async (req, res) => {
  const { nombre, email, edad } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO usuarios (nombre, email, edad) VALUES (?, ?, ?)',
      [nombre, email, edad]
    );
    res.status(201).json({ usuario: { id: result.insertId, nombre, email, edad } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Levantar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Servidor ejecutándose en http://localhost:${PORT}`);
});


// http://localhost:3000/productos
// http://localhost:3000/estadisticas