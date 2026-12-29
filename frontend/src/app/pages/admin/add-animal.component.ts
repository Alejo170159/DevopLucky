/**
 * Página de administración: Agregar nuevo animal con Material Design 3.
 * Conecta con POST /api/animals en NestJS.
 */
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-add-animal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="m3-page" style="max-width:620px;">
      <a routerLink="/admin/mascotas" class="m3-btn-tonal" style="margin-bottom:1.5rem;">← Volver a Gestión</a>

      <section class="m3-card" style="padding:2.25rem;">
        <h1 style="font-size:1.85rem;font-weight:800;margin-bottom:1.5rem;">Registrar Nuevo Animal</h1>

        <form (ngSubmit)="onSubmit()" style="display:flex;flex-direction:column;gap:1.1rem;">
          <input type="text" [(ngModel)]="nombre" name="nombre" placeholder="Nombre" required class="m3-input" />
          <select [(ngModel)]="especie" name="especie" class="m3-input">
            <option value="Perro">Perro</option>
            <option value="Gato">Gato</option>
            <option value="Otro">Otro</option>
          </select>
          <input type="text" [(ngModel)]="raza" name="raza" placeholder="Raza" required class="m3-input" />
          <input type="text" [(ngModel)]="edad" name="edad" placeholder="Edad (ej. 2 años)" required class="m3-input" />
          <textarea [(ngModel)]="descripcion" name="descripcion" rows="3" placeholder="Descripción" required class="m3-textarea"></textarea>
          <button type="submit" class="m3-btn-filled" style="width:100%;">Guardar Animal</button>
        </form>
      </section>
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/admin/add-animal.component.ts
export class AddAnimalComponent {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  nombre = '';
  especie: 'Perro' | 'Gato' | 'Otro' = 'Perro';
  raza = '';
  edad = '';
  descripcion = '';

  onSubmit(): void {
    this.api
      .createAnimal({
        nombre: this.nombre,
        especie: this.especie,
        raza: this.raza,
        edad: this.edad,
        tamano: 'Mediano',
        estado: 'Disponible',
        descripcion: this.descripcion,
        imagen:
          'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80',
      })
      .subscribe({
        next: () => this.router.navigate(['/admin/mascotas']),
      });
  }
}
