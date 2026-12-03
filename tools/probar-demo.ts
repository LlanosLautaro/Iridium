// Frente Demo, la investigación (T-82): la demo de la primera vez con la IA real, como la haría Iridium, en una carpeta
// descartable fuera del repo. Paso 1: crea «Demo — Lista de compras» con la plantilla básica y le anota la idea. Paso
// 2: el pedido cerrado de la propuesta; el control de Iridium revisa y, si marca algo, se lo devuelve (una vez,
// como la app). Paso 3: contesta la pregunta con la A, como la Bandeja. Paso 4: el pedido de construir; el mismo control.
// Paso 5: mira la página y la prueba. Mide el tiempo de cada paso, los tokens (de los registros de Claude Code o de
// Codex) y el uso antes y después, y copia lo que deja cada paso en `tools/salida/demo/<ia>/paso-N/` (para la versión
// grabada). Gasta uso de verdad.
// Uso: npx jiti tools/probar-demo.ts <claude|codex> <carpeta vacía fuera de este repo> [--familia <texto>] [--sin-molde]
// (Con Codex, el motor ya suma la línea de UTF-8, INSTRUCCION_UTF8_CODEX: sin ella, Luna rompía los acentos.)
import { execFileSync } from 'node:child_process'
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { controlarProyecto } from '../src/main/app/control'
import { crearProyecto } from '../src/main/app/creacion'
import { anotarIdea, lugarDeProyecto } from '../src/main/app/ideas'
import { mensajeDelControl } from '../src/main/core/control'
import { armarRespuestaDe, partesDelContexto } from '../src/main/core/responder'
import { INSTRUCCION_CENTRO, instruccionLoQueEspera, NADA_ESPERA } from '../src/main/core/sesiones'
import { leerPreguntas } from '../src/main/core/visor/preguntas'
import { instalarComando, instruccionNumeros, ponerEnPath } from '../src/main/infra/numeros'
import { crearMotorCodex } from '../src/main/motor/codex'
import type { EventoMotor, Motor } from '../src/main/motor/motor'
import { crearMotorSdk } from '../src/main/motor/sdk'

const raiz = resolve(import.meta.dirname, '..')
const ia = process.argv[2]
const base = process.argv[3] ? resolve(process.argv[3]) : ''
if ((ia !== 'claude' && ia !== 'codex') || !base)
  throw new Error('Uso: probar-demo.ts <claude|codex> <carpeta>')
if (base.startsWith(raiz)) throw new Error('La carpeta va fuera del repo')
const i = process.argv.indexOf('--familia')
const FAMILIAS = i >= 0 ? [process.argv[i + 1] ?? ''] : ia === 'claude' ? ['haiku'] : ['luna', 'mini', 'nano']
const salida = join(
  raiz,
  'tools',
  'salida',
  'demo',
  process.argv.includes('--sin-molde') ? `${ia}-sin-molde` : ia,
)
await rm(salida, { recursive: true, force: true })
await mkdir(salida, { recursive: true })
const informe: Record<string, unknown> = { ia, fecha: new Date().toISOString() }

const t0 = Date.now()
const log = (...a: unknown[]) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a)

// --- El motor y el modelo, elegido como dice la definición (› Cómo se elige el modelo), sin gastar. ---
const complementos = join(raiz, 'recursos', 'plugins', 'iridium')
let motor: { abrir: Motor['abrir']; cerrar?: () => void }
let modelo: string | null = null
let esfuerzo: 'low' | null = null
let usoDe: () => Promise<number | null>
if (ia === 'claude') {
  const sdk = crearMotorSdk({ plugins: [complementos] })
  const v = await sdk.verificar()
  const modelos = v.estado.tipo === 'listo' ? v.estado.modelos : []
  const elegido = modelos.find((m) => FAMILIAS.some((f) => `${m.id} ${m.nombre}`.toLowerCase().includes(f)))
  informe.modelos = modelos.map((m) => `${m.id} · ${m.nombre}`)
  modelo = elegido?.id ?? null
  usoDe = async () => (await sdk.uso())?.cincoHoras?.usado ?? null
  motor = sdk
} else {
  const codex = crearMotorCodex({ plugins: [complementos] })
  const cuenta = await codex.cuenta()
  const modelos = cuenta?.modelos ?? []
  let elegido = null
  for (const f of FAMILIAS) {
    elegido ??= modelos.find((m) => `${m.id} ${m.nombre}`.toLowerCase().includes(f))
  }
  informe.modelos = modelos.map((m) => `${m.id} · ${m.nombre}`)
  informe.plan = cuenta?.plan
  modelo = elegido?.id ?? null
  esfuerzo = elegido?.esfuerzos.includes('low') ? 'low' : null
  usoDe = async () => (await codex.cuenta())?.uso?.usado ?? null
  motor = codex
}
informe.modelo = modelo
informe.esfuerzo = esfuerzo
log('modelos', informe.modelos)
log('elegido', modelo, esfuerzo ?? '(sin esfuerzo)')
if (!modelo) throw new Error('No encontré un modelo de la familia barata')

