// En paralelo, parte 3 (T-157, D-254): lo que se calcula sin tocar el disco: los números y las copias. El siguiente
// `Q-n`, `D-n` o `T-n` de un proyecto es el mayor entre lo ya dado y lo escrito en el proyecto y sus copias, más uno
// (`modulos/paralelo/diseno-tecnico.md` › Parte 3, punto 4; el script `iridium-numero` hace la misma cuenta); y de
// las copias, `copias.json` y si un frente puede ir en paralelo (puntos 1 y 8).

import type { PuedeParalelo } from '../../compartido/puente'
import { type FrenoCopia, leerFreno } from './frenos'
import { leerTrabajo } from './trabajo'
import { lineasFueraDeCodigo, partirLineas } from './visor/lineas'

export type TipoNumero = 'Q' | 'D' | 'T'
export const TIPOS_NUMERO: readonly TipoNumero[] = ['Q', 'D', 'T']

/** Lo último dado de cada tipo (`numeros/<id>.json`). */
export type NumerosDados = Record<TipoNumero, number>

export const SIN_DADOS: NumerosDados = { Q: 0, D: 0, T: 0 }

/** Lo dado leído de su archivo; lo que no se entiende cuenta como 0 (lo escrito en el proyecto lo cubre igual). */
export function leerDados(texto: string | null): NumerosDados {
  if (!texto) return { ...SIN_DADOS }
  try {
    const j = JSON.parse(texto.replace(/^﻿/, '')) as Record<string, unknown>
    const de = (t: TipoNumero) => {
      const v = j?.[t]
      return typeof v === 'number' && Number.isInteger(v) && v > 0 ? v : 0
    }
    return { Q: de('Q'), D: de('D'), T: de('T') }
  } catch {
    return { ...SIN_DADOS }
  }
}

/** Como lo escribe el script: `{"Q":381,"D":254,"T":179}`. */
export function escribirDados(d: NumerosDados): string {
  return `{"Q":${d.Q},"D":${d.D},"T":${d.T}}`
}

/** El mayor número de ese tipo nombrado en unos textos (`D-12` en cualquier lugar; no `ID-4` ni `PA-I4`). */
export function mayorEscrito(textos: readonly string[], tipo: TipoNumero): number {
  const patron = new RegExp(`\\b${tipo}-0*(\\d{1,5})\\b`, 'g')
  let mayor = 0
  for (const t of textos) for (const m of t.matchAll(patron)) mayor = Math.max(mayor, Number(m[1]))
  return mayor
}

/** El número de una respuesta por el nombre de su archivo o carpeta (`Q-12.md`, `Q-12`); 0 si no es una. */
export function numeroDeRespuesta(nombre: string): number {
  const m = /^Q-0*(\d{1,5})(\.md)?$/i.exec(nombre)
  return m ? Number(m[1]) : 0
}

/** El siguiente: el mayor entre lo dado y lo escrito, más uno. */
export function siguienteNumero(dados: NumerosDados, escrito: number, tipo: TipoNumero): number {
  return Math.max(dados[tipo], escrito) + 1
}

// ── Las copias (PA-I5, D-254 › 1, 8 y 9) ──────────────────────────────────────────────────────────────────────────

/** Lo que se suma al primer mensaje en una copia recién creada: no trae las dependencias instaladas. */
export const LINEA_DEPENDENCIAS =
  'Es una copia nueva: si el proyecto usa dependencias, instálalas primero (`scripts.md`).'

/** Por qué no se pudo juntar una copia: los archivos y, si la unión los dejaría repetidos, los códigos (T-385). */
export interface ChoqueCopia {
  cuando: number
  archivos: string[]
  repetidos?: string[]
}

