/**
 * Componente raíz de la aplicación Angular.
 * Estructura el layout principal con Header, RouterOutlet y Footer.
 */
// Aquí importo el decorador Component desde el núcleo de Angular
import { Component, inject } from '@angular/core';
import { LoadingService } from './core/services/loading.service';
// Aquí importo RouterOutlet para renderizar dinámicamente las vistas según la ruta activa
import { RouterOutlet } from '@angular/router';
// Aquí importo el componente de barra superior (HeaderComponent)
import { HeaderComponent } from './shared/components/header/header.component';
// Aquí importo el componente de barra inferior líquida y FAB (FooterComponent)
import { FooterComponent } from './shared/components/footer/footer.component';
// Aquí importo el widget flotante del Asistente Lucky
import { LuckyAssistantComponent } from './shared/components/lucky-assistant/lucky-assistant.component';

// Aquí defino los metadatos del componente raíz AppComponent
@Component({
  // Selector HTML usado en index.html (<app-root>)
  selector: 'app-root',
  // Indica que es un componente standalone (sin NgModule)
  standalone: true,
  // Aquí registro los componentes e instructivos que usa su plantilla HTML
  imports: [RouterOutlet, HeaderComponent, FooterComponent, LuckyAssistantComponent],
  // Ruta del archivo HTML de la plantilla
  templateUrl: './app.component.html',
  // Ruta del archivo CSS específico del componente
  styleUrl: './app.component.css',
})
// Aquí exporto la clase principal del componente raíz
export class AppComponent {
  // Aquí inyecto el servicio global de carga para mostrar la barra de progreso superior
  readonly loading = inject(LoadingService);
  // Título institucional de la aplicación
  title = 'Fundación Lucky Bienestar Animal';
}
