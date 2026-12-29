/**
 * Página de Blog de Bienestar Animal (/blog) con Material Design 3 Expressive.
 * Carga artículos desde PostgreSQL (/api/site-config), permite lectura completa en modal
 * y, solo para el rol 'admin', habilita + Nuevo Artículo, Editar y Eliminar con subida de imagen,
 * DatePicker M3 y TimePicker M3.
 */
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { M3DatePickerComponent } from '../../shared/components/m3-datepicker/m3-datepicker.component';
import { M3TimePickerComponent } from '../../shared/components/m3-timepicker/m3-timepicker.component';

interface BlogArticle {
  id: number;
  titulo: string;
  categoria: string;
  fecha: string;
  hora?: string;
  resumen: string;
  contenido?: string;
  imagen?: string;
}

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule, FormsModule, M3DatePickerComponent, M3TimePickerComponent],
  template: `
    <div class="m3-page">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;margin-bottom:2rem;">
        <div>
          <h1 style="margin-bottom:0.25rem;">Blog de Bienestar Animal</h1>
          <p style="color:var(--md-sys-color-on-surface-variant);">Consejos, noticias y guías para el cuidado responsable.</p>
        </div>
        @if (auth.isAdmin()) {
          <button type="button" (click)="openCreateModal()" class="m3-btn-filled">+ Nuevo Artículo</button>
        }
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:1.5rem;">
        @for (post of posts; track post.id; let i = $index) {
          <article class="m3-card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;">
            <img
              [src]="post.imagen || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=600&q=80'"
              [alt]="post.titulo"
              (click)="readingPost = post"
              style="width:100%;height:190px;object-fit:cover;cursor:pointer;"
            />
            <div style="padding:1.25rem;flex:1;display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <span class="m3-chip m3-chip-neutral" style="margin-bottom:0.75rem;">
                  {{ post.categoria }} · {{ post.fecha }}
                </span>
                <h3 (click)="readingPost = post" style="font-size:1.15rem;font-weight:700;margin:0.25rem 0 0.5rem;cursor:pointer;">
                  {{ post.titulo }}
                </h3>
                <p style="color:var(--md-sys-color-on-surface-variant);font-size:0.95rem;margin-bottom:1rem;">{{ post.resumen }}</p>
              </div>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                <button type="button" (click)="readingPost = post" class="m3-btn-tonal" style="flex:1;">Leer más</button>
                @if (auth.isAdmin()) {
                  <button type="button" (click)="deletePost(i)" class="m3-btn-danger">Eliminar</button>
                }
              </div>
            </div>
          </article>
        }
      </div>

      <!-- Modal de lectura completa -->
      @if (readingPost) {
        <div style="position:fixed;inset:0;background:rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;z-index:250;padding:1rem;">
          <div class="m3-card" style="max-width:600px;width:100%;max-height:88vh;overflow-y:auto;">
            <img [src]="readingPost.imagen || 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=600&q=80'" [alt]="readingPost.titulo" style="width:100%;height:220px;object-fit:cover;border-radius:16px;margin-bottom:1rem;" />
            <span class="m3-chip m3-chip-neutral">{{ readingPost.categoria }} · {{ readingPost.fecha }}</span>
            <h2 style="margin:0.75rem 0;">{{ readingPost.titulo }}</h2>
            <p style="color:var(--md-sys-color-on-surface-variant);margin-bottom:1.5rem;">{{ readingPost.contenido || readingPost.resumen }}</p>
            <button type="button" (click)="readingPost = null" class="m3-btn-filled">Cerrar</button>
          </div>
        </div>
      }

      <!-- Modal de creación de artículo (solo admin) -->
      @if (showModal) {
        <div style="position:fixed;inset:0;background:rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;z-index:250;padding:1rem;">
          <form (ngSubmit)="savePost()" class="m3-card" style="max-width:520px;width:100%;display:flex;flex-direction:column;gap:0.9rem;max-height:90vh;overflow-y:auto;">
            <h2 style="font-weight:800;">Nuevo Artículo</h2>
            <input type="text" [(ngModel)]="newPost.titulo" name="titulo" placeholder="Título del artículo" required class="m3-input" />
            <select [(ngModel)]="newPost.categoria" name="categoria" class="m3-input">
              <option value="Blog">Blog</option>
              <option value="Historia">Historia</option>
              <option value="Salud">Salud</option>
              <option value="Nutrición">Nutrición</option>
              <option value="Consejos">Consejos</option>
            </select>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;">
              <app-m3-datepicker [(value)]="newPost.fecha"></app-m3-datepicker>
              <app-m3-timepicker [(value)]="newPost.hora!"></app-m3-timepicker>
            </div>
            <textarea [(ngModel)]="newPost.resumen" name="resumen" rows="2" placeholder="Resumen corto" required class="m3-textarea"></textarea>
            <textarea [(ngModel)]="newPost.contenido" name="contenido" rows="4" placeholder="Contenido completo" class="m3-textarea"></textarea>
            <label style="border:2px dashed var(--md-sys-color-outline);border-radius:16px;padding:0.85rem;text-align:center;cursor:pointer;">
              <input type="file" (change)="onImageSelected($event)" accept="image/*" style="display:none;" />
              <span style="font-weight:600;color:var(--md-sys-color-primary);">Subir imagen de portada</span>
            </label>
            @if (previewImage) {
              <img [src]="previewImage" alt="Vista previa" style="width:100%;height:140px;object-fit:cover;border-radius:12px;" />
            }
            <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
              <button type="button" (click)="showModal = false" class="m3-btn-tonal">Cancelar</button>
              <button type="submit" [disabled]="uploadingImage" class="m3-btn-filled">{{ uploadingImage ? 'Subiendo...' : 'Guardar' }}</button>
            </div>
          </form>
        </div>
      }
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/blog/blog.component.ts
export class BlogComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);

  posts: BlogArticle[] = [];
  readingPost: BlogArticle | null = null;
  showModal = false;
  uploadingImage = false;
  previewImage = '';
  newPost: BlogArticle = {
    id: 0,
    titulo: '',
    categoria: 'Blog',
    fecha: '2026-12-26',
    hora: '10:00',
    resumen: '',
    contenido: '',
  };

  ngOnInit(): void {
    this.api.getSiteConfig().subscribe((cfg) => {
      this.posts = (cfg.blogPosts as BlogArticle[]) ?? [];
    });
  }

  openCreateModal(): void {
    this.newPost = { id: 0, titulo: '', categoria: 'Blog', fecha: '2026-12-26', hora: '10:00', resumen: '', contenido: '', imagen: undefined };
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
          this.newPost.imagen = res.url;
          this.uploadingImage = false;
        },
        error: () => {
          this.newPost.imagen = dataUrl;
          this.uploadingImage = false;
        },
      });
    };
    reader.readAsDataURL(file);
  }

  savePost(): void {
    const updated = [{ ...this.newPost, id: Date.now() }, ...this.posts];
    this.api.updateSiteConfig({ blogPosts: updated }).subscribe(() => {
      this.posts = updated;
      this.showModal = false;
    });
  }

  deletePost(index: number): void {
    const updated = this.posts.filter((_, i) => i !== index);
    this.api.updateSiteConfig({ blogPosts: updated }).subscribe(() => (this.posts = updated));
  }
}
