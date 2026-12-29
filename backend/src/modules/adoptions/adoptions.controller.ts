/**
 * Controlador REST para solicitudes de adopción (/api/adoptions).
 */
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { AdoptionsService } from './adoptions.service';
import type { AdoptionRequest } from './adoptions.service';
import { AdminGuard } from '../../common/guards/admin.guard';

@Controller('adoptions')
// Aquí defino la clase principal de backend/src/modules/adoptions/adoptions.controller.ts
export class AdoptionsController {
  constructor(private readonly adoptionsService: AdoptionsService) {}

  @Get()
  findAll(): Promise<AdoptionRequest[]> {
    return this.adoptionsService.findAll();
  }

  @Post()
  create(@Body() payload: Omit<AdoptionRequest, 'id' | 'estado' | 'fecha'>): Promise<AdoptionRequest> {
    return this.adoptionsService.create(payload);
  }

  @UseGuards(AdminGuard)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { estado: AdoptionRequest['estado']; comentarioAdmin?: string },
  ): Promise<AdoptionRequest> {
    return this.adoptionsService.update(id, body.estado, body.comentarioAdmin);
  }

  @UseGuards(AdminGuard)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number): Promise<{ deleted: boolean; id: number }> {
    return this.adoptionsService.remove(id);
  }
}
