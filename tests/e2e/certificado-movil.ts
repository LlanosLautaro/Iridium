// La app del celular en las pruebas habla cifrado con la PC (T-208): el servidor de la prueba usa un certificado propio
// como el de la PC, y la página sabe su huella como si la hubiera visto la primera vez (`iridiumPruebaCertificado`, lo
// que en el celular hace el complemento nativo). El navegador de la prueba acepta el certificado (`ignoreHTTPSErrors`):
// que el celular acepte solo el de su PC lo prueba `tests/cifrado-celular.test.ts` con el código de Android.
import type { BrowserContext } from '@playwright/test'
import { nuevoCertificado } from '../../src/main/infra/certificado-celular'

export const CERTIFICADO = nuevoCertificado()

/** Para `new Celular({ … })`. */
export const certificadoDeLaPrueba = async () => CERTIFICADO

/** Lo que se suma a `newContext`. */
export const CONTEXTO_CIFRADO = { ignoreHTTPSErrors: true } as const

/** La página ve la huella de la PC de la prueba. */
export async function verCertificado(contexto: BrowserContext): Promise<void> {
  await contexto.addInitScript((h) => {
    ;(window as unknown as { iridiumPruebaCertificado: () => Promise<string> }).iridiumPruebaCertificado =
      async () => h
  }, CERTIFICADO.huella)
}
