-- ============================================================================
-- Aquí defino el esquema de Base de Datos PostgreSQL para Fundación Lucky Bienestar Animal
-- Puerto: 5434 | Base de datos: lucky_tesis
-- ============================================================================

-- 1. Aquí creo mi tabla de usuarios (adoptantes, donantes y administradores)
CREATE TABLE IF NOT EXISTS usuarios (
  -- Defino el identificador único autoincremental de cada usuario
  id SERIAL PRIMARY KEY,
  -- Guardo el nombre completo del usuario como campo obligatorio
  nombre VARCHAR(120) NOT NULL,
  -- Defino el correo como UNIQUE para impedir registros duplicados en mi tabla
  correo VARCHAR(150) UNIQUE NOT NULL,
  -- Almaceno únicamente el hash bcrypt de la contraseña, nunca texto plano
  password_hash VARCHAR(255) NOT NULL,
  -- Guardo el teléfono de contacto opcional del usuario
  telefono VARCHAR(20),
  -- Restrinjo el rol a 'admin' o 'usuario', asignando 'usuario' por defecto
  rol VARCHAR(20) NOT NULL DEFAULT 'usuario' CHECK (rol IN ('admin', 'usuario')),
  -- Registro automáticamente la fecha y hora de creación de la cuenta
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Aquí creo mi tabla de animales rescatados
CREATE TABLE IF NOT EXISTS animales (
  -- Defino la clave primaria autoincremental de cada animal
  id SERIAL PRIMARY KEY,
  -- Guardo el nombre del animal rescatado
  nombre VARCHAR(80) NOT NULL,
  -- Restrinjo la especie a los valores permitidos en mi refugio
  especie VARCHAR(20) NOT NULL CHECK (especie IN ('Perro', 'Gato', 'Otro')),
  -- Almaceno la raza del animal
  raza VARCHAR(80) NOT NULL,
  -- Guardo la edad aproximada en texto legible
  edad VARCHAR(40) NOT NULL,
  -- Restrinjo el tamaño a Pequeño, Mediano o Grande
  tamano VARCHAR(20) NOT NULL CHECK (tamano IN ('Pequeño', 'Mediano', 'Grande')),
  -- Controlo el estado del animal con 'Disponible' como valor inicial
  estado VARCHAR(30) NOT NULL DEFAULT 'Disponible' CHECK (estado IN ('Disponible', 'Adoptado', 'En tratamiento')),
  -- Guardo la historia y descripción detallada del animal
  descripcion TEXT NOT NULL,
  -- Almaceno la URL o ruta de la imagen principal del animal
  imagen_url TEXT NOT NULL,
  -- Registro automáticamente la fecha y hora de ingreso al sistema
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Aquí creo mi tabla de solicitudes de adopción
CREATE TABLE IF NOT EXISTS solicitudes_adopcion (
  -- Defino la clave primaria de cada solicitud
  id SERIAL PRIMARY KEY,
  -- Relaciono la solicitud con el animal mediante llave foránea con borrado en cascada
  animal_id INTEGER NOT NULL REFERENCES animales(id) ON DELETE CASCADE,
  -- Relaciono opcionalmente con el usuario registrado, conservando el historial si se elimina la cuenta
  usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  -- Guardo el nombre del solicitante
  solicitante VARCHAR(120) NOT NULL,
  -- Guardo el correo del solicitante para notificaciones internas
  correo VARCHAR(150) NOT NULL,
  -- Guardo el teléfono de contacto del solicitante
  telefono VARCHAR(20) NOT NULL,
  -- Controlo el flujo de aprobación de la solicitud
  estado VARCHAR(20) NOT NULL DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'Aprobada', 'Rechazada')),
  -- Registro la fecha de envío de la solicitud
  fecha_solicitud DATE NOT NULL DEFAULT CURRENT_DATE
);

-- 4. Aquí creo mi tabla de donaciones y apadrinamientos
CREATE TABLE IF NOT EXISTS donaciones_apadrinamientos (
  -- Defino la clave primaria de cada aporte económico
  id SERIAL PRIMARY KEY,
  -- Relaciono opcionalmente con el usuario que realiza el aporte
  usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  -- Relaciono opcionalmente con el animal apadrinado
  animal_id INTEGER REFERENCES animales(id) ON DELETE SET NULL,
  -- Guardo el nombre del donante o padrino
  donante VARCHAR(120) NOT NULL,
  -- Guardo el correo del donante para seguimiento y notificaciones
  correo VARCHAR(150) NOT NULL,
  -- Valido con CHECK que el monto siempre sea mayor a cero
  monto NUMERIC(10, 2) NOT NULL CHECK (monto > 0),
  -- Diferencio entre donación única y apadrinamiento mensual
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('Única', 'Apadrinamiento')),
  -- Guardo un mensaje opcional de apoyo
  mensaje TEXT,
  -- Registro la fecha del aporte
  fecha_donacion DATE NOT NULL DEFAULT CURRENT_DATE
);

-- 5. Aquí creo mi tabla de publicaciones del blog e historias de éxito
CREATE TABLE IF NOT EXISTS publicaciones_blog (
  -- Defino la clave primaria de cada publicación
  id SERIAL PRIMARY KEY,
  -- Relaciono con el autor administrador que creó la publicación
  autor_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  -- Guardo el título de la publicación
  titulo VARCHAR(180) NOT NULL,
  -- Guardo el resumen breve para las tarjetas
  resumen TEXT NOT NULL,
  -- Guardo el contenido completo del artículo
  contenido TEXT,
  -- Clasifico entre Blog o Historia de éxito
  categoria VARCHAR(20) NOT NULL CHECK (categoria IN ('Blog', 'Historia')),
  -- Almaceno la imagen de portada de la publicación
  imagen_url TEXT NOT NULL,
  -- Registro la fecha de publicación
  fecha_publicacion DATE NOT NULL DEFAULT CURRENT_DATE
);

-- 6. Aquí creo mi tabla de mensajes de contacto y voluntariado
CREATE TABLE IF NOT EXISTS mensajes_contacto (
  -- Defino la clave primaria de cada mensaje recibido
  id SERIAL PRIMARY KEY,
  -- Guardo el nombre de quien envía el mensaje
  nombre VARCHAR(120) NOT NULL,
  -- Guardo el correo de contacto para responderle
  correo VARCHAR(150) NOT NULL,
  -- Guardo el asunto del mensaje
  asunto VARCHAR(150) NOT NULL,
  -- Guardo el cuerpo completo del mensaje
  mensaje TEXT NOT NULL,
  -- Controlo si el administrador ya leyó el mensaje
  leido BOOLEAN NOT NULL DEFAULT FALSE,
  -- Registro la fecha de recepción del mensaje
  fecha_envio DATE NOT NULL DEFAULT CURRENT_DATE
);
