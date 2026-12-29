/**
 * Módulo global de auditoría en NestJS.
 */
import { Global, Module } from '@nestjs/common';
import { AuditService } from './audit.service';
import { AuditController } from './audit.controller';

@Global()
@Module({
  controllers: [AuditController],
  providers: [AuditService],
  exports: [AuditService],
})
// Aquí defino la clase principal de backend/src/common/services/audit.module.ts
export class AuditModule {}
