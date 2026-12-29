/**
 * Página de catálogo de animales disponibles para adopción con Material Design 3.
 * Consume GET /api/animals desde el backend en NestJS y permite filtrar por especie.
 */
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Animal } from '../../core/models/animal.model';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="m3-page">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;margin-bottom:1.5rem;">
        <div>
          <h1 style="font-size:2rem;font-weight:800;margin-bottom:0.25rem;">Nuestros Animales en Adopción</h1>
          <p style="color:var(--md-sys-color-on-surface-variant);">
            Encuentra a tu próximo compañero de vida.
          </p>
        </div>
        @if (auth.isAdmin()) {
          <a routerLink="/admin/agregar-animal" class="m3-btn-filled">+ Nuevo Animal</a>
        }
      </div>

      <!-- Barra de filtro tipo píldora M3 -->
      <div style="margin-bottom:2rem;max-width:320px;">
        <select [(ngModel)]="selectedSpecies" class="m3-input" aria-label="Filtrar por especie">
          <option value="Todos">Todas las especies</option>
          <option value="Perro">Perros</option>
          <option value="Gato">Gatos</option>
        </select>
      </div>

      <!-- Aquí muestro tarjetas fantasma (skeletons) mientras llegan los animales desde PostgreSQL -->
      @if (loading) {
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:1.5rem;">
          @for (sk of [1, 2, 3, 4]; track sk) {
            <div class="m3-card" style="padding:0;overflow:hidden;">
              <div class="m3-skeleton" style="height:210px;border-radius:0;"></div>
              <div style="padding:1.25rem;display:flex;flex-direction:column;gap:0.65rem;">
                <div class="m3-skeleton" style="width:65%;height:22px;"></div>
                <div class="m3-skeleton" style="width:85%;height:14px;"></div>
                <div class="m3-skeleton" style="width:100%;height:38px;border-radius:9999px;margin-top:0.4rem;"></div>
              </div>
            </div>
          }
        </div>
      } @else if (errorMessage) {
        <div class="m3-card" style="text-align:center;padding:2rem;">
          <p style="font-weight:700;margin-bottom:0.5rem;">No pudimos cargar el catálogo</p>
          <p style="color:var(--md-sys-color-on-surface-variant);margin-bottom:1rem;">{{ errorMessage }}</p>
          <button type="button" (click)="ngOnInit()" class="m3-btn-filled">Reintentar</button>
        </div>
      } @else {
        <div class="m3-fade-in-stagger" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:1.5rem;">
          @for (animal of filteredAnimals; track animal.id) {
            <article class="m3-card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;">
              <div style="position:relative;overflow:hidden;height:210px;">
                <img [src]="animal.imagen" [alt]="animal.nombre" class="m3-photo-kenburns" style="width:100%;height:100%;object-fit:cover;" />
                <span class="m3-chip m3-chip-success" style="position:absolute;top:10px;left:10px;">{{ animal.estado }}</span>
              </div>
              <div style="padding:1.25rem;flex:1;display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                  <h3 style="font-size:1.2rem;font-weight:700;margin-bottom:0.25rem;">{{ animal.nombre }}</h3>
                  <p style="font-size:0.9rem;color:var(--md-sys-color-on-surface-variant);margin-bottom:0.75rem;">
                    {{ animal.especie }} · {{ animal.raza }} · {{ animal.edad }}
                  </p>
                  <p style="font-size:0.92rem;margin-bottom:1.25rem;">{{ animal.descripcion }}</p>
                </div>
                <a [routerLink]="['/animal', animal.id]" class="m3-btn-filled" style="width:100%;">Ver Detalle</a>
              </div>
            </article>
          }
        </div>
      }
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/catalog/catalog.component.ts
export class CatalogComponent implements OnInit {
  private readonly api = inject(ApiService);
  readonly auth = inject(AuthService);
  animals: Animal[] = [];
  selectedSpecies = 'Todos';
  loading = true;
  errorMessage = '';

  /** Carga la lista de animales al inicializar el componente. */
  ngOnInit(): void {
    this.api.getAnimals().subscribe({
      next: (data) => {
        this.animals = data;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'No se pudo conectar con el backend en NestJS.';
        this.loading = false;
      },
    });
  }

  /** Retorna los animales filtrados según la especie seleccionada. */
  get filteredAnimals(): Animal[] {
    if (this.selectedSpecies === 'Todos') {
      return this.animals;
    }
    return this.animals.filter((a) => a.especie === this.selectedSpecies);
  }
}
