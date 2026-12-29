/**
 * Módulo de animales de NestJS.
 * Agrupa el controlador y el servicio encargados de gestionar el catálogo de mascotas.
 */
import { Module } from '@nestjs/common';
import { AnimalsController } from './animals.controller';
import { AnimalsService } from './animals.service';

@Module({
  controllers: [AnimalsController],
  providers: [AnimalsService],
  exports: [AnimalsService],
})
// Aquí defino la clase principal de backend/src/modules/animals/animals.module.ts
export class AnimalsModule {}
