require('dotenv').config();
const express = require('express');
const multer = require('multer');
const path = require('path');
// Cambiamos redis por redis-mock para no instalar nada en el PC
const redis = require('redis-mock'); 
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const pool = require('./bd');
const auth = require('./middlewares/auth');
const { enviarCorreoPedido } = require('./config/mailer');

const app = express();
app.use(express.json());
app.use('/uploads', express.static('uploads')); 

// 1. Configuración de Redis (Usando Mock interno)
const redisClient = redis.createClient();
// En redis-mock no es estrictamente necesario el .connect(), 
// pero lo dejamos para mantener compatibilidad con tu código actual
console.log('🚀 Redis Mock (interno) activado');

// 2. Configuración de Multer (Imágenes)
const storage = multer.diskStorage({
    destination: 'uploads/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// --- RUTAS DE AUTENTICACIÓN ---
app.post('/auth/register', async (req, res) => {
    const { nombre, email, password, edad } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    try {
        const [result] = await pool.query(
            'INSERT INTO usuarios (nombre, email, password, edad) VALUES (?, ?, ?, ?)',
            [nombre, email, hashedPassword, edad]
        );
        res.json({ message: 'Usuario registrado', userId: result.insertId });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const [users] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);
    if (users.length === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    const validPass = await bcrypt.compare(password, users[0].password);
    if (!validPass) return res.status(401).json({ error: 'Contraseña incorrecta' });
    const token = jwt.sign({ id: users[0].id }, process.env.JWT_SECRET || 'clave_secreta', { expiresIn: '8h' });
    res.json({ token });
});

// --- RUTAS DE PRODUCTOS ---
app.get('/productos', async (req, res) => {
    const cacheKey = 'productos:all';
    redisClient.get(cacheKey, async (err, cachedData) => {
        if (cachedData) return res.json(JSON.parse(cachedData));
        try {
            const [rows] = await pool.query('SELECT * FROM productos');
            redisClient.setex(cacheKey, 3600, JSON.stringify(rows));
            res.json(rows);
        } catch (err) { res.status(500).json(err.message); }
    });
});

app.post('/productos', auth, upload.single('imagen'), async (req, res) => {
    const { nombre, descripcion, precio, stock, categoria_id } = req.body;
    const imagenUrl = req.file ? `/uploads/${req.file.filename}` : null;
    try {
        await pool.query(
            'INSERT INTO productos (nombre, descripcion, precio, stock, categoria_id, imagen_url) VALUES (?,?,?,?,?,?)',
            [nombre, descripcion, precio, stock, categoria_id, imagenUrl]
        );
        redisClient.del('productos:all'); 
        res.json({ message: 'Producto creado exitosamente' });
    } catch (err) { res.status(500).json(err.message); }
});

// --- SISTEMA DE RESEÑAS ---
app.post('/productos/:id/resena', auth, async (req, res) => {
    const { calificacion, comentario } = req.body;
    try {
        await pool.query(
            'INSERT INTO resenas (producto_id, usuario_id, calificacion, comentario) VALUES (?,?,?,?)',
            [req.params.id, req.user.id, calificacion, comentario]
        );
        res.json({ message: 'Reseña agregada' });
    } catch (err) { res.status(500).json(err.message); }
});

// --- PEDIDOS ---
app.post('/pedidos', auth, async (req, res) => {
    const { total, email_usuario } = req.body;
    try {
        const [result] = await pool.query('INSERT INTO pedidos (usuario_id, total) VALUES (?,?)', [req.user.id, total]);
        await enviarCorreoPedido(email_usuario, result.insertId);
        res.json({ message: 'Pedido realizado y correo enviado' });
    } catch (err) { res.status(500).json(err.message); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Sistema avanzado corriendo en puerto ${PORT}`));


// http://localhost:3000/productos
// http://localhost:3000/estadisticas