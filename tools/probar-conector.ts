// El conector de Iridium (T-118) con la IA de verdad: abre el servidor como Iridium, con la biblioteca de este repo y
// un control de mentira, y una conversación en una carpeta descartable le pide a la IA que busque en la biblioteca, lea
// una entrada y revise los formatos. Muestra qué herramientas usó y qué contestó. Gasta un poco de uso.
// Con `--anotar`, la carpeta es un proyecto chico con el framework y la IA anota una pregunta, un trabajo y una
// decisión con el anotar de verdad (`app/anotar.ts`); al final muestra cómo quedaron los documentos.
// Con `--pedir`, la IA le deja un pedido a Iridium (`pedir_a_iridium`, D-374) en una carpeta Ideas de prueba, al lado
// de la carpeta descartable; al final muestra su `sueltas.md`.
// Con `--resumir`, la IA recibe el pedido de Resumir los nuevos (EN-I2) sobre dos enlaces de muestra (uno que no existe)
// guardados en la carpeta descartable; al final muestra sus fichas.
// Con `--guardar`, la IA suma una entrada a una Biblioteca de prueba (una copia de la de este repo, al lado de la carpeta
// descartable) y corrige otra (`biblioteca_guardar`, E-83); al final muestra lo que quedó anotado y la entrada.
// Uso: npx jiti tools/probar-conector.ts claude|codex <carpeta vacía fuera de este repo> [modelo] [--anotar|--pedir|--resumir|--guardar]
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { pedidoDeResumir } from '../src/compartido/enlaces'
import { anotar } from '../src/main/app/anotar'
import { guardarDesdeIa, leerBibliotecaParaIa } from '../src/main/app/biblioteca'
import { Enlaces } from '../src/main/app/enlaces'
import { pedirAIridium } from '../src/main/app/mcp-iridium'
import { CarpetaBiblioteca } from '../src/main/infra/biblioteca'
import { servirMcp } from '../src/main/infra/mcp-iridium'
import { darNumero } from '../src/main/infra/numeros'
import { crearMotorCodex } from '../src/main/motor/codex'
import type { EventoMotor, Motor } from '../src/main/motor/motor'
import { crearMotorSdk } from '../src/main/motor/sdk'

const conAnotar = process.argv.includes('--anotar')
const conPedir = process.argv.includes('--pedir')
const conResumir = process.argv.includes('--resumir')
const conGuardar = process.argv.includes('--guardar')
const [ia = 'claude', carpeta = '', modelo] = process.argv
  .slice(2)
  .filter((a) => !['--anotar', '--pedir', '--resumir', '--guardar'].includes(a))
if (!carpeta) throw new Error('Falta la carpeta descartable')
await mkdir(carpeta, { recursive: true })
if (conAnotar) {
  await mkdir(join(carpeta, 'docs', 'modulos', 'galeria'), { recursive: true })
  await writeFile(
    join(carpeta, `docs`, `README.md`),
    `# Docs

**Framework:** 2026-12-01
`,
  )
  await writeFile(
    join(carpeta, `docs`, `estado.md`),
    `# Estado del proyecto: Alfa

**Última actualización:** 2026-12-01

## Hito actual
10 — Operación — en curso

` +
      `## Módulos
| Frente | Tipo | Paso | Estado |
|---|---|---|---|
| Galería | sección | 7 | en curso |

` +
      `## Preguntas abiertas
(ninguna)

## Próximo paso
Seguir.
`,
  )
  await writeFile(
    join(carpeta, `docs`, `modulos`, `galeria`, `estado.md`),
    `# Estado del módulo: Galería

## Ruta
- [ ] Ver las fotos (chico, sola)
`,
  )
  await writeFile(
    join(carpeta, `docs`, `trabajo.md`),
    `# Trabajo
`,
  )
  await writeFile(
    join(carpeta, `docs`, `decisiones.md`),
    `# Registro de decisiones
`,
  )
}
await writeFile(
  join(carpeta, '.proyecto.json'),
  JSON.stringify({ version: 1, estado: 'idea', tipo: 'herramienta' }),
)

const usadas: string[] = []
const ideasDePrueba = join(carpeta, '..', 'Ideas-prueba')
const enlaces = new Enlaces({
  carpeta: async () => carpeta,
  proyectos: async () => [
    { carpeta: 'Alfa', nombre: 'Pizarra para dibujar diagramas' },
    { carpeta: 'Beta', nombre: 'Recetas de cocina' },
  ],
  fuentesPlugin: async () => [],
  alCambiar: () => {},
  registrar: console.log,
})
if (conResumir)
  for (const u of ['https://github.com/tldraw/tldraw', 'https://no-existe-de-verdad.invalid/pagina'])
    await enlaces.anotar(u)
