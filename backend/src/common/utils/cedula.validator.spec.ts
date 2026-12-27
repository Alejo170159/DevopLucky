/**
 * Pruebas unitarias (TDD) donde verifico mi validador oficial de cédula ecuatoriana (Módulo 10).
 */
import { isValidEcuadorianCedula } from './cedula.validator';

describe('isValidEcuadorianCedula', () => {
  it('debo aceptar una cédula ecuatoriana válida (1710034065)', () => {
    // Compruebo que una cédula real pase la validación
    expect(isValidEcuadorianCedula('1710034065')).toBe(true);
  });

  it('debo rechazar cédulas inválidas o repetidas (1234567890, 0000000000)', () => {
    // Verifico que el algoritmo bloquee cédulas falsas o incompletas
    expect(isValidEcuadorianCedula('1234567890')).toBe(false);
    expect(isValidEcuadorianCedula('0000000000')).toBe(false);
    expect(isValidEcuadorianCedula('12345')).toBe(false);
  });
});
