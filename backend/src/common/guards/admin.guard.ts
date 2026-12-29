/**
 * Capa de Seguridad y Transversal: Protejo los endpoints privados con este AdminGuard
 * para que solo yo como administrador (victoralejandrofaicanpillajo42@gmail.com) pueda acceder.
 */
import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

@Injectable()
// Aquí defino la clase principal de backend/src/common/guards/admin.guard.ts
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    // Extraigo la petición HTTP actual y reviso la cabecera Authorization
    const req = context.switchToHttp().getRequest();
    const authHeader: string = req.headers['authorization'] ?? '';
    // Permito el paso únicamente si el token corresponde al administrador autorizado
    if (authHeader === 'Bearer mock-jwt-token-lucky-admin-2026') {
      return true;
    }
    // Si no es administrador, rechazo la petición con 403 Forbidden
    throw new ForbiddenException('Acceso denegado: se requiere rol de administrador');
  }
}
