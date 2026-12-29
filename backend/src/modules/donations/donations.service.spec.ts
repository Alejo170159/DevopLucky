/**
 * Pruebas unitarias de antifraude y anti-duplicados para DonationsService.
 * Aquí verifico que un comprobante con hash SHA-256 o referencia repetida
 * sea rechazado con ConflictException (409 Conflict).
 */
import { ConflictException } from '@nestjs/common';
import { DonationsService } from './donations.service';

describe('DonationsService (Anti-duplicados SHA-256)', () => {
  it('debe rechazar con 409 Conflict cuando el comprobante o referencia ya existe', async () => {
    // Aquí simulo una respuesta de PostgreSQL indicando que el hash/referencia ya fue registrado
    const mockDb = {
      query: jest.fn().mockResolvedValue({ rows: [{ id: 99 }] }),
    } as any;
    const mockNotifications = { create: jest.fn() } as any;

    const service = new DonationsService(mockDb, mockNotifications);

    // Aquí construyo un buffer PNG válido (>500 bytes) en Base64 para pasar magic bytes
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const padded = Buffer.concat([pngHeader, Buffer.alloc(600, 1)]);
    const dataUrl = `data:image/png;base64,${padded.toString('base64')}`;

    await expect(
      service.create({
        donante: 'Prueba Antifraude',
        correo: 'prueba@example.com',
        monto: 25,
        tipo: 'Apadrinamiento',
        numeroComprobante: 'TRF-DUPLICADO-01',
        comprobanteData: dataUrl,
      }),
    ).rejects.toThrow(ConflictException);
  });
});
