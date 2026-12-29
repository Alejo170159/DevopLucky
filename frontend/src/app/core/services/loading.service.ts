/**
 * Servicio global de estado de carga (Capa de Presentación - Arquitectura de 6 Capas).
 * Aquí centralizo el conteo de peticiones HTTP activas hacia NestJS para mostrar
 * la barra superior de progreso y avisos amigables cuando la red está lenta.
 */
import { Injectable, computed, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
// Aquí defino la clase principal de frontend/src/app/core/services/loading.service.ts
export class LoadingService {
  // Aquí llevo el conteo de peticiones HTTP en curso
  private readonly activeRequests = signal<number>(0);

  // Aquí expongo si existe al menos una petición activa
  readonly isLoading = computed(() => this.activeRequests() > 0);

  // Aquí registro una nueva petición HTTP iniciada
  start(): void {
    this.activeRequests.update((count) => count + 1);
  }

  // Aquí decremento el contador cuando una petición finaliza (éxito o error)
  stop(): void {
    this.activeRequests.update((count) => Math.max(0, count - 1));
  }
}
