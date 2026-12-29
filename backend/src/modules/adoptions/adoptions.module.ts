/**
 * Módulo de adopciones de NestJS.
 */
import { Module } from '@nestjs/common';
import { AdoptionsController } from './adoptions.controller';
import { AdoptionsService } from './adoptions.service';

@Module({
  controllers: [AdoptionsController],
  providers: [AdoptionsService],
})
// Aquí defino la clase principal de backend/src/modules/adoptions/adoptions.module.ts
export class AdoptionsModule {}
