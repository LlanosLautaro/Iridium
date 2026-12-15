// El protocolo `mascota://` (D-352, `diseno-tecnico.md` › Servir una mascota): la conversación, Ajustes y la vista
// previa muestran la mascota como imagen desde acá. Sirve solo los dibujos de las mascotas, con los colores del tema y,
// con `quieta=1`, la regla que la deja quieta; sin red (su política no deja pedir nada).
import { ESQUEMA_MASCOTA } from '../../compartido/mascotas'
import { POLITICA_MASCOTA, servirMascota } from '../core/mascota'
import { dibujoPedido } from './mascotas'

export { ESQUEMA_MASCOTA }

/** Se registra con los demás en el único `registerSchemesAsPrivileged` de `main/index.ts`. */
export const ESQUEMA_MASCOTAS = {
  scheme: ESQUEMA_MASCOTA,
  privileges: { standard: true, supportFetchAPI: false },
}

/**
 * La respuesta para `protocol.handle`: el dibujo listo, o un 404. `temaCss`, los colores del tema actual;
 * `carpetaIridium`, donde están las propias (null: solo las de Iridium).
 */
export async function responderMascota(
  url: string,
  temaCss: () => Promise<string>,
  carpetaIridium: () => Promise<string | null> = async () => null,
): Promise<Response> {
  const svg = await dibujoPedido(url, await carpetaIridium().catch(() => null))
  if (svg === null) return new Response('No es una mascota', { status: 404 })
  let quieta = false
  try {
    quieta = new URL(url).searchParams.get('quieta') === '1'
  } catch {}
  const css = await temaCss().catch(() => '')
  return new Response(servirMascota(svg, css, quieta), {
    headers: {
      'content-type': 'image/svg+xml',
      'content-security-policy': POLITICA_MASCOTA,
      'cache-control': 'no-store',
    },
  })
}
