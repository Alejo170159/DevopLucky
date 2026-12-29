/**
 * Módulo de autenticación de NestJS.
 */
import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService],
})
// Aquí defino la clase principal de backend/src/modules/auth/auth.module.ts
export class AuthModule {}
