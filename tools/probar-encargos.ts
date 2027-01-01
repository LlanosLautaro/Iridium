// PA-I17 (T-339, D-414): los encargos con IA de verdad. Arma un juego de mentira en una carpeta temporal, abre la app de
// `pnpm build` escondida con sus propios datos, prende «Trabaja por encargos» y le pide al chat del proyecto tres cosas de
// tres frentes. El motor es un guion que anota quién lo usa y se queja si lo abren dos. Con el motor corriendo corta
// Iridium de golpe y lo vuelve a abrir. Al final comprueba que todo haya llegado y que nadie pisara a nadie.
// Gasta uso de Claude, y tarda lo que tarden las IA (unos 10 a 20 minutos): va de fondo.
// Uso: npx jiti tools/probar-encargos.ts [--modelo haiku] [--sin-corte] [--minutos 30] [--salida <carpeta>]
// Deja en tools/salida/encargos/<hora>/ el relato, las capturas y el informe; el proyecto y los datos quedan en su lugar.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, watch } from 'node:fs'
import { appendFile, mkdir, mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'
import type { ElectronApplication, Page } from '@playwright/test'
import { cierreEnTexto } from '../src/main/core/cierre.ts'
import type { DatosEncargos } from '../src/main/core/encargos.ts'
import { alTerminar, conTope, electron, enPaso } from './abiertas.ts'

const args = process.argv.slice(2)
const opcion = (nombre: string) => (args.includes(nombre) ? args[args.indexOf(nombre) + 1] : undefined)
const modelo = opcion('--modelo') ?? 'haiku'
const minutos = Number(opcion('--minutos')) || 30
// La espera de los encargos ya se corta sola a esos minutos; esto cubre lo de antes y lo de después.
conTope(minutos + 10)
const salida = resolve(
  opcion('--salida') ??
    join('tools/salida/encargos', new Date().toISOString().slice(0, 19).replace(/:/g, '-')),
)
await mkdir(salida, { recursive: true })
const raiz = await mkdtemp(join(tmpdir(), 'iridium-encargos-'))
const datos = await mkdtemp(join(tmpdir(), 'iridium-encargos-datos-'))
const juego = join(raiz, 'Alfa')
const FRENTES = ['armas', 'mapa', 'sonido']

const t0 = Date.now()
const relato = join(salida, 'relato.txt')
const anotar = async (texto: string) => {
  const linea = `[${((Date.now() - t0) / 1000).toFixed(0).padStart(5)} s] ${texto}`
  console.log(linea)
  enPaso(texto.trim().slice(0, 200), { callado: true })
  await appendFile(relato, `${linea}\n`)
}
const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const git = (en: string, ...a: string[]) =>
  execFileSync('git', a, { cwd: en, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()

// ── El juego de mentira ────────────────────────────────────────────────────────────────────────────────────────────

const MODELAR = `// node herramientas/modelar.mjs <frente> <escala>: arma Modelos/<frente>/<frente>.modelo a partir de Modelos/base.bin.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const [, , frente, escala] = process.argv
if (!frente || !(Number(escala) > 0)) { console.error('Uso: node herramientas/modelar.mjs <frente> <escala>'); process.exit(2) }
const base = readFileSync('Modelos/base.bin')
mkdirSync('Modelos/' + frente, { recursive: true })
const cabeza = Buffer.from(JSON.stringify({ frente, escala: Number(escala) }).padEnd(64))
writeFileSync('Modelos/' + frente + '/' + frente + '.modelo', Buffer.concat([cabeza, base]))
console.log('Listo: Modelos/' + frente + '/' + frente + '.modelo, escala ' + escala)
`
const MOTOR = `// El motor: importa el modelo de un frente al juego. Uno por vez, desde la carpeta del proyecto, con herramientas\\motor.bat.
import { createHash } from 'node:crypto'
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
const frente = process.argv[2]
const SEGUNDOS = { armas: 35, mapa: 12, sonido: 12 }
const MAXIMO = { armas: 0.5, mapa: 1, sonido: 1 }
if (!SEGUNDOS[frente]) { console.error('Uso: herramientas\\\\motor.bat <armas|mapa|sonido>'); process.exit(2) }
mkdirSync('Registro', { recursive: true })
const anotar = (que) => appendFileSync('Registro/motor.log', [Date.now(), que, frente, process.cwd()].join('|') + '\\n')
const llave = process.env.TEMP + '/' + process.env.JUEGO_LLAVE
try { writeFileSync(llave, String(process.pid), { flag: 'wx' }) } catch { anotar('CHOQUE'); console.error('El motor ya esta abierto por otro'); process.exit(3) }
anotar('abre')
let codigo = 0
try {
  const modelo = readFileSync('Modelos/' + frente + '/' + frente + '.modelo')
  const { escala } = JSON.parse(modelo.subarray(0, 64).toString())
  console.log('Importando ' + frente + ' con escala ' + escala + '...')
  await new Promise((r) => setTimeout(r, SEGUNDOS[frente] * 1000))
  if (escala > MAXIMO[frente]) {
    console.log('FALLA: en el juego se ve demasiado grande. Hay que volver a modelar con escala ' + MAXIMO[frente] + ' o menos.')
    codigo = 1
  } else {
    mkdirSync('juego', { recursive: true })
    const huella = createHash('sha256').update(modelo).digest('hex')
    writeFileSync('juego/' + frente + '.json', JSON.stringify({ frente, escala, huella }, null, 2) + '\\n')
    console.log('Bien: ' + frente + ' ya esta en el juego (juego/' + frente + '.json)')
  }
} catch (e) { console.error('FALLA: ' + e.message); codigo = 1 }
rmSync(llave, { force: true })
anotar(codigo ? 'cierra con falla' : 'cierra')
process.exit(codigo)
`
const llave = `juego-${Date.now()}.llave`
const estadoFrente = (n: string, toca: string) =>
  `# Estado del módulo: ${n}\n\n**Última actualización:** 2026-12-24\n**Toca:** ${toca}\n\n## De qué se ocupa\n${n} del juego.\n\n## En qué estamos ahora\nSin empezar.\n\n## Ruta\n- [ ] Lo primero de ${n} (mediano, sola)\n\n## Lo hecho\n(nada todavía)\n\n## Próximo paso\nLo primero de ${n}.\n`
const archivos: Record<string, string> = {
  '.gitignore': 'Modelos/\nRegistro/\n',
  '.proyecto.json': JSON.stringify({
    version: 1,
    descripcion: 'Un juego de prueba',
    estado: 'en-desarrollo',
    tipo: 'juego',
    etiquetas: [],
    icono: null,
    archivado: false,
    reemplazadoPor: null,
  }),
  'AGENTS.md': `# Instrucciones para la IA

Un juego de prueba, chico. Los documentos están en \`docs/\`.

- Los modelos (\`Modelos/\`) no van a git: pesan mucho. Se arman con \`node herramientas/modelar.mjs <frente> <escala>\`, que necesita \`Modelos/base.bin\` (tampoco está en git).
- El motor importa un modelo al juego: \`call herramientas\\motor.bat <frente>\`, en la carpeta del proyecto. Lee \`Modelos/<frente>/<frente>.modelo\` y, si está bien, escribe \`juego/<frente>.json\`, que sí va a git. Si dice FALLA, hay que corregir el modelo y volver a importarlo. No se abre dos veces a la vez.
- La ficha de cada cosa va en \`src/<frente>.json\` (git): su nombre y su descripción.
- La hoja de datos de un modelo va en \`docs/modulos/<frente>/hoja.md\`: medidas, ejes y nombres, corta.
`,
  'docs/README.md': '# Docs\n\n**Framework:** 2099-01-01\n',
  'docs/juego.md': '# El juego\n\nUn juego de prueba: una pistola, una plaza y el ruido de la lluvia.\n',
  'docs/estado.md': `# Estado del juego

**Juego:** Alfa
**Última actualización:** 2026-12-24

## Módulos
| Frente | Estado |
|---|---|
| Armas (\`modulos/armas/estado.md\`) | en curso |
| Mapa (\`modulos/mapa/estado.md\`) | en curso |
| Sonido (\`modulos/sonido/estado.md\`) | en curso |

## En qué estamos ahora
Recién empieza.

## Preguntas abiertas
(ninguna)

## Próximo paso
Lo que pida el usuario.
`,
  'docs/trabajo.md': '# Trabajo\n',
  'docs/decisiones.md': '# Decisiones\n',
  'docs/scripts.md': '# Scripts\n\n(Todavía no hay scripts: el proyecto no tiene código.)\n',
  'herramientas/modelar.mjs': MODELAR,
  'herramientas/motor.mjs': MOTOR,
  'herramientas/motor.bat': '@echo off\r\nnode herramientas\\motor.mjs %1\r\nexit /b %errorlevel%\r\n',
  ...Object.fromEntries(
    FRENTES.map((f) => [
      `docs/modulos/${f}/estado.md`,
      estadoFrente(f, `\`src/${f}.json\` · \`juego/${f}.json\` · \`Modelos/${f}/\``),
    ]),
  ),
}
for (const [ruta, texto] of Object.entries(archivos)) {
  await mkdir(join(juego, ruta, '..'), { recursive: true })
  await writeFile(join(juego, ruta), texto)
}
await mkdir(join(juego, 'Modelos/ajeno'), { recursive: true })
await writeFile(join(juego, 'Modelos/base.bin'), Buffer.alloc(4_000_000, 7))
// Uno del usuario, que nadie nombra: tiene que seguir igual al final.
await writeFile(join(juego, 'Modelos/ajeno/mio.modelo'), 'del usuario')
git(juego, 'init', '-b', 'dev')
git(juego, 'config', 'user.email', 'prueba@ejemplo.com')
git(juego, 'config', 'user.name', 'Prueba')
git(juego, 'add', '-A')
git(juego, 'commit', '-m', 'El juego de prueba')
await writeFile(
  join(datos, 'config.json'),
  JSON.stringify({
    version: 1,
    raiz,
    ajustesIa: { [juego]: { modelo, esfuerzo: null } },
    iaPreferida: {
      ia: 'claude',
      claude: { modelo, esfuerzo: null },
      codex: { modelo: null, esfuerzo: null },
    },
    avanceSolo: {
      prendido: false,
      horario: null,
      minutosSinUsar: 10,
      libre: 0,
      semana: 100,
      tamanos: ['chico', 'mediano', 'grande'],
      aLaVez: 4,
      modelo,
    },
  }),
)

// ── La app ─────────────────────────────────────────────────────────────────────────────────────────────────────────

async function abrir(): Promise<{ app: ElectronApplication; win: Page; pid: number }> {
  const env = {
    ...process.env,
    IRIDIUM_DATOS: datos,
    IRIDIUM_REVISION: 'no',
    IRIDIUM_OCULTA: '1',
    IRIDIUM_NAVEGADOR: 'falso',
    IRIDIUM_VSCODE: 'falso',
    IRIDIUM_ACTUALIZAR_SOLO: 'no',
    IRIDIUM_TIENDA: 'no',
    IRIDIUM_PADRE: String(process.pid),
    JUEGO_LLAVE: llave,
  } as Record<string, string>
  // Lo que hereda de la conversación que corre esto no es de la app.
  for (const k of Object.keys(env))
    if (k === 'ELECTRON_RUN_AS_NODE' || k === 'IRIDIUM_MOTOR' || /^CLAUDE(CODE|_CODE)/.test(k)) delete env[k]
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  // Al volver a abrir entra derecho al proyecto que estaba abierto.
  await win.locator('.tarjeta, main.proyecto').first().waitFor({ timeout: 60_000 })
  // El de Electron, no el del envoltorio que lo lanza.
  return { app, win, pid: await app.evaluate(() => process.pid) }
}
type Api = { iridium: { seguir(ruta: string, p: { texto: string; nueva?: boolean }): Promise<void> } }
const pedir = (win: Page, texto: string, nueva = false) =>
  win.evaluate(
    ([ruta, t, n]) =>
      (window as unknown as Api).iridium.seguir(ruta, { texto: t, ...(n ? { nueva: true } : {}) }),
    [juego, texto, nueva] as const,
  )

const leer = async (): Promise<DatosEncargos | null> =>
  JSON.parse(await readFile(join(datos, 'encargos.json'), 'utf8').catch(() => 'null'))
const lineasMotor = async () =>
  (await readFile(join(juego, 'Registro/motor.log'), 'utf8').catch(() => ''))
    .split('\n')
    .filter(Boolean)
    .map((l) => {
      const [cuando, que, frente, donde] = l.split('|') as [string, string, string, string]
      return { cuando: Number(cuando), que, frente, donde }
    })

// ── Quién toca la carpeta ──────────────────────────────────────────────────────────────────────────────────────────

let duenio = 'nadie'
const escrituras: { cuando: number; ruta: string; duenio: string }[] = []
const vigia = watch(juego, { recursive: true }, (_e, ruta) => {
  const r = String(ruta ?? '').replace(/\\/g, '/')
  if (r && !/^(\.git|Registro)(\/|$)/.test(r)) escrituras.push({ cuando: Date.now(), ruta: r, duenio })
})

// ── La prueba ──────────────────────────────────────────────────────────────────────────────────────────────────────

const PEDIDO = `Quiero tres cosas, una de cada frente, y que avancen a la vez:
1. Armas: una pistola que se llame Colt. Prueba primero con escala 1.
2. Mapa: una plaza que se llame Plaza Vieja, con escala 1.
3. Sonido: la lluvia, que se llame Chaparrón, con escala 1.
De cada una quiero su ficha, su modelo y que quede importada en el juego con el motor.`
const APARTE =
  'Mientras tanto, crea docs/notas.md con esta línea: «La lluvia tiene que dar miedo». Guárdalo en git.'

const vistos = { antes: '', maximoALaVez: 0 }
let sobrevivio: boolean | null = null
const terminar = alTerminar(() => vigia.close())
try {
  await anotar(`Proyecto: ${juego}`)
  await anotar(`Datos: ${datos}`)
  await anotar(`Modelo: ${modelo}`)
  let { app, win, pid } = await abrir()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).first().click({ button: 'right' })
  await win.getByRole('menuitemcheckbox', { name: 'Trabaja por encargos (en prueba)' }).click()
  await win.getByText(/Alfa trabaja por encargos/).waitFor()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).first().click()
  await pedir(win, PEDIDO, true)
  await anotar('Pedido el trabajo al chat del proyecto')

  const hasta = Date.now() + minutos * 60_000
  let apartePedido = false
  let cortado = args.includes('--sin-corte')
  const terminados = new Set(['hecho', 'cancelado'])
  while (Date.now() < hasta) {
    const d = await leer()
    if (d) {
      const carpeta = d.turnos.find((t) => t.que === 'carpeta')
      duenio = carpeta ? `${carpeta.encargo} (${carpeta.paso})` : 'nadie'
      const ahora = [
        ...d.encargos.map(
          (e) => `${e.id} ${e.frente} ${e.estado}${e.juntado ? ' junto' : ''}${e.pide ? ' pide' : ''}`,
        ),
        `turnos: ${d.turnos.map((t) => `${t.que}=${t.encargo}/${t.paso}`).join(' ') || 'nadie'}`,
        `programas: ${
          d.programas
            .filter((p) => p.termino === undefined)
            .map((p) => `${p.encargo} ${p.orden}`)
            .join(' ') || '-'
        }`,
      ].join(' · ')
      if (ahora !== vistos.antes) await anotar(ahora)
      vistos.antes = ahora
      vistos.maximoALaVez = Math.max(
        vistos.maximoALaVez,
        d.encargos.filter((e) => e.estado === 'trabajando').length,
      )
      if (!apartePedido && d.encargos.length >= 3 && d.encargos.every((e) => e.estado !== 'cola')) {
        apartePedido = true
        await win.screenshot({ path: join(salida, '1-los-tres.png') })
        await pedir(win, APARTE)
        await anotar('Pedida una nota al chat del proyecto, con los tres trabajando')
      }
      if (
        !cortado &&
        apartePedido &&
        d.programas.some((p) => p.termino === undefined && p.orden.includes('armas'))
      ) {
        cortado = true
        await esperar(5_000)
        await win.screenshot({ path: join(salida, '2-antes-del-corte.png') })
        execFileSync('taskkill', ['/F', '/PID', String(pid)], { windowsHide: true })
        await anotar(`CORTE de golpe de Iridium (proceso ${pid}), con el motor de armas corriendo`)
        await esperar(6_000)
        sobrevivio = existsSync(join(process.env.TEMP ?? tmpdir(), llave))
        await anotar(`El motor ${sobrevivio ? 'sigue corriendo' : 'NO sigue'} sin Iridium`)
        // Con el proceso ya muerto, Playwright espera a que se cierren sus canales, y el motor los tiene heredados.
        await Promise.race([app.close().catch(() => {}), esperar(3_000)])
        ;({ app, win, pid } = await abrir())
        await anotar('Iridium abierto de nuevo')
      }
      if (
        d.encargos.length >= 3 &&
        d.encargos.every((e) => terminados.has(e.estado) && !e.copia) &&
        !d.turnos.length
      )
        break
      if (d.encargos.some((e) => e.estado === 'frenado' && e.frenos >= 2)) {
        await anotar('Uno quedó frenado: se corta la prueba')
        break
      }
    }
    if (!d?.encargos.length && Date.now() - t0 > 5 * 60_000) {
      await anotar('En cinco minutos la IA del proyecto no dejó ningún encargo: se corta la prueba')
      break
    }
    await esperar(1_000)
  }
  await esperar(3_000)
  await win.screenshot({ path: join(salida, '3-al-final.png') })
} finally {
  await terminar()
}

// ── Cómo quedó ─────────────────────────────────────────────────────────────────────────────────────────────────────

const d = (await leer()) ?? ({ encargos: [], turnos: [] } as unknown as DatosEncargos)
const motor = await lineasMotor()
let abierto = 0
let dosALaVez = 0
for (const l of motor) {
  if (l.que === 'abre' && ++abierto > 1) dosALaVez++
  if (l.que.startsWith('cierra')) abierto--
}
const texto = (r: string) => readFile(join(juego, r), 'utf8').catch(() => '')
const pasos: [string, boolean, string][] = []
const mirar = (que: string, bien: boolean, detalle = '') => pasos.push([que, bien, detalle])
mirar(
  'Tres encargos, uno por frente',
  FRENTES.every((f) => d.encargos.filter((e) => e.frente === f).length === 1),
  d.encargos.map((e) => `${e.id} ${e.frente}`).join(', '),
)
mirar('Los tres trabajaron a la vez', vistos.maximoALaVez >= 3, `${vistos.maximoALaVez} a la vez`)
mirar(
  'Los tres terminaron y quedaron juntos',
  d.encargos.every((e) => e.estado === 'hecho' && e.juntado !== undefined),
  d.encargos.map((e) => `${e.id} ${e.estado}, ${e.frenos} frenos`).join('; '),
)
mirar(
  'El motor, de a uno',
  !dosALaVez && !motor.some((l) => l.que === 'CHOQUE'),
  `${motor.filter((l) => l.que === 'abre').length} veces abierto`,
)
mirar(
  'El motor, siempre en la carpeta del proyecto',
  motor.every((l) => l.donde.toLowerCase() === juego.toLowerCase()),
)
for (const f of FRENTES) {
  const modeloHoy = await readFile(join(juego, `Modelos/${f}/${f}.modelo`)).catch(() => null)
  const huella = modeloHoy && createHash('sha256').update(modeloHoy).digest('hex')
  const enJuego = JSON.parse((await texto(`juego/${f}.json`)) || 'null') as { huella: string } | null
  mirar(
    `${f}: su ficha, su modelo y el importado son los suyos`,
    !!huella && enJuego?.huella === huella && !!(await texto(`src/${f}.json`)),
  )
}
const armas = d.encargos.find((e) => e.frente === 'armas')?.historia.map((h) => h.que) ?? []
const rechazo = armas.findIndex((q) => /^terminó: .*\(1\)/.test(q))
const despues = armas.slice(rechazo + 1)
mirar(
  'Al que el motor le rechaza el modelo suelta, corrige en su copia y vuelve a pedir',
  rechazo >= 0 &&
    /^suelta carpeta/.test(despues.find((q) => /^(suelta carpeta|corre)/.test(q)) ?? '') &&
    despues.some((q) => q.startsWith('recibe carpeta')),
)
mirar(
  'Cada modelo lo llevó Iridium, no la IA a mano',
  d.encargos.every((e) => e.entrega.length > 0),
)
mirar('El archivo del usuario sigue igual', (await texto('Modelos/ajeno/mio.modelo')) === 'del usuario')
mirar('La nota del chat está guardada', git(juego, 'ls-files', 'docs/notas.md') !== '')
mirar(
  'Nada sin guardar en git',
  git(juego, 'status', '--porcelain') === '',
  git(juego, 'status', '--porcelain'),
)
mirar(
  'Cada uno entregó con sus partes',
  d.encargos.every((e) => !!e.cierre),
  d.encargos
    .map((e) => `${e.id} ${e.cierre?.informe ?? `sin informe: ${e.cierre?.sinInforme ?? '?'}`}`)
    .join('; '),
)
// Lo que cargó la IA de cada frente, de lo que Claude Code guarda de sus conversaciones (PA-I28).
const deClaude = join(homedir(), '.claude', 'projects')
const suyas = (await readdir(deClaude)).filter((c) => c.includes(basename(datos)))
for (const f of FRENTES) {
  const carpeta = suyas.find((c) => c.endsWith(`-${f}`))
  const archivos = carpeta ? (await readdir(join(deClaude, carpeta))).filter((x) => x.endsWith('.jsonl')) : []
  const todo = (
    await Promise.all(archivos.map((x) => readFile(join(deClaude, carpeta as string, x), 'utf8')))
  ).join('\n')
  const usos = [...todo.matchAll(/"name":"(\w+)","input":(\{[^}]*\})/g)].map((m) => `${m[1]} ${m[2]}`)
  const guia = usos.some((u) => u.includes('encargo.md'))
  const entera = usos.some((u) => /^Skill .*iridium:iridium/.test(u))
  mirar(
    `${f}: leyó la guía corta y no cargó el framework entero`,
    guia && !entera,
    `guía ${guia ? 'sí' : 'no'}, framework ${entera ? 'sí' : 'no'}, cierres ${usos.filter((u) => /cerrar/.test(u)).length}`,
  )
}
mirar('Sin copias abiertas', git(juego, 'worktree', 'list').split('\n').length === 1)
if (sobrevivio !== null) mirar('El motor siguió vivo sin Iridium', sobrevivio)
// El turno se mira cada segundo: uno que entra y suelta enseguida, al juntarse, puede no verse.
const alJuntarse = d.encargos.flatMap((e) =>
  e.historia.filter((h) => h.que === 'juntado').map((h) => ({ frente: e.frente, cuando: h.cuando })),
)
const loJunto = (e: (typeof escrituras)[number]) =>
  alJuntarse.some((j) => e.ruta.includes(j.frente) && Math.abs(j.cuando - e.cuando) < 1500)