// --- Paso 1: el proyecto de prueba, como Nuevo proyecto, y su idea, como Anotar. ---
const raizProyectos = join(base, 'proyectos')
const herramientas = join(base, 'datos', 'herramientas')
await mkdir(raizProyectos, { recursive: true })
const plantillas = join(complementos, 'skills', 'iridium', 'plantillas')
const creado = await crearProyecto(raizProyectos, 'Demo — Lista de compras', plantillas)
if (!creado.ok) throw new Error(creado.mensaje)
const proyecto = creado.ruta
const idea = await anotarIdea(lugarDeProyecto(proyecto), 'Una lista de compras que se pueda tachar')
log('idea', JSON.stringify(idea))
const codigoIdea = idea.tipo === 'ok' ? idea.codigo : 'T-1'
execFileSync('git', ['-C', proyecto, 'init', '-q'])
execFileSync('git', ['-C', proyecto, 'add', '-A'])
execFileSync('git', [
  '-C',
  proyecto,
  '-c',
  'user.name=Demo',
  '-c',
  'user.email=demo@ejemplo',
  'commit',
  '-qm',
  'Inicio',
])
await instalarComando(join(raiz, 'recursos', 'herramientas'), herramientas)
ponerEnPath(herramientas)

async function copiarPaso(n: number): Promise<void> {
  const destino = join(salida, `paso-${n}`)
  await cp(proyecto, destino, { recursive: true, filter: (f) => !f.includes(`${join(proyecto, '.git')}`) })
}
await copiarPaso(1)

// --- Una conversación, como la pestaña del proyecto. ---
let conversacion: string | null = null
const tokens = { entrada: 0, escribir: 0, leer: 0, salida: 0 }

function turno(
  texto: string,
  espera: typeof NADA_ESPERA,
): Promise<{ ms: number; resultado: string; herramientas: number }> {
  return new Promise((listo) => {
    const t1 = Date.now()
    let resultado = '?'
    let usos = 0
    const extra = instruccionLoQueEspera(espera)
    const instruccion = [INSTRUCCION_CENTRO, instruccionNumeros(herramientas), extra]
      .filter(Boolean)
      .join(' ')
    const s = motor.abrir(
      {
        carpeta: proyecto,
        conversacion,
        instruccion,
        ajuste: { modelo: ia === 'codex' ? `codex:${modelo}` : modelo, esfuerzo },
        tono: null,
      },
      (e: EventoMotor) => {
        if (e.tipo === 'conversacion') conversacion = e.id
        if (e.tipo === 'mensaje') {
          if (e.mensaje.tipo === 'herramienta') usos++
          log('  ', JSON.stringify(e.mensaje).slice(0, 220))
        }
        if (e.tipo === 'turno') {
          resultado = e.resultado + (e.motivo ? ` (${e.motivo})` : '')
          log('  turno', JSON.stringify(e))
        }
        if (e.tipo === 'cerrada') listo({ ms: Date.now() - t1, resultado, herramientas: usos })
      },
    )
    s.enviar(texto)
  })
}

