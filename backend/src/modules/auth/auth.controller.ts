/**
 * Controlador REST para autenticación y perfil de usuario (/api/auth).
 */
import { Body, Controller, Get, Patch, Post, Query } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { AuthResponse } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() body: { correo: string; password?: string }): Promise<AuthResponse> {
    return this.authService.login(body.correo, body.password ?? '');
  }

  @Post('register')
  register(@Body() body: { nombre: string; correo: string; password?: string }): Promise<AuthResponse> {
    return this.authService.register(body.nombre ?? 'Nuevo Usuario', body.correo, body.password ?? '');
  }

  @Get('perfil')
  getProfile(@Query('correo') correo: string): Promise<Record<string, unknown>> {
    return this.authService.getProfile(correo ?? '');
  }

  @Patch('perfil')
  updateProfile(
    @Body() body: { correo: string; nombre?: string; cedula?: string; telefono?: string; sector?: string; direccion?: string; tipoVivienda?: string; fotoUrl?: string },
  ): Promise<Record<string, unknown>> {
    return this.authService.updateProfile(body.correo, body);
  }

  @Patch('cambiar-password')
  changePassword(
    @Body() body: { correo: string; currentPassword: string; newPassword: string },
  ): Promise<{ message: string }> {
    return this.authService.changePassword(body.correo, body.currentPassword, body.newPassword);
  }
}
