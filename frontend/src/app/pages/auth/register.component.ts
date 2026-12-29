/**
 * Página de registro de usuario con Material Design 3.
 * Conecta con POST /api/auth/register en NestJS.
 */
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="m3-page" style="max-width:460px;">
      <section class="m3-card" style="padding:2.25rem;">
        <h1 style="font-size:1.85rem;font-weight:800;margin-bottom:0.5rem;">Crear Cuenta</h1>
        <p style="color:var(--md-sys-color-on-surface-variant);margin-bottom:1.5rem;">
          Únete a la comunidad de Fundación Lucky.
        </p>

        <form (ngSubmit)="onRegister()" style="display:flex;flex-direction:column;gap:1.1rem;">
          <input type="text" [(ngModel)]="nombre" name="nombre" placeholder="Nombre completo" required class="m3-input" />
          <input type="email" [(ngModel)]="correo" name="correo" placeholder="Correo electrónico" required class="m3-input" />
          <input type="password" [(ngModel)]="password" name="password" placeholder="Contraseña" required class="m3-input" />
          <button type="submit" class="m3-btn-filled" style="width:100%;">Registrarse</button>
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
          ¿Ya tienes cuenta? <a routerLink="/login" class="m3-link">Inicia sesión</a>
        </p>
      </section>
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/auth/register.component.ts
export class RegisterComponent {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  nombre = '';
  correo = '';
  password = '';
  message = '';
  errorMessage = '';

  onRegister(): void {
    this.message = '';
    this.errorMessage = '';
    if (!this.nombre.trim() || !this.correo.includes('@') || this.password.trim().length < 4) {
      this.errorMessage = 'Por favor completa: Nombre, Correo válido y Contraseña (mínimo 4 caracteres).';
      return;
    }
    this.api.register(this.nombre, this.correo, this.password).subscribe({
      next: (res) => {
        this.auth.setSession(res);
        this.message = res.message;
        setTimeout(() => this.router.navigate(['/perfil']), 800);
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Error al registrar usuario.';
      },
    });
  }
}