/** El turno y, como Iridium, el control: si marca algo, se lo devuelve una vez a la misma conversación. */
async function pasoConControl(nombre: string, texto: string, espera: typeof NADA_ESPERA) {
  const uso0 = await usoDe()
  const vueltas: unknown[] = []
  let t = await turno(texto, espera)
  vueltas.push({ ...t, control: null })
  for (let n = 0; n < 1 && t.resultado.startsWith('ok'); n++) {
    const avisos = (await controlarProyecto(proyecto)) ?? []
    ;(vueltas.at(-1) as Record<string, unknown>).control = avisos.map(
      (a) => `[${a.regla}] ${a.archivo}: ${a.texto}`,
    )
    if (avisos.length === 0) break
    log('  control', avisos.length, 'avisos; se los devuelve')
    t = await turno(mensajeDelControl(avisos), NADA_ESPERA)
    vueltas.push({ ...t, control: null })
  }
  const ultima = vueltas.at(-1) as Record<string, unknown>
  if (ultima.control === null && t.resultado.startsWith('ok'))
    ultima.control = ((await controlarProyecto(proyecto)) ?? []).map(
      (a) => `[${a.regla}] ${a.archivo}: ${a.texto}`,
    )
  const uso1 = await usoDe()
  informe[nombre] = { vueltas, uso: { antes: uso0, despues: uso1 } }
  log(nombre, JSON.stringify(informe[nombre]))
}

async function preguntas() {
  return leerPreguntas(await readFile(join(proyecto, 'docs', 'estado.md'), 'utf8'))
}

// --- Paso 2: la IA propone y deja una pregunta. Con `--sin-molde`, el pedido sin el formato escrito (la primera corrida). ---
const conMolde = !process.argv.includes('--sin-molde')
informe.molde = conMolde
const MOLDE_DECISION = [
  'Con este formato exacto, cambiando solo Q-n por el número que te dé Iridium y lo que va entre corchetes:',
  '- **Q-n — ¿La lista guarda lo anotado al cerrar?**',
  '  Tipo: decisión · frena',
  '  Contexto: [una línea: qué cambia con cada opción]',
  '  Opciones: A) Sí (recomendada: [por qué, en pocas palabras]) · B) No',
].join('\n')
const MOLDE_PRUEBA = [
  'Con este formato exacto, cambiando solo Q-n por el número que te dé Iridium y lo que va entre corchetes:',
  '- **Q-n — Probá la lista de compras**',
  '  Tipo: prueba',
  '  Contexto: abrí index.html con doble clic. Fijate:',
  '  - [ ] [agregar un producto y que aparezca]',
  '  - [ ] [tocarlo y que quede tachado]',
  '  - [ ] [lo que corresponde a la respuesta de la pregunta anterior]',
].join('\n')
await pasoConControl(
  'paso2',
  `Empezá este proyecto con su idea (${codigoIdea} en docs/trabajo.md), en pocas palabras. Escribí en docs/estado.md ` +
    'una propuesta corta (tres o cuatro líneas en «En qué estamos ahora»: una página index.html de un solo archivo, ' +
    'sin instalar nada) y dejá una sola pregunta en «Preguntas abiertas», de tipo decisión: «¿La lista guarda lo ' +
    'anotado al cerrar?» con dos opciones, A) Sí y B) No' +
    (conMolde ? `.\n\n${MOLDE_DECISION}\n\n` : ', cada una con su consecuencia en pocas palabras. ') +
    'No escribas código todavía ni otras preguntas, y terminá.',
  { ...NADA_ESPERA, ideas: [codigoIdea] },
)
await copiarPaso(2)
const qs2 = await preguntas()
informe.pregunta = qs2.map((q) => ({ codigo: q.codigo, pregunta: q.pregunta, opciones: q.opciones }))

