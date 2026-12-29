/**
 * Capa de Persistencia (Almacenamiento Híbrido): Aquí organizo los archivos físicos
 * en carpetas (uploads/animales, uploads/perfiles, uploads/comprobantes) y registro
 * eventos críticos de seguridad en logs/security.log para no saturar PostgreSQL.
 */
import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
// Aquí defino la clase principal de backend/src/common/services/storage.service.ts
export class StorageService {
  private readonly baseUploads = path.join(process.cwd(), 'uploads');
  private readonly logsDir = path.join(process.cwd(), 'logs');

  constructor() {
    for (const sub of ['animales', 'perfiles', 'comprobantes']) {
      fs.mkdirSync(path.join(this.baseUploads, sub), { recursive: true });
    }
    fs.mkdirSync(this.logsDir, { recursive: true });
  }

  /** Aquí registro eventos de seguridad (logins fallidos, 403) en logs/security.log. */
  logSecurityEvent(event: string): void {
    const line = `[${new Date().toISOString()}] ${event}\n`;
    fs.appendFileSync(path.join(this.logsDir, 'security.log'), line, 'utf8');
  }
}
