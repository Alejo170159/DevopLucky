/**
 * Capa de Seguridad y Transversal: Aquí valido la cédula ecuatoriana aplicando el algoritmo oficial de módulo 10.
 * Verifico 10 dígitos numéricos, código de provincia (01-24 o 30), tercer dígito (< 6),
 * rechazo de dígitos repetidos y el dígito verificador final.
 */
export function isValidEcuadorianCedula(cedula: string): boolean {
  // Verifico que la cédula tenga exactamente 10 dígitos numéricos
  if (!/^\d{10}$/.test(cedula)) return false;
  // Rechazo cédulas con todos sus dígitos repetidos (ej. 0000000000)
  if (/^(\d)\1{9}$/.test(cedula)) return false;

  // Valido que los dos primeros dígitos correspondan a una provincia válida o al exterior (30)
  const provincia = Number(cedula.slice(0, 2));
  if ((provincia < 1 || provincia > 24) && provincia !== 30) return false;

  // Verifico que el tercer dígito sea menor a 6 (persona natural)
  const tercerDigito = Number(cedula[2]);
  if (tercerDigito >= 6) return false;

  // Aplico los coeficientes del módulo 10 sobre los primeros 9 dígitos
  const coef = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  let suma = 0;
  for (let i = 0; i < 9; i++) {
    let val = Number(cedula[i]) * coef[i];
    if (val >= 10) val -= 9;
    suma += val;
  }

  // Calculo el dígito verificador esperado y lo comparo con el décimo dígito
  const decenaSuperior = Math.ceil(suma / 10) * 10;
  const digitoEsperado = (decenaSuperior - suma) % 10;
  return digitoEsperado === Number(cedula[9]);
}
