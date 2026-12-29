/**
 * Controlador REST para donaciones, apadrinamientos y verificación de comprobantes (/api/donations).
 */
import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { DonationsService } from './donations.service';
import type { Donation, DonationStatus } from './donations.service';
import { AdminGuard } from '../../common/guards/admin.guard';

@Controller('donations')
// Aquí defino la clase principal de backend/src/modules/donations/donations.controller.ts
export class DonationsController {
  constructor(private readonly donationsService: DonationsService) {}

  @Get()
  findAll(): Promise<Donation[]> {
    return this.donationsService.findAll();
  }

  @Post()
  create(@Body() payload: Omit<Donation, 'id' | 'fecha' | 'estado'>): Promise<Donation> {
    return this.donationsService.create(payload);
  }

  @UseGuards(AdminGuard)
  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { estado: DonationStatus },
  ): Promise<Donation> {
    return this.donationsService.updateStatus(id, body.estado);
  }
}