/** Una copia abierta: un `git worktree` del proyecto para un frente, en los datos de Iridium. */
export interface Copia {
  /** La carpeta del proyecto. */
  proyecto: string
  /** La carpeta del frente (`docs/modulos/<frente>`). */
  frente: string
  /** La carpeta de la copia. */
  carpeta: string
  /** `paralelo/<frente>`. */
  rama: string
  /** La rama del proyecto de la que salió y adonde se junta. */
  base: string
  /** Cuándo se abrió (ms). */
  desde: number
  /** Lo último que se juntó con el proyecto. */
  juntado?: { cuando: number; commits: number }
  /**
   * Los commits de la copia ya juntados con el proyecto (D-254 › 11): en el proyecto entran por un avance rápido y su
   * reflog no los cuenta como hechos acá; Novedades (NV-I2) los lee de acá para saber que son de esta PC.
   */
  hechos?: string[]
  /** Lo que no se pudo juntar solo (las dos cambiaron lo mismo); se va al juntar bien. */
  choca?: ChoqueCopia
  /**
   * Ya tiene lo nuevo del proyecto, y falta que su IA los pruebe juntos (D-415): no entra hasta que haya un commit
   * después de `desde`. Solo en las del avance solo.
   */
  probar?: { cuando: number; desde: string; archivos: string[] }
  /**
   * La abrió el avance solo para un paso (D-274 › 4): al terminar se junta y se borra sola. Si el usuario le escribe,
   * pasa a ser suya (se va la marca) y se cierra con Terminar.
   */
  porAvance?: boolean
  /** Por qué no se pudo cerrar sola (la papelera llena, T-340); se va con la copia. */
  noCierra?: string
  /** No se puede juntar por algo que no se resuelve solo (E-185); se va al juntar o al resolverse. */
  freno?: FrenoCopia
  /** El encargo que trabaja en ella (T-339, D-414): solo quien lleva los encargos la junta y la cierra. */
  encargo?: string
}

/** Una copia terminada: su conversación queda en Anteriores del proyecto (PA-9). */
export interface CopiaTerminada {
  proyecto: string
  frente: string
  carpeta: string
  cuando: number
  /** Lo último que se juntó, para que el chat del proyecto lo cuente aunque la copia ya no esté (D-254 › 7). */
  juntado?: { cuando: number; commits: number }
  /** Los commits juntados, para Novedades (D-254 › 11). */
  hechos?: string[]
}

/** Cuántos commits juntados se recuerdan por copia (los más nuevos): Novedades mira 90 días, como el reflog. */
export const MAXIMO_HECHOS = 2000

/** Suma los commits juntados a los de antes, sin repetir y con los más nuevos al final. */
export function sumarHechos(antes: readonly string[] | undefined, nuevos: readonly string[]): string[] {
  const todos = [...(antes ?? [])]
  for (const h of nuevos) if (!todos.includes(h)) todos.push(h)
  return todos.slice(-MAXIMO_HECHOS)
}

const esHash = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{7,64}$/i.test(v)

export interface DatosCopias {
  version: 1
  copias: Copia[]
  terminadas: CopiaTerminada[]
}

export const SIN_COPIAS: DatosCopias = { version: 1, copias: [], terminadas: [] }

