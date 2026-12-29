/**
 * Componente de barra superior fija (Sticky Desktop Navbar) en una sola fila horizontal.
 * Incluye la campana global de notificaciones para cualquier usuario con sesión iniciada,
 * el botón de Modo Claro/Oscuro (Sol/Luna), Cerrar Sesión y Donar.
 */
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ApiService } from '../../../core/services/api.service';
import { NotificationItem } from '../../../core/models/animal.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="m3-desktop-navbar">
      <a routerLink="/" class="m3-brand-link">
        <img src="assets/logo.png" alt="Logo Fundación Lucky" class="m3-brand-logo" />
        <span class="m3-brand-title" style="font-size:1.05rem;">Fundación Lucky</span>
      </a>

      <nav class="m3-desktop-nav" aria-label="Navegación principal">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" class="m3-desktop-nav-link">
          <span class="material-symbols-outlined m3-nav-icon m3-icon-home">home</span><span>Inicio</span>
        </a>
        <a routerLink="/catalogo" routerLinkActive="active" class="m3-desktop-nav-link">
          <span class="material-symbols-outlined m3-nav-icon m3-icon-pets">pets</span><span>Animales</span>
        </a>
        <a routerLink="/apadrinamiento" routerLinkActive="active" class="m3-desktop-nav-link">
          <span class="material-symbols-outlined m3-nav-icon m3-icon-heart">favorite</span><span>Apadrinar</span>
        </a>
        <a routerLink="/anuncios" routerLinkActive="active" class="m3-desktop-nav-link">
          <span class="material-symbols-outlined m3-nav-icon">campaign</span><span>Anuncios</span>
        </a>
        <a routerLink="/blog" routerLinkActive="active" class="m3-desktop-nav-link">
          <span class="material-symbols-outlined m3-nav-icon m3-icon-blog">article</span><span>Blog</span>
        </a>
        <a routerLink="/contacto" routerLinkActive="active" class="m3-desktop-nav-link">
          <span class="material-symbols-outlined m3-nav-icon">mail</span><span>Contacto</span>
        </a>
        <a routerLink="/perfil" routerLinkActive="active" class="m3-desktop-nav-link">
          <span class="material-symbols-outlined m3-nav-icon m3-icon-profile">person</span><span>Perfil</span>
        </a>
        @if (auth.isAdmin()) {
          <a routerLink="/admin" routerLinkActive="active" class="m3-desktop-nav-link">
            <span class="material-symbols-outlined m3-nav-icon">admin_panel_settings</span><span>Admin</span>
          </a>
        }
      </nav>

      <div class="m3-header-actions" style="flex-wrap:nowrap;gap:0.45rem;position:relative;">
        @if (auth.isLoggedIn()) {
          <button
            type="button"
            (click)="toggleBell()"
            class="m3-btn-tonal"
            style="position:relative;overflow:visible !important;padding:0.45rem 0.65rem;"
            aria-label="Notificaciones"
          >
            <span class="material-symbols-outlined" style="font-size:19px;">notifications</span>
            @if (unreadCount > 0) {
              <span style="position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;border:2px solid var(--md-sys-color-surface);background:var(--md-sys-color-primary);color:#fff;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;">
                {{ unreadCount > 9 ? '9+' : unreadCount }}
              </span>
            }
          </button>
        }

        <button type="button" (click)="toggleTheme()" class="m3-btn-tonal" style="padding:0.45rem 0.65rem;" aria-label="Cambiar tema">
          <span class="material-symbols-outlined" style="font-size:19px;">{{ isDark ? 'light_mode' : 'dark_mode' }}</span>
        </button>

        @if (auth.isLoggedIn()) {
          <button type="button" (click)="auth.logout()" class="m3-btn-tonal" style="padding:0.45rem 0.85rem;font-size:0.84rem;">Salir</button>
        } @else {
          <a routerLink="/login" class="m3-btn-tonal" style="padding:0.45rem 0.85rem;font-size:0.84rem;">Ingresar</a>
        }

        <a routerLink="/donaciones" class="m3-btn-filled" style="padding:0.45rem 0.95rem;font-size:0.84rem;">
          <span class="material-symbols-outlined" style="font-size:17px;">volunteer_activism</span><span>Donar</span>
        </a>

        @if (bellOpen && auth.isLoggedIn()) {
          <div class="m3-card" style="position:absolute;top:48px;right:0;width:310px;z-index:250;box-shadow:0 12px 32px rgba(0,0,0,0.2);white-space:normal;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">
              <strong>Mis Notificaciones</strong>
              <button type="button" (click)="markAllRead()" style="background:none;border:none;color:var(--md-sys-color-primary);font-size:0.78rem;font-weight:700;cursor:pointer;">
                Marcar leídas
              </button>
            </div>
            @if (notifications.length === 0) {
              <p style="font-size:0.85rem;color:var(--md-sys-color-on-surface-variant);">No tienes notificaciones.</p>
            } @else {
              <div style="display:flex;flex-direction:column;gap:0.5rem;max-height:220px;overflow-y:auto;margin-bottom:0.75rem;">
                @for (n of notifications.slice(0, 4); track n.id) {
                  <div style="padding:0.55rem;border-radius:12px;background:var(--md-sys-color-surface-container);font-size:0.82rem;">
                    <div style="display:flex;align-items:center;gap:6px;font-weight:700;">
                      @if (!n.leida) {
                        <span style="width:8px;height:8px;border-radius:9999px;background:var(--md-sys-color-primary);display:inline-block;"></span>
                      }
                      <span>{{ n.titulo }}</span>
                    </div>
                  </div>
                }
              </div>
            }
            <a routerLink="/perfil" (click)="bellOpen = false" class="m3-btn-tonal" style="width:100%;font-size:0.82rem;">
              Ver todas en mi Perfil
            </a>
          </div>
        }
      </div>
    </header>
  `,
})
// Aquí defino la clase principal de frontend/src/app/shared/components/header/header.component.ts
export class HeaderComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);

  isDark = localStorage.getItem('lucky_theme') === 'dark';
  bellOpen = false;
  notifications: NotificationItem[] = [];

  constructor() {
    if (this.isDark) document.body.classList.add('dark-theme');
  }

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    const email = this.auth.currentUser()?.correo;
    if (!email) return;
    this.api.getMyNotifications(email).subscribe((list) => (this.notifications = list));
  }

  toggleBell(): void {
    this.bellOpen = !this.bellOpen;
    if (this.bellOpen) this.loadNotifications();
  }

  markAllRead(): void {
    const email = this.auth.currentUser()?.correo;
    if (!email) return;
    this.api.markAllNotificationsRead(email).subscribe(() => this.loadNotifications());
  }

  get unreadCount(): number {
    return this.notifications.filter((n) => !n.leida).length;
  }

  toggleTheme(): void {
    this.isDark = !this.isDark;
    document.body.classList.toggle('dark-theme', this.isDark);
    localStorage.setItem('lucky_theme', this.isDark ? 'dark' : 'light');
  }
}
