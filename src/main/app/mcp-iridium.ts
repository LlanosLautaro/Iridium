// Lo que el conector de Iridium (T-118) sabe de cada proyecto: la carpeta de la biblioteca, el tipo de la
// ficha y el mismo control del fin de turno; y dónde anota (`app/anotar.ts`), con los números de su cuenta.
import { readFile } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'
import { textoDelComando, tieneFramework } from '../core/control'
import type { HerramientaEncargos, RolEncargos } from '../core/encargos-textos'
import type { ContextoMcp } from '../core/mcp-iridium'
import { NOMBRE_ARCHIVO_METADATOS } from '../core/metadatos'
import type { TipoNumero } from '../core/paralelo'
import type { Privado } from '../core/repaso'
import { leerSiExiste } from '../infra/documentos'
import { datosDeLaPC, nombresDeProyectos } from '../infra/privado-de-la-pc'
import { anotar } from './anotar'
import { leerBibliotecaParaIa } from './biblioteca'
import { controlarProyecto } from './control'
import type { HerramientaEnlaces } from './enlaces'
import {
  anotarPedido,
  type LugarIdeas,
  lugarDeProyecto,
  lugarDeSueltas,
  type NombresDePedidos,
} from './ideas'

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

/**
 * Lo privado que no puede decir una entrada de la Biblioteca (E-83): los nombres de todos los proyectos de la carpeta de
 * proyectos y el de la conversación, esa carpeta, el usuario y su correo. «Iridium» es el producto, no un proyecto.
 * @param esProyecto no lo son Ideas ni Skills: sus nombres son palabras comunes.
 */
export async function privadoDeEstaPc(raiz: string, proyecto: string, esProyecto = true): Promise<Privado> {
  // Se miran los proyectos al lado de uno que no está: así no se saltea ninguno.
  const nombres = nombresDeProyectos(join(raiz, '.ninguno'))
  if (esProyecto) nombres.push(basename(proyecto), await nombreDeProyecto(proyecto))
  return {
    ...datosDeLaPC(proyecto),
    carpetaProyectos: raiz,
    proyectos: [...new Set(nombres)].filter((n) => n && !/^iridium$/i.test(n)),
  }
}

const mismaCarpeta = (a: string, b: string) =>
  resolve(a)
    .replace(/[\\/]+$/, '')
    .toLowerCase() ===
  resolve(b)
    .replace(/[\\/]+$/, '')
    .toLowerCase()

/** El proyecto de Iridium en esta PC (D-378): la carpeta de su código y dónde van los nombres de los que piden. */
export interface IridiumEnEstaPc {
  carpeta: string
  /** El número que da Iridium para un `T-n` de ese proyecto. */
  numerar: () => Promise<string>
  nombres: NombresDePedidos
  /** Guarda solo en git el pedido (T-435). */
  registro?: LugarIdeas['registro']
}

/**
 * `pedir_a_iridium` (D-374, D-378): si esta PC tiene el proyecto de Iridium (con el framework), el pedido va a su
 * `docs/trabajo.md` sin `De:`, y el nombre del proyecto que pide queda en los datos de esta PC (D-082); si no, a las
 * ideas sueltas de la carpeta Ideas, con el nombre. Lo que vuelve es lo que lee la IA.
 */
