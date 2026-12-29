/**
 * Página de historias de éxito con Material Design 3.
 * Consume GET /api/blog filtrando por categoría 'Historia'.
 */
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { BlogPost } from '../../core/models/animal.model';

@Component({
  selector: 'app-stories',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="m3-page">
      <h1 style="font-size:2rem;font-weight:800;margin-bottom:0.5rem;">Historias de Éxito</h1>
      <p style="color:var(--md-sys-color-on-surface-variant);margin-bottom:2rem;">
        Conoce las segundas oportunidades que hemos hecho posibles juntos.
      </p>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:1.5rem;">
        @for (story of stories; track story.id) {
          <article class="m3-card" style="padding:0;overflow:hidden;">
            <img [src]="story.imagen" [alt]="story.titulo" style="width:100%;height:190px;object-fit:cover;" />
            <div style="padding:1.25rem;">
              <h3 style="font-size:1.15rem;font-weight:700;margin-bottom:0.5rem;">{{ story.titulo }}</h3>
              <p style="color:var(--md-sys-color-on-surface-variant);font-size:0.95rem;">{{ story.resumen }}</p>
            </div>
          </article>
        }
      </div>
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/stories/stories.component.ts
export class StoriesComponent implements OnInit {
  private readonly api = inject(ApiService);
  stories: BlogPost[] = [];

  ngOnInit(): void {
    this.api.getBlogPosts().subscribe({
      next: (data) => (this.stories = data.filter((p) => p.categoria === 'Historia')),
    });
  }
}
