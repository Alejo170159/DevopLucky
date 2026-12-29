/**
 * Componente DatePicker personalizado 100% Material Design 3 Expressive.
 * Reemplaza por completo al <input type="date"> nativo del navegador.
 */
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-m3-datepicker',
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
        <span>{{ value || 'Seleccionar fecha' }}</span>
        <span class="material-symbols-outlined" style="color:var(--md-sys-color-primary);font-size:20px;">calendar_today</span>
      </button>

      @if (open) {
        <div
          class="m3-card"
          style="position:absolute;top:calc(100% + 8px);left:0;width:300px;z-index:400;border-radius:26px;padding:1.15rem;box-shadow:0 12px 32px rgba(35,25,21,0.18);"
        >
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.85rem;">
            <button type="button" (click)="changeMonth(-1)" class="m3-btn-tonal" style="padding:0.35rem 0.7rem;">‹</button>
            <strong style="font-size:0.95rem;">{{ monthNames[viewMonth] }} {{ viewYear }}</strong>
            <button type="button" (click)="changeMonth(1)" class="m3-btn-tonal" style="padding:0.35rem 0.7rem;">›</button>
          </div>

          <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:0.75rem;color:var(--md-sys-color-on-surface-variant);margin-bottom:0.35rem;">
            <span>D</span><span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span>
          </div>

          <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;">
            @for (cell of calendarCells; track $index) {
              @if (cell === null) {
                <span></span>
              } @else {
                <button
                  type="button"
                  (click)="selectDay(cell)"
                  [style.background]="isSelected(cell) ? 'var(--md-sys-color-primary)' : 'transparent'"
                  [style.color]="isSelected(cell) ? '#ffffff' : 'var(--md-sys-color-on-surface)'"
                  [style.border]="isToday(cell) && !isSelected(cell) ? '1.5px solid var(--md-sys-color-primary)' : 'none'"
                  style="height:34px;border-radius:9999px;cursor:pointer;font-weight:600;font-size:0.85rem;"
                >
                  {{ cell }}
                </button>
              }
            }
          </div>

          <div style="display:flex;justify-content:space-between;margin-top:0.9rem;">
            <button type="button" (click)="clearDate()" class="m3-btn-outlined" style="padding:0.35rem 0.85rem;font-size:0.8rem;">Limpiar</button>
            <button type="button" (click)="selectToday()" class="m3-btn-tonal" style="padding:0.35rem 0.85rem;font-size:0.8rem;">Hoy</button>
          </div>
        </div>
      }
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/shared/components/m3-datepicker/m3-datepicker.component.ts
export class M3DatePickerComponent implements OnInit {
  @Input() value = '';
  @Output() valueChange = new EventEmitter<string>();

  open = false;
  viewYear = new Date().getFullYear();
  viewMonth = new Date().getMonth();

  readonly monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  ngOnInit(): void {
    if (this.value) {
      const [y, m] = this.value.split('-').map(Number);
      if (y && m) {
        this.viewYear = y;
        this.viewMonth = m - 1;
      }
    }
  }

  get calendarCells(): (number | null)[] {
    const firstDay = new Date(this.viewYear, this.viewMonth, 1).getDay();
    const daysInMonth = new Date(this.viewYear, this.viewMonth + 1, 0).getDate();
    const cells: (number | null)[] = Array(firstDay).fill(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }

  changeMonth(delta: number): void {
    this.viewMonth += delta;
    if (this.viewMonth < 0) {
      this.viewMonth = 11;
      this.viewYear--;
    } else if (this.viewMonth > 11) {
      this.viewMonth = 0;
      this.viewYear++;
    }
  }

  selectDay(day: number): void {
    const mm = String(this.viewMonth + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    this.value = `${this.viewYear}-${mm}-${dd}`;
    this.valueChange.emit(this.value);
    this.open = false;
  }

  selectToday(): void {
    const now = new Date();
    this.viewYear = now.getFullYear();
    this.viewMonth = now.getMonth();
    this.selectDay(now.getDate());
  }

  clearDate(): void {
    this.value = '';
    this.valueChange.emit('');
    this.open = false;
  }

  isSelected(day: number): boolean {
    const mm = String(this.viewMonth + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return this.value === `${this.viewYear}-${mm}-${dd}`;
  }

  isToday(day: number): boolean {
    const now = new Date();
    return (
      now.getFullYear() === this.viewYear &&
      now.getMonth() === this.viewMonth &&
      now.getDate() === day
    );
  }
}
