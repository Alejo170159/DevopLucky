/**
 * Pruebas unitarias (TDD) donde verifico que mi AdminGuard bloquee accesos no autorizados.
 */
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { AdminGuard } from './admin.guard';

describe('AdminGuard', () => {
  const guard = new AdminGuard();

  // Simulo un contexto HTTP con o sin cabecera Authorization
  const mockContext = (authHeader?: string): ExecutionContext =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({
          headers: authHeader ? { authorization: authHeader } : {},
        }),
      }),
    }) as unknown as ExecutionContext;

  it('debo permitir acceso con token válido de administrador', () => {
    expect(guard.canActivate(mockContext('Bearer mock-jwt-token-lucky-admin-2026'))).toBe(true);
  });

  it('debo lanzar ForbiddenException sin token o con token inválido', () => {
    expect(() => guard.canActivate(mockContext())).toThrow(ForbiddenException);
    expect(() => guard.canActivate(mockContext('Bearer token-falso'))).toThrow(ForbiddenException);
  });
});
