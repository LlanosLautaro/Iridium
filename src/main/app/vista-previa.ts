// La vista previa de un enlace pegado en una idea abierta (T-76): Iridium baja la página que se pegó, lee su título, su
// descripción y su imagen, y guarda la imagen con la idea (`docs/ideas/T-n/`, como una imagen pegada) para que la
// tarjeta se vea sin internet. Si el sitio no da nada o no responde, no se escribe nada y queda la Etiqueta de enlace.

import type { DeQuienIdea } from '../../compartido/ideas'
import type { VistaDeEnlace } from '../../compartido/notas'
import { TIPOS_IMAGEN } from '../../compartido/visor'
import { leerVistaPrevia } from '../core/vista-previa'
import type { Imagenes } from '../infra/fotos'
import { traerImagen, traerPagina } from '../infra/vista-previa'
import { enlaceSinVista, guardarVistaDeEnlace, type LugarIdeas, pegarImagenIdea } from './ideas'
import { motivo } from './visor'

/** El lado más largo de la imagen guardada: la tarjeta la muestra chica. */
export const LADO_IMAGEN = 640
/** Una imagen que no se puede achicar (GIF, WebP) se guarda tal cual si no pasa de esto. */
const LARGO_SIN_ACHICAR = 1024 * 1024

export interface ParaLaVista {
  pagina: typeof traerPagina
  imagen: typeof traerImagen
  /** Achicar con Electron (`infra/imagenes.ts`); las pruebas pasan otra. */
  imagenes: Imagenes
}

/** La imagen como se guarda: achicada (PNG si venía en PNG, por la transparencia; si no, JPEG) o tal cual si es chica. */
export function imagenParaGuardar(
  bytes: Buffer,
  mime: string,
  imagenes: Imagenes,
): { mime: string; bytes: Buffer } | null {
  const formato = mime === 'image/png' ? 'png' : 'jpeg'
  const chica = imagenes.achicar(bytes, LADO_IMAGEN, formato)
  if (chica) return { mime: formato === 'png' ? 'image/png' : 'image/jpeg', bytes: chica }
  return TIPOS_IMAGEN[mime] && bytes.length <= LARGO_SIN_ACHICAR ? { mime, bytes } : null
}

export async function vistaDeEnlaceIdea(
  lugar: string | LugarIdeas,
  codigo: string,
  url: string,
  con: ParaLaVista,
  /** De quién es la idea: la abierta, del usuario; un enlace para revisar (T-215), `enlace`. */
  de: DeQuienIdea = 'usuario',
): Promise<VistaDeEnlace> {
  let pagina: { html: string; url: string }
  try {
    pagina = await con.pagina(url)
  } catch (e) {
    return { tipo: 'nada', motivo: motivo(e) }
  }
  const datos = leerVistaPrevia(pagina.html, pagina.url)
  if (!datos.titulo && !datos.descripcion && !datos.imagen)
    return { tipo: 'nada', motivo: 'el sitio no tiene vista previa' }
  let imagen: string | null = null
  let imagenUrl: string | null = null
  if (datos.imagen) {
    try {
      const bajada = await con.imagen(datos.imagen)
      const guardar = imagenParaGuardar(bajada.bytes, bajada.mime, con.imagenes)
      if (guardar) {
        const r = await pegarImagenIdea(
          lugar,
          codigo,
          guardar.mime,
          guardar.bytes.toString('base64'),
          new Date(),
          [de],
        )
        if (r.tipo === 'error') return { tipo: 'nada', motivo: r.mensaje }
        imagen = r.ruta
        imagenUrl = r.url
      }
    } catch {
      // Sin la imagen, la tarjeta va con el título y la descripción.
    }
  }
  if (!datos.titulo && !datos.descripcion && !imagen)
    return { tipo: 'nada', motivo: 'la imagen del sitio no se pudo bajar' }
  let sitio = url
  try {
    sitio = new URL(url).hostname.replace(/^www\./, '')
  } catch {
    // Queda la dirección entera.
  }
  return {
    tipo: 'ok',
    vista: { tipo: 'vista', url, titulo: datos.titulo ?? sitio, descripcion: datos.descripcion, imagen },
    imagenUrl,
  }
}

/**
 * La vista previa de un enlace para revisar recién anotado (T-215): la misma tarjeta que en una idea abierta, guardada
 * en su nota (`docs/ideas/T-n.md`) con la imagen en `docs/ideas/T-n/`, para que su renglón la muestre. Una vez: si ya
 * tiene nota, o no es un enlace, `nada`.
 */
export async function vistaDeEnlaceAnotado(
  lugar: string | LugarIdeas,
  codigo: string,
  con: ParaLaVista,
): Promise<VistaDeEnlace> {
  const url = await enlaceSinVista(lugar, codigo).catch(() => null)
  if (!url) return { tipo: 'nada', motivo: 'no es un enlace sin vista previa' }
  const r = await vistaDeEnlaceIdea(lugar, codigo, url, con, 'enlace')
  if (r.tipo !== 'ok') return r
  const g = await guardarVistaDeEnlace(lugar, codigo, r.vista)
  return g.tipo === 'ok' ? r : { tipo: 'nada', motivo: g.mensaje }
}

/** Un punto rojo de 1×1 en PNG: la imagen del sitio de prueba. */
const PNG_PRUEBA = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==',
  'base64',
)

/**
 * Con qué se baja la vista previa. `IRIDIUM_VISTA_PREVIA=falsa`: un sitio de prueba, sin internet (cada página tiene su
 * título, una descripción y una imagen; una dirección con «sin-vista» no tiene nada). Con `IRIDIUM_DATOS` y sin la
 * variable, ninguna: las pruebas nunca salen a internet.
 */
export function paraLaVista(imagenes: Imagenes, entorno: NodeJS.ProcessEnv = process.env): ParaLaVista {
  const modo = entorno.IRIDIUM_VISTA_PREVIA ?? (entorno.IRIDIUM_DATOS ? 'no' : 'real')
  if (modo === 'falsa')
    return {
      pagina: async (url) => {
        if (url.includes('sin-vista')) return { html: '<html><body>Nada</body></html>', url }
        const sitio = new URL(url).hostname
        return {
          html: `<head><meta property="og:title" content="La página de ${sitio}"><meta property="og:description" content="Una descripción de prueba del sitio."><meta property="og:image" content="https://ejemplo.com/vista.png"></head>`,
          url,
        }
      },
      imagen: async () => ({ bytes: PNG_PRUEBA, mime: 'image/png' }),
      imagenes,
    }
  if (modo === 'no') {
    const sin = async (): Promise<never> => {
      throw new Error('las pruebas no salen a internet')
    }
    return { pagina: sin, imagen: sin, imagenes }
  }
  return { pagina: (url) => traerPagina(url), imagen: (url) => traerImagen(url), imagenes }
}
