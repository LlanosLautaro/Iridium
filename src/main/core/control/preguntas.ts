// Reglas de las preguntas (OR-2, A-13 a A-15): lo que está en «Preguntas abiertas» es una `Q-n` bien escrita, y las
// pruebas no viven en otra sección. Se lee con los mismos lectores que la pantalla.
import { esCaptura } from '../../../compartido/captura-juego'
import { tipoDeFicha } from '../../../compartido/tipos-proyecto'
import { queFallaEnPregunta } from '../cabezas'
import { citasDePlugin, citasMalEscritas, sinCitasDePlugin } from '../cita-plugin'
import { capturasCitadas, maquetasCitadas, sitiosCitados } from '../citado'
import { citasDe, citasSinSeccion, type EntornoCitas } from '../citas'
import { avisosDeInforme, informeCitado, leerInforme, NOVEDAD_GASTO } from '../comprobado'
import { cuantasCosas, sinSuCarpeta, TOPE_JUNTO } from '../junto'
import { leerTipo, TIPOS_PREGUNTA } from '../pendientes'
import { partesDelContexto, textosConScripts } from '../responder'
import { type Encabezado, encabezadosDe, normalizarCodigo } from '../visor/codigos'
import { lineasFueraDeCodigo, partirLineas, titulos } from '../visor/lineas'
import { leerOpciones, leerPreguntas, type PreguntaLeida } from '../visor/preguntas'
import { leerScripts, RUTA_SCRIPTS } from '../visor/scripts'
import {
  type ArchivoLeido,
  type ArchivosControl,
  type ArchivosDiseno,
  type Aviso,
  type Regla,
  sinAcentos,
} from './tipos'

const SECCION = /^preguntas abiertas\b/i
const ITEM = /^ ?[-*+][ \t]+(.*)$/
const CABEZA = /^\*\*Q-\d{1,4} — .+\*\*\s*$/
const Q_SUELTA = /^(?:\*\*|__)?\s*Q-?\d/
/** La novedad del framework que trae «Qué se decide» (D-325): los proyectos al día con ella la cumplen en toda decisión. */
export const NOVEDAD_DECIDE = {
  fecha: '2026-12-09',
  titulo: 'Las decisiones dicen qué se decide y qué cambia',
}

/**
 * Si el proyecto ya está al día con la novedad de «Qué se decide» (su `**Framework:**` es de después, o de ese día con
 * ese título): ahí toda decisión la lleva. Antes, las preguntas de siempre siguen valiendo sin ella (D-325).
 */
export function alDiaConDecide(readme: string | null): boolean {
  return alDiaConNovedad(readme, NOVEDAD_DECIDE)
}

/**
 * Si el proyecto ya está al día con una novedad del framework: su `**Framework:**` es de después, o de ese día con ese
 * título (o el de una novedad posterior del mismo día no se distingue: se cuenta como al día solo con el mismo título).
 */
export function alDiaConNovedad(readme: string | null, novedad: { fecha: string; titulo: string }): boolean {
  const m = /^\s*(?:[-*]\s*)?\*\*Framework:\*\*\s*(\d{4}-\d{2}-\d{2})(.*)$/m.exec(readme ?? '')
  if (!m?.[1]) return false
  if (m[1] > novedad.fecha) return true
  const titulo = (m[2] ?? '')
    .replace(/^[\s·—–-]+/, '')
    .replace(/[`«»"]/g, '')
    .trim()
  return m[1] === novedad.fecha && sinAcentos(titulo) === sinAcentos(novedad.titulo)
}

/** Las palabras que puede llevar `Tipo:` después del tipo. */
function palabraValida(p: string, frentes: Set<string>): string | null {
  const t = sinAcentos(p.replace(/[*_`]/g, ''))
  if (/^frena(\s*\(.*\))?$/.test(t) || t === 'en pausa' || t === 'provisional') return null
  const f = /^frente:\s*(.+)$/.exec(t)
  const original = /:\s*(.+?)\s*$/.exec(p)?.[1] ?? ''
  if (f?.[1]) return frentes.has(f[1].replace(/\.$/, '').trim()) ? null : `el frente «${original}» no existe`
  return `«${p.trim()}» no es una palabra de «Tipo:» (frena, en pausa, provisional, Frente: …)`
}

