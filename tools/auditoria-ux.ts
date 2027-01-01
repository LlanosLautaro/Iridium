// Frente Orden, paso 3 (modulos/orden/auditoria.md): una captura de cada pantalla de Iridium con los proyectos reales,
// el motor falso y una carpeta de datos aparte. Solo mira, y sobre una copia liviana (copia-liviana.ts): la app escribe
// sola en lo que abre (la mudanza de los enlaces, EN-I3), así que nunca abre los proyectos de verdad (T-308).
// Cada paso que falla queda anotado y el recorrido sigue. Capturas en tools/salida/auditoria/ (no van al repo, D-082).
// Uso: pnpm build && node --experimental-strip-types tools/auditoria-ux.ts [ruta del .exe] [ancho] [alto] [--app-hoy] [--parte=afuera|proyecto|chat]
// Con --parte va solo esa parte (afuera: la grilla, las secciones del inicio y Ajustes; proyecto: este por
// dentro; chat: su conversación, los detalles y otro proyecto), para correrlas a la vez; cada una deja sus capturas en su carpeta.
// Con --app-hoy, las que tienen maqueta se copian también a docs/diseno/app-hoy/ con su nombre (DS-7, DI-I3): la app
// de hoy al lado de su maqueta. Esa carpeta no va al repo (son los proyectos reales, D-082).
// Con AUDITORIA_TOKENS=<archivo .css>, pone esos tokens encima de los de la app (el frente Diseño prueba así una
// dirección visual sin tocar el código) y deja las capturas en una carpeta con el nombre del archivo.

import { readdirSync } from 'node:fs'
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { alTerminar, conTope, electron, enPaso } from './abiertas.ts'
import { conRutas, copiaLiviana } from './copia-liviana.ts'

conTope(12)
const appHoy = process.argv.includes('--app-hoy')
const parte = process.argv.find((a) => a.startsWith('--parte='))?.slice(8)
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const exe = args[0] && args[0] !== '-' ? args[0] : undefined
const ancho = Number(args[1] ?? 1440)
const alto = Number(args[2] ?? 900)
const tokens = process.env.AUDITORIA_TOKENS
const SALIDA = `tools/salida/auditoria/${ancho}x${alto}${tokens ? `-${basename(tokens, '.css')}` : ''}${parte ? `-${parte}` : ''}`
await rm(SALIDA, { recursive: true, force: true })
await mkdir(SALIDA, { recursive: true })

// La carpeta de proyectos y la carpeta Iridium del usuario, de su config.json.
const real = JSON.parse(
  await readFile(join(process.env.APPDATA ?? '', 'Centro de Desarrollo', 'config.json'), 'utf8'),
) as { raiz: string }
const temporal = await mkdtemp(join(tmpdir(), 'iridium-auditoria-'))
// Es la copia que arma esta corrida.
const terminar = alTerminar(() =>
  rm(temporal, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }).catch(() => {}),
)
const datos = join(temporal, 'datos')
const raiz = join(temporal, 'proyectos')
await mkdir(datos)
await copiaLiviana(real.raiz, raiz, process.cwd())
// T-242: Novedades y Acerca de con datos. Se copian el registro del avance solo y del arranque, las veces que las apps
// se armaron solas y las versiones de Iridium abiertas en esta PC (con las rutas reales: los proyectos son los mismos).
const datosReales = join(process.env.APPDATA ?? '', 'Centro de Desarrollo')
// Las conversaciones también: sin ellas, cada momento del avance solo se ve «falló» (no se sabe cómo terminó).
for (const nombre of ['arranques.json', 'armados.json', 'novedades.json', 'sesiones.json'])
  try {
    await writeFile(join(datos, nombre), conRutas(join(datosReales, nombre), real.raiz, raiz))
  } catch {
    console.log('sin', nombre)
  }
// Nada se arma solo mientras mira: la actualización automática, apagada en todos los proyectos.
const proyectos = readdirSync(raiz, { withFileTypes: true })
  .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
  .map((e) => join(raiz, e.name))
await writeFile(
  join(datos, 'config.json'),
  JSON.stringify({
    version: 1,
    raiz,
    carpetaIridium: join(raiz, '.iridium'),
    nombreUsuario: 'Usuario',
    actualizacionApagada: proyectos,
  }),
)

