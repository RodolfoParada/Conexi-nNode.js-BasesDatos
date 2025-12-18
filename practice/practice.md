-- init-database.sql - Inicialización de la base de datos
CREATE DATABASE IF NOT EXISTS ttops_node_db;
USE ttops_node_db;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS usuarios (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  edad INT,
  activo BOOLEAN DEFAULT TRUE,
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ultimo_login TIMESTAMP NULL,
  INDEX idx_email (email),
  INDEX idx_activo (activo)
);

-- Tabla de categorías
CREATE TABLE IF NOT EXISTS categorias (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL UNIQUE,
  descripcion TEXT,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de productos
CREATE TABLE IF NOT EXISTS productos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(200) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(10,2) NOT NULL,
  stock INT DEFAULT 0,
  categoria_id INT,
  activo BOOLEAN DEFAULT TRUE,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL,
  INDEX idx_categoria (categoria_id),
  INDEX idx_activo (activo),
  INDEX idx_precio (precio)
);

-- Tabla de pedidos
CREATE TABLE IF NOT EXISTS pedidos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  usuario_id INT NOT NULL,
  fecha_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  total DECIMAL(10,2) DEFAULT 0.00,
  estado ENUM('pendiente', 'procesando', 'enviado', 'completado', 'cancelado') DEFAULT 'pendiente',
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  INDEX idx_usuario (usuario_id),
  INDEX idx_fecha (fecha_pedido),
  INDEX idx_estado (estado)
);

-- Tabla de detalle de pedidos
CREATE TABLE IF NOT EXISTS detalle_pedidos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  pedido_id INT NOT NULL,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
  INDEX idx_pedido (pedido_id),
  INDEX idx_producto (producto_id)
);

-- Datos de ejemplo
INSERT IGNORE INTO categorias (nombre, descripcion) VALUES
('Electrónica', 'Productos electrónicos y gadgets'),
('Ropa', 'Ropa y accesorios'),
('Hogar', 'Artículos para el hogar'),
('Deportes', 'Equipamiento deportivo');

INSERT IGNORE INTO usuarios (nombre, email, edad) VALUES
('María González', 'maria@example.com', 28),
('Carlos Rodríguez', 'carlos@example.com', 35),
('Ana Martínez', 'ana@example.com', 24);

INSERT IGNORE INTO productos (nombre, descripcion, precio, stock, categoria_id) VALUES
('Laptop Gaming', 'Laptop potente para gaming', 1299.99, 5, 1),
('Mouse Óptico', 'Mouse ergonómico inalámbrico', 29.99, 25, 1),
('Teclado Mecánico', 'Teclado RGB con switches cherry', 89.99, 12, 1),
('Camiseta Deportiva', 'Camiseta transpirable para running', 24.99, 50, 4),
('Zapatillas Running', 'Zapatillas ligeras para correr', 79.99, 20, 4),
('Sartén Antiadherente', 'Sartén de 24cm antiadherente', 34.99, 15, 3);
// init-db.js - Script para inicializar la base de datos
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function inicializarBaseDatos() {
  let connection;

  try {
    console.log('🚀 Inicializando base de datos...');

    // Conectar sin especificar base de datos
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true // Permitir múltiples statements
    });

    // Leer archivo SQL
    const sqlPath = path.join(__dirname, 'init-database.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    // Ejecutar SQL
    await connection.execute(sql);

    console.log('✅ Base de datos inicializada correctamente');

    // Verificar datos
    await connection.execute('USE ttops_node_db');

    const [usuarios] = await connection.execute('SELECT COUNT(*) AS total FROM usuarios');
    const [productos] = await connection.execute('SELECT COUNT(*) AS total FROM productos');
    const [categorias] = await connection.execute('SELECT COUNT(*) AS total FROM categorias');

    console.log(`📊 Datos insertados:`);
    console.log(`   - Usuarios: ${usuarios[0].total}`);
    console.log(`   - Productos: ${productos[0].total}`);
    console.log(`   - Categorías: ${categorias[0].total}`);

  } catch (error) {
    console.error('❌ Error inicializando base de datos:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Ejecutar inicialización
inicializarBaseDatos();
// test-api.js - Script para probar la API
const axios = require('axios');

const API_BASE = 'http://localhost:3000';

async function probarAPI() {
  try {
    console.log('🧪 Probando API REST con MySQL...\n');

    // 1. Probar endpoint de estadísticas
    console.log('1. 📊 Obteniendo estadísticas...');
    const statsResponse = await axios.get(`${API_BASE}/estadisticas`);
    console.log('   ✅ Estadísticas:', statsResponse.data);

    // 2. Listar productos
    console.log('\n2. 📦 Listando productos...');
    const productosResponse = await axios.get(`${API_BASE}/productos`);
    console.log(`   ✅ ${productosResponse.data.productos.length} productos encontrados`);

    // 3. Crear un nuevo usuario
    console.log('\n3. 👤 Creando nuevo usuario...');
    const nuevoUsuario = {
      nombre: 'Test User',
      email: `test${Date.now()}@example.com`,
      edad: 25
    };

    const createUserResponse = await axios.post(`${API_BASE}/usuarios`, nuevoUsuario);
    console.log('   ✅ Usuario creado:', createUserResponse.data.usuario);

    const userId = createUserResponse.data.usuario.id;

    // 4. Obtener usuario específico
    console.log('\n4. 🔍 Obteniendo usuario específico...');
    const userResponse = await axios.get(`${API_BASE}/usuarios/${userId}`);
    console.log('   ✅ Usuario obtenido:', userResponse.data.nombre);

    // 5. Actualizar usuario
    console.log('\n5. 📝 Actualizando usuario...');
    const updateResponse = await axios.put(`${API_BASE}/usuarios/${userId}`, {
      nombre: 'Test User Updated',
      email: nuevoUsuario.email,
      edad: 26
    });
    console.log('   ✅ Usuario actualizado:', updateResponse.data.usuario.nombre);

    // 6. Listar usuarios
    console.log('\n6. 👥 Listando usuarios...');
    const usuariosResponse = await axios.get(`${API_BASE}/usuarios`);
    console.log(`   ✅ ${usuariosResponse.data.usuarios.length} usuarios encontrados`);

    // 7. Crear producto
    console.log('\n7. 🛍️ Creando nuevo producto...');
    const nuevoProducto = {
      nombre: 'Producto de Prueba',
      precio: 49.99,
      descripcion: 'Producto creado para testing',
      stock: 10,
      categoria_id: 1
    };

    const createProductResponse = await axios.post(`${API_BASE}/productos`, nuevoProducto);
    console.log('   ✅ Producto creado:', createProductResponse.data.producto.nombre);

    console.log('\n🎉 Todas las pruebas pasaron exitosamente!');

  } catch (error) {
    console.error('❌ Error en las pruebas:', error.response?.data || error.message);
  }
}

// Ejecutar pruebas
probarAPI()



Ejercicio: Extiende la API agregando: sistema de autenticación JWT completo, subida de imágenes para productos con multer, sistema de reseñas y calificaciones, notificaciones por email para nuevos pedidos, y un sistema de caché con Redis para las consultas más frecuentes.


Requerimientos:
# Instalar dependencias
npm install express mysql2 dotenv axios

# Configurar variables de entorno
echo "DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=ttops_node_db
DB_PORT=3306
NODE_ENV=development
PORT=3000" > .env

# Inicializar base de datos
node init-db.js

# Ejecutar API
node app.js

# En otra terminal, probar la API
npm install axios  # Para las pruebas
node test-api.js