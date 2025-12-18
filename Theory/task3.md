Task 3: Connection Pool (6 minutos)
Gestión eficiente de conexiones múltiples con pools.

Pool de Conexiones MySQL
// pool.js - Connection pool MySQL
const mysql = require('mysql2');
const dbConfig = require('./config/database');

// Crear pool de conexiones
const pool = mysql.createPool(dbConfig.mysql);

// Obtener conexión del pool
pool.getConnection((error, connection) => {
  if (error) {
    console.error('Error obteniendo conexión:', error);
    return;
  }

  console.log('✅ Conexión obtenida del pool');

  // Usar la conexión
  connection.query('SELECT COUNT(*) AS total_usuarios FROM usuarios', (error, results) => {
    if (error) {
      console.error('Error en consulta:', error);
      return;
    }

    console.log('Total usuarios:', results[0].total_usuarios);

    // Liberar conexión de vuelta al pool
    connection.release();
    console.log('🔄 Conexión liberada al pool');
  });
});

// Con promesas
async function consultaConPool() {
  try {
    const connection = await pool.promise().getConnection();

    const [rows] = await connection.execute(
      'SELECT nombre, email FROM usuarios WHERE activo = ?',
      [true]
    );

    console.log('Usuarios activos:', rows.length);

    connection.release();

  } catch (error) {
    console.error('Error:', error.message);
  }
}

consultaConPool();

// Cerrar pool (al final de la aplicación)
process.on('SIGINT', () => {
  console.log('Cerrando pool de conexiones...');
  pool.end((error) => {
    if (error) {
      console.error('Error cerrando pool:', error);
    } else {
      console.log('✅ Pool cerrado correctamente');
    }
    process.exit(0);
  });
});
Helper para Consultas con Pool
// utils/database.js
const mysql = require('mysql2');
const dbConfig = require('../config/database');

class Database {
  constructor() {
    this.pool = mysql.createPool(dbConfig.mysql);
    this.poolPromise = this.pool.promise();
  }

  // Método para ejecutar consultas SELECT
  async query(sql, params = []) {
    try {
      const [rows] = await this.poolPromise.execute(sql, params);
      return rows;
    } catch (error) {
      console.error('Error en consulta:', error.message);
      throw error;
    }
  }

  // Método para ejecutar INSERT, UPDATE, DELETE
  async execute(sql, params = []) {
    try {
      const [result] = await this.poolPromise.execute(sql, params);
      return result;
    } catch (error) {
      console.error('Error ejecutando:', error.message);
      throw error;
    }
  }

  // Método para transacciones
  async transaction(callback) {
    const connection = await this.poolPromise.getConnection();

    try {
      await connection.beginTransaction();

      const result = await callback(connection);

      await connection.commit();
      return result;

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // Cerrar pool
  async close() {
    await this.pool.end();
  }
}

module.exports = new Database();