export async function pedirAIridium(
  carpeta: string,
  ideas: string | null,
  args: Record<string, unknown>,
  hoy?: Date,
  iridium?: IridiumEnEstaPc | null,
): Promise<{ ok: boolean; texto: string }> {
  const titulo = typeof args.titulo === 'string' ? args.titulo : ''
  const texto = typeof args.texto === 'string' ? args.texto : ''
  const de = await nombreDeProyecto(carpeta)
  const despues =
    'El usuario lo ve en Iridium › Ideas y decide si se hace. No lo sumes al trabajo de este proyecto ni lo ' +
    'repitas; si este proyecto necesita esperarlo, dilo en su paso con `depende` (cuando Iridium lo tenga).'
  if (iridium && mismaCarpeta(carpeta, iridium.carpeta))
    return {
      ok: false,
      texto:
        'Esta conversación ya es la del proyecto de Iridium: anótalo con anotar_trabajo, como cualquier trabajo.',
    }
  if (iridium && tieneFramework((await leerSiExiste(iridium.carpeta, 'docs/README.md'))?.texto ?? null)) {
    const lugar = {
      ...lugarDeProyecto(iridium.carpeta),
      numerar: iridium.numerar,
      ...(iridium.registro ? { registro: iridium.registro } : {}),
    }
    const r = await anotarPedido(lugar, { titulo, texto, de: '' }, hoy)
    if (r.tipo === 'error') return { ok: false, texto: `No se anotó el pedido: ${r.mensaje}.` }
    // Si no se pudo guardar el nombre, el pedido igual quedó: se ve «Pedido de otro proyecto».
    await iridium.nombres.anotar(iridium.carpeta, r.codigo, de).catch(() => {})
    return {
      ok: true,
      texto: `Anotado ${r.codigo} en las ideas del proyecto de Iridium, como «Pedido de ${de}». ${despues}`,
    }
  }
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
  const r = await anotarPedido(lugarDeSueltas(ideas), { titulo, texto, de }, hoy)
  if (r.tipo === 'error') return { ok: false, texto: `No se anotó el pedido: ${r.mensaje}.` }
  return {
    ok: true,
    texto: `Anotado ${r.codigo} en las ideas de Iridium, como «Pedido de ${de}». ${despues}`,
  }
}

export function contextoMcp(
  carpeta: string,
  o: {
    version: string
    /** De dónde se lee la biblioteca (D-429). */
    biblioteca: () => Promise<string>
    controlar?: typeof controlarProyecto
    /** El número que sigue para esa carpeta (`darNumero`, la misma cuenta que `iridium-numero`). */
    numerar: (carpeta: string, tipo: TipoNumero) => Promise<string>
    /** La carpeta del frente si la carpeta es una copia en paralelo; si no, null. */
    frenteDeCopia: (carpeta: string) => Promise<string | null>
    /** La carpeta Ideas de Iridium, adonde van los pedidos (D-374); null si todavía no se conoce. */
    carpetaIdeas?: () => Promise<string | null>
    /** El proyecto de Iridium en esta PC, adonde van los pedidos (D-378); sin él, a las sueltas. */
    iridium?: Omit<IridiumEnEstaPc, 'numerar'> | null
    /** Los enlaces del usuario (EN-I2), con lo que puede ver la conversación de esa carpeta. */
    enlaces?: (
      carpeta: string,
      herramienta: HerramientaEnlaces,
      args: Record<string, unknown>,
    ) => Promise<{ ok: boolean; texto: string }>
    /** Suma o corrige una entrada de la Biblioteca (E-83). */
    guardarEnBiblioteca?: (
      carpeta: string,
      args: Record<string, unknown>,
    ) => Promise<{ ok: boolean; texto: string }>
    /** El informe de avance (T-389). */
    informe?: (carpeta: string, args: Record<string, unknown>) => Promise<{ ok: boolean; texto: string }>
    /** Los encargos (D-414): qué es la conversación de esa carpeta y lo que hacen sus herramientas. */
    encargos?: {
      rol(carpeta: string): Promise<RolEncargos | null>
      usar(
        carpeta: string,
        herramienta: HerramientaEncargos,
        args: Record<string, unknown>,
      ): Promise<{ ok: boolean; texto: string }>
    }
    hoy?: () => Date
  },
): ContextoMcp {
  const { encargos, informe, guardarEnBiblioteca } = o
  return {
    ...(guardarEnBiblioteca ? { guardarEnBiblioteca: (args) => guardarEnBiblioteca(carpeta, args) } : {}),
    ...(informe ? { informe: (args) => informe(carpeta, args) } : {}),
    ...(encargos
      ? { encargos: { rol: () => encargos.rol(carpeta), usar: (h, args) => encargos.usar(carpeta, h, args) } }
      : {}),
    version: o.version,
    biblioteca: async () => leerBibliotecaParaIa(await o.biblioteca()),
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
    enlaces: async (herramienta, args) =>
      o.enlaces?.(carpeta, herramienta, args) ?? {
        ok: false,
        texto: 'Iridium todavía está abriendo: prueba en un momento.',
      },
    pedir: async (args) =>
      pedirAIridium(
        carpeta,
        (await o.carpetaIdeas?.()) ?? null,
        args,
        o.hoy?.(),
        o.iridium ? { ...o.iridium, numerar: () => o.numerar(o.iridium?.carpeta ?? carpeta, 'T') } : null,
      ),
  }
}
