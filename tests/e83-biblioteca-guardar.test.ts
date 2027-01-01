// `biblioteca_guardar` (frente Biblioteca, PL-I25, E-83, T-372, T-362, D-435): una IA suma o corrige una entrada desde
// cualquier proyecto. Dos Iridium a la vez no se pisan, cada comprobación rechaza lo suyo sin tocar la carpeta, y lo que
// entra queda con su versión anterior, su proyecto y su porqué.
import { type ChildProcess, spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { createInterface } from 'node:readline'
import { build } from 'esbuild'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { ahoraDeHerramienta } from '../src/compartido/en-vivo'
import { guardarDesdeIa, leerBibliotecaParaIa } from '../src/main/app/biblioteca'
import { contextoMcp, privadoDeEstaPc } from '../src/main/app/mcp-iridium'
import { huellaDe } from '../src/main/core/biblioteca-cambios'
import {
  aplicarCambios,
  entradasParecidas,
  loPrivado,
  problemasNuevos,
  reglasPrivadas,
} from '../src/main/core/biblioteca-guardar'
import { responderMensaje } from '../src/main/core/mcp-iridium'
import type { Privado } from '../src/main/core/repaso'
import { CarpetaBiblioteca } from '../src/main/infra/biblioteca'
import { CandadoTomado, conCandado } from '../src/main/infra/candado'
import { tardaMenosDe } from './preparar/velocidad'

const entrada = (titulo: string, o: { resumen?: string; fuente?: string; cuerpo?: string } = {}) =>
  [
    `# ${titulo}`,
    '',
    `**Resumen:** ${o.resumen ?? 'qué resuelve. Todos.'}`,
    '**Clase:** guía',
    '**Para:** todos',
    '**Se aplica:** siempre.',
    `**Fuente:** ${o.fuente ?? 'propia (D-1)'}`,
    '**Revisada:** 2026-12-28',
    '',
    o.cuerpo ?? 'Lo que hay que saber.',
    '',
    '## Dónde buscar más',
    '- Algo: https://ejemplo.com',
    '',
  ].join('\n')

const MAPAS = entrada('Diseñar un mapa', { resumen: 'cómo se arma un mapa de un juego.' })
let base: string
let carpeta: string
let semilla: string
beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'iridium-e83-'))
  carpeta = join(base, 'Biblioteca')
  semilla = join(base, 'semilla')
  await mkdir(join(carpeta, 'juegos'), { recursive: true })
  await mkdir(join(carpeta, 'diseno'), { recursive: true })
  await mkdir(join(semilla, 'recetas'), { recursive: true })
  await writeFile(join(carpeta, 'juegos', 'mapas.md'), MAPAS)
  await writeFile(join(carpeta, 'diseno', 'estilos.md'), entrada('Estilos para empezar'))
  await writeFile(join(semilla, 'recetas', 'una.md'), 'Los scripts de una app.')
})
afterEach(() => rm(base, { recursive: true, force: true, maxRetries: 5 }))

const nuevo = () => new CarpetaBiblioteca({ semilla, registrar: () => {} })

/** Todo lo que hay en la carpeta, con su texto. */
async function foto(): Promise<Record<string, string>> {
  const r: Record<string, string> = {}
  for (const e of await readdir(carpeta, { withFileTypes: true, recursive: true })) {
    if (!e.isFile()) continue
    const ruta = join(e.parentPath, e.name)
    r[relative(carpeta, ruta).replaceAll('\\', '/')] = await readFile(ruta, 'utf8')
  }
  return r
}

// ---------- Las entradas parecidas, juzgadas a mano (E-130) ----------
// Cada renglón, dos entradas; sin carpeta, de `juegos/`. Se leyeron sus títulos y resúmenes para decidir, sin mirar qué
// contestaba la función. Dos dudosos se juzgaron de nuevo en E-167, leyendo las páginas: `animar-la-cara` con
// `personajes` sí tratan lo mismo (qué comunica una cara está en las dos); `musica` con `sonido` no (cada una dice que la
// otra es otra materia). Son fijos: una entrada nueva no los cambia, así que la medida no sube sola al crecer la Biblioteca.
const pares = (t: string) =>
  t
    .trim()
    .split('\n')
    .map((l) => l.trim().split(' ').map(rutaCorta) as [string, string])
const rutaCorta = (r: string) => `${r.includes('/') ? r : `juegos/${r}`}.md`

/**
 * La muestra (E-167): el título, el resumen y la general de 65 entradas de la Biblioteca, como estaban el 2026-12-31. Es
 * fija y es lo único que mira la función: que una entrada cambie en la Biblioteca no la mueve.
 */
const MUESTRA: ReadonlyMap<string, string> = new Map(
  (
    JSON.parse(readFileSync(join(__dirname, 'muestras', 'entradas-parecidas.json'), 'utf8')) as {
      ruta: string
      titulo: string
      resumen: string
      general?: string
    }[]
  ).map((e) => [
    e.ruta,
    entrada(e.titulo, { resumen: e.resumen, ...(e.general ? { cuerpo: e.general } : {}) }),
  ]),
)

/** Tratan lo mismo: un tema y su materia, o dos temas vecinos. */
const TRATAN_LO_MISMO = `
  animacion animar-la-cara
  animacion animar-manos-y-armas
  animacion esqueletos-y-animaciones
  manos-y-armas animar-manos-y-armas
  arte direccion-de-arte
  arte hacer-el-arte
  combate ia-de-combate
  controles-y-sensacion sensacion-de-disparar
  controles-y-sensacion sensacion-de-pegar-y-recibir
  efectos-visuales fuego-humo-y-explosiones
  estilos-de-interfaz interfaz
  generar-mundos mundos
  generar-mundos terreno
  mundo mundos
  historia-y-personajes personajes
  historia-y-personajes narrativa
  ia-de-personajes ia-de-combate
  ia-de-personajes vida-diaria-de-los-personajes
  ia-de-personajes personajes
  animar-la-cara personajes
  impacto-de-balas-y-golpes sensacion-de-pegar-y-recibir
  jugador provocar-emociones
  naturaleza-y-sistemas lluvia-y-nieve
  naturaleza-y-sistemas viento-y-tormenta
  mapas mapas-por-genero
  mapas niveles
  mapas mundos
  niveles mapas-por-genero
  musica musica-que-cambia
  sensacion-de-disparar sensacion-de-pegar-y-recibir
  sonido sonidos-realistas
  sonido sonido-y-tension
  entornos terreno
  recetas/actualizacion-en-esta-pc recetas/actualizacion-sola`

