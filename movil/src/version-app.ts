// Las versiones de la app del celular (AN-I4), sin Capacitor: las usan la app y las pruebas.
import type { AppCelular } from '../../src/compartido/celular'

/** El número de Android de una versión `a.b.c`, como lo arma `armar-apk.mjs`. */
export function codigoDeVersion(version: string): number {
  const [a = 0, b = 0, c = 0] = version.split('.').map(Number)
  return a * 10000 + b * 100 + c
}

/** Si la PC tiene una versión más nueva que la instalada. */
export function hayNueva(instalada: number, enLaPc: AppCelular | null): enLaPc is AppCelular {
  return enLaPc !== null && enLaPc.codigo > instalada
}