/**
 * @param vistas las `Q-n` ya leídas en este u otro `estado.md` (D-254): un número en dos lugares se marca, porque la
 * Bandeja muestra solo el primero.
 */
function avisosDeEstado(
  a: ArchivoLeido,
  frentes: Set<string>,
  vistas: Map<string, string>,
  alDia: boolean,
): Aviso[] {
  const avisos: Aviso[] = []
  const av = (linea: number, texto: string) =>
    avisos.push({ regla: 'preguntas', archivo: a.ruta, linea: linea + 1, texto })
  const lineas = partirLineas(a.texto)
  const ts = titulos(lineas)
  for (const [i, t] of ts.entries()) {
    if (
      /(verificaci[oó]n|pruebas?) manual|pruebas? (manuales )?pendientes|para que (lo )?pruebes/i.test(
        t.texto,
      )
    )
      av(t.n, `la sección «${t.texto}» pide algo al usuario fuera de «Preguntas abiertas»: va como una Q-n`)
    if (!SECCION.test(t.texto)) continue
    const fin = ts.slice(i + 1).find((x) => x.nivel <= t.nivel)?.n ?? lineas.length
    const dentro = lineasFueraDeCodigo(lineas).filter((l) => l.n > t.n && l.n < fin)
    for (const [j, l] of dentro.entries()) {
      if (ts.some((x) => x.n === l.n)) {
        if (Q_SUELTA.test(ts.find((x) => x.n === l.n)?.texto ?? ''))
          av(l.n, 'la pregunta es un título: va como ítem de lista, `- **Q-n — título**`')
        continue
      }
      if (l.texto.trim() === '' || /^\s/.test(l.texto)) continue
      const item = ITEM.exec(l.texto)
      if (!item) {
        if (Q_SUELTA.test(l.texto.trim()) || /^\s*Tipo:/i.test(l.texto))
          av(l.n, 'texto suelto en «Preguntas abiertas»: cada pregunta es un ítem `- **Q-n — título**`')
        continue
      }
      const cabeza = (item[1] ?? '').trim()
      if (!CABEZA.test(cabeza)) {
        if (!/^\(?ninguna\)?\.?$/i.test(cabeza)) av(l.n, queFallaEnPregunta(cabeza))
        continue
      }
      // Las líneas del ítem: las sangradas que siguen, hasta el próximo ítem o un texto sin sangría.
      const cuerpo: { n: number; texto: string }[] = []
      for (const s of dentro.slice(j + 1)) {
        if (s.texto.trim() !== '' && !/^\s/.test(s.texto)) break
        if (s.texto.trim() !== '') cuerpo.push(s)
      }
      const codigo = /Q-0*(\d+)/.exec(cabeza)?.[1]
      if (codigo) {
        const q = `Q-${Number(codigo)}`
        const antes = vistas.get(q)
        if (antes)
          av(
            l.n,
            `${q} está repetida (también en \`${antes}\`): la más nueva lleva otro número (\`iridium-numero Q\` o el más alto + 1)`,
          )
        else vistas.set(q, `${a.ruta}:${l.n + 1}`)
      }
      avisos.push(...avisosDePregunta(a.ruta, l.n, cabeza, cuerpo, frentes, alDia))
    }
  }
  return avisos
}

