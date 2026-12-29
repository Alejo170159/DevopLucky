/**
 * Módulo de contacto de NestJS.
 */
import { Module } from '@nestjs/common';
import { ContactController } from './contact.controller';
import { ContactService } from './contact.service';

@Module({
  controllers: [ContactController],
  providers: [ContactService],
})
// Aquí defino la clase principal de backend/src/modules/contact/contact.module.ts
export class ContactModule {}
