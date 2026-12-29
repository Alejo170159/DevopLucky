/**
 * Capa de Controladores / API: Aquí expongo los logs de auditoría en GET /api/audit
 * protegidos con AdminGuard para que solo yo como administrador pueda consultarlos.
 */
import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuditService } from './audit.service';
import { AdminGuard } from '../guards/admin.guard';

@Controller('audit')
// Aquí defino la clase principal de backend/src/common/services/audit.controller.ts
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @UseGuards(AdminGuard)
  @Get()
  findAll(): Promise<Record<string, unknown>[]> {
    return this.auditService.findAll();
  }
}