function avisosDePregunta(
  archivo: string,
  n: number,
  cabeza: string,
  cuerpo: { n: number; texto: string }[],
  frentes: Set<string>,
  alDia: boolean,
): Aviso[] {
  const avisos: Aviso[] = []
  const codigo = /Q-\d+/.exec(cabeza)?.[0] ?? 'La pregunta'
  const av = (linea: number, texto: string) =>
    avisos.push({ regla: 'preguntas', archivo, linea: linea + 1, texto: `${codigo}: ${texto}` })
  const primera = cuerpo[0]
  const tipo = primera ? /^\s*Tipo:\s*(.+)$/i.exec(primera.texto) : null
  if (!tipo?.[1]) {
    av(n, 'falta la línea «Tipo:» debajo del título')
    return avisos
  }
  const [nombre = '', ...resto] = tipo[1].split(/\s*·\s*/)
  const t = TIPOS_PREGUNTA.find((x) => sinAcentos(x) === sinAcentos(nombre.replace(/[*_]/g, '')))
  if (!t) av(primera?.n ?? n, `«${nombre}» no es un tipo (${TIPOS_PREGUNTA.join(', ')})`)
  for (const p of resto) {
    const mal = palabraValida(p, frentes)
    if (mal) av(primera?.n ?? n, mal)
    else if (t && t !== 'prueba' && sinAcentos(p.replace(/[*_`.]/g, '').trim()) === 'provisional')
      av(primera?.n ?? n, '`provisional` va solo en una prueba que el usuario aprobó provisionalmente')
  }
  const frentePropio = cuerpo[1] ? /^\s*Frente:\s*(.+?)\s*$/i.exec(cuerpo[1].texto) : null
  if (frentePropio?.[1] && !frentes.has(sinAcentos(frentePropio[1].replace(/[*_`.]/g, ''))))
    av(cuerpo[1]?.n ?? n, `el frente «${frentePropio[1]}» no existe`)
  const opciones = cuerpo.find((s) => /(^|[\s.;,])Opciones:/.test(s.texto))
  // Una opción por renglón (D-325): las líneas `B) …` que siguen a `Opciones:` son parte del tramo.
  const enRenglones = opciones
    ? cuerpo.filter((s) => s.n > opciones.n).findIndex((s) => !/^\s*[A-Z]\)\s/.test(s.texto))
    : -1
  const tramoOpciones = opciones
    ? [
        opciones.texto,
        ...cuerpo
          .filter((s) => s.n > opciones.n)
          .slice(0, enRenglones < 0 ? undefined : enRenglones)
          .map((s) => s.texto),
      ].join('\n')
    : ''
  const lineaDecide = cuerpo.find((s) => /^\s*Decide:/i.test(s.texto))
  const decide = lineaDecide
    ? { n: lineaDecide.n, texto: lineaDecide.texto.replace(/^\s*Decide:\s*/i, '') }
    : null
  const casillas = cuerpo.some((s) => /^\s*[-*+]\s+\[[ xX]\]/.test(s.texto))
  if (t === 'prueba' || t === 'tarea') {
    if (opciones) av(opciones.n, `una ${t} va solo con casillas, sin «Opciones:»`)
    if (!casillas) av(n, `una ${t} lleva un \`- [ ]\` corto por cosa a mirar`)
  }
  if (t === 'decisión') {
    if (!opciones) av(n, 'una decisión lleva la línea «Opciones: A) … · B) …»')
    else if (!/^\s*Opciones:/.test(opciones.texto)) av(opciones.n, '«Opciones:» va en una línea propia')
    else {
      const leidas = leerOpciones(tramoOpciones.replace(/^\s*Opciones:\s*/, ''))
      if (leidas.length < 2) av(opciones.n, 'las opciones no se entienden: `A) … · B) …`')
      else if (!leidas.some((o) => o.recomendada)) av(opciones.n, 'falta marcar la opción (recomendada)')
      const repetida = leidas.find((o) => o.texto.startsWith(`${o.letra})`))
      if (repetida)
        av(
          opciones.n,
          `la opción ${repetida.letra} lleva su letra dos veces: «${repetida.letra}) ${repetida.letra}) …»`,
        )
      if (decide || alDia) avisosDeDecide(cabeza, leidas, opciones.n, n, av)
    }
    // «Qué se decide» (D-325): en un proyecto al día con su novedad, toda decisión la lleva.
    if (alDia && !decide)
      av(
        n,
        'una decisión lleva debajo de «Tipo:» la línea «Decide:»: qué se elige, por qué ahora y qué frena (una aprobación: lo nuevo respecto de lo que el usuario ya eligió)',
      )
  }
  if (decide && decide.texto.trim() === '')
    av(decide.n, '«Decide:» está vacía: qué se elige, por qué ahora y qué frena')
  return avisos
}

