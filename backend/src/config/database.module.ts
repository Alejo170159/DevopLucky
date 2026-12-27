/**
 * Módulo global de base de datos para NestJS.
 * Exporta DatabaseService para que cualquier módulo de dominio pueda inyectarlo.
 */
// Importa los decoradores Global y Module desde NestJS
import { Global, Module } from '@nestjs/common';
// Importa el servicio de conexión a PostgreSQL
import { DatabaseService } from './database.service';

// @Global() hace que DatabaseService esté disponible en toda la app sin reimportar el módulo
@Global()
// Define los proveedores y exportaciones del módulo de base de datos
@Module({
  // Registra DatabaseService como proveedor de este módulo
  providers: [DatabaseService],
  // Exporta DatabaseService para que otros módulos (Animals, Adoptions, etc.) lo usen
  exports: [DatabaseService],
})
export class DatabaseModule {}
