// Lo que el conector de Iridium (T-118) sabe de cada proyecto: la biblioteca que trae esta versión, el tipo de la
// ficha y el mismo control del fin de turno. Solo lee.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { textoDelComando } from '../core/control'
import type { ContextoMcp } from '../core/mcp-iridium'
import { NOMBRE_ARCHIVO_METADATOS } from '../core/metadatos'
import { leerBibliotecaParaIa } from './biblioteca'
import { controlarProyecto } from './control'

/** El tipo de la ficha (`tipo`); sin el campo, o sin ficha, una app. */
export async function tipoDeProyecto(carpeta: string): Promise<string> {
  try {
    const ficha = JSON.parse(await readFile(join(carpeta, NOMBRE_ARCHIVO_METADATOS), 'utf8')) as {
      tipo?: unknown
    }
    return typeof ficha.tipo === 'string' && ficha.tipo.trim() ? ficha.tipo.trim() : 'app'
  } catch {
    return 'app'
  }
}

export function contextoMcp(
  carpeta: string,
  o: { version: string; biblioteca: string; controlar?: typeof controlarProyecto },
): ContextoMcp {
  return {
    version: o.version,
    biblioteca: () => leerBibliotecaParaIa(o.biblioteca),
    tipo: () => tipoDeProyecto(carpeta),
    revisar: async () => {
      const avisos = await (o.controlar ?? controlarProyecto)(carpeta)
      return avisos === null ? null : textoDelComando(avisos)
    },
  }
}