/** Lo que pide una decisión con «Qué se decide» (D-325): el título nombra lo que se elige y cada opción, lo que cambia. */
function avisosDeDecide(
  cabeza: string,
  opciones: readonly { letra: string; texto: string; cambia?: string }[],
  lineaOpciones: number,
  n: number,
  av: (linea: number, texto: string) => void,
): void {
  const titulo = cabeza.replace(/^\*\*Q-\d+ — /, '').replace(/\*\*\s*$/, '')
  if (/^¿?\s*van? así(?!\p{L})/iu.test(titulo))
    av(n, 'el título nombra lo que se elige («¿La primera versión trae X o espera?»), no solo «¿Va así…?»')
  const sinCambia = opciones.filter((o) => !o.cambia).map((o) => o.letra)
  if (sinCambia.length)
    av(
      lineaOpciones,
      `${sinCambia.length === 1 ? 'la opción' : 'las opciones'} ${sinCambia.join(', ')} no ${sinCambia.length === 1 ? 'dice' : 'dicen'} qué cambia: cada una en su renglón, \`A) Texto — lo que hace la IA después y lo que se gana o se pierde\``,
    )
  const otro = opciones.find((o) => /\b(?:(?:con|cuen|cuén)talo|decilo|dilo)\s+en\s+otro\b/i.test(o.texto))
  if (otro) av(lineaOpciones, `la opción ${otro.letra} repite «Otro», que Iridium ya suma: sacala`)
}

/** Las preguntas de cada `estado.md`. */
export const reglaPreguntas: Regla = (a) => {
  const frentes = new Set([
    'nucleo',
    ...a.frentes.flatMap((f) => [sinAcentos(f.carpeta), sinAcentos(f.nombre)]),
  ])
  const vistas = new Map<string, string>()
  const readme = (a.documentos ?? []).find((d) => d.ruta === 'docs/README.md')?.texto ?? null
  const alDia = alDiaConDecide(readme)
  return a.estados.flatMap((e) => [
    ...avisosDeEstado(e, frentes, vistas, alDia),
    ...maquetasQueFaltan(e, a.diseno ?? null, tipoDeFicha(a.ficha) === 'juego'),
    ...comprobadosQueFaltan(e, a.documentos ?? []),
    ...citasDePlugins(e, a),
    ...loQueNoSeEncuentra(e, a.documentos ?? []),
    ...loQueNoSeVe(e, a, alDiaConNovedad(readme, NOVEDAD_A_LA_VISTA)),
    ...loQueVaJunto(e),
  ])
}

/** La novedad del framework que pide que una prueba muestre lo que manda a mirar (T-352, R-228, R-234). */
export const NOVEDAD_A_LA_VISTA = {
  fecha: '2026-12-26',
  titulo: 'Una prueba muestra lo que pide mirar',
}

const textosDe = (q: PreguntaLeida) => [
  q.pregunta,
  q.contexto,
  ...q.opciones.map((o) => `${o.texto} ${o.cambia ?? ''}`),
]

