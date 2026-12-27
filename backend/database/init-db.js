/**
 * Script de inicialización de la base de datos PostgreSQL (puerto 5434).
 * Crea la base de datos 'lucky_tesis' si no existe, ejecuta schema.sql
 * e inserta datos iniciales en la tabla 'animales' si está vacía.
 */
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function initDatabase() {
  const baseConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5434),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '1701',
  };

  // 1. Conectar a la base 'postgres' para crear 'lucky_tesis' si no existe
  const adminClient = new Client({ ...baseConfig, database: 'postgres' });
  await adminClient.connect();
  const exists = await adminClient.query(
    "SELECT 1 FROM pg_database WHERE datname = 'lucky_tesis'",
  );
  if (exists.rowCount === 0) {
    await adminClient.query('CREATE DATABASE lucky_tesis');
    console.log('Base de datos lucky_tesis creada.');
  } else {
    console.log('Base de datos lucky_tesis ya existe.');
  }
  await adminClient.end();

  // 2. Conectar a 'lucky_tesis' y ejecutar schema.sql
  const dbClient = new Client({ ...baseConfig, database: 'lucky_tesis' });
  await dbClient.connect();
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await dbClient.query(sql);
  console.log('Tablas creadas/verificadas correctamente.');

  // 3. Insertar datos iniciales si la tabla animales está vacía
  const countRes = await dbClient.query('SELECT COUNT(*) FROM animales');
  if (Number(countRes.rows[0].count) === 0) {
    await dbClient.query(
      `INSERT INTO animales (nombre, especie, raza, edad, tamano, estado, descripcion, imagen_url) VALUES
      ('Max', 'Perro', 'Golden Retriever', '2 años', 'Grande', 'Disponible', 'Max es un perro muy cariñoso, juguetón y amigable con niños y otros animales.', 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80'),
      ('Luna', 'Gato', 'Siamés Mestizo', '1 año', 'Pequeño', 'Disponible', 'Luna es una gatita tranquila, curiosa y muy limpia. Ideal para departamento.', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80'),
      ('Rocky', 'Perro', 'Mestizo', '3 años', 'Mediano', 'Disponible', 'Rocky es un compañero leal, lleno de energía y listo para salir a caminar.', 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=600&q=80'),
      ('Milo', 'Gato', 'Atigrado', '6 meses', 'Pequeño', 'En tratamiento', 'Milo es un cachorro de gato muy tierno que está terminando sus vacunas.', 'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?auto=format&fit=crop&w=600&q=80')`,
    );
    console.log('Datos iniciales insertados en animales.');
  }

  await dbClient.end();
}

initDatabase().catch((err) => {
  console.error('Error inicializando la base de datos:', err);
  process.exit(1);
});