const esTexto = (v: unknown): v is string => typeof v === 'string' && v !== ''
const esNumero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** `copias.json`; lo que no se entiende de una entrada la deja afuera. Un archivo que no es JSON tira (leerDatos lo aparta). */
export function leerCopias(texto: string): DatosCopias {
  const j = JSON.parse(texto.replace(/^\uFEFF/, '')) as Record<string, unknown>
  const lista = (v: unknown): Record<string, unknown>[] =>
    Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === 'object') : []
  const copias: Copia[] = []
  for (const c of lista(j?.copias)) {
    if (![c.proyecto, c.frente, c.carpeta, c.rama, c.base].every(esTexto) || !esNumero(c.desde)) continue
    const copia: Copia = {
      proyecto: c.proyecto as string,
      frente: c.frente as string,
      carpeta: c.carpeta as string,
      rama: c.rama as string,
      base: c.base as string,
      desde: c.desde as number,
    }
    const ju = leerJuntado(c.juntado)
    if (ju) copia.juntado = ju
    const hechos = leerHechos(c.hechos)
    if (hechos) copia.hechos = hechos
    const ch = c.choca as Record<string, unknown> | undefined
    if (ch && esNumero(ch.cuando) && Array.isArray(ch.archivos))
      copia.choca = {
        cuando: ch.cuando,
        archivos: ch.archivos.filter(esTexto),
        ...(Array.isArray(ch.repetidos) ? { repetidos: ch.repetidos.filter(esTexto) } : {}),
      }
    const pr = c.probar as Record<string, unknown> | undefined
    if (pr && esNumero(pr.cuando) && esHash(pr.desde) && Array.isArray(pr.archivos))
      copia.probar = { cuando: pr.cuando, desde: pr.desde, archivos: pr.archivos.filter(esTexto) }
    if (c.porAvance === true) copia.porAvance = true
    if (esTexto(c.noCierra)) copia.noCierra = c.noCierra
    const fr = leerFreno(c.freno)
    if (fr) copia.freno = fr
    if (esTexto(c.encargo)) copia.encargo = c.encargo
    copias.push(copia)
  }
  const terminadas: CopiaTerminada[] = []
  for (const t of lista(j?.terminadas)) {
    if (![t.proyecto, t.frente, t.carpeta].every(esTexto) || !esNumero(t.cuando)) continue
    const terminada: CopiaTerminada = {
      proyecto: t.proyecto as string,
      frente: t.frente as string,
      carpeta: t.carpeta as string,
      cuando: t.cuando as number,
    }
    const ju = leerJuntado(t.juntado)
    if (ju) terminada.juntado = ju
    const hechos = leerHechos(t.hechos)
    if (hechos) terminada.hechos = hechos
    terminadas.push(terminada)
  }
  return { version: 1, copias, terminadas }
}

function leerJuntado(v: unknown): { cuando: number; commits: number } | null {
  const ju = v as Record<string, unknown> | undefined
  return ju && typeof ju === 'object' && esNumero(ju.cuando) && esNumero(ju.commits)
    ? { cuando: ju.cuando, commits: ju.commits }
    : null
}

function leerHechos(v: unknown): string[] | null {
  if (!Array.isArray(v)) return null
  const hechos = v.filter(esHash).slice(-MAXIMO_HECHOS)
  return hechos.length ? hechos : null
}

export function escribirCopias(d: DatosCopias): string {
  return `${JSON.stringify(d, null, 2)}\n`
}

/** Un nombre que sirve de carpeta y de rama: minúsculas, letras, números y guiones (`Mi Frente` → `mi-frente`). */
export function nombreSeguro(nombre: string): string {
  const s = nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return s || 'copia'
}

/** La rama de la copia de un frente. */
export function ramaDeCopia(frente: string): string {
  return `paralelo/${nombreSeguro(frente)}`
}

/** Si una ruta (relativa, con `/`) cae en algo de lo que toca el frente o en su carpeta. */
function tocaRuta(ruta: string, toca: readonly string[], frente: string): boolean {
  const r = ruta.replace(/\\/g, '/').replace(/^"|"$/g, '')
  const cubre = (a: string) => r === a || r.startsWith(`${a}/`)
  return cubre(`docs/modulos/${frente}`) || toca.some(cubre)
}

/** `ya`: ya trabaja en paralelo y el botón es Ver en paralelo. */
export type { PuedeParalelo }

/**
 * Si un frente puede empezar a trabajar en paralelo (PA-6, D-254 › 8), y si no, por qué, en las palabras de la UX.
 * @param frentes los del mapa del proyecto, con `toca` y `choques`.
 * @param enParalelo las claves de los frentes de este proyecto con copia abierta.
 * @param abiertasEnTotal las copias abiertas en todos los proyectos (cuentan contra «A la vez»).
 * @param sucios las rutas con cambios sin commit del proyecto (`git status`); null si no tiene git.
 */