/** Las imágenes que cita una pregunta por su ruta; una tarea no cuenta: puede pedir que se dejen ahí. */
export function imagenesDePregunta(q: PreguntaLeida): string[] {
  return /^(tarea|formulario)/i.test(leerTipo(q.contexto).tipo)
    ? []
    : capturasCitadas(textosDe(q).map(sinCitasDePlugin)).filter((r) => !/(^|\/)diseno\/app-hoy\//i.test(r))
}

/**
 * Lo que una pregunta manda a mirar y la tarjeta no puede mostrar (T-352): una imagen citada que no está y, desde la
 * novedad, una prueba cuyo informe tiene capturas y que no muestra ninguna, ni una maqueta ni un sitio.
 */
function loQueNoSeVe(e: ArchivoLeido, a: ArchivosControl, alDia: boolean): Aviso[] {
  const avisos: Aviso[] = []
  for (const q of leerPreguntas(e.texto)) {
    const av = (texto: string) =>
      avisos.push({ regla: 'preguntas', archivo: e.ruta, linea: q.linea + 1, texto: `${q.codigo}: ${texto}` })
    for (const r of imagenesDePregunta(q))
      if (a.imagenesQueFaltan?.has(r))
        av(`cita la imagen \`${r}\`, que no está en el proyecto: corrige la ruta o sácala`)
    if (!alDia || !/^prueba/i.test(leerTipo(q.contexto).tipo)) continue
    const informe = informeCitado(partesDelContexto(q.contexto).comprobado)
    const texto = informe
      ? (a.documentos ?? []).find((d) => d.ruta.toLowerCase() === `docs/${informe}`.toLowerCase())?.texto
      : null
    if (!texto || !leerInforme(texto).criterios.some((c) => c.capturas.length > 0)) continue
    const t = textosDe(q).map(sinCitasDePlugin)
    if (capturasCitadas(t).length + maquetasCitadas(t).length + sitiosCitados(t).length === 0)
      av(
        `pide mirar algo y no lo muestra: cita en el \`Contexto:\` una o dos capturas de \`${informe}\` por su ruta (\`evidencia/…/x.png\`)`,
      )
  }
  return avisos
}

/**
 * Lo que va junto a una casilla o una opción (T-401, PR-I10) y la tarjeta no puede mostrar ahí: más cosas que el tope, o
 * un archivo sin su carpeta. En una tarea o un formulario, un archivo suelto puede ser el que se pide.
 */
function loQueVaJunto(e: ArchivoLeido): Aviso[] {
  const avisos: Aviso[] = []
  for (const q of leerPreguntas(e.texto)) {
    const seMira = !/^(tarea|formulario)/i.test(leerTipo(q.contexto).tipo)
    const lugares = [
      ...partesDelContexto(q.contexto).puntos.map((texto, i) => ({ donde: `la casilla ${i + 1}`, texto })),
      ...q.opciones.map((o) => ({
        donde: `la opción ${o.letra}`,
        texto: `${o.texto}\n${o.cambia ?? ''}`,
      })),
    ]
    for (const { donde, texto } of lugares) {
      const av = (t: string) =>
        avisos.push({
          regla: 'preguntas',
          archivo: e.ruta,
          linea: q.linea + 1,
          texto: `${q.codigo}: ${donde} ${t}`,
        })
      const n = cuantasCosas(texto)
      if (n > TOPE_JUNTO)
        av(
          `nombra ${n} cosas para mirar y al lado se ven ${TOPE_JUNTO}: deja las que hacen falta, o repártelas en más casillas`,
        )
      if (seMira)
        for (const r of sinSuCarpeta(texto))
          av(
            `nombra \`${r}\` sin su carpeta y no se puede mostrar: va con su ruta (\`evidencia/…/${r}\`) o, si no es para mirar, sin comillas invertidas`,
          )
    }
  }
  return avisos
}

/** Un código con el que empieza lo citado (`04-ux.md` › F-12). */
const CODIGO_CITADO = /^([A-Z]{1,4})-?(\d{1,4})(?![\w-])/

/**
 * Lo que una pregunta nombra y la tarjeta no encuentra (T-400): un script sin su botón, porque no se reconoce ninguno con
 * ese nombre, y una sección que no está en el documento citado. Un código que está en ese documento (la fila de una
 * tabla, un ítem) sí se encuentra; un documento que no está en `docs/` no se mira: puede ser de la raíz.
 */
function loQueNoSeEncuentra(e: ArchivoLeido, documentos: readonly ArchivoLeido[]): Aviso[] {
  const preguntas = leerPreguntas(e.texto).map((q) => ({ q, textos: textosConScripts(q) }))
  if (!preguntas.some(({ textos }) => textos.some((t) => /\.md`|scripts/i.test(t)))) return []
  const textoDe = new Map(documentos.map((d) => [d.ruta, d.texto]))
  const encabezados = new Map<string, Encabezado[]>()
  // Solo los títulos de los documentos que se citan: el control corre al terminar cada turno.
  const citados = preguntas.flatMap(({ textos }) => textos).join('\n')
  for (const d of documentos)
    if (d.ruta === RUTA_SCRIPTS || citados.includes(d.ruta.split('/').at(-1) ?? d.ruta))
      encabezados.set(d.ruta, encabezadosDe(d.texto))
  const lineas = new Set(leerScripts(textoDe.get(RUTA_SCRIPTS) ?? '').map((s) => s.linea))
  const scripts = (encabezados.get(RUTA_SCRIPTS) ?? []).filter((x) => lineas.has(x.n))
  const anclas = new Set(scripts.map((x) => x.ancla))
  const ejemplo = `\`scripts.md\` › ${scripts[0]?.texto ?? 'Nombre'}`
  const avisos: Aviso[] = []
  for (const { q, textos } of preguntas) {
    const dichos = new Set<string>()
    const av = (texto: string) => {
      if (dichos.has(texto)) return
      dichos.add(texto)
      avisos.push({ regla: 'preguntas', archivo: e.ruta, linea: q.linea + 1, texto: `${q.codigo}: ${texto}` })
    }
    const env: EntornoCitas = {
      indice: { codigos: new Map(), encabezados, filas: new Map(), preguntas: new Map() },
      existe: (r) => textoDe.has(r),
      desde: e.ruta,
      propio: q.codigo,
    }
    const faltan = textos.flatMap((t) => citasSinSeccion(t, env))
    for (const f of faltan) {
      if (f.ruta === RUTA_SCRIPTS) {
        av(
          `nombra el script «${f.texto}» y no sale su botón: no hay uno que se llame así en \`docs/scripts.md\`. Va con su nombre exacto y un punto, una coma o un paréntesis después: ${ejemplo}`,
        )
        continue
      }
      const c = CODIGO_CITADO.exec(f.texto)
      if (c?.[1] && c[2]) {
        const codigo = normalizarCodigo(c[1], c[2])
        const enTexto = (textoDe.get(f.ruta) ?? '').matchAll(/(?<![\w-])([A-Z]{1,4})-?(\d{1,4})(?![\w-])/g)
        if ([...enTexto].some((m) => normalizarCodigo(m[1] ?? '', m[2] ?? '') === codigo)) continue
      }
      av(
        `cita «${f.texto}» de \`${f.ruta}\`, que no tiene un título así: corrige la cita con el título como está escrito (\`archivo.md\` › Título), o cita el documento solo`,
      )
    }
    if (faltan.some((f) => f.ruta === RUTA_SCRIPTS)) continue
    const deScripts = textos
      .flatMap((t) => citasDe(t, env))
      .filter((c) => c.tipo !== 'falta' && c.ruta === RUTA_SCRIPTS)
    if (
      (deScripts.length > 0 || textos.some((t) => /`(?:docs\/)?scripts\.md`/i.test(t))) &&
      !deScripts.some((c) => c.tipo === 'seccion' && anclas.has(c.ancla))
    )
      av(
        `cita \`scripts.md\` y no se reconoce ningún script, así que no sale su botón: va con el nombre exacto de uno que tenga \`**Ejecutar:**\` o \`**Abrir:**\`, ${ejemplo}. Si hablas del archivo y no de un script, nómbralo sin comillas invertidas`,
      )
  }
  return avisos
}

/**
 * Lo que una pregunta nombra de un plugin (T-369): la cita mal escrita, el plugin que no está o no recibe qué mostrar, la
 * que va sin su captura y la que está donde no se abre (el título). En una opción sí: va junto a ella (T-401).
 */
function citasDePlugins(e: ArchivoLeido, a: ArchivosControl): Aviso[] {
  const avisos: Aviso[] = []
  for (const q of leerPreguntas(e.texto)) {
    const av = (texto: string) =>
      avisos.push({ regla: 'preguntas', archivo: e.ruta, linea: q.linea + 1, texto: `${q.codigo}: ${texto}` })
    for (const mal of textosDe(q).flatMap(citasMalEscritas))
      av(
        `cita mal algo de un plugin (${mal}): va \`[La mochila](plugin:<carpeta del plugin>/<qué mostrar>)\`, con \`<…>\` alrededor del destino si lleva espacios`,
      )
    if (citasDePlugin(q.pregunta).length > 0)
      av(
        'cita algo de un plugin en el título, donde no se puede tocar: va en el `Contexto:`, en su casilla o en su opción',
      )
    for (const c of textosDe({ ...q, pregunta: '' }).flatMap(citasDePlugin)) {
      const p = a.plugins?.find((x) => x.carpeta === c.carpeta)
      if (a.plugins && !p)
        av(`cita «${c.nombre}» del plugin \`${c.carpeta}\`, que no está en \`.iridium/plugins/\``)
      else if (p?.recibeVer === false)
        av(
          `cita «${c.nombre}» del plugin \`${c.carpeta}\`, que todavía no recibe qué mostrar: súmale \`$.al('ver', …)\` (\`referencias/plugins.md\` › Mostrar lo que nombra la IA)`,
        )
      if (capturasCitadas([c.resto]).length === 0)
        av(
          `cita «${c.nombre}» de un plugin sin su captura: va después, en el mismo renglón, por su ruta (\`evidencia/…/x.png\`)`,
        )
    }
  }
  return avisos
}

/**
 * La línea `Comprobado:` de una pregunta (D-341) cita el informe del evaluador aparte (`evidencia/PR-I4.md`): tiene
 * que decir cuál y estar en `docs/`. Lo de adentro del informe lo mira `reglaEvidencia`.
 */
function comprobadosQueFaltan(a: ArchivoLeido, documentos: readonly ArchivoLeido[]): Aviso[] {
  const hay = new Set(documentos.map((d) => d.ruta.toLowerCase()))
  const avisos: Aviso[] = []
  for (const q of leerPreguntas(a.texto)) {
    const { comprobado } = partesDelContexto(q.contexto)
    const tiene = /^\s*Comprobado:/im.test(q.contexto)
    if (!tiene) continue
    const informe = informeCitado(comprobado)
    const texto = !informe
      ? '«Comprobado:» cita el informe del evaluador entre comillas invertidas: `evidencia/<iteración>.md`'
      : !hay.has(`docs/${informe}`.toLowerCase())
        ? `«Comprobado:» cita \`${informe}\`, que no está en \`docs/\`: corrige la ruta o escribe el informe`
        : null
    if (texto)
      avisos.push({ regla: 'preguntas', archivo: a.ruta, linea: q.linea + 1, texto: `${q.codigo}: ${texto}` })
  }
  return avisos
}

/**
 * Los informes del evaluador aparte (`docs/evidencia/*.md`, D-341): quién, su gasto (que falte, si el proyecto está al
 * día con su novedad), sus criterios, la prueba de los que se arreglaron sin segunda vuelta (D-480) y sus capturas.
 */
export const reglaEvidencia: Regla = (a) => {
  const existe = (r: string) => [...(a.evidencia ?? [])].some((x) => x.toLowerCase() === r.toLowerCase())
  const readme = (a.documentos ?? []).find((d) => d.ruta === 'docs/README.md')?.texto ?? null
  const pideGasto = alDiaConNovedad(readme, NOVEDAD_GASTO)
  return (a.documentos ?? [])
    .filter((d) => /^docs\/evidencia\/[^/]+\.md$/i.test(d.ruta))
    .flatMap((d) =>
      avisosDeInforme(d.texto, existe, pideGasto).map((x) => ({
        regla: 'evidencia',
        archivo: d.ruta,
        linea: x.linea,
        texto: x.texto,
      })),
    )
}

/**
 * Las maquetas que cita una pregunta por su ruta (`diseno/pantallas/tienda.html`) y no están en `docs/diseno/`: la
 * tarjeta las muestra a la vista (T-222, D-332) y una que falta sale como «No se encontró la maqueta».
 */
function maquetasQueFaltan(a: ArchivoLeido, diseno: ArchivosDiseno | null, juego: boolean): Aviso[] {
  const hay = new Set([...(diseno?.existentes ?? [])].map((x) => x.toLowerCase()))
  const avisos: Aviso[] = []
  for (const q of leerPreguntas(a.texto))
    for (const archivo of maquetasCitadas([
      q.pregunta,
      q.contexto,
      ...q.opciones.map((o) => `${o.texto} ${o.cambia ?? ''}`),
    ]))
      if (!hay.has(archivo.toLowerCase()) && (juego || !esCaptura(archivo)))
        avisos.push({
          regla: 'preguntas',
          archivo: a.ruta,
          linea: q.linea + 1,
          texto: `${q.codigo}: cita la maqueta \`diseno/${archivo}\`, que no está en \`docs/diseno/\`: corrige la ruta o sácala`,
        })
  return avisos
}
