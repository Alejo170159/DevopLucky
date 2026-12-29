/**
 * Servicio raíz de la aplicación NestJS.
 * Provee la lógica básica de respuesta para el endpoint de salud del servidor.
 */
import { Injectable } from '@nestjs/common';

@Injectable()
// Aquí defino la clase principal de backend/src/app.service.ts
export class AppService {
  /**
   * Retorna el texto de saludo inicial para confirmar que la API responde.
   */
  getHello(): string {
    return 'Hello World!';
  }
}