export function puedeIrEnParalelo(
  clave: string,
  frentes: readonly {
    clave: string
    nombre: string
    toca: readonly string[] | null
    choques: readonly { clave: string }[]
  }[],
  enParalelo: readonly string[],
  abiertasEnTotal: number,
  aLaVez: number,
  sucios: readonly string[] | null,
): PuedeParalelo {
  if (enParalelo.includes(clave)) return { tipo: 'ya' }
  const f = frentes.find((x) => x.clave === clave)
  if (!f?.toca) return { tipo: 'no', motivo: 'Para ir en paralelo, primero tiene que decir qué toca' }
  const choca = f.choques.find((c) => enParalelo.includes(c.clave))
  if (choca) {
    const nombre = frentes.find((x) => x.clave === choca.clave)?.nombre ?? choca.clave
    return {
      tipo: 'no',
      motivo: `Cambia los mismos niveles, modelos o texturas que ${nombre}, que ya trabaja en paralelo`,
    }
  }
  if (abiertasEnTotal >= aLaVez)
    return {
      tipo: 'no',
      motivo: `Ya ${abiertasEnTotal === 1 ? 'trabaja 1' : `trabajan ${abiertasEnTotal}`} en paralelo: es el máximo de Ajustes › Capacidades`,
    }
  if (sucios === null) return { tipo: 'no', motivo: 'Hace falta git: lo prepara Publicar en GitHub' }
  if (sucios.some((r) => tocaRuta(r, f.toca ?? [], clave)))
    return { tipo: 'no', motivo: 'Hay cambios sin guardar en lo que toca el frente: haz Commit primero' }
  return { tipo: 'puede' }
}

/** Las rutas de `git status --porcelain` (la nueva en un renombre). */
export function rutasDeEstado(porcelana: string): string[] {
  return porcelana
    .split(/\r?\n/)
    .filter((l) => l.length > 3)
    .map((l) => {
      const resto = l.slice(3)
      const flecha = resto.indexOf(' -> ')
      return (flecha >= 0 ? resto.slice(flecha + 4) : resto).replace(/^"|"$/g, '')
    })
}

/**
 * El frente de lo que tocó una herramienta (T-181, R-147): la carpeta de `docs/modulos/<carpeta>/` que aparece en la
 * ruta de un archivo o en un comando, la última si hay varias; null si no toca un frente. Así Frentes sabe en qué
 * frente trabaja una IA aunque la haya empezado el usuario con Continuar.
 */
