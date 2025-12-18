Task 2: Conexión Básica con MySQL (8 minutos)
Establecer y gestionar conexiones a bases de datos MySQL.

Conexión Simple
// db.js - Configuración de conexión MySQL
const mysql = require('mysql2');

// Configuración de conexión
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',  // Cambiar según tu configuración
  database: 'ttops_node_db',
  port: 3306
});

// Conectar
connection.connect((error) => {
  if (error) {
    console.error('Error conectando a MySQL:', error);
    return;
  }
  console.log('✅ Conectado a MySQL');
});

// Ejecutar consulta simple
connection.query('SELECT 1 + 1 AS resultado', (error, results) => {
  if (error) {
    console.error('Error en consulta:', error);
    return;
  }
  console.log('Resultado:', results[0].resultado); // 2
});

// Cerrar conexión
connection.end((error) => {
  if (error) {
    console.error('Error cerrando conexión:', error);
    return;
  }
  console.log('✅ Conexión cerrada');
});
Conexión con Promesas
// db-promise.js - Conexión con promesas
const mysql = require('mysql2/promise');
require('dotenv').config();

async function conectarMySQL() {
  try {
    // Crear conexión con promesas
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ttops_node_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    console.log('✅ Conectado a MySQL con promesas');

    // Ejecutar consulta
    const [rows] = await connection.execute('SELECT NOW() AS fecha_actual');
    console.log('Fecha actual:', rows[0].fecha_actual);

    // Cerrar conexión
    await connection.end();
    console.log('✅ Conexión cerrada');

  } catch (error) {
    console.error('Error:', error.message);
  }
}

conectarMySQL();
Archivo de Configuración
// config/database.js
require('dotenv').config();

const dbConfig = {
  mysql: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ttops_node_db',
    port: process.env.DB_PORT || 3306,
    // Configuración adicional para producción
    acquireTimeout: 60000,
    timeout: 60000,
    reconnect: true
  },

  postgresql: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'ttops_user',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'ttops_node_db',
    port: process.env.DB_PORT || 5432,
    max: 20, // Pool máximo
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000
  }
};

module.exports = dbConfig;
// .env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=ttops_node_db
DB_PORT=3306
NODE_ENV=development