/**
 * Página de Anuncios del Refugio (/anuncios) con Material Design 3 Expressive.
 * Carga los anuncios desde PostgreSQL (/api/site-config) y, si el usuario es admin,
 * permite agregar y eliminar anuncios en vivo con subida de imagen, calendario y reloj.
 */
import { Component, OnInit, inject } from '@angular/core';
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
              <button type="submit" [disabled]="saving || uploadingImage" class="m3-btn-filled">
                {{ uploadingImage ? 'Subiendo imagen...' : (saving ? 'Guardando...' : 'Guardar') }}
              </button>
            </div>
          </form>
        </div>
      }

      @if (toastMessage) {
        <div style="position:fixed;bottom:24px;right:24px;background:#231915;color:#fff;padding:0.85rem 1.5rem;border-radius:9999px;z-index:300;font-weight:600;">
          {{ toastMessage }}
        </div>
      }
    </div>
  `,
})
export class AnnouncementsComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);

  readonly categories = ['Todas', 'Jornadas', 'Urgente', 'Campañas', 'Voluntariado'];
  selectedCategory = 'Todas';
  siteConfig: SiteConfig | null = null;
  announcements: Announcement[] = [];
  showModal = false;
  saving = false;
  uploadingImage = false;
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
    this.api.getSiteConfig().subscribe((cfg) => {
      this.siteConfig = cfg;
      this.announcements = (cfg.announcements as Announcement[]) ?? [];
    });
  }

  get filteredAnnouncements(): Announcement[] {
    if (this.selectedCategory === 'Todas') return this.announcements;
    return this.announcements.filter((a) => a.categoria === this.selectedCategory);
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
