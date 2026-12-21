// Lo que el conector de Iridium (T-118) sabe de cada proyecto: la biblioteca que trae esta versión, el tipo de la
// ficha y el mismo control del fin de turno; y dónde anota (`app/anotar.ts`), con los números de su cuenta.
import { readFile } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'
import { textoDelComando } from '../core/control'
import type { ContextoMcp } from '../core/mcp-iridium'
import { NOMBRE_ARCHIVO_METADATOS } from '../core/metadatos'
import type { TipoNumero } from '../core/paralelo'
import { anotar } from './anotar'
import { leerBibliotecaParaIa } from './biblioteca'
import { controlarProyecto } from './control'
import { anotarPedido, lugarDeSueltas } from './ideas'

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

/** El nombre visible del proyecto: el `nombre` de la ficha o, sin él, el de la carpeta. */
export async function nombreDeProyecto(carpeta: string): Promise<string> {
  try {
    const ficha = JSON.parse(await readFile(join(carpeta, NOMBRE_ARCHIVO_METADATOS), 'utf8')) as {
      nombre?: unknown
    }
    if (typeof ficha.nombre === 'string' && ficha.nombre.trim()) return ficha.nombre.trim()
  } catch {
    // Sin ficha: el de la carpeta.
  }
  return basename(resolve(carpeta))
}

const mismaCarpeta = (a: string, b: string) =>
  resolve(a)
    .replace(/[\\/]+$/, '')
    .toLowerCase() ===
  resolve(b)
    .replace(/[\\/]+$/, '')
    .toLowerCase()

/**
 * `pedir_a_iridium` (D-374): el pedido va a las ideas sueltas de la carpeta Ideas, con el nombre del proyecto que lo
 * pide. Lo que vuelve es lo que lee la IA.
 */
export async function pedirAIridium(
  carpeta: string,
  ideas: string | null,
  args: Record<string, unknown>,
  hoy?: Date,
): Promise<{ ok: boolean; texto: string }> {
  if (!ideas)
    return {
      ok: false,
      texto:
        'Iridium todavía no tiene su carpeta Ideas (la crea al listar los proyectos): prueba en un momento.',
    }
  if (mismaCarpeta(carpeta, ideas))
    return {
      ok: false,
      texto: 'Esta conversación ya es la de Ideas: anota la idea en `sueltas.md` como cualquier idea suelta.',
    }
  const titulo = typeof args.titulo === 'string' ? args.titulo : ''
  const texto = typeof args.texto === 'string' ? args.texto : ''
  const de = await nombreDeProyecto(carpeta)
  const r = await anotarPedido(lugarDeSueltas(ideas), { titulo, texto, de }, hoy)
  if (r.tipo === 'error') return { ok: false, texto: `No se anotó el pedido: ${r.mensaje}.` }
  return {
    ok: true,
    texto:
      `Anotado ${r.codigo} en las ideas de Iridium, como «Pedido de ${de}». El usuario lo ve en Iridium › Ideas › ` +
      'Pedidos y decide si se hace. No lo sumes al trabajo de este proyecto ni lo repitas; si este proyecto ' +
      'necesita esperarlo, dilo en su paso con `depende` (cuando Iridium lo tenga).',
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
    /** La carpeta Ideas de Iridium, adonde van los pedidos (D-374); null si todavía no se conoce. */
    carpetaIdeas?: () => Promise<string | null>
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
    pedir: async (args) => pedirAIridium(carpeta, (await o.carpetaIdeas?.()) ?? null, args, o.hoy?.()),
  }
}