/** Solo comparten palabras comunes. Antes de E-130 se nombraban todos. */
const SOLO_PALABRAS = `
  diseno/direccion efectos-visuales
  diseno/movimiento personajes
  fuentes/donde-buscar diseno-de-juegos
  animacion sonido
  animacion multijugador
  animar-la-cara multijugador
  animar-la-cara direccion-de-arte
  animar-la-cara sonido
  animar-manos-y-armas sonido
  combate narrativa
  controles-y-sensacion mapas-por-genero
  disciplinas sonido
  diseno-de-juegos sonido
  diseno-de-juegos terreno
  efectos-visuales luz-y-camara
  esqueletos-y-animaciones personajes
  esqueletos-y-animaciones produccion
  estilos-de-interfaz mundos
  fluidez-y-guardado provocar-emociones
  graficos mapas-por-genero
  hacer-el-arte controles-y-sensacion
  ia-de-combate manos-y-armas
  ia-de-personajes manos-y-armas
  impacto-de-balas-y-golpes musica-que-cambia
  interfaz mapas-por-genero
  jugador luz-y-camara
  manos-y-armas animar-la-cara
  mapas-por-genero tiempos-de-recarga
  multijugador mundos
  multijugador sonido
  mundos sonido
  mundos musica
  mundos estilos-de-interfaz
  musica-que-cambia tiempos-de-recarga
  musica provocar-emociones
  naturaleza-y-sistemas recetas/actualizacion-en-esta-pc
  naturaleza-y-sistemas graficos
  niveles provocar-emociones
  produccion tiempos-de-recarga
  produccion controles-y-sensacion
  provocar-emociones luz-y-camara
  pruebas-de-un-juego vida-diaria-de-los-personajes
  pruebas-de-un-juego sonido
  sonido provocar-emociones
  sonido multijugador
  sonido musica
  sonido fuego-humo-y-explosiones`

/** De las que tratan lo mismo, las que quedan terceras o cuartas para las dos (E-130, el informe). */
const TERCERAS = `
  animacion animar-manos-y-armas
  ia-de-personajes personajes`

