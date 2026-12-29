/**
 * Interceptor HTTP global de carga (Capa de Presentación - Arquitectura de 6 Capas).
 * Aquí intercepto todas las peticiones salientes hacia el backend para activar
 * automáticamente el indicador de progreso global y garantizar que se cierre al terminar.
 */
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoadingService } from '../services/loading.service';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loading = inject(LoadingService);
  // Aquí activo el estado de carga antes de enviar la petición HTTP
  loading.start();

  return next(req).pipe(
    // Aquí garantizo que el contador baje incluso si la petición falla o se cancela
    finalize(() => loading.stop()),
  );
};
