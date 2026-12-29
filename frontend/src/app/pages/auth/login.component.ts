/**
 * Página de inicio de sesión con Material Design 3 Expressive.
 * Conecta con POST /api/auth/login en NestJS, guarda la sesión en AuthService
 * y muestra mensajes claros de éxito o error.
 */
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="m3-page" style="max-width:460px;">
      <section class="m3-card" style="padding:2.25rem;">
        <h1 style="font-size:1.85rem;font-weight:800;margin-bottom:0.5rem;">Iniciar Sesión</h1>
        <p style="color:var(--md-sys-color-on-surface-variant);margin-bottom:1.5rem;">
          Accede a tu cuenta de Fundación Lucky.
        </p>

        <form (ngSubmit)="onLogin()" style="display:flex;flex-direction:column;gap:1.1rem;">
          <input type="email" [(ngModel)]="correo" name="correo" placeholder="Correo electrónico" required class="m3-input" />
          <input type="password" [(ngModel)]="password" name="password" placeholder="Contraseña" required class="m3-input" />
          <button type="submit" [disabled]="loading" class="m3-btn-filled" style="width:100%;">
            {{ loading ? 'Ingresando...' : 'Ingresar' }}
          </button>
        </form>

        @if (message) {
          <p class="m3-chip m3-chip-success" style="margin-top:1rem;">{{ message }}</p>
        }
        @if (errorMessage) {
          <p class="m3-chip m3-chip-warning" style="margin-top:1rem;background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container);">
            {{ errorMessage }}
          </p>
        }

        <p style="margin-top:1.5rem;font-size:0.92rem;text-align:center;">
          ¿No tienes cuenta? <a routerLink="/registro" class="m3-link">Regístrate aquí</a>
        </p>
      </section>
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/auth/login.component.ts
export class LoginComponent {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  correo = '';
  password = '';
  loading = false;
  message = '';
  errorMessage = '';

  onLogin(): void {
    this.message = '';
    this.errorMessage = '';

    if (!this.correo.trim() || !this.password.trim()) {
      this.errorMessage = 'Por favor ingresa tu correo y contraseña.';
      return;
    }

    this.loading = true;
    this.api.login(this.correo, this.password).subscribe({
      next: (res) => {
        this.loading = false;
        this.auth.setSession(res);
        this.message = res.message;
        const target = res.user.rol === 'admin' ? '/admin' : '/perfil';
        setTimeout(() => this.router.navigate([target]), 600);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage =
          err?.error?.message || 'Error al conectar con el servidor. Verifica tus credenciales.';
      },
    });
  }
}