// --- Paso 3: contestar con la A, como la Bandeja. ---
const q = qs2.find((p) => p.opciones.length > 0) ?? qs2[0]
if (!q) {
  informe.corte = 'No dejó ninguna pregunta en el paso 2'
} else {
  await mkdir(join(proyecto, 'docs', 'respuestas'), { recursive: true })
  const respuesta = armarRespuestaDe(
    {
      codigo: q.codigo,
      pregunta: q.pregunta,
      opciones: q.opciones,
      puntos: partesDelContexto(q.contexto).puntos,
    },
    { opcion: q.opciones[0]?.letra ?? 'A', otro: '', notas: [], marcas: [], nota: '' } as never,
  )
  await writeFile(join(proyecto, 'docs', 'respuestas', `${q.codigo}.md`), respuesta, 'utf8')
  await copiarPaso(3)

  // --- Paso 4: la IA construye y deja una prueba con casillas. ---
  await pasoConControl(
    'paso4',
    'Seguí con lo que contesté: procesá la respuesta y armá la lista de compras en index.html, en la raíz del ' +
      'proyecto, un solo archivo con HTML, CSS y JavaScript, sin instalar nada. Después dejá una sola prueba en ' +
      '«Preguntas abiertas» con tres casillas, para probarla abriendo index.html en el navegador' +
      (conMolde
        ? '. Al procesar la respuesta, sacá su Q-n de «Preguntas abiertas» y agregá al final de su archivo en ' +
          `docs/respuestas/ la línea «> Procesada el AAAA-MM-DD → index.html».\n\n${MOLDE_PRUEBA}\n\nNada más, y terminá.`
        : '. Nada más, y terminá.'),
    { ...NADA_ESPERA, respuestas: [q.codigo] },
  )
  await copiarPaso(4)
  const html = await stat(join(proyecto, 'index.html')).catch(() => null)
  const qs4 = await preguntas()
  informe.paso5 = {
    indexHtml: html ? `${html.size} bytes` : 'no está',
    guarda: html ? /localStorage/.test(await readFile(join(proyecto, 'index.html'), 'utf8')) : null,
    respuestaProcesada: (
      await readFile(join(proyecto, 'docs', 'respuestas', `${q.codigo}.md`), 'utf8')
    ).includes('> Procesada el'),
    preguntas: qs4.map((p) => ({
      codigo: p.codigo,
      pregunta: p.pregunta,
      contexto: p.contexto,
      puntos: partesDelContexto(p.contexto).puntos,
    })),
  }
}

// --- Los tokens de la conversación, de los registros de cada IA. ---
async function tokensClaude(id: string) {
  const carpeta = join(homedir(), '.claude', 'projects', proyecto.replace(/[^a-zA-Z0-9]/g, '-'))
  const vistos = new Set<string>()
  for (const linea of (await readFile(join(carpeta, `${id}.jsonl`), 'utf8')).split('\n')) {
    if (!linea.trim()) continue
    const r = JSON.parse(linea)
    const m = r.message
    if (r.type !== 'assistant' || !m?.usage || vistos.has(m.id)) continue
    vistos.add(m.id)
    tokens.entrada += m.usage.input_tokens ?? 0
    tokens.escribir += m.usage.cache_creation_input_tokens ?? 0
    tokens.leer += m.usage.cache_read_input_tokens ?? 0
    tokens.salida += m.usage.output_tokens ?? 0
  }
  return { ...tokens, respuestas: vistos.size }
}
async function tokensCodex(id: string) {
  const sesiones = join(homedir(), '.codex', 'sessions')
  const buscar = async (d: string): Promise<string | null> => {
    for (const e of await readdir(d, { withFileTypes: true }).catch(() => [])) {
      const p = join(d, e.name)
      if (e.isDirectory()) {
        const r = await buscar(p)
        if (r) return r
      } else if (e.name.includes(id.replace(/^codex:/, ''))) return p
    }
    return null
  }
  const archivo = await buscar(sesiones)
  if (!archivo) return null
  let total: unknown = null
  for (const linea of (await readFile(archivo, 'utf8')).split('\n')) {
    if (!linea.includes('token_count')) continue
    const r = JSON.parse(linea)
    total = r.payload?.info?.total_token_usage ?? total
  }
  return total
}
if (conversacion) {
  informe.conversacion = conversacion
  informe.tokens = ia === 'claude' ? await tokensClaude(conversacion) : await tokensCodex(conversacion)
}
informe.totalMs = Date.now() - t0
await writeFile(join(salida, 'informe.json'), JSON.stringify(informe, null, 2), 'utf8')
log('INFORME', JSON.stringify(informe, null, 2))
motor.cerrar?.()
process.exit(0)
