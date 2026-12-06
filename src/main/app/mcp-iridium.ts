// Lo que el conector de Iridium (T-118) sabe de cada proyecto: la biblioteca que trae esta versión, el tipo de la
// ficha y el mismo control del fin de turno; y dónde anota (`app/anotar.ts`), con los números de su cuenta.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { textoDelComando } from '../core/control'
import type { ContextoMcp } from '../core/mcp-iridium'
import { NOMBRE_ARCHIVO_METADATOS } from '../core/metadatos'
import type { TipoNumero } from '../core/paralelo'
import { anotar } from './anotar'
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
  o: {
    version: string
    biblioteca: string
    controlar?: typeof controlarProyecto
    /** El número que sigue para esa carpeta (`darNumero`, la misma cuenta que `iridium-numero`). */
    numerar: (carpeta: string, tipo: TipoNumero) => Promise<string>
    /** La carpeta del frente si la carpeta es una copia en paralelo; si no, null. */
    frenteDeCopia: (carpeta: string) => Promise<string | null>
    hoy?: () => Date
  },
): ContextoMcp {
  return {
    version: o.version,
    biblioteca: () => leerBibliotecaParaIa(o.biblioteca),
    tipo: () => tipoDeProyecto(carpeta),
    revisar: async () => {
      const avisos = await (o.controlar ?? controlarProyecto)(carpeta)
      return avisos === null ? null : textoDelComando(avisos)
    },
    anotar: (que, args) =>
      anotar(carpeta, que, args, {
        numerar: (tipo) => o.numerar(carpeta, tipo),
        frenteDeCopia: () => o.frenteDeCopia(carpeta),
        ...(o.hoy ? { hoy: o.hoy } : {}),
      }),
  }
}
