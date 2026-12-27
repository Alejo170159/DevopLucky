-- ============================================================================
-- Esquema de Base de Datos PostgreSQL - Fundación Lucky Bienestar Animal
-- Puerto: 5434 | Base de datos: lucky_tesis
-- ============================================================================

-- 1. Tabla de usuarios (adoptantes, donantes y administradores)
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  correo VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  telefono VARCHAR(20),
  rol VARCHAR(20) NOT NULL DEFAULT 'usuario' CHECK (rol IN ('admin', 'usuario')),
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabla de animales rescatados
CREATE TABLE IF NOT EXISTS animales (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL,
  especie VARCHAR(20) NOT NULL CHECK (especie IN ('Perro', 'Gato', 'Otro')),
  raza VARCHAR(80) NOT NULL,
  edad VARCHAR(40) NOT NULL,
  tamano VARCHAR(20) NOT NULL CHECK (tamano IN ('Pequeño', 'Mediano', 'Grande')),
  estado VARCHAR(30) NOT NULL DEFAULT 'Disponible' CHECK (estado IN ('Disponible', 'Adoptado', 'En tratamiento')),
  descripcion TEXT NOT NULL,
  imagen_url TEXT NOT NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabla de solicitudes de adopción
CREATE TABLE IF NOT EXISTS solicitudes_adopcion (
  id SERIAL PRIMARY KEY,
  animal_id INTEGER NOT NULL REFERENCES animales(id) ON DELETE CASCADE,
  usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  solicitante VARCHAR(120) NOT NULL,
  correo VARCHAR(150) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'Aprobada', 'Rechazada')),
  fecha_solicitud DATE NOT NULL DEFAULT CURRENT_DATE
);

-- 4. Tabla de donaciones y apadrinamientos
CREATE TABLE IF NOT EXISTS donaciones_apadrinamientos (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  animal_id INTEGER REFERENCES animales(id) ON DELETE SET NULL,
  donante VARCHAR(120) NOT NULL,
  correo VARCHAR(150) NOT NULL,
  monto NUMERIC(10, 2) NOT NULL CHECK (monto > 0),
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('Única', 'Apadrinamiento')),
  mensaje TEXT,
  fecha_donacion DATE NOT NULL DEFAULT CURRENT_DATE
);

-- 5. Tabla de publicaciones del blog e historias de éxito
CREATE TABLE IF NOT EXISTS publicaciones_blog (
  id SERIAL PRIMARY KEY,
  autor_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  titulo VARCHAR(180) NOT NULL,
  resumen TEXT NOT NULL,
  contenido TEXT,
  categoria VARCHAR(20) NOT NULL CHECK (categoria IN ('Blog', 'Historia')),
  imagen_url TEXT NOT NULL,
  fecha_publicacion DATE NOT NULL DEFAULT CURRENT_DATE
);

-- 6. Tabla de mensajes de contacto y voluntariado
CREATE TABLE IF NOT EXISTS mensajes_contacto (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  correo VARCHAR(150) NOT NULL,
  asunto VARCHAR(150) NOT NULL,
  mensaje TEXT NOT NULL,
  leido BOOLEAN NOT NULL DEFAULT FALSE,
  fecha_envio DATE NOT NULL DEFAULT CURRENT_DATE
);