const env = { ...process.env } as Record<string, string>
delete env.ELECTRON_RUN_AS_NODE
Object.assign(env, {
  IRIDIUM_DATOS: datos,
  IRIDIUM_MOTOR: 'falso',
  IRIDIUM_REVISION: 'no',
  IRIDIUM_OCULTA: '1',
  // Acerca de con las novedades de Iridium (escondida, la app no las lee sin esto) y Codex con sesión (motor falso).
  IRIDIUM_NOVEDADES: 'si',
  IRIDIUM_FALSO_CODEX: '1',
  // Enlaces anota lo que se copia con la sección a la vista: acá, nada de lo que copie el usuario.
  IRIDIUM_PORTAPAPELES: 'falso',
})
env.IRIDIUM_VSCODE = 'falso'

const fallas: string[] = []
const hechos: string[] = []
let n = 0
try {
  enPaso('abrir Iridium')
  const app = await electron.launch(exe ? { executablePath: exe, env } : { args: ['.'], env })
  const win = await app.firstWindow()
  // T-290: la ventana de verdad y no solo la vista, como cuando se achica a mano.
  async function tamano(w: number, h: number) {
    await app.evaluate(
      ({ BrowserWindow }, [w, h]) => BrowserWindow.getAllWindows()[0]?.setContentSize(w ?? 0, h ?? 0),
      [w, h],
    )
    await win.setViewportSize({ width: w, height: h })
  }
  await tamano(ancho, alto)
  if (tokens) {
    const css = await readFile(tokens, 'utf8')
    await win.waitForLoadState('domcontentloaded')
    await win.addStyleTag({ content: css })
  }

  async function paso(nombre: string, hacer: () => Promise<unknown>) {
    n++
    const id = `${String(n).padStart(2, '0')}-${nombre}`
    enPaso(id, { callado: true })
    try {
      await hacer()
      await win.waitForTimeout(450)
      await win.screenshot({ path: `${SALIDA}/${id}.png` })
      // T-290: la pantalla propia de un plugin (un <webview>) sale mal en la captura de la ventana escondida: se ve como
      // la dibujó antes de achicarse, cortada a la derecha. Se captura aparte, desde adentro, como se ve de verdad.
      // Solo la que está a la vista (las de otras secciones quedan montadas y escondidas, y capturarlas no termina), y
      // con un tope de tiempo por si acaso.
      const vista = win.locator('webview:visible').first()
      if (await vista.count()) {
        const idVista = await vista.evaluate((w) =>
          (w as unknown as { getWebContentsId(): number }).getWebContentsId(),
        )
        const png = await app.evaluate(async ({ webContents }, idVista) => {
          const w = webContents.fromId(idVista)
          if (!w) return null
          const tope = new Promise<null>((r) => setTimeout(() => r(null), 5000))
          const img = await Promise.race([w.capturePage(), tope])
          return img ? img.toPNG().toString('base64') : null
        }, idVista)
        if (png) await writeFile(`${SALIDA}/${id}-plugin.png`, Buffer.from(png, 'base64'))
      }
      hechos.push(id)
      console.log('ok', id, `${Math.round(process.uptime())} s`)
    } catch (e) {
      fallas.push(`${id}: ${(e as Error).message.split('\n')[0]}`)
      console.log('FALLA', id)
      await win.screenshot({ path: `${SALIDA}/${id}-falla.png` }).catch(() => {})
      await win.keyboard.press('Escape').catch(() => {})
    }
  }
  const delProyecto = (nombre: string) =>
    win
      .getByRole('navigation', { name: 'Secciones del proyecto' })
      .getByRole('button', { name: nombre, exact: true })

  await paso('arranque', () => win.waitForSelector('.tarjeta', { timeout: 60_000 }))
  await paso('grilla', async () => {
    await win.waitForSelector('[data-motor]:not([data-motor="verificando"])', {
      state: 'attached',
      timeout: 30_000,
    })
    // Las siluetas se van cuando llega la lista de verdad.
    await win.waitForSelector('.tarjeta:not(.silueta)', { timeout: 60_000 })
  })
  // T-265: con el registro real copiado, «Mientras no estabas» tapa el pie de todas las pantallas: se cierra después de
  // esta captura. Y el cartel del enjambre (lo que tomaría), que se abre sin lanzar nada.
  await win
    .locator('.aviso-flotante')
    .getByRole('button', { name: 'Listo' })
    .click({ timeout: 3000 })
    .catch(() => {})
  // T-290: los avisos de los plugins sumados (con los datos aparte, todos son nuevos) se van solos con la ventana en uso;
  // escondida no, y tapaban la Bandeja y Frentes.
  // De a uno y con un tope corto: al cerrar uno los demás se corren, y esperar uno que ya no está costaba 30 s cada vez.
  const cerrarAvisos = async () => {
    const x = win.locator('.aviso-flotante[data-aviso-plugin] .x').first()
    for (let i = 0; i < 12 && (await x.count()); i++) await x.click({ timeout: 1000 }).catch(() => {})
  }
  await cerrarAvisos()
  // La primera idea que se abre en el lugar (los enlaces no se abren: se revisan), T-53. Sin ideas sueltas no hay
  // detalle: el del proyecto sale después, en su sección Ideas.
  const abrirIdea = async () => {
    const idea = win.locator('.idp-abrir[aria-expanded]')
    await idea.first().waitFor({ timeout: 5000 })
    await idea.first().click()
  }
  if (!parte || parte === 'afuera') {
    await paso('enjambre', async () => {
      await win.getByRole('button', { name: 'Enjambre' }).click()
      await win.waitForTimeout(3000)
    })
    await win.keyboard.press('Escape')
    const archivados = win.getByRole('switch', { name: /Archivados/ })
    await paso('grilla-archivados', () => archivados.click())
    await archivados.click().catch(() => {})
    await paso('tarjeta-menu', () => win.locator('.tarjeta').first().click({ button: 'right' }))
    await win.keyboard.press('Escape')
    await paso('nuevo-proyecto', () => win.getByRole('button', { name: 'Nuevo proyecto' }).click())
    await win.keyboard.press('Escape')
    await paso('ancho-chico-grilla', async () => {
      await tamano(1024, 700)
    })
    await tamano(ancho, alto)

    // Las secciones de afuera de los proyectos.
    for (const [nombre, atajo] of [
      ['skills', '2'],
      ['ideas', '3'],
      ['biblioteca', '4'],
      ['tienda', '5'],
      ['enlaces', '6'],
    ] as const) {
      await paso(nombre, async () => {
        await win.keyboard.press(`Control+${atajo}`)
        await win.waitForTimeout(1200)
      })
    }
    // Una app de la Tienda y un enlace, abiertos (T-308).
    await paso('tienda-ficha', async () => {
      await win.keyboard.press('Control+5')
      await win.locator('.fila[data-app]').first().click({ timeout: 15_000 })
      await win.waitForTimeout(1500)
    })
    await paso('enlaces-ficha', async () => {
      await win.keyboard.press('Control+6')
      await win.locator('.en-abrir').first().click({ timeout: 15_000 })
    })
    await paso('enlaces-ficha-mas', () =>
      win.getByRole('button', { name: 'Más', exact: true }).first().click({ timeout: 5000 }),
    )
    await win.keyboard.press('Escape')
    await paso('enlaces-historial', async () => {
      await win.locator('.en-abrir').first().click()
      await win
        .getByRole('button', { name: /^Historial/ })
        .first()
        .click({ timeout: 5000 })
    })
    await paso('skills-detalle', async () => {
      await win.keyboard.press('Control+2')
      // La primera skill de la lista; sin skills, el Framework (que va primero).
      const skill = win.locator('.sk-columna .fila:not(.sk-framework)')
      // La lista puede tardar en llegar (lee la carpeta de skills); sin esperarla, a veces solo había siluetas.
      await win.locator('.sk-columna .sk-framework').waitFor({ timeout: 60_000 })
      await ((await skill.count()) > 0 ? skill.first() : win.locator('.sk-columna .sk-framework')).click()
    })
    await win.keyboard.press('Control+3')
    if ((await win.locator('.idp-abrir[aria-expanded]').count()) > 0) await paso('ideas-detalle', abrirIdea)
    else console.log('sin ideas sueltas: el detalle sale en el proyecto')

    // Ajustes, cada sección.
    await paso('ajustes', () => win.keyboard.press('Control+,'))
    const seccionesAjustes = await win
      .getByRole('navigation', { name: 'Secciones de Ajustes' })
      .getByRole('button')
      .allTextContents()
      .catch(() => [] as string[])
    for (const s of seccionesAjustes) {
      await paso(`ajustes-${s.trim().toLowerCase().replace(/\s+/g, '-')}`, () =>
        win
          .getByRole('navigation', { name: 'Secciones de Ajustes' })
          // Por el comienzo: Acerca de lleva el punto de lo sin ver en su nombre.
          .getByRole('button', { name: new RegExp(`^${s.trim()}`) })
          .click(),
      )
    }
    // La mascota (frente Mascotas, T-290): elegida, va en el chat del proyecto mientras la IA trabaja.
    await paso('ajustes-mascota-elegida', async () => {
      await win
        .getByRole('navigation', { name: 'Secciones de Ajustes' })
        .getByRole('button', { name: /^Apariencia/ })
        .click()
      await win.getByRole('radio', { name: /^Brote/ }).click()
    })
    await win.keyboard.press('Escape')
  }

  // Un proyecto, este, en cada una de sus secciones. Su tarjeta lleva el nombre de la ficha (OR-10) o el de la carpeta.
  if (parte !== 'afuera') {
    // Con las partes sueltas, la mascota se elige acá: sin ella no hay nada que esperar en el chat.
    if (parte === 'chat') {
      await win.keyboard.press('Control+,')
      await win
        .getByRole('navigation', { name: 'Secciones de Ajustes' })
        .getByRole('button', { name: /^Apariencia/ })
        .click()
      await win.getByRole('radio', { name: /^Brote/ }).click()
      await win.keyboard.press('Escape')
    }
    const ESTE = '.tarjeta[title^="Iridium ·"], .tarjeta[title^="Centro de Desarrollo"]'
    await win.keyboard.press('Control+1')
    await paso('proyecto-entrada', async () => {
      await win.locator(ESTE).first().click()
      // Abre en la última sección que se miró (Frentes, la Bandeja…).
      await win.waitForSelector('[data-seccion]', { timeout: 30_000 })
      await win.waitForTimeout(1000)
      await cerrarAvisos()
    })
    const secciones = await win
      .getByRole('navigation', { name: 'Secciones del proyecto' })
      .getByRole('button')
      .evaluateAll((bs) =>
        bs.map((b) => b.getAttribute('aria-label') ?? b.getAttribute('title') ?? b.textContent ?? ''),
      )
      .catch(() => [] as string[])
    console.log('secciones del proyecto:', secciones)
    // «Ejecutar» abre la app del proyecto (la de uso diario, en este): no es una sección y no se toca.
    for (const s of parte === 'chat' ? [] : secciones.filter((x) => !/^Ejecutar/.test(x))) {
      const corto = (s.split(',')[0] ?? s).trim()
      await paso(`proyecto-${corto.toLowerCase().replace(/\s+/g, '-')}`, async () => {
        // Por el nombre corto: la cuenta de al lado («Git, 1 cambio») puede cambiar mientras se recorre.
        await win
          .getByRole('navigation', { name: 'Secciones del proyecto' })
          .getByRole('button', { name: corto })
          .first()
          .click()
        await win.waitForTimeout(1000)
        // Revisión lee todos los comentarios: con las siluetas a la vista no se mira nada (T-316). Dice cuánto tardó.
        if (corto === 'Revisión') {
          const desde = Date.now()
          await win.locator('.rv-silueta').first().waitFor({ state: 'detached', timeout: 60_000 })
          console.log('Revisión: siluetas', 1000 + Date.now() - desde, 'ms')
        }
      })
    }
    if (parte !== 'proyecto') {
      // El chat del proyecto: la lista de «/» y el + (Paridad, PA-I1 y PA-I2).
      const cuadro = win.getByRole('textbox', { name: 'Mensaje para la IA' })
      await paso('chat-comandos', async () => {
        await win.keyboard.press('Escape')
        await cuadro.click()
        await cuadro.fill('/')
        await win.waitForTimeout(600)
      })
      await cuadro.fill('').catch(() => {})
      await paso('chat-mas', () => win.getByRole('button', { name: /^Agregar/ }).click())
      await win.keyboard.press('Escape')
      // La mascota en el turno: un mensaje al motor falso («lento» tarda más), que no escribe nada en el proyecto.
      await paso('chat-mascota-trabajando', async () => {
        await cuadro.fill('Mirar sin tocar nada (lento)')
        await cuadro.press('Enter')
        await win.locator('.linea-mascota').first().waitFor({ timeout: 10_000 })
        await win.waitForTimeout(1500)
      })
      await paso('chat-mascota-al-terminar', async () => {
        await win.locator('.linea-mascota.sola').first().waitFor({ timeout: 25_000 })
        await win.waitForTimeout(1500)
      })
      // Frentes con el segundo frente elegido (el primero es el que abre).
      await paso('proyecto-frentes-otro', async () => {
        await delProyecto('Frentes').click()
        await win.getByRole('tablist', { name: 'Frentes' }).getByRole('tab').nth(1).click()
      })
      await paso('proyecto-ideas-detalle', async () => {
        await win.keyboard.press('Escape') // la última sección puede ser un cuadro (Ajustes)
        await delProyecto('Ideas').click()
        await abrirIdea()
      })
      // Lo de abajo de la idea abierta: el campo para comentarla y sus botones (R-218).
      await paso('proyecto-ideas-comentar', () =>
        win
          .locator('.idp-comentar')
          .first()
          .evaluate((c) => c.scrollIntoView({ block: 'center' })),
      )
      await paso('proyecto-ancho-chico', async () => {
        await win.keyboard.press('Escape')
        await delProyecto(secciones[0] ?? 'Pendientes y scripts').click()
        await tamano(1024, 700)
        await win.waitForTimeout(600)
      })
      await tamano(ancho, alto)

      // Otro proyecto cualquiera (el segundo de la grilla), para ver uno que no es Iridium.
      await paso('otro-proyecto', async () => {
        await win.keyboard.press('Control+1')
        await win
          .locator(`.tarjeta:not(${ESTE.split(', ').join('):not(')})`)
          .first()
          .click()
        await win.waitForTimeout(1500)
      })
      await paso('otro-proyecto-frentes', () => delProyecto('Frentes').click())
    }
  }
} finally {
  await terminar()
}
await writeFile(`${SALIDA}/fallas.txt`, fallas.join('\n'))
console.log(fallas.length ? `Fallaron ${fallas.length}:\n${fallas.join('\n')}` : 'Sin fallas.')