/** Páginas de tema como las que vienen en la wiki: título, resumen y las que sí tratan lo mismo (las de `su`, su materia). */
const PAGINAS_DE_TEMA: { ruta: string; titulo: string; resumen: string; su: string[]; vecinas?: string[] }[] =
  [
    {
      ruta: 'pasos-y-pisadas',
      titulo: 'Los pasos y las pisadas en un juego',
      resumen:
        'cómo suenan los pasos en un juego de cualquier género: el suelo y el calzado, cuántos sonidos grabar para que no se repitan, el ritmo al caminar y correr, qué avisan al que escucha, 2D, celular, costo y cómo se comprueba',
      su: ['sonido'],
      vecinas: ['caminar-y-correr', 'sonidos-realistas', 'sonido-y-tension'],
    },
    {
      ruta: 'voces-y-doblaje',
      titulo: 'Las voces y el doblaje en un juego',
      resumen:
        'cómo se graban y se usan las voces en cualquier juego: elegir actores, dirigir una sesión, gritos y esfuerzos, frases que no cansen, mezcla con el sonido y la música, varios idiomas y qué sale mal',
      su: ['sonido'],
      vecinas: ['sonidos-realistas', 'animar-la-cara', 'musica', 'dialogos'],
    },
    {
      ruta: 'dialogos',
      titulo: 'Los diálogos de los personajes',
      resumen:
        'cómo se escriben y se muestran los diálogos en un juego de cualquier género: voz de cada personaje, elecciones y ramas, charlas que no se rompen, subtítulos, cuánto dura una línea y cómo se prueba',
      su: ['personajes', 'historia-y-personajes', 'narrativa'],
      vecinas: ['ia-de-personajes', 'vida-diaria-de-los-personajes', 'voces-y-doblaje'],
    },
    {
      ruta: 'finales',
      titulo: 'Los finales de una historia',
      resumen:
        'cómo se termina la historia de un juego de cualquier género: finales según lo que hizo el jugador, cuántos hacen falta, el último tramo, qué contaron los equipos y qué los arruina',
      su: ['narrativa', 'historia-y-personajes'],
      vecinas: ['provocar-emociones'],
    },
    {
      ruta: 'pelea-cuerpo-a-cuerpo',
      titulo: 'La pelea cuerpo a cuerpo',
      resumen:
        'cómo se hace una pelea con espadas, puños o palos en cualquier juego: aviso, golpe y recuperación con sus tiempos, bloquear, esquivar, cadenas de golpes, pegar y recibir, y varios enemigos a la vez',
      su: ['combate', 'sensacion-de-pegar-y-recibir'],
      vecinas: ['ia-de-combate', 'impacto-de-balas-y-golpes', 'jefes'],
    },
    {
      ruta: 'jefes',
      titulo: 'Los jefes: el combate contra un enemigo grande',
      resumen:
        'cómo se diseña un jefe en un juego de cualquier género: qué pone a prueba, fases, ataques que se avisan, el lugar de la pelea, cuánto dura, la música, y qué hace injusto un combate',
      su: ['combate', 'ia-de-combate'],
      vecinas: ['pelea-cuerpo-a-cuerpo'],
    },
    {
      ruta: 'sigilo',
      titulo: 'El sigilo: esconderse y que no te vean',
      resumen:
        'cómo se hace el sigilo en cualquier juego: qué ven y qué oyen los enemigos, luz y sombra, ruido, sospecha y alarma, avisarle al jugador si lo vieron, y qué pasa cuando lo descubren',
      su: ['ia-de-personajes', 'ia-de-combate', 'combate'],
      vecinas: ['sonido-y-tension'],
    },
    {
      ruta: 'animales',
      titulo: 'Los animales de un juego',
      resumen:
        'cómo se hacen los animales en un juego de cualquier género: caminar en cuatro patas, manadas, miedo y hambre, cazar, mascotas y compañeros, cómo suenan y cuánto cuestan',
      su: ['ia-de-personajes', 'animacion', 'personajes'],
      vecinas: ['vida-diaria-de-los-personajes'],
    },
    {
      ruta: 'caminar-y-correr',
      titulo: 'Animar cómo camina y corre un personaje',
      resumen:
        'cómo se anima caminar y correr en cualquier juego: el ciclo de un paso, el peso, que los pies no patinen, mezclar velocidades, girar y frenar, captura o a mano, 2D y 3D',
      su: ['animacion'],
      vecinas: [
        'esqueletos-y-animaciones',
        'animar-la-cara',
        'animar-manos-y-armas',
        'manos-y-armas',
        'personajes',
      ],
    },
    {
      ruta: 'agua-y-rios',
      titulo: 'El agua: ríos, lagos y mar en un juego',
      resumen:
        'cómo se ve y se mueve el agua en un juego de cualquier género: ríos, lagos, olas y orillas, reflejos y espuma, nadar y flotar, que no corra hacia arriba, costo en el celular y qué sale mal',
      su: ['entornos', 'naturaleza-y-sistemas', 'efectos-visuales', 'terreno'],
      vecinas: ['generar-mundos', 'lluvia-y-nieve'],
    },
    {
      ruta: 'bosques-y-plantas',
      titulo: 'Los bosques y las plantas de un juego',
      resumen:
        'cómo se arma un bosque que se cree en cualquier juego: qué árboles crecen juntos, claros y bordes, pasto, troncos caídos, estaciones, qué se mueve con el viento y cómo dibujar miles sin que se trabe',
      su: ['entornos', 'generar-mundos'],
      vecinas: ['naturaleza-y-sistemas', 'terreno', 'viento-y-tormenta', 'agua-y-rios'],
    },
    {
      ruta: 'niebla-y-humedad',
      titulo: 'La niebla en un juego',
      resumen:
        'cómo se hace la niebla en un juego de cualquier género: tipos de niebla de verdad, cuánto se ve, cómo se dibuja, esconder y orientarse, cómo cambia el clima, y qué la delata',
      su: ['naturaleza-y-sistemas'],
      vecinas: ['lluvia-y-nieve', 'viento-y-tormenta', 'efectos-visuales', 'fuego-humo-y-explosiones'],
    },
    {
      ruta: 'ciudades',
      titulo: 'Las ciudades y los pueblos de un juego',
      resumen:
        'cómo se arma una ciudad en cualquier juego: por qué crece donde crece, calles y barrios según la época, qué edificios lleva, interiores, orientarse, llenarla de gente y cuánto cuesta',
      su: ['entornos', 'generar-mundos', 'mundos'],
      vecinas: ['niveles', 'vida-diaria-de-los-personajes', 'mundo'],
    },
    {
      ruta: 'iluminar-interiores',
      titulo: 'Iluminar un interior',
      resumen:
        'cómo se ilumina un cuarto, una cueva o un pasillo en cualquier juego: de dónde viene la luz, ventanas y lámparas, sombras, guiar la mirada, que se vea sin perder el clima, y errores comunes de la imagen',
      su: ['luz-y-camara'],
      vecinas: [],
    },
    {
      ruta: 'camara-en-tercera-persona',
      titulo: 'La cámara en tercera persona',
      resumen:
        'cómo se maneja la cámara que sigue al personaje en un juego de cualquier género: distancia y altura, no atravesar paredes, girar sola o a mano, apuntar, marearse, espacios chicos y qué sale mal',
      su: ['luz-y-camara'],
      vecinas: ['controles-y-sensacion'],
    },
    {
      ruta: 'menus',
      titulo: 'Los menús y las opciones de un juego',
      resumen:
        'cómo se arman los menús de cualquier juego: la pantalla de inicio, pausa, opciones, moverse con mando, letra que se lee, guardar los cambios, celular y televisor',
      su: ['interfaz', 'estilos-de-interfaz'],
      vecinas: ['controles-y-sensacion'],
    },
    {
      ruta: 'mapa-en-pantalla',
      titulo: 'El mapa en pantalla y las marcas',
      resumen:
        'cómo se muestra el mapa dentro de la interfaz en cualquier juego: brújula, minimapa, marcas y objetivos, cuánto ayudar, dibujarlo como un objeto del mundo y qué pierde el que solo mira la flecha',
      su: ['interfaz'],
      vecinas: ['mapas', 'niveles', 'mapas-por-genero', 'estilos-de-interfaz', 'mundos'],
    },
    {
      ruta: 'miedo',
      titulo: 'Dar miedo en un juego',
      resumen:
        'cómo se provoca miedo en cualquier juego: espera y susto, lo que no se ve, el sonido y el silencio, sentirse débil, cuándo dar descanso, qué lo gasta y qué contaron equipos que lo buscaron',
      su: ['provocar-emociones', 'jugador'],
      vecinas: ['sonido-y-tension'],
    },
    {
      ruta: 'musica-de-pelea',
      titulo: 'La música de una pelea',
      resumen:
        'cómo se arma la música de un combate en un juego de cualquier género: entrar y salir sin corte, capas según el peligro, ritmo y golpes, cuánto repetirla, jefes y el silencio después',
      su: ['musica', 'musica-que-cambia'],
      vecinas: ['pelea-cuerpo-a-cuerpo', 'combate', 'jefes'],
    },
    {
      ruta: 'saltar-y-trepar',
      titulo: 'Saltar y trepar: que se sienta bien',
      resumen:
        'cómo se logra que saltar y trepar respondan en cualquier juego: altura y duración de un salto, perdonar al que llega tarde, bordes, controles y retraso, caídas, 2D y 3D, y un orden para ajustarlo',
      su: ['controles-y-sensacion'],
      vecinas: ['sensacion-de-disparar', 'sensacion-de-pegar-y-recibir', 'caminar-y-correr'],
    },
  ]

/** Hablan como las demás («cualquier juego», «cómo se hace», «según el género»), y nada de la Biblioteca trata lo suyo. */
const DE_OTRO_TEMA: [ruta: string, titulo: string, resumen: string][] = [
  [
    'juegos/feria.md',
    'Mostrar un juego en una feria',
    'cómo se lleva un juego de cualquier género a una feria: el puesto, la fila, los horarios, qué llevar en la valija, cuánto cuesta y qué sale mal',
  ],
  [
    'juegos/impuestos.md',
    'Los impuestos de un videojuego',
    'qué se paga según el país, cómo se hace una factura, cuándo llamar a un contador y qué pasa si uno se atrasa, en cualquier juego',
  ],
  [
    'juegos/ajedrez.md',
    'Cómo se hace un tablero de ajedrez de madera',
    'la página general de tableros y fichas talladas a mano: qué madera sirve, cortar, lijar y barnizar, y cuánto se tarda',
  ],
  ['desarrollo/pagos.md', 'Cobrar con tarjeta', 'cómo se cobra en una tienda'],
  [
    'desarrollo/correos.md',
    'Mandar correos desde una app',
    'cómo se manda un correo a muchos sin caer en el correo no deseado: remitente, permisos, rebotes y darse de baja',
  ],
]

