/**
 * Página de Contacto (/contacto) en 2 columnas equilibradas para PC (M3 Expressive).
 * Columna izquierda: formulario "Envíanos un Mensaje" con validaciones claras, conectado a POST /api/contact (PostgreSQL).
 * Columna derecha: tarjeta de información (foto, horario, teléfono, correo, ciudad) y minimapa de Quito.
 * Solo para rol 'admin', habilita el botón "Editar Información" con modal M3 Expressive.
 */
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { QuitoMapComponent } from '../../shared/components/quito-map/quito-map.component';
import { M3TimePickerComponent } from '../../shared/components/m3-timepicker/m3-timepicker.component';
import { SiteConfig } from '../../core/models/animal.model';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, QuitoMapComponent, M3TimePickerComponent],
  template: `
    <div class="m3-page">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;margin-bottom:2rem;">
        <div>
          <h1 style="margin-bottom:0.25rem;">Contacto y Visitas</h1>
          <p style="color:var(--md-sys-color-on-surface-variant);">Visítanos en nuestra sede de Quito o envíanos un mensaje.</p>
        </div>
        @if (auth.isAdmin()) {
          <button type="button" (click)="showModal = true" class="m3-btn-filled">Editar Información</button>
        }
      </div>

      <!-- Layout en 2 columnas equilibradas para PC -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:1.75rem;align-items:start;">
        <!-- Columna izquierda: Formulario "Envíanos un Mensaje" -->
        <section class="m3-card" style="padding:2rem;">
          <h2 style="font-size:1.4rem;font-weight:800;margin-bottom:1.25rem;">Envíanos un Mensaje</h2>
          <form (ngSubmit)="sendMessage()" style="display:flex;flex-direction:column;gap:1rem;">
            <input type="text" [(ngModel)]="nombre" name="nombre" placeholder="Tu nombre" [style.border-color]="submitted && !nombre.trim() ? '#ba1a1a' : ''" class="m3-input" />
            <input type="email" [(ngModel)]="correo" name="correo" placeholder="Tu correo" [style.border-color]="submitted && !correo.includes('@') ? '#ba1a1a' : ''" class="m3-input" />
            <input type="text" [(ngModel)]="asunto" name="asunto" placeholder="Asunto" [style.border-color]="submitted && !asunto.trim() ? '#ba1a1a' : ''" class="m3-input" />
            <textarea [(ngModel)]="mensaje" name="mensaje" rows="4" placeholder="Escribe tu mensaje..." [style.border-color]="submitted && !mensaje.trim() ? '#ba1a1a' : ''" class="m3-textarea" style="min-height:110px;border-radius:18px;"></textarea>
            <button type="submit" [disabled]="sending" class="m3-btn-filled" style="width:100%;">
              {{ sending ? 'Enviando...' : 'Enviar Mensaje' }}
            </button>
          </form>

          @if (formError) {
            <p class="m3-chip m3-chip-warning" style="margin-top:1rem;background:var(--md-sys-color-error-container);color:var(--md-sys-color-on-error-container);">
              {{ formError }}
            </p>
          }
          @if (toastMessage) {
            <p class="m3-chip m3-chip-success" style="margin-top:1rem;">{{ toastMessage }}</p>
          }
        </section>

        <!-- Columna derecha: Tarjeta de Información + Minimapa de Quito -->
        <div style="display:flex;flex-direction:column;gap:1.25rem;">
          <section class="m3-card" style="padding:0;overflow:hidden;">
            <img
              [src]="siteConfig?.contactBannerUrl || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80'"
              alt="Refugio Fundación Lucky"
              style="width:100%;height:200px;object-fit:cover;"
            />
            <div style="padding:1.35rem;display:grid;grid-template-columns:1fr 1fr;gap:0.85rem;font-size:0.92rem;">
              <div><strong style="color:var(--md-sys-color-primary);">Horario:</strong><br />{{ siteConfig?.contactSchedule || 'Lun - Sáb, 09:00 - 17:00' }}</div>
              <div><strong style="color:var(--md-sys-color-primary);">Teléfono:</strong><br />{{ siteConfig?.contactPhone || '+593 99 123 4567' }}</div>
              <div><strong style="color:var(--md-sys-color-primary);">Correo:</strong><br />{{ siteConfig?.contactEmail || 'contacto@fundacionlucky.org' }}</div>
              <div><strong style="color:var(--md-sys-color-primary);">Ciudad:</strong><br />{{ siteConfig?.contactCity || 'Quito, Ecuador' }}</div>
            </div>
          </section>

          <app-quito-map></app-quito-map>
        </div>
      </div>

      <!-- Modal M3 Expressive para editar información de contacto (solo admin) -->
      @if (showModal && siteConfig) {
        <div style="position:fixed;inset:0;background:rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;z-index:250;padding:1rem;">
          <form (ngSubmit)="saveContactConfig()" class="m3-card" style="max-width:500px;width:100%;display:flex;flex-direction:column;gap:0.9rem;">
            <h2 style="font-weight:800;">Editar Información de Contacto</h2>
            <div>
              <small style="font-weight:700;color:var(--md-sys-color-on-surface-variant);">Días de atención:</small>
              <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-top:0.4rem;">
                @for (day of weekDays; track day) {
                  <button type="button" (click)="toggleDay(day)" [class]="selectedDays.includes(day) ? 'm3-btn-filled' : 'm3-btn-tonal'" style="padding:0.35rem 0.75rem;font-size:0.8rem;">
                    {{ day }}
                  </button>
                }
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
              <div>
                <small style="font-weight:700;color:var(--md-sys-color-on-surface-variant);">Apertura:</small>
                <app-m3-timepicker [(value)]="openTime"></app-m3-timepicker>
              </div>
              <div>
                <small style="font-weight:700;color:var(--md-sys-color-on-surface-variant);">Cierre:</small>
                <app-m3-timepicker [(value)]="closeTime"></app-m3-timepicker>
              </div>
            </div>
            <input type="text" [(ngModel)]="siteConfig.contactPhone" name="contactPhone" placeholder="Teléfono / WhatsApp" required class="m3-input" />
            <input type="email" [(ngModel)]="siteConfig.contactEmail" name="contactEmail" placeholder="Correo electrónico" required class="m3-input" />
            <input type="text" [(ngModel)]="siteConfig.contactCity" name="contactCity" placeholder="Ciudad / Dirección" required class="m3-input" />
            <label style="border:2px dashed var(--md-sys-color-outline);border-radius:16px;padding:0.85rem;text-align:center;cursor:pointer;">
              <input type="file" (change)="onBannerSelected($event)" accept="image/*" style="display:none;" />
              <span style="font-weight:600;color:var(--md-sys-color-primary);">Cambiar imagen del banner</span>
            </label>
            <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
              <button type="button" (click)="showModal = false" class="m3-btn-tonal">Cancelar</button>
              <button type="submit" [disabled]="uploading" class="m3-btn-filled">{{ uploading ? 'Subiendo...' : 'Guardar' }}</button>
            </div>
          </form>
        </div>
      }
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/contact/contact.component.ts
export class ContactComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);

  nombre = '';
  correo = '';
  asunto = '';
  mensaje = '';
  submitted = false;
  sending = false;
  formError = '';
  toastMessage = '';

  siteConfig: SiteConfig | null = null;
  showModal = false;
  uploading = false;
  readonly weekDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  selectedDays: string[] = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  openTime = '09:00';
  closeTime = '17:00';

  ngOnInit(): void {
    this.api.getSiteConfig().subscribe((cfg) => (this.siteConfig = cfg));
  }

  toggleDay(day: string): void {
    if (this.selectedDays.includes(day)) {
      if (this.selectedDays.length > 1) this.selectedDays = this.selectedDays.filter((d) => d !== day);
    } else {
      this.selectedDays = this.weekDays.filter((d) => this.selectedDays.includes(d) || d === day);
    }
  }

  get formattedSchedule(): string {
    const daysLabel =
      this.selectedDays.length > 1
        ? `${this.selectedDays[0]} - ${this.selectedDays[this.selectedDays.length - 1]}`
        : this.selectedDays[0];
    return `${daysLabel}, ${this.openTime} - ${this.closeTime}`;
  }

  onBannerSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file || !this.siteConfig) return;
    this.uploading = true;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      this.api.uploadImage(file.name, dataUrl).subscribe({
        next: (res) => {
          if (this.siteConfig) this.siteConfig.contactBannerUrl = res.url;
          this.uploading = false;
        },
        error: () => {
          if (this.siteConfig) this.siteConfig.contactBannerUrl = dataUrl;
          this.uploading = false;
        },
      });
    };
    reader.readAsDataURL(file);
  }

  saveContactConfig(): void {
    if (!this.siteConfig) return;
    this.siteConfig.contactSchedule = this.formattedSchedule;
    this.api.updateSiteConfig(this.siteConfig).subscribe(() => {
      this.showModal = false;
      this.toastMessage = 'Información de contacto guardada en PostgreSQL';
      setTimeout(() => (this.toastMessage = ''), 3000);
    });
  }

  sendMessage(): void {
    this.submitted = true;
    this.formError = '';
    this.toastMessage = '';
    if (!this.nombre.trim() || !this.correo.includes('@') || !this.asunto.trim() || !this.mensaje.trim()) {
      this.formError = 'Por favor completa: Nombre, Correo válido, Asunto y Mensaje.';
      return;
    }
    this.sending = true;
    this.api
      .sendContactMessage({
        nombre: this.nombre,
        correo: this.correo,
        asunto: this.asunto,
        mensaje: this.mensaje,
      })
      .subscribe({
        next: () => {
          this.sending = false;
          this.submitted = false;
          this.toastMessage = '¡Mensaje enviado! Gracias por escribirnos.';
          this.nombre = '';
          this.correo = '';
          this.asunto = '';
          this.mensaje = '';
          setTimeout(() => (this.toastMessage = ''), 3500);
        },
        error: () => {
          this.sending = false;
          this.formError = 'Error al enviar el mensaje al servidor.';
        },
      });
  }
}
