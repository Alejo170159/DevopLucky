/**
 * Página de administración: Gestión de mascotas con Material Design 3.
 * Usa botones tipo píldora, tabla tonal sin sombras pesadas y chips de estado.
 */
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { Animal } from '../../core/models/animal.model';

@Component({
  selector: 'app-manage-pets',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="m3-page">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;margin-bottom:2rem;">
        <h1 style="font-size:2rem;font-weight:800;">Gestión de Mascotas</h1>
        <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
          <a routerLink="/admin/agregar-animal" class="m3-btn-filled">+ Agregar Animal</a>
          <a routerLink="/admin/solicitudes" class="m3-btn-tonal">Ver Solicitudes</a>
          <a routerLink="/admin/reportes" class="m3-btn-outlined">Reportes</a>
        </div>
      </div>

      <div class="m3-table-wrapper">
        <table class="m3-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Especie</th>
              <th>Raza</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (animal of animals; track animal.id) {
              <tr>
                <td style="font-weight:700;">{{ animal.nombre }}</td>
                <td>{{ animal.especie }}</td>
                <td>{{ animal.raza }}</td>
                <td>
                  <span
                    class="m3-chip"
                    [ngClass]="{
                      'm3-chip-success': animal.estado === 'Disponible',
                      'm3-chip-warning': animal.estado === 'En tratamiento',
                      'm3-chip-neutral': animal.estado === 'Adoptado'
                    }"
                  >
                    {{ animal.estado }}
                  </span>
                </td>
                <td>
                  <button (click)="deleteAnimal(animal.id)" class="m3-btn-danger">
                    Eliminar
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/admin/manage-pets.component.ts
export class ManagePetsComponent implements OnInit {
  private readonly api = inject(ApiService);
  animals: Animal[] = [];

  ngOnInit(): void {
    this.loadAnimals();
  }

  loadAnimals(): void {
    this.api.getAnimals().subscribe({
      next: (data) => (this.animals = data),
    });
  }

  deleteAnimal(id: number): void {
    this.api.deleteAnimal(id).subscribe({
      next: () => this.loadAnimals(),
    });
  }
}