export function frenteDeObjeto(objeto: string | null): string | null {
  if (!objeto) return null
  const todas = [...objeto.matchAll(/docs[\\/]+modulos[\\/]+([^\\/\s"'`*?]+)[\\/]/gi)]
  return todas.at(-1)?.[1] ?? null
}

// ── Los documentos que se juntan sumando (T-385) ─────────────────────────────────────────────────────────────────

/** El final de línea que más usa un texto. */
export function finalMasUsado(texto: string): 'lf' | 'crlf' {
  const crlf = texto.split('\r\n').length - 1
  return crlf * 2 > texto.split('\n').length - 1 ? 'crlf' : 'lf'
}

export function conFinalDeLinea(texto: string, final: 'lf' | 'crlf'): string {
  const lf = texto.replaceAll('\r\n', '\n')
  return final === 'lf' ? lf : lf.replaceAll('\n', '\r\n')
}

/** El largo de las marcas de un choque al unir: con las de siempre (7), una línea del documento podría parecer una. */
export const LARGO_MARCA = 60

/** Un tramo que cambiaron los dos lados, y lo que había antes; o texto que no choca. */
export type Tramo = string | { copia: string; antes: string; proyecto: string }

/** Parte lo que escribe `git merge-file --diff3 --marker-size=60`; cada texto conserva sus renglones enteros. */
export function partirChoques(texto: string): Tramo[] {
  const tramos: Tramo[] = []
  let suelto = ''
  let choque: { copia: string; antes: string; proyecto: string } | null = null
  let lado: 'copia' | 'antes' | 'proyecto' = 'copia'
  const marca = (l: string, c: string) => l.startsWith(c.repeat(LARGO_MARCA))
  for (const l of texto.split(/(?<=\n)/)) {
    if (!choque) {
      if (marca(l, '<')) {
        tramos.push(suelto)
        suelto = ''
        choque = { copia: '', antes: '', proyecto: '' }
        lado = 'copia'
      } else suelto += l
    } else if (marca(l, '|')) lado = 'antes'
    else if (marca(l, '=')) lado = 'proyecto'
    else if (marca(l, '>')) {
      tramos.push(choque)
      choque = null
    } else choque[lado] += l
  }
  tramos.push(suelto)
  return tramos.filter((t) => t !== '')
}

const ES_TITULO = /^#{2,3}\s/

/**
 * Separa, de lo que dejó un lado en un tramo, los ítems nuevos del final (desde su título); null si después del primero
 * nuevo hay uno que ya estaba: ahí no se puede cortar.
 */
function separarNuevos(lado: string, antes: string): { resto: string; nuevos: string[] } | null {
  const estaban = new Set(antes.split('\n').filter((l) => ES_TITULO.test(l)))
  let resto = ''
  const nuevos: string[] = []
  for (const l of lado.split(/(?<=\n)/)) {
    if (ES_TITULO.test(l)) {
      if (!estaban.has(l.replace(/\n$/, ''))) nuevos.push('')
      else if (nuevos.length) return null
    }
    if (nuevos.length) nuevos[nuevos.length - 1] += l
    else resto += l
  }
  return { resto, nuevos }
}

/**
 * Cómo se suma un tramo que cambiaron los dos (T-385): los ítems nuevos de cada lado van enteros, y uno idéntico en los dos,
 * una vez; lo demás (`resto`) se une renglón por renglón. Null si no se puede separar. Buscando renglones iguales en todo,
 * como hace git, dos decisiones de la misma fecha quedan con los textos mezclados.
 */
export function separarTramo(t: { copia: string; antes: string; proyecto: string }): {
  resto: { copia: string; antes: string; proyecto: string }
  nuevos: string
} | null {
  const copia = separarNuevos(t.copia, t.antes)
  const proyecto = separarNuevos(t.proyecto, t.antes)
  if (!copia || !proyecto) return null
  const ya = new Set(copia.nuevos.map((x) => x.trim()))
  const bloques = [...copia.nuevos, ...proyecto.nuevos.filter((x) => !ya.has(x.trim()))]
  // El último de un lado puede no terminar en un renglón vacío, y el que sigue empieza con su título.
  const nuevos = bloques.reduce((a, b) => (a && !a.endsWith('\n\n') ? `${a}\n${b}` : a + b), '')
  return { resto: { copia: copia.resto, antes: t.antes, proyecto: proyecto.resto }, nuevos }
}

/** Cuántas veces está cada código de `decisiones.md` (su título) o de `trabajo.md`, como los cuenta el control. */
export function contarCodigos(ruta: string, texto: string): Map<string, number> {
  const codigos = /decisiones\.md$/.test(ruta)
    ? lineasFueraDeCodigo(partirLineas(texto)).flatMap((l) => {
        const m = /^#{2,3}\s+D-0*(\d{1,5})\b/.exec(l.texto)
        return m ? [`D-${Number(m[1])}`] : []
      })
    : leerTrabajo(texto).items.map((i) => i.codigo)
  const cuenta = new Map<string, number>()
  for (const c of codigos) cuenta.set(c, (cuenta.get(c) ?? 0) + 1)
  return cuenta
}

/** Los códigos repetidos de un texto que en ninguno de los de `antes` estaban tantas veces. */
export function repetidosNuevos(ruta: string, texto: string, antes: readonly string[]): string[] {
  const previos = antes.map((t) => contarCodigos(ruta, t))
  return [...contarCodigos(ruta, texto)].flatMap(([c, n]) =>
    n > 1 && previos.every((p) => n > (p.get(c) ?? 0)) ? [c] : [],
  )
}

// ── Lo que se pone al día con las copias (PA-I6, D-254 › 7 y 10) ─────────────────────────────────────────────────

/**
 * Los frentes que el avance solo no toma en un proyecto (D-254 › 10): los que tienen copia abierta y los que chocan
 * con uno de ellos (lo que tocan se cruza, D-233).
 */
export function frentesFueraDelAvance(
  frentes: readonly { clave: string; choques: readonly { clave: string }[] }[],
  enParalelo: readonly string[],
): string[] {
  if (enParalelo.length === 0) return []
  const fuera = new Set(enParalelo)
  for (const f of frentes) {
    if (enParalelo.includes(f.clave)) for (const c of f.choques) fuera.add(c.clave)
    else if (f.choques.some((c) => enParalelo.includes(c.clave))) fuera.add(f.clave)
  }
  return [...fuera]
}

/**
 * Los frentes juntados que el `estado.md` general todavía no cuenta (D-254 › 7): los que se juntaron después del último
 * commit que lo cambió, de las copias abiertas y de las terminadas, sin repetir y en el orden en que se juntaron.
 * @param ultimoEstado cuándo fue el último commit que cambió `docs/estado.md` (ms); null si nunca (o sin git): entonces no se pide nada.
 */
export function juntadosSinContar(
  juntados: readonly { frente: string; juntado?: { cuando: number } | undefined }[],
  ultimoEstado: number | null,
): string[] {
  if (ultimoEstado === null) return []
  const nuevos = juntados
    .filter((j) => j.juntado && j.juntado.cuando > ultimoEstado)
    .sort((a, b) => (a.juntado?.cuando ?? 0) - (b.juntado?.cuando ?? 0))
  return [...new Set(nuevos.map((j) => j.frente))]
}

/** «a», «a y b», «a, b y c». */
function enLista(xs: readonly string[]): string {
  return xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`
}

/** Lo que se suma a la instrucción del chat del proyecto mientras haya frentes juntados sin contar (D-254 › 7). */
export function instruccionPonerseAlDia(frentes: readonly string[]): string | null {
  if (frentes.length === 0) return null
  const uno = frentes.length === 1
  const docs = enLista(frentes.map((f) => `\`docs/modulos/${f}/estado.md\``))
  return (
    `Se ${uno ? 'juntó el frente' : 'juntaron los frentes'} en paralelo ${enLista(frentes)} con el proyecto: ` +
    `al empezar, pasa a «En qué estamos ahora» del \`estado.md\` general lo que ${uno ? 'cerró' : 'cerraron'} ` +
    `(${docs} › En qué estamos) y pon al día ${uno ? 'su fila' : 'sus filas'} en «Módulos»; ` +
    'sigue «En una copia en paralelo» del framework.'
  )
}

/**
 * Si el frente de una copia está hecho (PA-9): tiene camino y ningún paso (ni rama) por hacer. Lo dice su `estado.md`,
 * que la copia sí escribe; la tabla «Módulos» del `estado.md` general la pone al día después el chat del proyecto.
 */
export function frenteHecho(pasos: readonly { marca: string; ramas: readonly unknown[] }[]): boolean {
  const pendiente = (ps: readonly { marca: string; ramas: readonly unknown[] }[]): boolean =>
    ps.some((p) => p.marca === 'viene' || pendiente(p.ramas as typeof ps))
  return pasos.length > 0 && !pendiente(pasos)
}

/** Dónde va lo que la ventana pide de una conversación que nombra una copia anotada en `copias.json` (T-225). */
export type LugarDeCopia = { tipo: 'copia'; carpeta: string } | { tipo: 'ya-no-esta' }

/**
 * Una copia anotada es de Iridium aunque su carpeta ya no esté (quedó a medio borrar): su conversación se sigue leyendo
 * (Claude la guarda aparte) y contesta enseguida, sin esperar a la lista de proyectos; solo seguirla necesita la
 * carpeta, y eso contesta enseguida que la copia ya no está.
 */
export function lugarDeCopia(carpeta: string, existe: boolean, paraSeguir: boolean): LugarDeCopia {
  return existe || !paraSeguir ? { tipo: 'copia', carpeta } : { tipo: 'ya-no-esta' }
}
