/**
 * Servicio de autenticación y gestión de sesión en Angular.
 * Controla el usuario autenticado, su rol ('admin' o 'usuario') y el cierre de sesión.
 */
// Aquí importo Injectable y signal desde el núcleo de Angular para estado reactivo
import { Injectable, signal } from '@angular/core';
// Aquí importo Router para redirigir al usuario al cerrar sesión
import { Router } from '@angular/router';
// Aquí importo la interfaz AuthResponse desde los modelos compartidos
import { AuthResponse } from '../models/animal.model';

// Aquí defino el servicio como singleton disponible en toda la aplicación
@Injectable({
  // Se registra en el inyector raíz de Angular
  providedIn: 'root',
// Cierre de la configuración del decorador Injectable
})
// Aquí exporto la clase AuthService
export class AuthService {
  // Clave usada en localStorage para persistir la sesión del usuario
  private readonly storageKey = 'lucky_user_session';
  // Señal reactiva que almacena el usuario actual o null si no hay sesión
  readonly currentUser = signal<AuthResponse['user'] | null>(this.loadStoredUser());

  // Aquí inyecto Router en el constructor para manejar redirecciones
  constructor(private readonly router: Router) {}

  /**
   * Lee la sesión guardada en localStorage al iniciar la aplicación.
   */
  private loadStoredUser(): AuthResponse['user'] | null {
    // Aquí obtengo el JSON guardado en localStorage
    const raw = localStorage.getItem(this.storageKey);
    // Si no existe sesión guardada, retorna null
    if (!raw) return null;
    // Intenta parsear el JSON de forma segura
    try {
      // Convierte la cadena JSON en objeto de usuario
      return JSON.parse(raw) as AuthResponse['user'];
    // Si el JSON está corrupto, retorna null
    } catch {
      return null;
    // Cierre del bloque try-catch
    }
  // Cierre de loadStoredUser
  }

  /**
   * Guarda la sesión del usuario autenticado y actualiza la señal reactiva.
   */
  setSession(response: AuthResponse): void {
    // Aquí guardo el objeto usuario en localStorage
    localStorage.setItem(this.storageKey, JSON.stringify(response.user));
    // Aquí actualizo la señal reactiva para que el navbar reaccione al instante
    this.currentUser.set(response.user);
  // Cierre de setSession
  }

  /**
   * Cierra la sesión actual, limpia localStorage y redirige al login.
   */
  logout(): void {
    // Aquí elimino la sesión almacenada en localStorage
    localStorage.removeItem(this.storageKey);
    // Limpia la señal reactiva (el botón Admin desaparece de inmediato)
    this.currentUser.set(null);
    // Redirige a la pantalla de inicio de sesión
    this.router.navigate(['/login']);
  // Cierre de logout
  }

  /**
   * Retorna true si existe un usuario con sesión iniciada.
   */
  isLoggedIn(): boolean {
    // Verifica que currentUser tenga un valor distinto de null
    return this.currentUser() !== null;
  // Cierre de isLoggedIn
  }

  /**
   * Retorna true únicamente si el usuario autenticado tiene rol 'admin'.
   */
  isAdmin(): boolean {
    // Comprueba estrictamente que el rol del usuario sea 'admin'
    return this.currentUser()?.rol === 'admin';
  // Cierre de isAdmin
  }
// Cierre de AuthService
}
