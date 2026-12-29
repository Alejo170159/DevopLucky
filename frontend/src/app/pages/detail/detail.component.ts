/**
 * Ficha detallada de cada animal con Material Design 3 Expressive.
 * Muestra estado, badges de salud, sección "Sobre [Nombre]", botones según estado
 * (Disponible / Adoptado / En tratamiento) y el bloque de 5 tarjetas "Información Adicional".
 */
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Animal } from '../../core/models/animal.model';

@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="m3-page" style="max-width:1050px;">
      <a routerLink="/catalogo" class="m3-btn-tonal" style="margin-bottom:1.5rem;">
        ← Volver al catálogo
      </a>

      @if (animal) {
        <!-- Tarjeta principal del animal -->
        <div class="m3-card" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:2rem;padding:2rem;margin-bottom:2rem;">
          <div style="position:relative;">
            <img [src]="animal.imagen" [alt]="animal.nombre" style="width:100%;height:360px;object-fit:cover;border-radius:20px;" />
            <span
              class="m3-chip"
              [ngClass]="{
                'm3-chip-success': animal.estado === 'Disponible',
                'm3-chip-warning': animal.estado === 'En tratamiento',
                'm3-chip-neutral': animal.estado === 'Adoptado'
              }"
              style="position:absolute;top:14px;left:14px;"
            >
              {{ animal.estado }}
            </span>
          </div>

          <div>
            <p style="font-size:0.82rem;font-weight:700;letter-spacing:0.08em;color:var(--md-sys-color-primary);text-transform:uppercase;">
              {{ animal.especie }} • {{ animal.raza }}
            </p>
            <h1 style="font-size:2.25rem;font-weight:800;margin:0.25rem 0 0.5rem;">{{ animal.nombre }}</h1>
            <p style="color:var(--md-sys-color-on-surface-variant);margin-bottom:1rem;">
              {{ animal.edad }} · Tamaño {{ animal.tamano }}
            </p>

            <!-- Badges de salud -->
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:1.25rem;">
              <span class="m3-chip m3-chip-success">✓ Vacunado</span>
              <span class="m3-chip m3-chip-success">✓ Desparasitado</span>
              <span class="m3-chip m3-chip-success">✓ Esterilizado</span>
            </div>

            <h3 style="font-weight:800;margin-bottom:0.4rem;">Sobre {{ animal.nombre }}</h3>
            <p style="margin-bottom:1.5rem;color:var(--md-sys-color-on-surface-variant);">{{ animal.descripcion }}</p>

            <!-- Botones con lógica real según estado -->
            <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-bottom:1.5rem;">
              @if (animal.estado === 'Adoptado') {
                <button type="button" disabled class="m3-btn-tonal" style="opacity:0.65;cursor:not-allowed;">
                  Ya fue adoptado
                </button>
              } @else {
                <button type="button" (click)="showForm = !showForm" class="m3-btn-filled">
                  Solicitar Adopción
                </button>
              }
              <a routerLink="/apadrinamiento" class="m3-btn-tonal">Apadrinar a {{ animal.nombre }}</a>
            </div>

            @if (showForm && animal.estado !== 'Adoptado') {
              <form (ngSubmit)="submitAdoption()" style="display:flex;flex-direction:column;gap:0.8rem;padding-top:1rem;border-top:1px solid var(--md-sys-color-outline-variant);">
                <input type="text" [(ngModel)]="solicitante" name="solicitante" placeholder="Tu nombre completo" required class="m3-input" />
                <input type="email" [(ngModel)]="correo" name="correo" placeholder="Tu correo electrónico" required class="m3-input" />
                <input type="tel" [(ngModel)]="telefono" name="telefono" placeholder="Tu teléfono" required class="m3-input" />
                <button type="submit" class="m3-btn-filled">Enviar Solicitud</button>
              </form>
            }

            @if (successMessage) {
              <p class="m3-chip m3-chip-success" style="margin-top:1rem;">{{ successMessage }}</p>
            }
          </div>
        </div>

        <!-- Bloque "Información Adicional" (5 tarjetas limpias en fila) -->
        <h2 style="font-size:1.35rem;font-weight:800;margin-bottom:1rem;">Información Adicional</h2>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:1rem;">
          <div class="m3-card"><small style="color:var(--md-sys-color-on-surface-variant);font-weight:700;">RAZA</small><div style="font-weight:700;margin-top:0.25rem;">{{ animal.raza }}</div></div>
          <div class="m3-card"><small style="color:var(--md-sys-color-on-surface-variant);font-weight:700;">PESO ESTIMADO</small><div style="font-weight:700;margin-top:0.25rem;">{{ animal.tamano === 'Pequeño' ? '4 - 8 kg' : (animal.tamano === 'Mediano' ? '12 - 18 kg' : '24 - 32 kg') }}</div></div>
          <div class="m3-card"><small style="color:var(--md-sys-color-on-surface-variant);font-weight:700;">COLOR DE PELAJE</small><div style="font-weight:700;margin-top:0.25rem;">Cálido / Natural</div></div>
          <div class="m3-card"><small style="color:var(--md-sys-color-on-surface-variant);font-weight:700;">FECHA DE RESCATE</small><div style="font-weight:700;margin-top:0.25rem;">2026-10-15</div></div>
          <div class="m3-card"><small style="color:var(--md-sys-color-on-surface-variant);font-weight:700;">LUGAR DE RESCATE</small><div style="font-weight:700;margin-top:0.25rem;">Quito, Ecuador</div></div>
        </div>
      } @else {
        <p>Cargando información del animal...</p>
      }
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/detail/detail.component.ts
export class DetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(ApiService);

  animal: Animal | null = null;
  showForm = false;
  solicitante = '';
  correo = '';
  telefono = '';
  successMessage = '';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.api.getAnimalById(id).subscribe({
        next: (data) => (this.animal = data),
      });
    }
  }

  submitAdoption(): void {
    if (!this.animal || this.animal.estado === 'Adoptado') return;
    this.api
      .createAdoption({
        animalId: this.animal.id,
        animalNombre: this.animal.nombre,
        solicitante: this.solicitante,
        correo: this.correo,
        telefono: this.telefono,
      })
      .subscribe({
        next: () => {
          this.successMessage = `¡Solicitud enviada para adoptar a ${this.animal?.nombre}!`;
          this.solicitante = '';
          this.correo = '';
          this.telefono = '';
          this.showForm = false;
        },
      });
  }
}