describe('dos Iridium sobre la misma carpeta', () => {
  let programa: string
  let armado: string
  const hijos: ChildProcess[] = []
  beforeAll(async () => {
    armado = await mkdtemp(join(tmpdir(), 'iridium-e83-programa-'))
    programa = join(armado, 'escritor.mjs')
    await build({
      entryPoints: [join(import.meta.dirname, 'e83-escritor-aparte.ts')],
      outfile: programa,
      bundle: true,
      platform: 'node',
      format: 'esm',
      logLevel: 'error',
    })
  })
  afterEach(() => {
    for (const h of hijos.splice(0)) h.kill('SIGKILL')
  })
  afterAll(() => rm(armado, { recursive: true, force: true, maxRetries: 5 }))

  type Contesta = { tipo: string; huella: string | null; texto?: string }
  /** Otro proceso, con su propia cola: lo que manda y lo que va contestando. */
  async function abrir() {
    const hijo = spawn(process.execPath, [programa], {
      stdio: ['pipe', 'pipe', 'inherit'],
      windowsHide: true,
    })
    hijos.push(hijo)
    const lineas = createInterface({ input: hijo.stdout })[Symbol.asyncIterator]()
    const leer = async () => JSON.parse((await lineas.next()).value ?? 'null') as Contesta
    await leer()
    return {
      hijo,
      leer,
      mandar: (o: Record<string, unknown>) => hijo.stdin.write(`${JSON.stringify({ carpeta, ...o })}\n`),
    }
  }

  it('corrigen la misma entrada a la vez, 25 rondas: entra una y la otra recibe que cambió', async () => {
    const dos = await Promise.all([abrir(), abrir()])
    const ruta = 'juegos/mapas.md'
    let huella = huellaDe(MAPAS)
    for (let i = 0; i < 25; i++) {
      const cuando = Date.now() + 25
      const textos = dos.map((_, n) => `Ronda ${i}, de ${n}.\n`)
      for (const [n, p] of dos.entries()) p.mandar({ ruta, texto: textos[n], huella, cuando })
      const r = await Promise.all(dos.map((p) => p.leer()))
      expect(r.map((x) => x.tipo).sort(), `ronda ${i}: ${JSON.stringify(r)}`).toEqual(['cambio', 'ok'])
      const gano = textos[r.findIndex((x) => x.tipo === 'ok')] ?? ''
      expect(await readFile(join(carpeta, ruta), 'utf8')).toBe(gano)
      huella = huellaDe(gano)
      expect(r.map((x) => x.huella)).toEqual([huella, huella])
    }
    // Cada una que entró, anotada una vez; y nada pasó por editado a mano.
    const cambios = (await nuevo().cambios(carpeta)).filter((c) => c.entrada === ruta)
    expect(cambios.map((c) => c.de)).toEqual(['a-mano', ...Array(25).fill('ia')])
  }, 60_000)

  it('matar uno a mitad de una escritura no traba al otro, y no se pierde nada', async () => {
    const ruta = 'juegos/mapas.md'
    const vivo = await abrir()
    for (let i = 0; i < 10; i++) {
      const muere = await abrir()
      const huella = huellaDe(await readFile(join(carpeta, ruta), 'utf8'))
      muere.mandar({ ruta, texto: `Corte ${i}`, huella, sinParar: true })
      await muere.leer()
      await new Promise((r) => setTimeout(r, 3 + i * 4))
      const cerrado = new Promise((r) => muere.hijo.once('exit', r))
      muere.hijo.kill('SIGKILL')
      await cerrado
      // Lo cortado se termina o se descarta; el que sigue lee, y escribe sobre lo que quedó.
      const desde = Date.now()
      await nuevo().notar(carpeta)
      const quedo = await readFile(join(carpeta, ruta), 'utf8')
      expect(quedo).toMatch(new RegExp(`^Corte ${i} \\d+\\n$`))
      vivo.mandar({ ruta, texto: `Vivo ${i}.\n`, huella: huellaDe(quedo) })
      expect((await vivo.leer()).tipo).toBe('ok')
      // El del muerto se suelta solo: si quedara tomado, esperar 30 s y fallar lo dirían las líneas de arriba.
      tardaMenosDe(Date.now() - desde, 5000)
    }
    // `temporal` es donde se escribe: queda, vacía.
    const interna = (await foto()) as Record<string, string>
    expect(Object.keys(interna).filter((r) => /^\.iridium\/(?!versiones\/|cambios\.jsonl$)/.test(r))).toEqual(
      [],
    )
    const cambios = (await nuevo().cambios(carpeta)).filter((c) => c.entrada === ruta)
    expect(new Set(cambios.map((c) => c.id)).size).toBe(cambios.length)
    expect(cambios.filter((c) => c.de === 'a-mano')).toHaveLength(1)
  }, 60_000)

  it('el candado es de la carpeta, entre por donde entre; si nadie lo suelta, lo dice y no espera para siempre', async () => {
    let soltar = () => {}
    const tomado = new Promise<void>((listo) => {
      void conCandado(carpeta, () => {
        listo()
        return new Promise<void>((r) => {
          soltar = r
        })
      })
    })
    await tomado
    await expect(conCandado(`${carpeta.toUpperCase()}\\`, async () => 1, 60)).rejects.toThrow(CandadoTomado)
    expect(await conCandado(join(base, 'Otra'), async () => 2, 60)).toBe(2)
    soltar()
    expect(await conCandado(carpeta, async () => 3, 2000)).toBe(3)
  })
})

const PRIVADO: Privado = {
  carpetaProyectos: 'D:\\Cosas\\PROYECTOS',
  usuario: 'pepa',
  correo: 'pepa@correo.com',
  proyectos: ['Alfa', 'Beta Dos', 'Scripts'],
}
const guardar = (args: Record<string, unknown>, proyecto = 'Alfa') =>
  guardarDesdeIa({ escritor: nuevo(), carpeta, semilla, proyecto, privado: PRIVADO }, args)

