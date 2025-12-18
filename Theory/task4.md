Task 4: Prepared Statements y Seguridad (6 minutos)
Prevención de SQL injection con consultas parametrizadas.

Consultas Parametrizadas
// prepared-statements.js
const db = require('./utils/database');

async function ejemplosPreparedStatements() {
  try {
    // 1. SELECT con parámetros
    const usuarios = await db.query(
      'SELECT id, nombre, email FROM usuarios WHERE activo = ? AND edad >= ?',
      [true, 18]
    );

    console.log('Usuarios activos mayores de edad:', usuarios.length);

    // 2. INSERT con parámetros
    const resultado = await db.execute(
      'INSERT INTO productos (nombre, precio, categoria_id) VALUES (?, ?, ?)',
      ['Nuevo Producto', 99.99, 1]
    );

    console.log('Producto insertado con ID:', resultado.insertId);

    // 3. UPDATE con parámetros
    const updateResult = await db.execute(
      'UPDATE usuarios SET ultimo_login = NOW() WHERE id = ?',
      [123]
    );

    console.log('Usuarios actualizados:', updateResult.affectedRows);

    // 4. DELETE con parámetros
    const deleteResult = await db.execute(
      'DELETE FROM productos WHERE id = ? AND stock = 0',
      [456]
    );

    console.log('Productos eliminados:', deleteResult.affectedRows);

    // 5. Búsqueda segura (previene SQL injection)
    const termino = 'laptop'; // Este valor podría venir de un usuario
    const productos = await db.query(
      'SELECT * FROM productos WHERE nombre LIKE ? OR descripcion LIKE ?',
      [`%${termino}%`, `%${termino}%`]
    );

    console.log(`Productos encontrados con "${termino}":`, productos.length);

  } catch (error) {
    console.error('Error:', error.message);
  }
}

ejemplosPreparedStatements();
Validación de Datos
// utils/validation.js
function validarUsuario(datos) {
  const errores = [];

  if (!datos.nombre || typeof datos.nombre !== 'string') {
    errores.push('Nombre es requerido y debe ser texto');
  } else if (datos.nombre.length < 2 || datos.nombre.length > 100) {
    errores.push('Nombre debe tener entre 2 y 100 caracteres');
  }

  if (!datos.email || typeof datos.email !== 'string') {
    errores.push('Email es requerido y debe ser texto');
  } else if (!datos.email.includes('@')) {
    errores.push('Email debe tener formato válido');
  }

  if (datos.edad !== undefined) {
    const edad = parseInt(datos.edad);
    if (isNaN(edad) || edad < 0 || edad > 150) {
      errores.push('Edad debe ser un número entre 0 y 150');
    }
  }

  return errores;
}

function validarProducto(datos) {
  const errores = [];

  if (!datos.nombre || typeof datos.nombre !== 'string') {
    errores.push('Nombre es requerido');
  }

  if (datos.precio === undefined || datos.precio === null) {
    errores.push('Precio es requerido');
  } else {
    const precio = parseFloat(datos.precio);
    if (isNaN(precio) || precio < 0) {
      errores.push('Precio debe ser un número positivo');
    }
  }

  if (datos.stock !== undefined) {
    const stock = parseInt(datos.stock);
    if (isNaN(stock) || stock < 0) {
      errores.push('Stock debe ser un número no negativo');
    }
  }

  return errores;
}

module.exports = { validarUsuario, validarProducto };