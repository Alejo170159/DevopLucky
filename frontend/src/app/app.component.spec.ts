/**
 * Pruebas unitarias del componente raíz AppComponent en Angular.
 * Verifica la creación del componente y el título configurado.
 */
// Importa TestBed para configurar y ejecutar pruebas de componentes en Angular
import { TestBed } from '@angular/core/testing';
// Importa el componente raíz AppComponent que será evaluado
import { AppComponent } from './app.component';

// Define la suite de pruebas unitarias para AppComponent
describe('AppComponent', () => {
  // Se ejecuta antes de cada prueba para preparar el entorno de testing
  beforeEach(async () => {
    // Configura el módulo de pruebas importando el componente standalone AppComponent
    await TestBed.configureTestingModule({
      // Lista de componentes standalone necesarios para la prueba
      imports: [AppComponent],
    // Compila la plantilla y estilos del componente antes de ejecutar los tests
    }).compileComponents();
  // Cierre del bloque beforeEach
  });

  // Caso de prueba 1: verifica que la instancia de AppComponent se cree correctamente
  it('should create the app', () => {
    // Crea una instancia de prueba (fixture) de AppComponent
    const fixture = TestBed.createComponent(AppComponent);
    // Obtiene la instancia de la clase TypeScript del componente
    const app = fixture.componentInstance;
    // Comprueba que la instancia exista y sea válida
    expect(app).toBeTruthy();
  // Cierre del primer caso de prueba
  });

  // Caso de prueba 2: verifica que el título coincida con el nombre de la fundación
  it(`should have the 'Fundación Lucky Bienestar Animal' title`, () => {
    // Crea una nueva instancia de prueba de AppComponent
    const fixture = TestBed.createComponent(AppComponent);
    // Obtiene la instancia del componente para leer su propiedad title
    const app = fixture.componentInstance;
    // Verifica que el valor de title sea exactamente 'Fundación Lucky Bienestar Animal'
    expect(app.title).toEqual('Fundación Lucky Bienestar Animal');
  // Cierre del segundo caso de prueba
  });
// Cierre de la suite describe
});