describe('biblioteca_guardar', () => {
  const porque = 'lo probé en un juego'
  /** El conector de la conversación de un proyecto, sobre la misma carpeta. */
  const desde = (proyecto: string) =>
    contextoMcp(join(base, proyecto), {
      version: '1',
      biblioteca: async () => carpeta,
      numerar: async () => 'Q-1',
      frenteDeCopia: async () => null,
      guardarEnBiblioteca: (_, args) => guardar(args, proyecto),
    })
  const llamar = async (proyecto: string, name: string, args: Record<string, unknown>) =>
    (
      (await responderMensaje(
        { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } },
        desde(proyecto),
      )) as { result: { content: { text: string }[]; isError?: boolean } }
    ).result

  it('lo que suma un proyecto lo encuentra otro, sin reiniciar', async () => {
    const texto = entrada('Niebla que no parece humo', { resumen: 'la niebla de un paisaje.' })
    const r = await llamar('Alfa', 'biblioteca_guardar', { entrada: 'juegos/niebla.md', texto, porque })
    expect(r.isError, r.content[0]?.text).toBeUndefined()
    expect(r.content[0]?.text).toMatch(/^Entró `juegos\/niebla\.md`/)
    const b = await llamar('Beta', 'biblioteca_buscar', { texto: 'niebla' })
    expect(b.content[0]?.text).toContain('`juegos/niebla.md` — Niebla que no parece humo')
    const l = await llamar('Beta', 'biblioteca_leer', { entrada: 'juegos/niebla.md' })
    expect(l.content[0]?.text).toBe(texto)
    expect(l.content[1]?.text).toContain(huellaDe(texto))
  })

  it('con la huella que da biblioteca_leer se corrige una parte; queda la anterior, el proyecto y el porqué', async () => {
    const l = await llamar('Beta', 'biblioteca_leer', { entrada: 'juegos/mapas.md' })
    const huella = /: ([0-9a-f]{32}) /.exec(l.content[1]?.text ?? '')?.[1]
    const r = await llamar('Beta', 'biblioteca_guardar', {
      entrada: 'juegos/mapas.md',
      cambios: [{ antes: 'Lo que hay que saber.', despues: 'Primero, por dónde se camina ($& y $1).' }],
      huella,
      porque,
    })
    expect(r.content[0]?.text).toMatch(/^Se corrigió/)
    const ahora = MAPAS.replace('Lo que hay que saber.', () => 'Primero, por dónde se camina ($& y $1).')
    expect((await foto())['juegos/mapas.md']).toBe(ahora)
    const [ultima] = await nuevo().versiones(carpeta, 'juegos/mapas.md')
    expect(ultima).toMatchObject({ de: 'ia', proyecto: 'Beta', porque })
    expect((await foto())[`.iridium/versiones/juegos/mapas.md/${huella}.md`]).toBe(MAPAS)
    // Guardar otra vez lo mismo no anota nada.
    const antes = (await nuevo().cambios(carpeta)).length
    const otra = await guardar({ entrada: 'juegos/mapas.md', texto: ahora, huella: huellaDe(ahora), porque })
    expect(otra).toMatchObject({ ok: true, texto: expect.stringContaining('ya decía eso') })
    expect(await nuevo().cambios(carpeta)).toHaveLength(antes)
  })

  // Cada caso: qué manda y qué tiene que decir.
  const huella = huellaDe(MAPAS)
  const con = (cuerpo: string) => ({ entrada: 'juegos/nueva.md', texto: entrada('Nueva', { cuerpo }) })
  const casos: [string, Record<string, unknown>, RegExp][] = [
    ['una ruta con ..', { entrada: '../fuera.md', texto: entrada('X') }, /«\.\.\/fuera\.md» no es una ruta/],
    [
      'una ruta con .. en el medio',
      { entrada: 'juegos\\..\\..\\x.md', texto: entrada('X') },
      /no es una ruta/,
    ],
    ['un área que no hay', { entrada: 'cocina/pan.md', texto: entrada('X') }, /no es una ruta/],
    ['lo que lleva Iridium', { entrada: '.iridium/base.json', texto: '{}' }, /no es una ruta/],
    ['un .py', { entrada: 'juegos/mapas/medir.py', texto: 'print(1)' }, /es un programa/],
    [
      'una huella vieja',
      { entrada: 'juegos/mapas.md', texto: MAPAS, huella: 'a'.repeat(32) },
      /cambió desde que la leíste/,
    ],
    ['sin huella, una que ya está', { entrada: 'juegos/mapas.md', texto: MAPAS }, /ya está en la biblioteca/],
    ['huella de una que no está', { ...con('x'), huella }, /ya no está/],
    ['sin porqué', { ...con('x'), porque: ' ' }, /falta `porque`/],
    ['sin texto ni cambios', { entrada: 'juegos/nueva.md' }, /va `texto`/],
    [
      'un cambio que no encuentra lo suyo',
      { entrada: 'juegos/mapas.md', huella, cambios: [{ antes: 'No está', despues: '' }] },
      /el cambio 1 no se encuentra/,
    ],
    [
      'un cambio que está dos veces',
      { entrada: 'juegos/mapas.md', huella, cambios: [{ antes: '**', despues: '' }] },
      /más de una vez/,
    ],
    [
      'sin sus datos',
      { entrada: 'juegos/nueva.md', texto: '# Nueva\n\nTexto.' },
      /`juegos\/nueva\.md`: faltan sus datos de arriba: \*\*Resumen:/,
    ],
    [
      'sin título',
      { entrada: 'juegos/nueva.md', texto: entrada('X').slice(3) },
      /línea 1: la entrada empieza con su título/,
    ],
    [
      'un enlace a una que no existe',
      con('Ver [Ríos](juegos/rios.md).'),
      /enlaza a `juegos\/rios\.md`, que no existe/,
    ],
    [
      'un estilo que su entrada no nombra',
      { entrada: 'diseno/estilos/papel.css', texto: ':root { --a: 1 }' },
      /`diseno\/estilos\.md`: no nombra/,
    ],
    [
      'un programa que no está',
      con('Corre `juegos/nueva/medir.py`.'),
      /nombra `juegos\/nueva\/medir\.py`, que no existe/,
    ],
    [
      'lo investigado sin decir si se probó',
      {
        entrada: 'juegos/nueva.md',
        texto: entrada('Nueva', { fuente: 'propia, una investigación con sus enlaces' }),
      },
      /sin probar/,
    ],
    [
      'una ruta sola a una que no existe',
      con('Ver `juegos/rios.md`.'),
      /nombra `juegos\/rios\.md`, que no existe/,
    ],
    [
      'una investigación sin su enlace',
      {
        entrada: 'juegos/nueva.md',
        texto: entrada('Nueva', { fuente: 'propia, una investigación · sin probar' }),
      },
      /lleva el enlace/,
    ],
    [
      'lo de afuera dicho como propio, sin marca',
      {
        entrada: 'juegos/nueva.md',
        texto: entrada('Nueva', { fuente: 'propia, investigada en https://ejemplo.com' }),
      },
      /sin probar/,
    ],
    ['una contraseña', con('Entra con password=caballo.'), /una clave, en la línea 10/],
    ['una contraseña contada', con('La contraseña es Perro2024.'), /una clave/],
    ['una sesión', con('Manda `Authorization: Bearer abc123def456ghi789`.'), /una clave/],
    ['una clave en una dirección', con('Baja de https://pepe:secreto1@sitio.com/x.'), /una clave/],
    ['una ruta de red', con('Está en `\\\\servidor\\juegos`.'), /una ruta de la PC/],
    ['el nombre de un proyecto', con('Salió de alfa.'), /el nombre de un proyecto, en la línea 10/],
    ['un nombre con otra forma', con('Está en `beta-dos`.'), /el nombre de un proyecto, en la línea 10/],
    [
      'un nombre partido en dos renglones',
      con('Salió de Beta\nDos.'),
      /el nombre de un proyecto, en la línea 10/,
    ],
    [
      'un proyecto en la ruta',
      { entrada: 'juegos/alfa.md', texto: entrada('Nueva') },
      /el nombre de un proyecto, en la ruta/,
    ],
    ['la carpeta de proyectos', con('En d:/cosas/proyectos/x.'), /una ruta de la PC, en la línea 10/],
    ['la carpeta del usuario', con('En C:\\Users\\pepa\\x.'), /una ruta de la PC/],
    ['cualquier ruta', con('Está en `E:\\Juegos\\mapa.uasset`.'), /una ruta de la PC/],
    ['un correo', con('Escribe a pepa@correo.com.'), /un correo, en la línea 10/],
    ['otro correo', con('Escribe a alguien@estudio.dev.'), /un correo/],
    ['una clave', con(`Usa ghp_${'a1'.repeat(18)}.`), /una clave, en la línea 10/],
    [
      'una clave en el porqué',
      { ...con('x'), porque: `con ghp_${'a1'.repeat(18)}` },
      /una clave, en `porque`/,
    ],
  ]
  for (const [caso, args, dice] of casos)
    it(`no entra ${caso}, lo dice y no cambia nada`, async () => {
      await nuevo().notar(carpeta)
      const antes = await foto()
      const r = await guardar({ porque, ...args })
      expect(r.ok, r.texto).toBe(false)
      expect(r.texto).toMatch(dice)
      expect(await foto()).toEqual(antes)
    })

  it('lo privado se dice por su clase y su línea, sin repetirlo', async () => {
    const r = await guardar({ ...con('Salió de Alfa, de pepa@correo.com.'), porque })
    expect(r.texto).not.toMatch(/pepa|correo\.com|Salió/)
  })

  it('una entrada con su estilo entra de a uno: primero la entrada, que avisa cuál falta', async () => {
    const texto = entrada('Papeles', { cuerpo: 'Copia `diseno/papeles/papel.css`.' })
    const r = await guardar({ entrada: 'diseno/papeles.md', texto, porque })
    expect(r.ok, r.texto).toBe(true)
    expect(r.texto).toContain('Nombra `diseno/papeles/papel.css`, que todavía no está')
    const css = '/* Papel\n   Cuándo: siempre */\n:root {\n  --fondo: #fff;\n}\n'
    const e = await guardar({ entrada: 'diseno/papeles/papel.css', texto: css, porque })
    expect(e.ok, e.texto).toBe(true)
    expect(
      (await leerBibliotecaParaIa(carpeta))?.find((x) => x.ruta === 'diseno/papeles.md')?.archivos,
    ).toHaveLength(1)
  })

  it('una nueva que trata lo mismo entra, y nombra la que ya estaba', async () => {
    const r = await guardar({
      entrada: 'juegos/hacer-mapas.md',
      texto: entrada('Cómo diseñar mapas'),
      porque,
    })
    expect(r.ok).toBe(true)
    expect(r.texto).toContain('- `juegos/mapas.md` — Diseñar un mapa')
    // Las que no comparten palabras también se nombran, para que compare quien lee.
    expect(r.texto).toContain('- `diseno/estilos.md` — Estilos para empezar')
    expect(r.texto.match(/juegos\/mapas\.md/g)).toHaveLength(1)
    const otra = await guardar({
      entrada: 'desarrollo/colas.md',
      texto: entrada('Colas de mensajes'),
      porque,
    })
    expect(otra.texto).toContain('Ninguna se le parece')
    expect(otra.texto).toContain('- `juegos/mapas.md` — Diseñar un mapa')
  })

  it('lo investigado entra con sus enlaces y si se probó; al buscarla y leerla se ve sin probar', async () => {
    const fuente = 'https://ejemplo.com/niebla, licencia CC BY 4.0 · sin probar'
    const r = await guardar({ entrada: 'juegos/niebla.md', texto: entrada('Niebla', { fuente }), porque })
    expect(r.ok, r.texto).toBe(true)
    expect((await llamar('Beta', 'biblioteca_buscar', { texto: 'niebla' })).content[0]?.text).toContain(
      'sin probar',
    )
    const l = await llamar('Beta', 'biblioteca_leer', { entrada: 'juegos/niebla.md' })
    expect(l.content[1]?.text).toMatch(/^Sin probar/)
    const probada = await guardar({
      entrada: 'juegos/niebla.md',
      cambios: [{ antes: '· sin probar', despues: '· probada en un proyecto' }],
      huella: huellaDe(entrada('Niebla', { fuente })),
      porque,
    })
    expect(probada.ok, probada.texto).toBe(true)
  })

  it('la licencia de lo de afuera vale por su nombre; si falta algo, dice qué', async () => {
    const con = (fuente: string, n: string) =>
      guardar({ entrada: `juegos/${n}.md`, texto: entrada('Niebla', { fuente }), porque })
    for (const [i, l] of [
      '(MIT)',
      'https://ocw.mit.edu/x (MIT)',
      'BSD 3-Clause',
      '(CC BY 4.0)',
      'Apache 2.0',
      'licencia propia',
      'sin licencia',
      '[CC BY 4.0](https://ejemplo.com/licencia)',
      '[licencia MIT](https://ejemplo.com/licencia)',
      'sin licencia para copiar',
    ].entries()) {
      const r = await con(`https://ejemplo.com/niebla ${l} · sin probar`, `niebla-${i}`)
      expect(r.ok, r.texto).toBe(true)
    }
    for (const f of [
      'Curso del MIT, https://ejemplo.com/a',
      'La BSD conference https://ejemplo.com/a',
      'https://ejemplo.com/licencias-de-musica',
      '[Licencias de música](https://ejemplo.com/x)',
      'Cómo licenciar un juego, https://ejemplo.com/x',
      '[La licencia de tu juego](https://ejemplo.com/x)',
      '[Licensing music](https://ejemplo.com/x)',
      '[GPL explicada](https://ejemplo.com/x)',
      '«Copyright para músicos», https://ejemplo.com/x',
      'Licencia y derechos en los juegos, https://ejemplo.com/x',
      'MIT OpenCourseWare (https://ocw.mit.edu/x), MIT',
    ])
      expect((await con(`${f} · sin probar`, 'niebla')).texto).toContain('le falta la licencia')
    const sinLicencia = await con('https://ejemplo.com/niebla · sin probar', 'niebla')
    expect(sinLicencia.texto).toContain('le falta la licencia')
    expect(sinLicencia.texto).not.toContain('le falta el enlace')
    const sinEnlace = await con('el blog de alguien (MIT) · sin probar', 'niebla')
    expect(sinEnlace.texto).toContain('le falta el enlace')
    expect(sinEnlace.texto).not.toContain('le falta la licencia')
  })

  it('sin la carpeta, no se empieza otra', async () => {
    await rm(carpeta, { recursive: true })
    expect(await guardar({ ...con('x'), porque })).toMatchObject({ ok: false })
    expect(await readdir(base)).toEqual(['semilla'])
  })

  it('mientras trabaja se ve «Escribiendo en la biblioteca»', () => {
    expect(ahoraDeHerramienta('mcp__iridium__biblioteca_guardar', {})).toBe('Escribiendo en la biblioteca')
  })
})

