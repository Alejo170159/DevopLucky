/**
 * Módulo global de base de datos para NestJS.
 * Exporta DatabaseService para que cualquier módulo de dominio pueda inyectarlo.
 */
// Aquí importo los decoradores Global y Module desde NestJS
import { Global, Module } from '@nestjs/common';
// Aquí importo el servicio de conexión a PostgreSQL
import { DatabaseService } from './database.service';

// @Global() hace que DatabaseService esté disponible en toda la app sin reimportar el módulo
@Global()
// Aquí defino los proveedores y exportaciones del módulo de base de datos
@Module({
  // Aquí registro DatabaseService como proveedor de este módulo
  providers: [DatabaseService],
  // Aquí exporto DatabaseService para que otros módulos (Animals, Adoptions, etc.) lo usen
  exports: [DatabaseService],
})
// Aquí defino la clase principal de backend/src/config/database.module.ts
export class DatabaseModule {}