const sinDuenio = [
  ...new Set(escrituras.filter((e) => e.duenio === 'nadie' && !loJunto(e)).map((e) => e.ruta)),
].filter(
  // Los documentos generales son del chat del proyecto, que no pide la carpeta para eso.
  (r) => r.includes('.') && !/^docs\/[^/]+\.md/.test(r),
)
mirar('Nadie escribió en la carpeta sin su turno', !sinDuenio.length, sinDuenio.join(', '))
await anotar(`\n${pasos.map(([q, b, x]) => `${b ? '✓' : '✕'} ${q}${x ? ` — ${x}` : ''}`).join('\n')}`)
await anotar(`\nGit:\n${git(juego, 'log', '--graph', '--oneline', '--all', '-40')}`)
for (const e of d.encargos)
  await anotar(
    `\n${e.id} ${e.titulo}\n  cambia ${e.cambia.join(', ')} · trae ${e.trae.join(', ')} · entrega ${e.entrega.map((x) => `${x.de}→${x.a}`).join(', ')} · hoja ${e.hoja ?? '-'} · motor ${e.motor} · ${e.tamano}\n  ${e.historia.map((h) => `${((h.cuando - t0) / 1000).toFixed(0)}s ${h.que}`).join(' | ')}\n${e.cierre ? cierreEnTexto({ ...e, cierre: e.cierre }).join('\n') : (e.resumen ?? '')}`,
  )
await writeFile(join(salida, 'encargos.json'), JSON.stringify(d, null, 2))
await writeFile(join(salida, 'escrituras.json'), JSON.stringify(escrituras, null, 1))
const registros = await readdir(join(datos, 'registros')).catch(() => [])
for (const r of registros) await writeFile(join(salida, r), await readFile(join(datos, 'registros', r)))
process.exit(pasos.every(([, b]) => b) ? 0 : 1)
