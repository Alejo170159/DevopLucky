/**
 * Página de Anuncios del Refugio (/anuncios) con Material Design 3 Expressive.
 * Carga los anuncios desde PostgreSQL (/api/site-config) y, si el usuario es admin,
 * permite agregar y eliminar anuncios en vivo con subida de imagen, calendario y reloj.
 */
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { SiteConfig } from '../../core/models/animal.model';
import { QuitoLocationInputComponent } from '../../shared/components/quito-location-input/quito-location-input.component';
import { M3DatePickerComponent } from '../../shared/components/m3-datepicker/m3-datepicker.component';
import { M3TimePickerComponent } from '../../shared/components/m3-timepicker/m3-timepicker.component';
import { QuitoMapComponent } from '../../shared/components/quito-map/quito-map.component';

interface Announcement {
  id: number;
  titulo: string;
  categoria: string;
  fecha: string;
  hora?: string;
  ubicacion: string;
  descripcion: string;
  imagen?: string;
}

@Component({
  selector: 'app-announcements',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, QuitoLocationInputComponent, M3DatePickerComponent, M3TimePickerComponent, QuitoMapComponent],
  template: `
    <div class="m3-page">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;margin-bottom:1.5rem;">
        <div>
          <h1 style="margin-bottom:0.25rem;">Anuncios y Jornadas</h1>
          <p style="color:var(--md-sys-color-on-surface-variant);">
            Entérate de nuestras campañas activas, ferias de adopción y necesidades urgentes.
          </p>
        </div>
        @if (auth.isAdmin()) {
          <button type="button" (click)="openCreateModal()" class="m3-btn-filled">+ Agregar Anuncio</button>
        }
      </div>

      <!-- Aquí muestro tarjetas fantasma (skeletons) mientras llegan los anuncios desde PostgreSQL -->
      @if (loadingList) {
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:1.5rem;margin-bottom:2rem;">
          @for (sk of [1, 2, 3]; track sk) {
            <div class="m3-card" style="padding:0;overflow:hidden;">
              <div class="m3-skeleton" style="height:180px;border-radius:0;"></div>
              <div style="padding:1.25rem;display:flex;flex-direction:column;gap:0.75rem;">
                <div class="m3-skeleton" style="width:90px;height:24px;border-radius:9999px;"></div>
                <div class="m3-skeleton" style="width:75%;height:22px;"></div>
                <div class="m3-skeleton" style="width:100%;height:14px;"></div>
                <div class="m3-skeleton" style="width:60%;height:14px;"></div>
              </div>
            </div>
          }
        </div>
      } @else if (loadError) {
        <div class="m3-card" style="text-align:center;padding:2rem;margin-bottom:2rem;">
          <p style="font-weight:700;margin-bottom:0.5rem;">La conexión tardó más de lo esperado</p>
          <p style="color:var(--md-sys-color-on-surface-variant);margin-bottom:1rem;">No pudimos cargar los anuncios en este momento. Intenta nuevamente.</p>
          <button type="button" (click)="loadAnnouncements()" class="m3-btn-filled">Reintentar</button>
        </div>
      }

      <!-- Aquí presento el banner/carrusel destacado de anuncios con estética M3 Expressive y controles flotantes -->
      @if (filteredAnnouncements.length > 0) {
        <section
          class="m3-card m3-banner-shell"
          (mouseenter)="pauseCarousel()"
          (mouseleave)="resumeCarousel()"
          style="padding:0;overflow:hidden;margin-bottom:2rem;position:relative;border-radius:28px;"
        >
          <div class="m3-banner-media" style="position:relative;min-height:320px;height:clamp(280px, 36vw, 380px);overflow:hidden;">
            <img
              [src]="activeAnnouncement.imagen || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1200&q=80'"
              [alt]="activeAnnouncement.titulo"
              class="m3-photo-kenburns"
              style="width:100%;height:100%;object-fit:cover;object-position:center 25%;transition:opacity 450ms cubic-bezier(0.22, 1, 0.36, 1);"
            />
            <!-- Aplico un degradado suave concentrado en la parte inferior izquierda para garantizar contraste sin oscurecer toda la foto -->
            <div style="position:absolute;inset:0;background:linear-gradient(15deg, rgba(18,14,11,0.88) 0%, rgba(18,14,11,0.46) 46%, transparent 78%);pointer-events:none;"></div>

            <!-- Contenido jerárquico en la parte inferior izquierda: chip translúcido, título, fecha humana + ubicación corta y botón con ícono animado -->
            <div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;padding:clamp(1.25rem, 3vw, 2.25rem);padding-bottom:clamp(2.5rem, 4vw, 3rem);color:#fff;max-width:720px;">
              <span style="display:inline-flex;align-items:center;gap:0.4rem;padding:0.32rem 0.85rem;border-radius:9999px;background:rgba(255,255,255,0.18);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.28);font-size:0.78rem;font-weight:700;letter-spacing:0.03em;text-transform:uppercase;margin-bottom:0.65rem;">
                <span style="width:7px;height:7px;border-radius:50%;background:var(--md-sys-color-primary);"></span>
                {{ activeAnnouncement.categoria || 'Jornada / Evento' }}
              </span>

              <h2 style="font-size:clamp(1.45rem, 2.8vw, 2.15rem);font-weight:800;line-height:1.15;margin:0 0 0.45rem;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,0.35);">
                {{ activeAnnouncement.titulo }}
              </h2>

              <p style="font-size:0.94rem;opacity:0.92;margin:0 0 1rem;display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem;color:#f7f2ec;">
                <span style="font-weight:600;">{{ formatHumanDate(activeAnnouncement.fecha) }}</span>
                <span style="opacity:0.65;">·</span>
                <span>{{ formatShortLocation(activeAnnouncement.ubicacion) }}</span>
              </p>

              <button
                type="button"
                (click)="openDetailModal(activeAnnouncement)"
                class="m3-banner-cta"
                style="display:inline-flex;align-items:center;gap:0.5rem;padding:0.6rem 1.25rem;border-radius:9999px;border:none;background:var(--md-sys-color-primary);color:#fff;font-weight:700;font-size:0.9rem;cursor:pointer;box-shadow:0 6px 18px rgba(234,88,12,0.35);transition:transform 260ms cubic-bezier(0.22, 1, 0.36, 1), background-color 220ms ease;"
              >
                <span>Ver evento</span>
                <svg class="m3-banner-cta-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="transition:transform 280ms cubic-bezier(0.22, 1, 0.36, 1);">
                  <path d="M5 12h14"></path>
                  <path d="m12 5 7 7-7 7"></path>
                </svg>
              </button>
            </div>

            <!-- Botones de navegación flotantes con glassmorphism sobre el banner -->
            @if (filteredAnnouncements.length > 1) {
              <button
                type="button"
                aria-label="Anuncio anterior"
                (click)="prevSlide()"
                style="position:absolute;top:50%;left:1rem;transform:translateY(-50%);width:42px;height:42px;border-radius:9999px;border:1px solid rgba(255,255,255,0.28);background:rgba(20,16,13,0.45);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;font-size:1.35rem;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform 220ms cubic-bezier(0.22, 1, 0.36, 1), background-color 220ms ease;"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Siguiente anuncio"
                (click)="nextSlide()"
                style="position:absolute;top:50%;right:1rem;transform:translateY(-50%);width:42px;height:42px;border-radius:9999px;border:1px solid rgba(255,255,255,0.28);background:rgba(20,16,13,0.45);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;font-size:1.35rem;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform 220ms cubic-bezier(0.22, 1, 0.36, 1), background-color 220ms ease;"
              >
                ›
              </button>
            }

            <!-- Indicadores en píldora flotantes con barra de progreso animada en la parte inferior -->
            @if (filteredAnnouncements.length > 1) {
              <div style="position:absolute;bottom:0.9rem;right:1.25rem;display:flex;align-items:center;gap:0.45rem;padding:0.4rem 0.7rem;border-radius:9999px;background:rgba(20,16,13,0.42);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.2);">
                @for (item of filteredAnnouncements; track item.id; let idx = $index) {
                  <button
                    type="button"
                    [attr.aria-label]="'Ir al anuncio ' + (idx + 1)"
                    (click)="carouselIdx = idx"
                    [style.width]="(carouselIdx % filteredAnnouncements.length) === idx ? '28px' : '8px'"
                    style="position:relative;height:8px;border-radius:9999px;border:none;padding:0;overflow:hidden;background:rgba(255,255,255,0.38);cursor:pointer;transition:width 320ms cubic-bezier(0.22, 1, 0.36, 1);"
                  >
                    @if ((carouselIdx % filteredAnnouncements.length) === idx) {
                      <span style="position:absolute;inset:0;background:var(--md-sys-color-primary);border-radius:9999px;"></span>
                    }
                  </button>
                }
              </div>
            }
          </div>
        </section>
      }

      <!-- Filtros por categoría -->
      <div style="display:flex;gap:0.65rem;flex-wrap:wrap;margin-bottom:2rem;">
        @for (cat of categories; track cat) {
          <button type="button" (click)="selectedCategory = cat" [class]="selectedCategory === cat ? 'm3-btn-filled' : 'm3-btn-tonal'">
            {{ cat }}
          </button>
        }
      </div>

      <!-- Grid de anuncios -->
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:1.5rem;">
        @for (item of filteredAnnouncements; track item.id; let i = $index) {
          <article class="m3-card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;">
            <img
              [src]="item.imagen || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=600&q=80'"
              [alt]="item.titulo"
              style="width:100%;height:180px;object-fit:cover;"
            />
            <div style="padding:1.25rem;flex:1;display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <span class="m3-chip m3-chip-warning" style="margin-bottom:0.75rem;">{{ item.categoria }}</span>
                <h3 style="font-size:1.2rem;font-weight:800;margin-bottom:0.5rem;">{{ item.titulo }}</h3>
                <p style="font-size:0.85rem;color:var(--md-sys-color-on-surface-variant);margin-bottom:0.75rem;">
                  {{ item.fecha }} {{ item.hora ? '· ' + item.hora : '' }} · {{ item.ubicacion }}
                </p>
                <p style="font-size:0.95rem;margin-bottom:1.25rem;">{{ item.descripcion }}</p>
              </div>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                <a routerLink="/contacto" class="m3-btn-tonal" style="flex:1;">Participar</a>
                @if (auth.isAdmin()) {
                  <button type="button" (click)="deleteAnnouncement(i)" class="m3-btn-danger">Eliminar</button>
                }
              </div>
            </div>
          </article>
        }
      </div>

      <!-- Modal M3 Expressive para agregar anuncio con Imagen + Calendario + Reloj -->
      @if (showModal) {
        <div style="position:fixed;inset:0;background:rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;z-index:250;padding:1rem;">
          <form (ngSubmit)="saveAnnouncement()" class="m3-card" style="max-width:520px;width:100%;display:flex;flex-direction:column;gap:0.9rem;max-height:90vh;overflow-y:auto;">
            <h2 style="font-weight:800;">Nuevo Anuncio</h2>
            <input type="text" [(ngModel)]="newItem.titulo" name="titulo" placeholder="Título del anuncio" required class="m3-input" />
            <select [(ngModel)]="newItem.categoria" name="categoria" class="m3-input">
              <option value="Jornadas">Jornadas</option>
              <option value="Urgente">Urgente</option>
              <option value="Campañas">Campañas</option>
              <option value="Voluntariado">Voluntariado</option>
            </select>
            <!-- Calendario M3 Expressive y Reloj M3 Expressive -->
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
              <app-m3-datepicker [(value)]="newItem.fecha"></app-m3-datepicker>
              <app-m3-timepicker [(value)]="newItem.hora!"></app-m3-timepicker>
            </div>
            <app-quito-location-input [(value)]="newItem.ubicacion" placeholder="Ubicación en Quito, Ecuador"></app-quito-location-input>
            <small style="color:var(--md-sys-color-on-surface-variant);font-size:0.78rem;margin-top:-0.4rem;">
              Si no aparece el local exacto, búscalo en el minimapa de abajo y haz clic para marcarlo.
            </small>
            <app-quito-map (locationSelected)="newItem.ubicacion = $event.address"></app-quito-map>
            <textarea [(ngModel)]="newItem.descripcion" name="descripcion" rows="3" placeholder="Descripción" required class="m3-textarea" style="min-height:96px;border-radius:18px;"></textarea>

            <!-- Subida de imagen con previsualización -->
            <label style="border:2px dashed var(--md-sys-color-outline);border-radius:16px;padding:0.85rem;text-align:center;cursor:pointer;">
              <input type="file" (change)="onImageSelected($event)" accept="image/*" style="display:none;" />
              <span style="font-weight:600;color:var(--md-sys-color-primary);">Subir imagen desde tu PC</span>
            </label>
            @if (previewImage) {
              <img [src]="previewImage" alt="Vista previa" style="width:100%;height:140px;object-fit:cover;border-radius:12px;" />
            }

            <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
              <button type="button" (click)="showModal = false" class="m3-btn-tonal">Cancelar</button>
              <button type="submit" [disabled]="saving || uploadingImage" class="m3-btn-filled" style="display:inline-flex;align-items:center;gap:0.45rem;">
                @if (saving || uploadingImage) {
                  <span class="m3-btn-spinner"></span>
                }
                <span>{{ uploadingImage ? 'Subiendo imagen...' : (saving ? 'Guardando...' : 'Guardar') }}</span>
              </button>
            </div>
          </form>
        </div>
      }

      <!-- Aquí muestro el modal de detalle del anuncio con su dirección completa -->
      @if (selectedAnnouncement) {
        <div (click)="selectedAnnouncement = null" style="position:fixed;inset:0;background:rgba(0,0,0,0.6);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:260;padding:1rem;">
          <article (click)="$event.stopPropagation()" class="m3-card" style="max-width:560px;width:100%;padding:0;overflow:hidden;border-radius:28px;max-height:90vh;overflow-y:auto;">
            <div style="position:relative;height:240px;overflow:hidden;">
              <img
                [src]="selectedAnnouncement.imagen || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80'"
                [alt]="selectedAnnouncement.titulo"
                style="width:100%;height:100%;object-fit:cover;object-position:center 25%;"
              />
              <button type="button" (click)="selectedAnnouncement = null" aria-label="Cerrar detalle" style="position:absolute;top:1rem;right:1rem;width:36px;height:36px;border-radius:9999px;border:none;background:rgba(20,16,13,0.6);color:#fff;font-size:1.1rem;cursor:pointer;">✕</button>
            </div>
            <div style="padding:1.5rem;display:flex;flex-direction:column;gap:0.75rem;">
              <span class="m3-chip m3-chip-warning" style="align-self:flex-start;">{{ selectedAnnouncement.categoria }}</span>
              <h2 style="font-size:1.45rem;font-weight:800;margin:0;">{{ selectedAnnouncement.titulo }}</h2>
              <p style="font-size:0.9rem;color:var(--md-sys-color-on-surface-variant);margin:0;">
                <strong>Fecha:</strong> {{ formatHumanDate(selectedAnnouncement.fecha) }} {{ selectedAnnouncement.hora ? '· ' + selectedAnnouncement.hora : '' }}
              </p>
              <p style="font-size:0.9rem;color:var(--md-sys-color-on-surface-variant);margin:0;">
                <strong>Ubicación completa:</strong> {{ selectedAnnouncement.ubicacion }}
              </p>
              <p style="font-size:0.96rem;line-height:1.55;margin:0.25rem 0 0.75rem;">{{ selectedAnnouncement.descripcion }}</p>
              <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
                <button type="button" (click)="selectedAnnouncement = null" class="m3-btn-tonal">Cerrar</button>
                <a routerLink="/contacto" class="m3-btn-filled">Participar</a>
              </div>
            </div>
          </article>
        </div>
      }

      @if (toastMessage) {
        <div style="position:fixed;bottom:24px;right:24px;background:#231915;color:#fff;padding:0.85rem 1.5rem;border-radius:9999px;z-index:300;font-weight:600;">
          {{ toastMessage }}
        </div>
      }
    </div>
  `,
  styles: [`
    .m3-banner-cta:hover { transform: translateY(-2px); }
    .m3-banner-cta:hover .m3-banner-cta-icon { transform: translateX(4px); }
  `],
})
// Aquí defino la clase principal de frontend/src/app/pages/announcements/announcements.component.ts
export class AnnouncementsComponent implements OnInit, OnDestroy {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);

  readonly categories = ['Todas', 'Jornadas', 'Urgente', 'Campañas', 'Voluntariado'];
  selectedCategory = 'Todas';
  carouselIdx = 0;
  private autoTimer?: ReturnType<typeof setInterval>;
  private isPaused = false;
  siteConfig: SiteConfig | null = null;
  announcements: Announcement[] = [];
  selectedAnnouncement: Announcement | null = null;
  showModal = false;
  saving = false;
  uploadingImage = false;
  loadingList = true;
  loadError = false;
  previewImage = '';
  toastMessage = '';

  newItem: Announcement = {
    id: 0,
    titulo: '',
    categoria: 'Jornadas',
    fecha: '2026-12-28',
    hora: '10:00',
    ubicacion: '',
    descripcion: '',
  };

  ngOnInit(): void {
    this.loadAnnouncements();
    this.autoTimer = setInterval(() => {
      // Aquí avanzo el carrusel automáticamente solo cuando no está en pausa por hover
      if (!this.isPaused && this.filteredAnnouncements.length > 1) {
        this.carouselIdx = (this.carouselIdx + 1) % this.filteredAnnouncements.length;
      }
    }, 4000);
  }

  // Aquí cargo los anuncios desde PostgreSQL manejando el estado de skeleton y reintento ante red lenta
  loadAnnouncements(): void {
    this.loadingList = true;
    this.loadError = false;
    this.api.getSiteConfig().subscribe({
      next: (cfg) => {
        this.siteConfig = cfg;
        this.announcements = (cfg.announcements as Announcement[]) ?? [];
        this.loadingList = false;
      },
      error: () => {
        this.loadingList = false;
        this.loadError = true;
      },
    });
  }

  ngOnDestroy(): void {
    if (this.autoTimer) clearInterval(this.autoTimer);
  }

  get filteredAnnouncements(): Announcement[] {
    if (this.selectedCategory === 'Todas') return this.announcements;
    return this.announcements.filter((a) => a.categoria === this.selectedCategory);
  }

  // Aquí obtengo el anuncio activo actual de forma segura según el índice del carrusel
  get activeAnnouncement(): Announcement {
    return this.filteredAnnouncements[this.carouselIdx % this.filteredAnnouncements.length];
  }

  pauseCarousel(): void {
    this.isPaused = true;
  }

  resumeCarousel(): void {
    this.isPaused = false;
  }

  prevSlide(): void {
    if (this.filteredAnnouncements.length <= 1) return;
    this.carouselIdx = (this.carouselIdx - 1 + this.filteredAnnouncements.length) % this.filteredAnnouncements.length;
  }

  nextSlide(): void {
    if (this.filteredAnnouncements.length <= 1) return;
    this.carouselIdx = (this.carouselIdx + 1) % this.filteredAnnouncements.length;
  }

  openDetailModal(item: Announcement): void {
    this.selectedAnnouncement = item;
  }

  // Aquí transformo fechas ISO (ej. 2026-12-31) a un formato humano en español (ej. 31 dic 2026)
  formatHumanDate(fecha: string): string {
    if (!fecha) return '';
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(fecha.trim());
    if (!match) return fecha;
    const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const monthIdx = Math.max(0, Math.min(11, Number(match[2]) - 1));
    return `${Number(match[3])} ${months[monthIdx]} ${match[1]}`;
  }

  // Aquí acorto direcciones extensas de Nominatim para mostrar solo lugar principal + barrio/ciudad en el banner
  formatShortLocation(ubicacion: string): string {
    if (!ubicacion) return 'Quito, Ecuador';
    const parts = ubicacion.split(',').map((p) => p.trim()).filter(Boolean);
    if (parts.length <= 2) return ubicacion;
    const primary = parts[0];
    const city = parts.find((p) => /quito|cumbay|tumbaco|valle|chillos/i.test(p)) || parts[parts.length - 1];
    const neighborhood = parts.length > 2 && parts[1] !== city ? parts[1] : '';
    return neighborhood ? `${primary} · ${neighborhood}, ${city}` : `${primary} · ${city}`;
  }

  openCreateModal(): void {
    this.newItem = {
      id: 0,
      titulo: '',
      categoria: 'Jornadas',
      fecha: '2026-12-28',
      hora: '10:00',
      ubicacion: '',
      descripcion: '',
      imagen: undefined,
    };
    this.previewImage = '';
    this.showModal = true;
  }

  onImageSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.uploadingImage = true;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      this.previewImage = dataUrl;
      this.api.uploadImage(file.name, dataUrl).subscribe({
        next: (res) => {
          this.newItem.imagen = res.url;
          this.uploadingImage = false;
        },
        error: () => {
          this.newItem.imagen = dataUrl;
          this.uploadingImage = false;
        },
      });
    };
    reader.readAsDataURL(file);
  }

  saveAnnouncement(): void {
    if (!this.siteConfig) return;
    this.saving = true;
    const created: Announcement = { ...this.newItem, id: Date.now() };
    const updated = [created, ...this.announcements];
    this.api.updateSiteConfig({ announcements: updated }).subscribe({
      next: () => {
        this.announcements = updated;
        this.saving = false;
        this.showModal = false;
        this.previewImage = '';
        this.toastMessage = 'Anuncio guardado en PostgreSQL';
        setTimeout(() => (this.toastMessage = ''), 3000);
      },
      error: (err) => {
        console.error('Error al guardar anuncio:', err);
        this.saving = false;
        this.toastMessage = err?.error?.message || 'Error al guardar anuncio';
        setTimeout(() => (this.toastMessage = ''), 4000);
      },
    });
  }

  deleteAnnouncement(index: number): void {
    const updated = this.announcements.filter((_, i) => i !== index);
    this.api.updateSiteConfig({ announcements: updated }).subscribe(() => {
      this.announcements = updated;
      this.toastMessage = 'Anuncio eliminado';
      setTimeout(() => (this.toastMessage = ''), 3000);
    });
  }
}