// La app de hoy con el nombre de su maqueta (DS-7). Los pasos sin maqueta (el menú de la tarjeta) no van.
if (appHoy) {
  const MAQUETA: Record<string, string> = {
    grilla: 'grilla',
    'grilla-archivados': 'archivados',
    'nuevo-proyecto': 'nuevo-proyecto',
    skills: 'skills',
    'skills-detalle': 'skill',
    ideas: 'ideas',
    ajustes: 'ajustes',
    'proyecto-entrada': 'bandeja',
    'proyecto-bandeja-de-entrada': 'bandeja',
    'proyecto-frentes': 'mapa',
    'proyecto-revision': 'revision',
    'proyecto-diseno': 'diseno',
    'proyecto-docs': 'docs',
    'proyecto-archivos': 'archivos',
    'proyecto-git': 'git',
    'proyecto-scripts': 'scripts',
    'proyecto-ancho-chico': 'ancho-chico',
  }
  const destino = 'docs/diseno/app-hoy'
  await rm(destino, { recursive: true, force: true })
  await mkdir(destino, { recursive: true })
  let copiadas = 0
  for (const id of hechos) {
    const sinAcentos = id.replace(/^\d+-/, '').normalize('NFD').replace(/[̀-ͯ]/g, '')
    const maqueta = MAQUETA[sinAcentos]
    if (!maqueta) continue
    await copyFile(`${SALIDA}/${id}.png`, `${destino}/${maqueta}.png`)
    copiadas++
  }
  console.log(`${copiadas} capturas en ${destino}/`)
}
