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

      @if (loading) {
        <p>Cargando animales desde el servidor...</p>
      } @else if (errorMessage) {
        <p style="color:#ba1a1a;">{{ errorMessage }}</p>
      } @else {
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:1.5rem;">
          @for (animal of filteredAnimals; track animal.id) {
            <article class="m3-card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;">
              <img [src]="animal.imagen" [alt]="animal.nombre" style="width:100%;height:210px;object-fit:cover;" />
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
