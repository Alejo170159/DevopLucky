/**
 * Página de perfil completo (/perfil) con mini-dashboard personal de 4 KPIs clicables,
 * avatar con subida de foto real, badge "Perfil Verificado" y 5 pestañas M3 Expressive
 * incluyendo "Mi Perfil y Seguridad" (cédula Ecuador, celular, vivienda y cambio de contraseña).
 */
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { AdoptionRequest, ContactMessage, Donation, NotificationItem } from '../../core/models/animal.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="m3-page" style="max-width:980px;">
      <!-- Encabezado del Perfil con Avatar editable -->
      <section class="m3-card" style="padding:1.75rem;margin-bottom:1.5rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1.25rem;">
        <div style="display:flex;align-items:center;gap:1.25rem;">
          <label style="position:relative;cursor:pointer;" title="Cambiar foto de perfil">
            <input type="file" (change)="onAvatarSelected($event)" accept=".jpg,.jpeg,.png,.webp" style="display:none;" />
            @if (profile.fotoUrl) {
              <img [src]="profile.fotoUrl" alt="Avatar" style="width:68px;height:68px;border-radius:9999px;object-fit:cover;border:2px solid var(--md-sys-color-primary);" />
            } @else {
              <div style="width:68px;height:68px;border-radius:9999px;background:var(--md-sys-color-primary);color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.6rem;font-weight:800;">
                {{ (profile.nombre || auth.currentUser()?.nombre || 'U').charAt(0).toUpperCase() }}
              </div>
            }
            <span class="material-symbols-outlined" style="position:absolute;bottom:-2px;right:-2px;background:var(--md-sys-color-surface);border:1px solid var(--md-sys-color-outline-variant);border-radius:9999px;padding:3px;font-size:14px;">photo_camera</span>
          </label>
          <div>
            <h1 style="font-size:1.6rem;font-weight:800;margin:0;">{{ profile.nombre || auth.currentUser()?.nombre || 'Visitante' }}</h1>
            <p style="color:var(--md-sys-color-on-surface-variant);margin:0.2rem 0;">{{ auth.currentUser()?.correo || 'Sin sesión iniciada' }}</p>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-top:0.3rem;">
              @if (auth.isLoggedIn()) {
                <span class="m3-chip m3-chip-warning">{{ auth.isAdmin() ? 'Administrador' : 'Usuario' }}</span>
              }
              @if (isVerified) {
                <span class="m3-chip m3-chip-success">✓ Perfil Verificado</span>
              }
            </div>
          </div>
        </div>
        <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">
          @if (auth.isLoggedIn()) {
            <button type="button" (click)="tab = 'datos'" class="m3-btn-outlined">Editar Perfil</button>
          }
        </div>
      </section>

      @if (!auth.isLoggedIn()) {
        <div class="m3-card" style="text-align:center;">
          <p style="margin-bottom:1rem;">Inicia sesión para ver tu perfil completo.</p>
          <a routerLink="/login" class="m3-btn-filled">Iniciar Sesión</a>
        </div>
      } @else {
        <!-- Mini-Dashboard Personal (4 tarjetas KPI clicables) -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:1rem;margin-bottom:1.5rem;">
          <div (click)="tab = 'solicitudes'" class="m3-card" style="cursor:pointer;">
            <small style="color:var(--md-sys-color-on-surface-variant);font-weight:700;">Mis Solicitudes</small>
            <div style="font-size:1.65rem;font-weight:800;color:var(--md-sys-color-primary);">{{ myRequests.length }}</div>
          </div>
          <div (click)="tab = 'aportes'" class="m3-card" style="cursor:pointer;">
            <small style="color:var(--md-sys-color-on-surface-variant);font-weight:700;">Mis Aportes</small>
            <div style="font-size:1.65rem;font-weight:800;color:var(--md-sys-color-primary);">\${{ totalDonated }}</div>
          </div>
          <div (click)="tab = 'notificaciones'" class="m3-card" style="cursor:pointer;">
            <small style="color:var(--md-sys-color-on-surface-variant);font-weight:700;">Notificaciones</small>
            <div style="font-size:1.65rem;font-weight:800;color:var(--md-sys-color-primary);">{{ unreadCount }} sin leer</div>
          </div>
          <div (click)="tab = 'mensajes'" class="m3-card" style="cursor:pointer;">
            <small style="color:var(--md-sys-color-on-surface-variant);font-weight:700;">Mensajes</small>
            <div style="font-size:1.65rem;font-weight:800;color:var(--md-sys-color-primary);">{{ myMessages.length }}</div>
          </div>
        </div>

        <!-- Pestañas -->
        <div style="display:flex;gap:0.55rem;flex-wrap:wrap;margin-bottom:1.5rem;">
          <button type="button" (click)="tab = 'notificaciones'" [class]="tab === 'notificaciones' ? 'm3-btn-filled' : 'm3-btn-tonal'">Notificaciones ({{ unreadCount }})</button>
          <button type="button" (click)="tab = 'solicitudes'" [class]="tab === 'solicitudes' ? 'm3-btn-filled' : 'm3-btn-tonal'">Mis Solicitudes ({{ myRequests.length }})</button>
          <button type="button" (click)="tab = 'aportes'" [class]="tab === 'aportes' ? 'm3-btn-filled' : 'm3-btn-tonal'">Aportes ({{ myDonations.length }})</button>
          <button type="button" (click)="tab = 'mensajes'" [class]="tab === 'mensajes' ? 'm3-btn-filled' : 'm3-btn-tonal'">Mensajes ({{ myMessages.length }})</button>
          <button type="button" (click)="tab = 'datos'" [class]="tab === 'datos' ? 'm3-btn-filled' : 'm3-btn-tonal'">Mi Perfil y Seguridad</button>
        </div>

        @if (tab === 'notificaciones') {
          <div style="display:flex;flex-direction:column;gap:0.85rem;">
            @for (n of notifications; track n.id) {
              <div class="m3-card" [style.background]="!n.leida ? 'var(--md-sys-color-secondary-container)' : 'var(--md-sys-color-surface-container-low)'" style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;flex-wrap:wrap;">
                <div style="flex:1;">
                  <strong>{{ n.titulo }}</strong>
                  <p style="font-size:0.9rem;color:var(--md-sys-color-on-surface-variant);margin:0.2rem 0 0;">{{ n.mensaje }}</p>
                </div>
                <div style="display:flex;gap:0.5rem;">
                  @if (!n.leida) {
                    <button type="button" (click)="markRead(n.id)" class="m3-btn-tonal" style="padding:0.3rem 0.75rem;font-size:0.8rem;">Marcar leída</button>
                  }
                  <button type="button" (click)="remove(n.id)" class="m3-btn-danger">Eliminar</button>
                </div>
              </div>
            }
          </div>
        }

        @if (tab === 'solicitudes') {
          <div class="m3-table-wrapper">
            <table class="m3-table">
              <thead><tr><th>Animal</th><th>Fecha</th><th>Estado</th><th>Comentario del Administrador</th></tr></thead>
              <tbody>
                @for (r of myRequests; track r.id) {
                  <tr><td style="font-weight:700;">{{ r.animalNombre }}</td><td>{{ r.fecha }}</td><td><span class="m3-chip m3-chip-warning">{{ r.estado }}</span></td><td>{{ r.comentarioAdmin || 'Sin comentario aún' }}</td></tr>
                }
              </tbody>
            </table>
          </div>
        }

        @if (tab === 'aportes') {
          <div class="m3-table-wrapper">
            <table class="m3-table">
              <thead><tr><th>Plan / Tipo</th><th>Monto</th><th>Método</th><th>Estado</th><th>Fecha</th></tr></thead>
              <tbody>
                @for (d of myDonations; track d.id) {
                  <tr><td style="font-weight:700;">{{ d.plan || d.tipo }}</td><td>\${{ d.monto }}</td><td>{{ d.metodo || 'Transferencia' }}</td><td><span class="m3-chip m3-chip-success">{{ d.estado || 'Pendiente de verificación' }}</span></td><td>{{ d.fecha }}</td></tr>
                }
              </tbody>
            </table>
          </div>
        }

        @if (tab === 'mensajes') {
          <div class="m3-table-wrapper">
            <table class="m3-table">
              <thead><tr><th>Asunto</th><th>Mensaje</th><th>Estado</th><th>Respuesta del Administrador</th></tr></thead>
              <tbody>
                @for (m of myMessages; track m.id) {
                  <tr><td style="font-weight:700;">{{ m.asunto }}</td><td>{{ m.mensaje }}</td><td><span class="m3-chip" [ngClass]="m.respondido ? 'm3-chip-success' : 'm3-chip-warning'">{{ m.respondido ? 'Respondido' : 'Pendiente' }}</span></td><td>{{ m.respuestaAdmin || 'En espera de respuesta' }}</td></tr>
                }
              </tbody>
            </table>
          </div>
        }

        @if (tab === 'datos') {
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:1.5rem;">
            <form (ngSubmit)="saveProfile()" class="m3-card" style="display:flex;flex-direction:column;gap:0.9rem;">
              <h2 style="font-weight:800;">Datos Personales</h2>
              <input type="text" [(ngModel)]="profile.nombre" name="nombre" placeholder="Nombre completo" required class="m3-input" />
              <input type="text" [(ngModel)]="profile.cedula" name="cedula" placeholder="Cédula Ecuador (10 dígitos)" maxlength="10" class="m3-input" />
              <input type="text" [(ngModel)]="profile.telefono" name="telefono" placeholder="Celular (09xxxxxxxx)" maxlength="10" class="m3-input" />
              <input type="text" [(ngModel)]="profile.sector" name="sector" placeholder="Ciudad / Sector en Quito" class="m3-input" />
              <input type="text" [(ngModel)]="profile.direccion" name="direccion" placeholder="Dirección de referencia" class="m3-input" />
              <select [(ngModel)]="profile.tipoVivienda" name="tipoVivienda" class="m3-input">
                <option value="Casa con patio">Casa con patio</option>
                <option value="Departamento">Departamento</option>
                <option value="Otra">Otra</option>
              </select>
              <button type="submit" class="m3-btn-filled">Guardar Cambios</button>
            </form>

            <form (ngSubmit)="savePassword()" class="m3-card" style="display:flex;flex-direction:column;gap:0.9rem;">
              <h2 style="font-weight:800;">Seguridad de la Cuenta</h2>
              <input type="password" [(ngModel)]="currentPassword" name="currentPassword" placeholder="Contraseña actual" required class="m3-input" />
              <input type="password" [(ngModel)]="newPassword" name="newPassword" placeholder="Nueva contraseña (mín. 8 caracteres)" required class="m3-input" />
              <input type="password" [(ngModel)]="confirmPassword" name="confirmPassword" placeholder="Confirmar nueva contraseña" required class="m3-input" />
              <button type="submit" class="m3-btn-tonal">Cambiar Contraseña</button>
            </form>
          </div>
        }
      }

      @if (toastMessage) {
        <div style="position:fixed;bottom:24px;right:24px;background:#231915;color:#fff;padding:0.85rem 1.5rem;border-radius:9999px;z-index:300;font-weight:600;">
          {{ toastMessage }}
        </div>
      }
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/profile/profile.component.ts
export class ProfileComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);

  tab: 'notificaciones' | 'solicitudes' | 'aportes' | 'mensajes' | 'datos' = 'notificaciones';
  notifications: NotificationItem[] = [];
  myRequests: AdoptionRequest[] = [];
  myDonations: Donation[] = [];
  myMessages: ContactMessage[] = [];
  profile = { nombre: '', cedula: '', telefono: '', sector: '', direccion: '', tipoVivienda: 'Casa con patio', fotoUrl: '' };
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  toastMessage = '';

  ngOnInit(): void {
    const email = this.auth.currentUser()?.correo?.toLowerCase();
    if (!email) return;
    this.loadNotifications();
    this.api.getProfile(email).subscribe((p) => (this.profile = { ...this.profile, ...(p as Record<string, string>) }));
    this.api.getAdoptions().subscribe((all) => (this.myRequests = all.filter((r) => r.correo.toLowerCase() === email)));
    this.api.getDonations().subscribe((all) => (this.myDonations = all.filter((d) => d.correo.toLowerCase() === email)));
    this.api.getContactMessages().subscribe((all) => (this.myMessages = all.filter((m) => m.correo.toLowerCase() === email)));
  }

  get isVerified(): boolean {
    return /^\d{10}$/.test(this.profile['cedula'] || '') && /^09\d{8}$/.test(this.profile['telefono'] || '');
  }

  get totalDonated(): number {
    return this.myDonations.reduce((s, d) => s + Number(d.monto), 0);
  }

  get unreadCount(): number {
    return this.notifications.filter((n) => !n.leida).length;
  }

  loadNotifications(): void {
    const email = this.auth.currentUser()?.correo;
    if (!email) return;
    this.api.getMyNotifications(email).subscribe((list) => (this.notifications = list));
  }

  onAvatarSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    const email = this.auth.currentUser()?.correo;
    if (!file || !email) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      this.profile['fotoUrl'] = dataUrl;
      this.api.updateProfile({ correo: email, fotoUrl: dataUrl }).subscribe(() => this.showToast('Foto de perfil guardada'));
    };
    reader.readAsDataURL(file);
  }

  saveProfile(): void {
    const email = this.auth.currentUser()?.correo;
    if (!email) return;
    if (this.profile.cedula && !this.isValidCedula(this.profile.cedula)) {
      this.showToast('La cédula ecuatoriana ingresada no es válida');
      return;
    }
    this.api.updateProfile({ ...this.profile, correo: email }).subscribe({
      next: () => this.showToast('Perfil actualizado en PostgreSQL'),
      error: (err) => this.showToast(err?.error?.message || 'Error al guardar perfil'),
    });
  }

  private isValidCedula(cedula: string): boolean {
    if (!/^\d{10}$/.test(cedula) || /^(\d)\1{9}$/.test(cedula)) return false;
    const prov = Number(cedula.slice(0, 2));
    if ((prov < 1 || prov > 24) && prov !== 30) return false;
    if (Number(cedula[2]) >= 6) return false;
    const coef = [2, 1, 2, 1, 2, 1, 2, 1, 2];
    let suma = 0;
    for (let i = 0; i < 9; i++) {
      let v = Number(cedula[i]) * coef[i];
      if (v >= 10) v -= 9;
      suma += v;
    }
    return ((Math.ceil(suma / 10) * 10 - suma) % 10) === Number(cedula[9]);
  }

  savePassword(): void {
    const email = this.auth.currentUser()?.correo;
    if (!email) return;
    if (this.newPassword !== this.confirmPassword) {
      this.showToast('Las contraseñas nuevas no coinciden');
      return;
    }
    this.api.changePassword({ correo: email, currentPassword: this.currentPassword, newPassword: this.newPassword }).subscribe({
      next: (res) => {
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.showToast(res.message);
      },
      error: (err) => this.showToast(err?.error?.message || 'Error al cambiar contraseña'),
    });
  }

  markRead(id: number): void {
    const email = this.auth.currentUser()?.correo;
    if (!email) return;
    this.api.markNotificationRead(id, email).subscribe(() => this.loadNotifications());
  }

  remove(id: number): void {
    const email = this.auth.currentUser()?.correo;
    if (!email) return;
    this.api.deleteNotification(id, email).subscribe(() => this.loadNotifications());
  }

  private showToast(msg: string): void {
    this.toastMessage = msg;
    setTimeout(() => (this.toastMessage = ''), 3000);
  }
}
