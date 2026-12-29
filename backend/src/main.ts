/**
 * Archivo principal de arranque (entrypoint) del servidor NestJS.
 * Configura el prefijo global de rutas (/api), habilita CORS para permitir
 * peticiones desde el frontend en Angular (http://localhost:4200) y levanta
 * la aplicación en el puerto configurado.
 */
// Aquí importo NestFactory para crear e inicializar la instancia del servidor NestJS
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
// Aquí importo AppModule, el módulo raíz que agrupa todos los módulos de la aplicación
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
// Aquí importo express y path/fs para servir la carpeta pública de imágenes subidas (uploads/)
import * as express from 'express';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Función asíncrona que inicializa la instancia de NestJS.
 */
// Declara la función principal bootstrap que arranca el servidor HTTP
async function bootstrap(): Promise<void> {
  // Aquí creo la aplicación NestJS a partir del módulo raíz AppModule
  const app = await NestFactory.create(AppModule);

  // Establezco el prefijo '/api' para todos los endpoints del backend
  app.setGlobalPrefix('api');
  // Activo ValidationPipe global para validar DTOs y rechazar propiedades no permitidas
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  // Registro el filtro global de excepciones para evitar fuga de stack traces o SQL
  app.useGlobalFilters(new AllExceptionsFilter());

  // Configuro la documentación interactiva de Swagger en /api/docs
  const swaggerConfig = new DocumentBuilder()
    .setTitle('API Fundación Lucky Bienestar Animal')
    .setDescription('API REST modular bajo Arquitectura de 6 Capas y autenticación Bearer JWT.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  // Aumenta el límite de payload JSON/URL-encoded a 20MB para permitir imágenes en Base64
  app.use(express.json({ limit: '20mb' }));
  app.use(express.urlencoded({ limit: '20mb', extended: true }));

  // Cabeceras de seguridad HTTP (OWASP)
  app.use((_req: express.Request, res: express.Response, next: express.NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self' https: data: blob: 'unsafe-inline' 'unsafe-eval';",
    );
    next();
  });

  // Aquí aseguro que exista la carpeta uploads/ y la expone públicamente en /uploads
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir));

  // Sirve el frontend compilado de Angular (dist/frontend/browser) desde NestJS con fallback SPA
  const frontendDist = path.join(process.cwd(), '..', 'frontend', 'dist', 'frontend', 'browser');
  if (fs.existsSync(frontendDist)) {
    app.use(express.static(frontendDist));
    app.use((req: express.Request, res: express.Response, next: express.NextFunction) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
        return next();
      }
      return res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  // Habilito CORS restringido al dominio configurado en FRONTEND_URL y orígenes locales de desarrollo
  const allowedOrigins = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (process.env.NODE_ENV !== 'production') {
    allowedOrigins.push('http://localhost:4200', 'http://127.0.0.1:4200', 'http://localhost:3000');
  }
  app.enableCors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : ['http://localhost:4200', 'http://localhost:3000'],
    // Métodos HTTP permitidos en las peticiones desde el frontend
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    // Permite el envío de credenciales y cabeceras de autorización
    credentials: true,
  // Cierre de la configuración de CORS
  });

  // Aquí defino el puerto de escucha leyendo la variable de entorno PORT o usando 3000 por defecto
  const port = process.env.PORT ?? 3000;
  // Inicia el servidor HTTP escuchando en el puerto configurado
  await app.listen(port);
  // Muestra en consola la URL activa del servidor backend
  console.log(`Servidor NestJS ejecutándose en http://localhost:${port}/api`);
// Cierre de la función bootstrap
}

// Ejecuta la función bootstrap para arrancar la aplicación
bootstrap();
