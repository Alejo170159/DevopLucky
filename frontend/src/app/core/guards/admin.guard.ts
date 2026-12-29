/**
 * Guard de ruta para proteger las vistas de administración (/admin/*).
 * Impide el acceso directo por URL si el usuario no está autenticado o no tiene rol 'admin'.
 */
// Aquí importo inject desde Angular para obtener dependencias dentro de la función guard
import { inject } from '@angular/core';
// Aquí importo CanActivateFn y Router desde el enrutador de Angular
import { CanActivateFn, Router } from '@angular/router';
// Aquí importo AuthService para verificar el rol del usuario actual
import { AuthService } from '../services/auth.service';

// Aquí exporto el guard funcional adminGuard
export const adminGuard: CanActivateFn = () => {
  // Aquí obtengo la instancia de AuthService
  const auth = inject(AuthService);
  // Aquí obtengo la instancia de Router para redirigir si no tiene permiso
  const router = inject(Router);

  // Si el usuario tiene rol 'admin', permite el acceso a la ruta
  if (auth.isAdmin()) {
    // Retorna true para autorizar la navegación
    return true;
  // Cierre de la condición de administrador
  }

  // Si no es administrador, redirige a la página de inicio de sesión
  return router.createUrlTree(['/login']);
// Cierre de adminGuard
};
