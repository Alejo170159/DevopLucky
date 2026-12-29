/**
 * Capa de Controladores / API: Aquí expongo la ruta raíz y el endpoint /api/health
 * para verificar que mi servidor NestJS y PostgreSQL estén funcionando en vivo.
 */
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { DatabaseService } from './config/database.service';

@Controller()
// Aquí defino la clase principal de backend/src/app.controller.ts
export class AppController {
  // Inyecto mi servicio raíz y mi servicio de base de datos
  constructor(
    private readonly appService: AppService,
    private readonly db: DatabaseService,
  ) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  /**
   * Endpoint público de Healthcheck (/api/health) donde valido la conexión real con PostgreSQL.
   */
  @Get('health')
  async getHealth(): Promise<{ status: string; database: string; timestamp: string; uptime: number }> {
    try {
      // Ejecuto SELECT 1 para comprobar que PostgreSQL responde en vivo
      await this.db.query('SELECT 1');
      return {
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime()),
      };
    } catch {
      return {
        status: 'degraded',
        database: 'disconnected',
        timestamp: new Date().toISOString(),
        uptime: Math.floor(process.uptime()),
      };
    }
  }
}
