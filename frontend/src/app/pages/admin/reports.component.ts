/**
 * Página de administración: Reportes y estadísticas con Material Design 3.
 * Consulta totales de animales, solicitudes y donaciones desde NestJS.
 */
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="m3-page">
      <a routerLink="/admin/mascotas" class="m3-btn-tonal" style="margin-bottom:1.5rem;">← Volver a Gestión</a>
      <h1 style="font-size:2rem;font-weight:800;margin-bottom:1.75rem;">Reportes del Refugio</h1>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1.5rem;">
        <div class="m3-card">
          <p style="color:var(--md-sys-color-on-surface-variant);font-weight:600;">Animales Registrados</p>
          <h2 style="font-size:2.25rem;font-weight:800;margin-top:0.5rem;color:var(--md-sys-color-primary);">{{ totalAnimals }}</h2>
        </div>
        <div class="m3-card">
          <p style="color:var(--md-sys-color-on-surface-variant);font-weight:600;">Solicitudes de Adopción</p>
          <h2 style="font-size:2.25rem;font-weight:800;margin-top:0.5rem;color:var(--md-sys-color-primary);">{{ totalAdoptions }}</h2>
        </div>
        <div class="m3-card">
          <p style="color:var(--md-sys-color-on-surface-variant);font-weight:600;">Donaciones Recibidas</p>
          <h2 style="font-size:2.25rem;font-weight:800;margin-top:0.5rem;color:var(--md-sys-color-primary);">{{ totalDonations }}</h2>
        </div>
      </div>
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/pages/admin/reports.component.ts
export class ReportsComponent implements OnInit {
  private readonly api = inject(ApiService);
  totalAnimals = 0;
  totalAdoptions = 0;
  totalDonations = 0;

  ngOnInit(): void {
    this.api.getAnimals().subscribe((d) => (this.totalAnimals = d.length));
    this.api.getAdoptions().subscribe((d) => (this.totalAdoptions = d.length));
    this.api.getDonations().subscribe((d) => (this.totalDonations = d.length));
  }
}