describe('lo que se comprueba', () => {
  it('lo que ya estaba mal no frena una corrección; solo lo nuevo', () => {
    const mala = '# Vieja\n\n**Clase:** guía\n**Para:** todos\n'
    const mejor = '# Vieja\n\n**Resumen:** algo.\n**Clase:** guía\n**Para:** todos\n'
    const hay = new Map([['juegos/vieja.md', mala]])
    const con = (t: string) =>
      problemasNuevos(hay, new Map([['juegos/vieja.md', t]]), 'juegos/vieja.md').problemas
    expect(con(mejor)).toEqual([])
    expect(con(mala.replace('**Para:** todos\n', ''))).not.toEqual([])
  })

  it('los cambios van en orden, y no importa si el archivo tiene otros finales de línea', () => {
    expect(
      aplicarCambios('uno\r\ndos\r\ntres', [
        { antes: 'uno\ndos', despues: 'dos' },
        { antes: 'dos\n', despues: '' },
      ]),
    ).toEqual({ texto: 'tres' })
    expect(aplicarCambios('aaa', [{ antes: 'aa', despues: 'b' }])).toHaveProperty('error')
  })

  it('una clave se reconoce de las formas en que se suele escribir', () => {
    const reglas = reglasPrivadas({ proyectos: [] }, '')
    for (const t of [
      'La clave es Tr0mp0Az8l',
      'clave: Tr0mp0Az8l',
      'pass=trompo99x',
      'psql --password trompoazul',
      'Authorization: Basic cGVwZTpzZWNyZXRv',
      'El PIN es 4821',
      'password = "trompoazul"',
    ])
      expect(
        loPrivado(t, reglas).map((x) => x.que),
        t,
      ).toContain('una clave')
  })

  it('lo que parece privado y no lo es, pasa', () => {
    const reglas = reglasPrivadas(PRIVADO, 'Los scripts de una app')
    for (const t of [
      'https://ejemplo.com/Users/x y http://a.org',
      'git@github.com:alguien/algo.git',
      'nombre@example.com, icono@2x.png y @types/node',
      'C:\\Program Files\\Epic Games y C:/Windows/System32',
      'C:\\Users\\<usuario>\\AppData, C:\\Users\\Public y %LOCALAPPDATA%\\Alfabeto',
      'los scripts del proyecto, y el alfabeto',
      'const token = leerToken()',
      'password: string, password = process.env.CLAVE y password=<tu contraseña>',
      'La contraseña es obligatoria. Contraseña: la que elige el usuario',
      'password: z.string().min(8), password = form.password.value',
      'https://usuario:clave@ejemplo.com, la clave es el orden, y Basic authentication',
      'Bearer <token> y https://ejemplo.com:8080/a@b',
      "'\\\\n' y ~/.config/algo",
    ])
      expect(loPrivado(t, reglas), t).toEqual([])
  })

  it('entre las de la muestra, una guía nueva encuentra la suya, y si no hay ninguna no nombra otra', async () => {
    const hay = MUESTRA
    const con = (ruta: string, titulo: string, resumen: string) =>
      entradasParecidas(ruta, entrada(titulo, { resumen }), hay).map((x) => x.ruta)
    expect(con('juegos/diseno-de-mapas.md', 'Cómo diseñar un buen mapa', 'el mapa de un juego')).toContain(
      'juegos/mapas.md',
    )
    expect(
      con('recetas/tests-ocultos.md', 'Pruebas que no abren ventanas', 'las pruebas, escondidas'),
    ).toContain('recetas/pruebas-sin-ventanas.md')
    expect(con('desarrollo/pagos.md', 'Cobrar con tarjeta', 'cómo se cobra en una tienda')).toEqual([])
  })

  // La medida (E-130): antes era el promedio de parecidas por página, que sube solo cuando la wiki suma temas vecinos.
  it('nombra las que tratan lo mismo y no las que solo comparten palabras, ahora y con veinte páginas más', async () => {
    const hoy = MUESTRA
    // Con la forma de las de verdad: el mismo final en todos los resúmenes.
    const deTema = PAGINAS_DE_TEMA.map((p) => ({
      ...p,
      ruta: rutaCorta(p.ruta),
      texto: entrada(p.titulo, { resumen: `${p.resumen}. Juego · escritorio.` }),
    }))
    expect(deTema).toHaveLength(20)
    const crecida = new Map([...hoy, ...deTema.map((p) => [p.ruta, p.texto] as const)])

    for (const [cual, hay] of [
      ['hoy', hoy],
      ['crecida', crecida],
    ] as const) {
      const nombradas = new Map(
        [...hay].map(([r, t]) => [r, entradasParecidas(r, t, hay).map((x) => x.ruta)] as const),
      )
      const seNombran = ([a, b]: [string, string]) =>
        Boolean(nombradas.get(a)?.includes(b) || nombradas.get(b)?.includes(a))
      const estan = (l: string) => pares(l).filter(([a, b]) => hay.has(a) && hay.has(b))
      const buenos = estan(TRATAN_LO_MISMO)
      const malos = estan(SOLO_PALABRAS)
      if (process.env.VER)
        process.stdout.write(
          `${[
            `== ${cual}`,
            ...[...nombradas].filter(([, n]) => n.length).map(([r, n]) => `${r}: ${n.join(', ')}`),
            `Faltan: ${buenos.filter((p) => !seNombran(p)).join(' | ')}`,
            `Sobran: ${malos.filter(seNombran).join(' | ')}`,
          ].join('\n')}\n`,
        )
      // Un par con un nombre que no está en la muestra no mide nada.
      expect(buenos, cual).toHaveLength(pares(TRATAN_LO_MISMO).length)
      expect(malos, cual).toHaveLength(pares(SOLO_PALABRAS).length)
      // Los que solo aparecen si se nombran más de dos: con un máximo más corto se perderían.
      for (const [a, b] of pares(TERCERAS)) expect(seNombran([a, b]), `${cual}: ${a} con ${b}`).toBe(true)
      expect(buenos.filter(seNombran).length / buenos.length, cual).toBeGreaterThanOrEqual(0.85)
      expect(malos.filter(seNombran).length / malos.length, cual).toBeLessThanOrEqual(0.1)
      for (const [r, titulo, resumen] of DE_OTRO_TEMA)
        expect(entradasParecidas(r, entrada(titulo, { resumen }), hay), `${cual}: ${r}`).toEqual([])
    }

    // Casi todas las páginas nuevas encuentran alguna de su tema (hoy 17), y casi todo lo que nombran lo es.
    // «Vecina» vale para los dos lados, aunque la nombre una sola.
    const suTema = (a: string, b: string) =>
      deTema.some((p) => p.ruta === a && [...p.su, ...(p.vecinas ?? [])].some((r) => rutaCorta(r) === b))
    const de = deTema.map((p) => {
      const nombra = entradasParecidas(p.ruta, p.texto, crecida).map((x) => x.ruta)
      const esDeSuTema = (r: string) => suTema(p.ruta, r) || suTema(r, p.ruta)
      return {
        ruta: p.ruta,
        encuentra: nombra.some(esDeSuTema),
        nombra,
        deMas: nombra.filter((r) => !esDeSuTema(r)),
      }
    })
    if (process.env.VER)
      process.stdout.write(`== las veinte\n${de.map((x) => JSON.stringify(x)).join('\n')}\n`)
    const cuantas = (f: (x: (typeof de)[number]) => number) => de.reduce((n, x) => n + f(x), 0)
    expect(cuantas((x) => Number(x.encuentra))).toBeGreaterThanOrEqual(15)
    expect(cuantas((x) => x.deMas.length) / cuantas((x) => x.nombra.length)).toBeLessThanOrEqual(0.25)
  })

  it('una página y la general de la que dice ser parte se nombran, para los dos lados', () => {
    const general = entrada('Los lugares', { resumen: 'dónde se juega.' })
    for (const cuerpo of [
      'Es una parte de `juegos/lugares.md`, la página general.',
      '**Qué está probado:** nada. La materia de la que cuelga esta página es [Los lugares](juegos/lugares.md).',
      'La materia es [Los lugares](juegos/lugares.md): qué son.',
      'La materia de la que cuelga es [Los lugares](juegos/lugares.md).',
    ]) {
      const parte = entrada('Los relieves gastados', { resumen: 'montañas viejas.', cuerpo })
      const hay = new Map([
        ['juegos/relieves.md', parte],
        ['juegos/lugares.md', general],
        ['juegos/otra.md', entrada('La música', { resumen: 'qué suena.' })],
      ])
      const de = (r: string, t: string) => entradasParecidas(r, t, hay).map((x) => x.ruta)
      expect(de('juegos/relieves.md', parte), cuerpo).toEqual(['juegos/lugares.md'])
      expect(de('juegos/lugares.md', general), cuerpo).toEqual(['juegos/relieves.md'])
    }
  })

  it('con muchas que tratan lo mismo nombra cuatro: ni menos ni más', () => {
    const hay = new Map(
      ['norte', 'sur', 'este', 'oeste', 'centro'].map((n) => [
        `juegos/puentes-${n}.md`,
        entrada(`Los puentes colgantes del ${n}`, { resumen: 'cables, tablas y vértigo al cruzar.' }),
      ]),
    )
    const nueva = entrada('Los puentes colgantes', { resumen: 'cables, tablas y vértigo al cruzar.' })
    expect(entradasParecidas('juegos/puentes.md', nueva, hay)).toHaveLength(4)
  })

  it('una copia apenas cambiada de una entrada la encuentra, y primera', async () => {
    const hay = MUESTRA
    for (const [ruta, texto] of hay) {
      const copia = texto
        .replace(/^# (.*)$/m, '# $1, otra vez')
        .replace('**Resumen:** ', '**Resumen:** de nuevo, ')
      expect(copia).not.toBe(texto)
      expect(entradasParecidas(ruta.replace(/[^/]+$/, 'copia.md'), copia, hay)[0]?.ruta).toBe(ruta)
    }
  })

  it('los nombres salen de la carpeta de proyectos y sus fichas; Iridium no es privado', async () => {
    const raiz = join(base, 'PROYECTOS')
    for (const n of ['Gamma', 'uno', '.iridium']) await mkdir(join(raiz, n), { recursive: true })
    await writeFile(join(raiz, 'uno', '.proyecto.json'), JSON.stringify({ nombre: 'Delta Azul' }))
    await writeFile(join(raiz, 'Gamma', '.proyecto.json'), JSON.stringify({ nombre: 'Iridium' }))
    const p = await privadoDeEstaPc(raiz, join(raiz, 'uno'))
    expect(p.proyectos.sort()).toEqual(['Delta Azul', 'Gamma', 'uno'])
    expect(p.carpetaProyectos).toBe(raiz)
    expect((await privadoDeEstaPc(raiz, join(raiz, '.iridium', 'Ideas'), false)).proyectos).not.toContain(
      'Ideas',
    )
  })
})
