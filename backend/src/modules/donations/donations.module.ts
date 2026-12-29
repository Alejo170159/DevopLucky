/**
 * Módulo de donaciones de NestJS.
 */
import { Module } from '@nestjs/common';
import { DonationsController } from './donations.controller';
import { DonationsService } from './donations.service';

@Module({
  controllers: [DonationsController],
  providers: [DonationsService],
})
// Aquí defino la clase principal de backend/src/modules/donations/donations.module.ts
export class DonationsModule {}