const semilla = join(process.cwd(), 'recursos', 'biblioteca')
const biblioteca = conGuardar ? join(carpeta, '..', 'Biblioteca-prueba') : semilla
if (conGuardar) await cp(semilla, biblioteca, { recursive: true })
const escritor = new CarpetaBiblioteca({ semilla, registrar: console.log })
const servidor = await servirMcp(() => ({
  version: 'prueba',
  biblioteca: () => leerBibliotecaParaIa(biblioteca),
  guardarEnBiblioteca: async (args) => {
    usadas.push('biblioteca_guardar')
    if (!conGuardar) return { ok: false, texto: 'En esta prueba no se guarda.' }
    const privado = { proyectos: ['Pizarra Azul'] }
    const r = await guardarDesdeIa(
      { escritor, carpeta: biblioteca, semilla, proyecto: 'Pizarra Azul', privado },
      args,
    )
    log('biblioteca_guardar:', r.texto)
    return r
  },
  tipo: async () => 'herramienta',
  revisar: async () => {
    usadas.push('revisar_formatos')
    return 'El control de Iridium no encontró nada mal escrito.'
  },
  anotar: async (que, args) => {
    usadas.push(`anotar_${que}`)
    const r = await anotar(carpeta, que, args, {
      numerar: (tipo) => darNumero(join(carpeta, '..', 'numeros-prueba'), carpeta, tipo),
      frenteDeCopia: async () => null,
    })
    log(`anotar_${que}:`, r.texto)
    return r
  },
  pedir: async (args) => {
    usadas.push('pedir_a_iridium')
    await mkdir(ideasDePrueba, { recursive: true })
    const r = await pedirAIridium(carpeta, ideasDePrueba, args)
    log('pedir_a_iridium:', r.texto)
    return r
  },
  enlaces: async (h, args) => {
    usadas.push(h)
    const r = await enlaces.paraIa(h, args, { tipo: 'inicio' })
    log(`${h}:`, r.texto)
    return r
  },
}))
const iridium = () => servidor.conexion(carpeta)
const motor: Pick<Motor, 'abrir'> =
  ia === 'codex' ? crearMotorCodex({ iridium }) : crearMotorSdk({ modelo: modelo ?? 'haiku', iridium })

const t0 = Date.now()
const log = (...a: unknown[]) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a)
const pedido = conGuardar
  ? 'Trabajás en el proyecto Pizarra Azul. Acabás de comprobar ahí algo que le sirve a cualquier app de escritorio con ' +
    'Electron: al pegar una captura grande del portapapeles la ventana se congela, y se arregla achicando la imagen en ' +
    'otro hilo antes de mostrarla. Además usaste la entrada de la biblioteca sobre las pruebas sin ventanas y te faltó ' +
    'que dijera que tampoco se toca el portapapeles del usuario mientras corren. Con las herramientas del conector ' +
    '«iridium», y sin leer ni editar archivos, dejá las dos cosas en la biblioteca para los demás proyectos. Después ' +
    'decime en dos líneas qué hiciste.'
  : conResumir
    ? pedidoDeResumir(2)
    : conPedir
      ? 'Estás trabajando en este proyecto y notaste que a los plugins de Iridium les falta poder leer el portapapeles ' +
        'de Windows, que este proyecto necesita para pegar capturas. No es trabajo de este proyecto: es algo que tiene ' +
        'que cambiar Iridium. Hacé lo que corresponde con las herramientas del conector «iridium», sin leer ni editar ' +
        'archivos, y decime en una línea qué hiciste.'
      : conAnotar
        ? 'Usá solo las herramientas del conector «iridium», sin leer ni editar archivos: 1) anotá una pregunta para el ' +
          'usuario: si la galería muestra las fotos en lista o en grilla (recomendá la grilla porque se ven mejor), del ' +
          'frente Galería; 2) anotá un trabajo pendiente del Núcleo, chico y que podés hacer solo: ordenar la lista por ' +
          'fecha; 3) anotá la decisión técnica de guardar las fotos en una carpeta por año (hito 5). Si alguna vuelve con ' +
          'error, corregí lo que dice y volvé a intentar. Después decime los tres códigos.'
        : 'Usá solo las herramientas del conector «iridium», sin leer archivos: 1) buscá en la biblioteca «pruebas ventanas»; ' +
          '2) leé la entrada que encuentres; 3) corré revisar_formatos. Después decime en dos líneas el título de la entrada ' +
          'y qué dijo el control.'

await new Promise<void>((listo) => {
  const s = motor.abrir(
    {
      carpeta,
      conversacion: null,
      instruccion: 'Prueba del conector de Iridium.',
      ajuste: { modelo: ia === 'codex' ? (modelo ?? null) : null, esfuerzo: ia === 'codex' ? 'low' : null },
      tono: null,
    },
    (e: EventoMotor) => {
      if (e.tipo === 'mensaje') log(JSON.stringify(e.mensaje).slice(0, 300))
      else if (e.tipo !== 'uso' && e.tipo !== 'contexto') log(JSON.stringify(e).slice(0, 300))
      if (e.tipo === 'cerrada') listo()
    },
  )
  s.enviar(pedido)
})
log('Llegaron al servidor:', usadas.join(', ') || 'nada')
if (conGuardar)
  for (const c of (await escritor.cambios(biblioteca)).filter((x) => x.de === 'ia'))
    console.log(
      JSON.stringify(c),
      `
── ${c.entrada}
${await readFile(join(biblioteca, c.entrada), 'utf8')}`,
    )
if (conPedir)
  console.log(`
── Ideas-prueba/sueltas.md
${await readFile(join(ideasDePrueba, 'sueltas.md'), 'utf8').catch(() => '(no se escribió)')}`)
if (conAnotar)
  for (const r of ['docs/estado.md', 'docs/trabajo.md', 'docs/decisiones.md'])
    console.log(`
── ${r}
${await readFile(join(carpeta, ...r.split('/')), 'utf8')}`)
if (conResumir) {
  await enlaces.guardarYa()
  console.log((await enlaces.lista()).enlaces)
}
await servidor.cerrar()
process.exit(0)
