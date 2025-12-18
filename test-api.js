const pool = require('./bd');

async function realizarPruebasDirectas() {
  console.log('🧪 Iniciando pruebas directas a MySQL...\n');

  try {
    // 1. Probar lectura de productos
    const [productos] = await pool.query('SELECT nombre, precio, stock FROM productos');
    console.log('📦 Productos en DB:');
    console.table(productos);

    // 2. Insertar un usuario de prueba
    const emailTest = `test_${Date.now()}@example.com`;
    console.log(`\n👤 Insertando usuario de prueba: ${emailTest}`);
    
    const [result] = await pool.execute(
      'INSERT INTO usuarios (nombre, email, edad) VALUES (?, ?, ?)',
      ['Usuario Test', emailTest, 30]
    );

    if (result.insertId) {
      console.log(`✅ Usuario creado con ID: ${result.insertId}`);
    }

    // 3. Obtener estadísticas
    const [stats] = await pool.query('SELECT COUNT(*) as total, AVG(precio) as precioPromedio FROM productos');
    console.log('\n📊 Estadísticas rápidas:');
    console.log(`   - Total productos: ${stats[0].total}`);
    console.log(`   - Precio promedio: $${Number(stats[0].precioPromedio).toFixed(2)}`);

  } catch (error) {
    console.error('❌ Error durante las pruebas:', error.message);
  } finally {
    await pool.end(); // Cerrar conexiones
    console.log('\n🏁 Pruebas finalizadas.');
  }
}

realizarPruebasDirectas();