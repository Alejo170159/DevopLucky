/**
 * Minimapa interactivo de Quito, Ecuador usando Leaflet + OpenStreetMap.
 * Incluye invalidateSize() al abrir el modal, coordenadas exactas de Quito (-0.1807, -78.4678),
 * botón "Mi ubicación en tiempo real" con navigator.geolocation y círculo de precisión.
 */
import { AfterViewInit, Component, EventEmitter, OnDestroy, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import * as L from 'leaflet';

@Component({
  selector: 'app-quito-map',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="border-radius:22px;overflow:hidden;border:1.5px solid var(--md-sys-color-outline-variant);background:var(--md-sys-color-surface-container-low);">
      <div id="quito-leaflet-map" style="width:100%;height:240px;z-index:1;"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;padding:0.6rem 0.85rem;background:var(--md-sys-color-surface-container);">
        <button type="button" (click)="locateMe()" class="m3-btn-filled" style="padding:0.35rem 0.9rem;font-size:0.8rem;">
          <span class="material-symbols-outlined" style="font-size:16px;">my_location</span>
          <span>Mi ubicación en tiempo real</span>
        </button>
        <button type="button" (click)="centerQuito()" class="m3-btn-tonal" style="padding:0.35rem 0.85rem;font-size:0.8rem;">
          Centrar en Quito
        </button>
      </div>
      @if (geoError) {
        <p style="padding:0.45rem 0.85rem;font-size:0.8rem;color:#ba1a1a;background:var(--md-sys-color-error-container);margin:0;">
          {{ geoError }}
        </p>
      }
    </div>
  `,
})
// Aquí defino la clase principal de frontend/src/app/shared/components/quito-map/quito-map.component.ts
export class QuitoMapComponent implements AfterViewInit, OnDestroy {
  private readonly http = inject(HttpClient);
  @Output() locationSelected = new EventEmitter<{ address: string; lat: number; lng: number }>();

  private map?: L.Map;
  private marker?: L.Marker;
  private accuracyCircle?: L.Circle;
  geoError = '';

  ngAfterViewInit(): void {
    setTimeout(() => this.initMap(), 100);
  }

  private initMap(): void {
    const quitoCoords: L.LatLngExpression = [-0.1807, -78.4678];
    this.map = L.map('quito-leaflet-map').setView(quitoCoords, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
    }).addTo(this.map);

    const orangePin = L.divIcon({
      className: 'm3-map-pin',
      html: '<div style="width:24px;height:24px;border-radius:9999px;background:#e65100;border:3px solid #fff;box-shadow:0 4px 12px rgba(230,81,0,0.6);"></div>',
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    this.marker = L.marker(quitoCoords, { draggable: true, icon: orangePin }).addTo(this.map);

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.marker?.setLatLng(e.latlng);
      this.reverseGeocode(e.latlng.lat, e.latlng.lng);
    });

    this.marker.on('dragend', () => {
      const pos = this.marker?.getLatLng();
      if (pos) this.reverseGeocode(pos.lat, pos.lng);
    });

    // Recalcula el tamaño del mapa dentro del modal para evitar cuadros grises
    setTimeout(() => this.map?.invalidateSize(), 250);
  }

  locateMe(): void {
    this.geoError = '';
    if (!navigator.geolocation) {
      this.geoError = 'Tu navegador no soporta geolocalización.';
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        this.map?.flyTo([latitude, longitude], 16);
        this.marker?.setLatLng([latitude, longitude]);
        if (this.accuracyCircle) {
          this.accuracyCircle.remove();
        }
        if (this.map) {
          this.accuracyCircle = L.circle([latitude, longitude], {
            radius: Math.min(accuracy, 150),
            color: '#e65100',
            fillColor: '#ff8a00',
            fillOpacity: 0.18,
          }).addTo(this.map);
        }
        this.reverseGeocode(latitude, longitude);
      },
      () => {
        this.geoError = 'Permiso de ubicación denegado o no disponible. Actívalo en tu navegador.';
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }

  private reverseGeocode(lat: number, lng: number): void {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`;
    this.http.get<{ display_name?: string }>(url).subscribe({
      next: (res) => {
        const address = res.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}, Quito`;
        this.locationSelected.emit({ address, lat, lng });
      },
      error: () => {
        this.locationSelected.emit({ address: `${lat.toFixed(5)}, ${lng.toFixed(5)}, Quito`, lat, lng });
      },
    });
  }

  centerQuito(): void {
    this.map?.flyTo([-0.1807, -78.4678], 13);
    this.marker?.setLatLng([-0.1807, -78.4678]);
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }
}
