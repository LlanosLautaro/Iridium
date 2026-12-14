// Las mascotas (frente Mascotas, D-352): las de Iridium salen de sus archivos de `docs/diseno/pantallas/` (los mismos
// que ven las maquetas), traídos al armar la app; cambiar un dibujo es cambiar ese archivo. `mascota-muestra.svg` es
// la «tuya» de ejemplo de las maquetas y queda afuera por nombre. Las propias (Crear la mía) llegan con MS-I2.
import { ANIMACIONES, type ListaMascotas, type MascotaVista } from '../../compartido/mascotas'
import { estaLimpia, NOMBRE_SIN_TITULO, repasarMascota } from '../core/mascota'

const ARCHIVOS = import.meta.glob<string>('../../../docs/diseno/pantallas/mascota-*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

/** Las que no son de Iridium aunque estén en esa carpeta. */
const NO_SON_DE_IRIDIUM = new Set(['muestra'])

/** Las de Iridium por id (`brote`), con su dibujo; ordenadas por nombre. */
export function dibujosDeIridium(archivos: Record<string, string> = ARCHIVOS): Map<string, string> {
  const dibujos = new Map<string, string>()
  for (const [ruta, svg] of Object.entries(archivos)) {
    const id = /mascota-([a-z0-9-]+)\.svg$/.exec(ruta)?.[1]
    if (id && !NO_SON_DE_IRIDIUM.has(id)) dibujos.set(id, svg)
  }
  return dibujos
}

/** Lo que Ajustes muestra de cada una: solo las que pasan el repaso (una que falla no entra, y su prueba dice qué). */
export function mascotasDeIridium(dibujos: Map<string, string> = dibujosDeIridium()): MascotaVista[] {
  const lista: MascotaVista[] = []
  for (const [id, svg] of dibujos) {
    const r = repasarMascota(svg)
    if (!estaLimpia(r)) continue
    lista.push({
      de: 'iridium',
      id,
      nombre: r.nombre ?? NOMBRE_SIN_TITULO,
      sePuedeMostrar: true,
      faltan: r.faltan.filter((a) => ANIMACIONES.includes(a)),
      sobra: [],
      detalle: [],
      roto: false,
      vacia: false,
      carpeta: null,
      creada: 0,
    })
  }
  return lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}

/** Todas las que se pueden elegir. */
export function listaMascotas(): ListaMascotas {
  return { iridium: mascotasDeIridium(), propias: [] }
}

/** El dibujo que pide una dirección `mascota://…`, o null (404). Solo las de Iridium, por id exacto. */
export function dibujoPedido(url: string, dibujos: Map<string, string> = dibujosDeIridium()): string | null {
  let u: URL
  try {
    u = new URL(url)
  } catch {
    return null
  }
  const id = /^\/([a-z0-9-]+)\.svg$/.exec(u.pathname)?.[1]
  if (u.hostname !== 'iridium' || !id) return null
  return dibujos.get(id) ?? null
}
