/**
 * Componente TimePicker (reloj) personalizado 100% Material Design 3 Expressive.
 * Reemplaza por completo al <input type="time"> nativo del navegador.
 */
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-m3-timepicker',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="position:relative;">
      <button
        type="button"
        (click)="open = !open"
        class="m3-input"
        style="display:flex;align-items:center;justify-content:space-between;cursor:pointer;text-align:left;"
      >
        <span>{{ value || 'Seleccionar hora' }}</span>
        <span class="material-symbols-outlined" style="color:var(--md-sys-color-primary);font-size:20px;">schedule</span>
      </button>

      @if (open) {
        <div
          class="m3-card"
          style="position:absolute;top:calc(100% + 8px);right:0;width:290px;z-index:400;border-radius:26px;padding:1.15rem;box-shadow:0 12px 32px rgba(35,25,21,0.18);"
        >
          <div style="display:flex;justify-content:center;align-items:center;gap:0.5rem;margin-bottom:1rem;">
            <button
              type="button"
              (click)="mode = 'hour'"
              [style.background]="mode === 'hour' ? 'var(--md-sys-color-primary-container)' : 'var(--md-sys-color-surface-container)'"
              style="padding:0.5rem 1rem;border-radius:16px;border:1.5px solid var(--md-sys-color-primary);font-size:1.35rem;font-weight:800;cursor:pointer;"
            >
              {{ selectedHour }}
            </button>
            <span style="font-size:1.35rem;font-weight:800;">:</span>
            <button
              type="button"
              (click)="mode = 'minute'"
              [style.background]="mode === 'minute' ? 'var(--md-sys-color-primary-container)' : 'var(--md-sys-color-surface-container)'"
              style="padding:0.5rem 1rem;border-radius:16px;border:1.5px solid var(--md-sys-color-primary);font-size:1.35rem;font-weight:800;cursor:pointer;"
            >
              {{ selectedMinute }}
            </button>
          </div>

          @if (mode === 'hour') {
            <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;">
              @for (h of hours; track h) {
                <button
                  type="button"
                  (click)="selectedHour = h; mode = 'minute'"
                  [style.background]="selectedHour === h ? 'var(--md-sys-color-primary)' : 'var(--md-sys-color-surface-container)'"
                  [style.color]="selectedHour === h ? '#ffffff' : 'var(--md-sys-color-on-surface)'"
                  style="height:32px;border-radius:9999px;border:none;cursor:pointer;font-weight:600;font-size:0.8rem;"
                >
                  {{ h }}
                </button>
              }
            </div>
          } @else {
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">
              @for (m of minutes; track m) {
                <button
                  type="button"
                  (click)="selectedMinute = m"
                  [style.background]="selectedMinute === m ? 'var(--md-sys-color-primary)' : 'var(--md-sys-color-surface-container)'"
                  [style.color]="selectedMinute === m ? '#ffffff' : 'var(--md-sys-color-on-surface)'"
                  style="height:34px;border-radius:9999px;border:none;cursor:pointer;font-weight:600;font-size:0.85rem;"
                >
                  {{ m }}
                </button>
              }
            </div>
          }

          <div style="display:flex;justify-content:flex-end;gap:0.5rem;margin-top:1rem;">
            <button type="button" (click)="open = false" class="m3-btn-tonal" style="padding:0.35rem 0.85rem;font-size:0.8rem;">Cancelar</button>
            <button type="button" (click)="confirmTime()" class="m3-btn-filled" style="padding:0.35rem 0.85rem;font-size:0.8rem;">Aceptar</button>
          </div>
        </div>
      }
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/shared/components/m3-timepicker/m3-timepicker.component.ts
export class M3TimePickerComponent implements OnInit {
  @Input() value = '10:00';
  @Output() valueChange = new EventEmitter<string>();

  open = false;
  mode: 'hour' | 'minute' = 'hour';
  selectedHour = '10';
  selectedMinute = '00';

  readonly hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
  readonly minutes = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];

  ngOnInit(): void {
    if (this.value && this.value.includes(':')) {
      const [h, m] = this.value.split(':');
      this.selectedHour = h.padStart(2, '0');
      this.selectedMinute = m.padStart(2, '0');
    }
  }

  confirmTime(): void {
    this.value = `${this.selectedHour}:${this.selectedMinute}`;
    this.valueChange.emit(this.value);
    this.open = false;
  }
}
