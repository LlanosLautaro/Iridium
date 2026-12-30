// Un GitHub de mentira en esta PC (`IRIDIUM_BIBLIOTECA_GITHUB=http://127.0.0.1:<puerto>`, PL-I30): las pruebas hacen los
// mismos pedidos que la app de verdad, y ninguno sale. Cada dirección va al servidor con su dominio adelante:
// `https://github.com/x` es `<base>/github.com/x`.
import type { Credencial } from './github'
import type { Pedir } from './tienda'

export const REPO_DE_PRUEBA = 'muestra/iridium'

export function githubDePrueba(
  base: string,
): { pedir: Pedir; sesion: () => Promise<Credencial>; cuentas: () => Promise<string[]> } | null {
  // Solo esta PC: una variable mal puesta no manda nada a otro lado.
  if (!/^http:\/\/127\.0\.0\.1:\d{1,5}$/.test(base)) return null
  return {
    pedir: (url, opciones) => {
      const u = new URL(url)
      return fetch(`${base}/${u.hostname}${u.pathname}${u.search}`, opciones)
    },
    sesion: async () => ({ usuario: 'muestra', clave: 'de-prueba' }),
    cuentas: async () => ['muestra'],
  }
}
