/**
 * Componente de autocompletado en vivo de calles y direcciones reales de Quito, Ecuador.
 * Consulta la API pública de OpenStreetMap (Nominatim) con debounceTime(350)
 * y permite también escribir cualquier dirección manual sin bloquear al usuario.
 */
import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Subject, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';

interface NominatimResult {
  display_name: string;
}

@Component({
  selector: 'app-quito-location-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="position:relative;">
      <div style="position:relative;display:flex;align-items:center;">
        <span class="material-symbols-outlined" style="position:absolute;left:14px;color:var(--md-sys-color-primary);font-size:20px;pointer-events:none;">
          location_on
        </span>
        <input
          type="text"
          [ngModel]="value"
          (ngModelChange)="onInput($event)"
          (focus)="showDropdown = true"
          (blur)="hideDelayed()"
          [placeholder]="placeholder"
          class="m3-input"
          style="padding-left:2.65rem;"
          autocomplete="off"
        />
      </div>

      @if (showDropdown && (suggestions.length > 0 || (value && value.trim().length >= 3))) {
        <ul style="position:absolute;top:calc(100% + 6px);left:0;right:0;background:var(--md-sys-color-surface-container-low);border:1px solid var(--md-sys-color-outline-variant);border-radius:20px;list-style:none;padding:0.4rem;margin:0;z-index:350;max-height:240px;overflow-y:auto;box-shadow:0 8px 24px rgba(35,25,21,0.16);">
          @for (item of suggestions; track item.display_name) {
            <li
              (mousedown)="selectPlace(item.display_name)"
              style="padding:0.6rem 0.9rem;border-radius:12px;cursor:pointer;display:flex;align-items:flex-start;gap:8px;font-size:0.88rem;color:var(--md-sys-color-on-surface);"
              onmouseover="this.style.backgroundColor='var(--md-sys-color-secondary-container)'"
              onmouseout="this.style.backgroundColor='transparent'"
            >
              <span class="material-symbols-outlined" style="font-size:18px;color:var(--md-sys-color-primary);margin-top:2px;">pin_drop</span>
              <div>
                <div style="font-weight:700;">{{ item.display_name.split(',')[0] }}</div>
                <div style="font-size:0.78rem;color:var(--md-sys-color-on-surface-variant);">{{ item.display_name }}</div>
              </div>
            </li>
          }
          @if (value && value.trim().length >= 3) {
            <li
              (mousedown)="selectPlace(value.trim() + ', Quito')"
              style="padding:0.6rem 0.9rem;border-radius:12px;cursor:pointer;display:flex;align-items:center;gap:8px;font-size:0.88rem;color:var(--md-sys-color-primary);font-weight:700;border-top:1px solid var(--md-sys-color-outline-variant);margin-top:0.25rem;"
            >
              <span class="material-symbols-outlined" style="font-size:18px;">add_location_alt</span>
              <span>Usar "{{ value.trim() }}, Quito"</span>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/shared/components/quito-location-input/quito-location-input.component.ts
export class QuitoLocationInputComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly search$ = new Subject<string>();

  @Input() value = '';
  @Input() placeholder = 'Ej: Calle Zulema, Calle Ángel, Av. Amazonas...';
  @Output() valueChange = new EventEmitter<string>();

  showDropdown = false;
  suggestions: NominatimResult[] = [];

  ngOnInit(): void {
    this.search$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((query) => {
          const clean = query.trim();
          if (clean.length < 3) return of([]);
          const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=ec&addressdetails=1&namedetails=1&limit=15&bounded=0&viewbox=-78.65,0.05,-78.30,-0.45&q=${encodeURIComponent(clean + ', Quito, Ecuador')}`;
          return this.http.get<NominatimResult[]>(url).pipe(catchError(() => of([])));
        }),
      )
      .subscribe((results) => {
        this.suggestions = results;
        this.showDropdown = results.length > 0;
      });
  }

  onInput(val: string): void {
    this.value = val;
    this.valueChange.emit(val);
    this.search$.next(val);
  }

  selectPlace(place: string): void {
    this.value = place;
    this.valueChange.emit(place);
    this.showDropdown = false;
  }

  hideDelayed(): void {
    setTimeout(() => (this.showDropdown = false), 180);
  }
}
