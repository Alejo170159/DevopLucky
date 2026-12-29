/**
 * Controlador REST para el recurso de animales (/api/animals).
 * Expone los endpoints GET, POST, PATCH y DELETE consumidos por Angular.
 */
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { AnimalsService } from './animals.service';
import type { Animal } from './animals.service';

@Controller('animals')
// Aquí defino la clase principal de backend/src/modules/animals/animals.controller.ts
export class AnimalsController {
  constructor(private readonly animalsService: AnimalsService) {}

  /**
   * Obtiene el catálogo completo de animales.
   */
  @Get()
  findAll(): Promise<Animal[]> {
    return this.animalsService.findAll();
  }

  /**
   * Obtiene el detalle de un animal específico por su ID.
   */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Animal> {
    return this.animalsService.findOne(id);
  }

  /**
   * Crea un nuevo registro de animal.
   */
  @Post()
  create(@Body() payload: Omit<Animal, 'id'>): Promise<Animal> {
    return this.animalsService.create(payload);
  }

  /**
   * Actualiza los datos de un animal existente.
   */
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: Partial<Omit<Animal, 'id'>>,
  ): Promise<Animal> {
    return this.animalsService.update(id, payload);
  }

  /**
   * Elimina un animal por su ID.
   */
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<{ deleted: boolean; id: number }> {
    return this.animalsService.remove(id);
  }
}
