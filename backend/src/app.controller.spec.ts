/**
 * Pruebas unitarias del controlador raíz AppController en NestJS.
 * Verifica que el método getHello() retorne el mensaje esperado.
 */
import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseService } from './config/database.service';

describe('AppController', () => {
  let appController: AppController;

  // Antes de cada prueba, crea el módulo de testing con el controlador y servicio raíz
  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        { provide: DatabaseService, useValue: { query: jest.fn().mockResolvedValue({ rows: [] }) } },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  // Verifica que el endpoint raíz responda 'Hello World!'
  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });
});
