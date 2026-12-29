/**
 * Página de administración: Solicitudes de Adopción (/admin/solicitudes) con M3 Expressive.
 * Incluye chips de filtro con contadores, tabla completa con Comentario/Observación,
 * modal de gestión (píldoras de estado + comentario admin + mailto) y persistencia en PostgreSQL.
 */
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AdoptionRequest } from '../../core/models/animal.model';

@Component({
  selector: 'app-requests',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="m3-page">
      <a routerLink="/admin" class="m3-btn-tonal" style="margin-bottom:1.5rem;">← Volver al Dashboard</a>
      <h1 style="font-size:2rem;font-weight:800;margin-bottom:1rem;">Solicitudes de Adopción</h1>

      <!-- Chips de filtro con contadores -->
      <div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-bottom:1.5rem;">
        <button type="button" (click)="filterStatus = 'Todas'" [class]="filterStatus === 'Todas' ? 'm3-btn-filled' : 'm3-btn-tonal'">
          Todas ({{ requests.length }})
        </button>
        <button type="button" (click)="filterStatus = 'Pendiente'" [class]="filterStatus === 'Pendiente' ? 'm3-btn-filled' : 'm3-btn-tonal'">
          Pendientes ({{ countBy('Pendiente') }})
        </button>
        <button type="button" (click)="filterStatus = 'Aceptada'" [class]="filterStatus === 'Aceptada' ? 'm3-btn-filled' : 'm3-btn-tonal'">
          Aceptadas ({{ countBy('Aceptada') }})
        </button>
        <button type="button" (click)="filterStatus = 'Rechazada'" [class]="filterStatus === 'Rechazada' ? 'm3-btn-filled' : 'm3-btn-tonal'">
          Rechazadas ({{ countBy('Rechazada') }})
        </button>
      </div>

      <div class="m3-table-wrapper">
        <table class="m3-table">
          <thead>
            <tr>
              <th>Animal</th>
              <th>Solicitante</th>
              <th>Correo</th>
              <th>Estado</th>
              <th>Comentario / Observación</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (req of filteredRequests; track req.id) {
              <tr>
                <td style="font-weight:700;">{{ req.animalNombre }}</td>
                <td>{{ req.solicitante }}</td>
                <td>{{ req.correo }}</td>
                <td>
                  <span
                    class="m3-chip"
                    [ngClass]="{
                      'm3-chip-success': req.estado === 'Aceptada' || req.estado === 'Aprobada',
                      'm3-chip-warning': req.estado === 'Pendiente',
                      'm3-chip-neutral': req.estado === 'Rechazada'
                    }"
                  >
                    {{ req.estado }}
                  </span>
                </td>
                <td style="max-width:220px;font-size:0.88rem;color:var(--md-sys-color-on-surface-variant);">
                  {{ req.comentarioAdmin || 'Sin comentario' }}
                </td>
                <td>{{ req.fecha }}</td>
                <td style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                  <button type="button" (click)="openModal(req)" class="m3-btn-tonal" style="padding:0.35rem 0.75rem;font-size:0.8rem;">Gestionar</button>
                  <button type="button" (click)="quickUpdate(req, 'Aceptada')" class="m3-btn-outlined" style="padding:0.35rem 0.75rem;font-size:0.8rem;">Aceptar</button>
                  <button type="button" (click)="deleteReq(req.id!)" class="m3-btn-danger">Eliminar</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Modal M3 Expressive de Gestión -->
      @if (editingReq) {
        <div style="position:fixed;inset:0;background:rgba(0,0,0,0.55);display:flex;align-items:center;justify-content:center;z-index:250;padding:1rem;">
          <form (ngSubmit)="saveModal()" class="m3-card" style="max-width:520px;width:100%;display:flex;flex-direction:column;gap:1rem;">
            <h2 style="font-weight:800;">Gestionar Solicitud — {{ editingReq.animalNombre }}</h2>
            <p style="font-size:0.9rem;color:var(--md-sys-color-on-surface-variant);margin:0;">
              <strong>Solicitante:</strong> {{ editingReq.solicitante }} ({{ editingReq.correo }})
            </p>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
              @for (st of statuses; track st) {
                <button type="button" (click)="modalStatus = st" [class]="modalStatus === st ? 'm3-btn-filled' : 'm3-btn-tonal'" style="padding:0.4rem 1rem;font-size:0.85rem;">
                  {{ st }}
                </button>
              }
            </div>
            <textarea [(ngModel)]="modalComment" name="modalComment" rows="3" placeholder="Comentario / Observación del Administrador..." class="m3-textarea" style="min-height:96px;border-radius:18px;"></textarea>
            <div style="display:flex;gap:0.65rem;justify-content:flex-end;flex-wrap:wrap;">
              <a [href]="'mailto:' + editingReq.correo + '?subject=Solicitud de adopción: ' + editingReq.animalNombre" class="m3-btn-outlined">Abrir en Correo</a>
              <button type="button" (click)="editingReq = null" class="m3-btn-tonal">Cancelar</button>
              <button type="submit" class="m3-btn-filled">Guardar Cambios</button>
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
// Aquí defino la clase principal de frontend/src/app/pages/admin/requests.component.ts
export class RequestsComponent implements OnInit {
  private readonly api = inject(ApiService);
  requests: AdoptionRequest[] = [];
  filterStatus = 'Todas';
  readonly statuses: ('Pendiente' | 'Aceptada' | 'Rechazada')[] = ['Pendiente', 'Aceptada', 'Rechazada'];

  editingReq: AdoptionRequest | null = null;
  modalStatus: 'Pendiente' | 'Aceptada' | 'Rechazada' = 'Pendiente';
  modalComment = '';
  toastMessage = '';

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(): void {
    this.api.getAdoptions().subscribe((data) => (this.requests = data));
  }

  countBy(status: string): number {
    return this.requests.filter((r) => r.estado === status || (status === 'Aceptada' && r.estado === 'Aprobada')).length;
  }

  get filteredRequests(): AdoptionRequest[] {
    if (this.filterStatus === 'Todas') return this.requests;
    return this.requests.filter(
      (r) => r.estado === this.filterStatus || (this.filterStatus === 'Aceptada' && r.estado === 'Aprobada'),
    );
  }

  openModal(req: AdoptionRequest): void {
    this.editingReq = req;
    this.modalStatus = req.estado === 'Aprobada' ? 'Aceptada' : (req.estado || 'Pendiente');
    this.modalComment = req.comentarioAdmin || '';
  }

  saveModal(): void {
    if (!this.editingReq?.id) return;
    this.api.updateAdoption(this.editingReq.id, this.modalStatus, this.modalComment).subscribe(() => {
      this.editingReq = null;
      this.loadRequests();
      this.showToast('Solicitud actualizada y guardada');
    });
  }

  quickUpdate(req: AdoptionRequest, estado: 'Aceptada' | 'Rechazada'): void {
    if (!req.id) return;
    this.api.updateAdoption(req.id, estado, req.comentarioAdmin).subscribe(() => {
      this.loadRequests();
      this.showToast('Solicitud actualizada y guardada');
    });
  }

  deleteReq(id: number): void {
    this.api.deleteAdoption(id).subscribe(() => {
      this.loadRequests();
      this.showToast('Solicitud eliminada');
    });
  }

  private showToast(msg: string): void {
    this.toastMessage = msg;
    setTimeout(() => (this.toastMessage = ''), 3000);
  }
}
