// AN-I1 (frente Android, D-255 y D-297) con la app abierta: Ajustes › Celular. Sin red dice qué falta; con la red falsa
// (IRIDIUM_RED=falso, solo en 127.0.0.1) muestra el QR y el código con su cuenta atrás, un celular de mentira se empareja
// con un pedido real al servidor, la PC lo muestra con Quitar y Quitar le corta el acceso.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { type ElectronApplication, expect, type Page, test } from '@playwright/test'
import type {
  AnterioresCelular,
  ConversacionCelular,
  ProyectoAbierto,
  ResultadoAvance,
  ResultadoConversacion,
} from '../../src/compartido/celular'
import type { ApiIridium } from '../../src/compartido/puente'
import { cerrarAbiertas, electron } from '../../tools/abiertas'

/** Un puerto que no choca con el de la app de uso diario (47322). */
const PUERTO = 47391
let raiz: string
let datos: string

async function abrir(
  red: string,
  extra: Record<string, string> = {},
): Promise<{ app: ElectronApplication; win: Page }> {
  const env = {
    ...process.env,
    ...extra,
    IRIDIUM_DATOS: datos,
    IRIDIUM_MOTOR: 'falso',
    IRIDIUM_REVISION: 'no',
    IRIDIUM_RED: red,
    IRIDIUM_CELULAR_PUERTO: String(PUERTO),
  } as Record<string, string>
  delete env.ELECTRON_RUN_AS_NODE
  const app = await electron.launch({ args: ['.'], env })
  const win = await app.firstWindow()
  await win.setViewportSize({ width: 1440, height: 900 })
  await expect(win.locator('.tarjeta', { hasText: 'Alfa' })).toBeVisible()
  await win.keyboard.press('Control+,')
  await win.getByRole('dialog').getByRole('button', { name: 'Celular' }).click()
  return { app, win }
}

/** Lo que manda la app del celular. */
const delCelular = (ruta: string, o: RequestInit & { headers?: Record<string, string> } = {}) =>
  fetch(`http://127.0.0.1:${PUERTO}${ruta}`, {
    ...o,
    headers: { 'Content-Type': 'application/json', ...o.headers },
  })

test.beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'iridium-e2e-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-e2e-datos-'))
  await writeFile(join(datos, 'config.json'), JSON.stringify({ version: 1, raiz }))
  await mkdir(join(raiz, 'Alfa', 'docs'), { recursive: true })
  await writeFile(
    join(raiz, 'Alfa', 'docs', 'estado.md'),
    '# Estado\n\n## Hito actual\n7 — Construcción — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )
})

test.afterEach(async () => {
  await cerrarAbiertas()
  await rm(raiz, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  await rm(datos, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
})

test('sin red, Ajustes › Celular dice qué falta y no ofrece emparejar', async () => {
  const { app, win } = await abrir('no')
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await expect(ajustes.getByText('Esta PC no está en una red')).toBeVisible()
  await expect(ajustes.getByRole('button', { name: 'Emparejar un celular' })).toHaveCount(0)
  await win.screenshot({ path: 'test-results/an1-celular-sin-red.png' })
  // El servidor no arrancó: nada escucha en su puerto.
  await expect(delCelular('/api/yo')).rejects.toThrow()
  await app.close()
})

test('un chat nuevo desde el celular se ve en la ventana y vuelve al modelo preferido (T-320)', async () => {
  const alfa = join(raiz, 'Alfa')
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({ version: 1, raiz, ajustesIa: { [alfa]: { modelo: 'haiku', esfuerzo: null } } }),
  )
  const { app, win } = await abrir('falso')
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await ajustes.getByRole('button', { name: 'Emparejar un celular' }).click()
  const codigo = await ajustes.locator('[data-codigo]').getAttribute('data-codigo')
  const r = await delCelular('/api/emparejar', {
    method: 'POST',
    body: JSON.stringify({ codigo, nombre: 'Pixel de prueba' }),
  })
  const headers = { Authorization: `Bearer ${((await r.json()) as { clave: string }).clave}` }
  await ajustes.getByRole('button', { name: 'Cerrar', exact: true }).first().click()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()

  const lista = (await (await delCelular('/api/proyectos', { headers })).json()) as {
    proyectos: { id: string }[]
  }
  const camino = `/api/conversaciones/${lista.proyectos[0]?.id}`
  const leer = async () =>
    (await (await delCelular(camino, { headers })).json()) as {
      estado: string
      entradas: { texto?: string; html?: string }[]
    }
  const mandar = async (pedido: string, texto: string, nueva: boolean) => {
    const x = await delCelular(camino, {
      method: 'POST',
      headers,
      body: JSON.stringify({ pedido, accion: 'enviar', texto, ...(nueva ? { nueva } : {}) }),
    })
    expect(((await x.json()) as { tipo: string }).tipo).toBe('hecho')
    await expect.poll(async () => (await leer()).estado, { timeout: 20_000 }).toBe('terminada')
  }
  const modelos = async () =>
    (JSON.parse(await readFile(join(datos, 'config.json'), 'utf8')) as { ajustesIa: Record<string, unknown> })
      .ajustesIa

  await mandar('pedido-uno-1', 'El primer tema', false)
  await expect(win.locator('.hilo').getByText('El primer tema')).toBeVisible()
  // Seguir la misma no toca el modelo elegido; una nueva, sí.
  expect(await modelos()).toHaveProperty([alfa])
  await mandar('pedido-dos-2', 'Otro tema distinto', true)
  await expect(win.locator('.hilo').getByText('Otro tema distinto')).toBeVisible()
  await expect(win.locator('.hilo').getByText('El primer tema')).toHaveCount(0)
  expect(await modelos()).toEqual({})
  expect((await leer()).entradas.some((e) => e.texto === 'El primer tema')).toBe(false)
  await win.screenshot({ path: 'test-results/t320-ventana-nueva.png' })
  // Con el texto que arma la Iridium de verdad, un sitio se puede tocar en el celular y un documento se lee (AN-I10).
  await mandar('pedido-tres-3', '/mi-skill [la guía](https://ejemplo.org/guia) y `docs/estado.md`', false)
  const html = (await leer()).entradas.map((e) => e.html ?? '').join('')
  expect(html).toContain('<a href="https://ejemplo.org/guia">la guía</a>')
  expect(html).toContain('<code>docs/estado.md</code>')
  expect(html).not.toContain('href="#"')
  await app.close()
})

test('el modelo, seguir una anterior y un frente en paralelo desde el celular se ven en la ventana (T-320)', async () => {
  test.setTimeout(120_000)
  const alfa = join(raiz, 'Alfa')
  await mkdir(join(alfa, 'docs', 'modulos', 'galeria'), { recursive: true })
  await writeFile(
    join(alfa, 'docs', 'estado.md'),
    '# Estado\n\n## Hito actual\n10 — Operación — en curso\n\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n| Galería (`modulos/galeria/estado.md`) | sección | 7. Construcción | en curso |\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
  )
  await writeFile(
    join(alfa, 'docs', 'modulos', 'galeria', 'estado.md'),
    '# Estado del módulo: Galería\n\n**Toca:** `src/galeria/`\n\n## Ruta\n- [ ] La grilla (chico, sola)\n\n## Próximo paso\nLa grilla.\n',
  )
  const git = (...a: string[]) => execFileSync('git', a, { cwd: alfa, windowsHide: true, stdio: 'pipe' })
  git('init', '-b', 'main')
  git('config', 'user.name', 'Prueba')
  git('config', 'user.email', 'prueba@ejemplo.org')
  git('add', '.')
  git('commit', '-m', 'Primero')

  const { app, win } = await abrir('falso')
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await ajustes.getByRole('button', { name: 'Emparejar un celular' }).click()
  const codigo = await ajustes.locator('[data-codigo]').getAttribute('data-codigo')
  const r = await delCelular('/api/emparejar', {
    method: 'POST',
    body: JSON.stringify({ codigo, nombre: 'Pixel de prueba' }),
  })
  const headers = { Authorization: `Bearer ${((await r.json()) as { clave: string }).clave}` }
  await ajustes.getByRole('button', { name: 'Cerrar', exact: true }).first().click()
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  const lista = (await (await delCelular('/api/proyectos', { headers })).json()) as {
    proyectos: { id: string }[]
  }
  const camino = `/api/conversaciones/${lista.proyectos[0]?.id}`
  const leer = async (resto = '') =>
    (await (await delCelular(camino + resto, { headers })).json()) as ConversacionCelular
  let n = 0
  const pedir = async (cuerpo: Record<string, unknown>, resto = '') => {
    const x = await delCelular(camino + resto, {
      method: 'POST',
      headers,
      body: JSON.stringify({ pedido: `pedido-real-${++n}`, ...cuerpo }),
    })
    return (await x.json()) as ResultadoConversacion
  }
  const terminada = (resto = '') =>
    expect.poll(async () => (await leer(resto)).estado, { timeout: 30_000 }).toBe('terminada')
  const hilo = win.locator('.hilo')

  // El modelo elegido en el celular queda en la ventana.
  expect((await pedir({ accion: 'enviar', texto: 'El primer tema' })).tipo).toBe('hecho')
  await terminada()
  const modelos = (await leer()).ia?.modelos ?? []
  const otro = modelos.find((m) => m.id !== 'default' && m.motor !== 'codex')
  if (!otro) throw new Error('el motor falso no ofrece otro modelo')
  expect((await pedir({ accion: 'ajustar', ajuste: { modelo: otro.id, esfuerzo: null } })).tipo).toBe('hecho')
  await expect(win.locator('.elegir-ia .nom').first()).toHaveText(otro.nombre)
  expect((await leer()).ia?.ajuste.modelo).toBe(otro.id)
  expect((await pedir({ accion: 'ajustar', ajuste: { modelo: 'inventado', esfuerzo: null } })).tipo).toBe(
    'no',
  )
  expect((await leer()).uso).toBeTruthy()

  // Seguir una anterior: la ventana vuelve a mostrarla y lo que se manda va a ella.
  const primera = (await leer()).ia?.conversacion
  expect((await pedir({ accion: 'enviar', texto: 'Otro tema distinto', nueva: true })).tipo).toBe('hecho')
  await terminada()
  await expect(hilo.getByText('Otro tema distinto')).toBeVisible()
  expect((await pedir({ accion: 'elegir', conversacion: primera })).tipo).toBe('hecho')
  await expect(hilo.getByText('El primer tema')).toBeVisible()
  await expect(hilo.getByText('Otro tema distinto')).toHaveCount(0)
  expect((await pedir({ accion: 'enviar', texto: 'Sigo en el primero' })).tipo).toBe('hecho')
  await terminada()
  expect((await leer()).ia?.conversacion).toBe(primera)
  await win.screenshot({ path: 'test-results/an11-ventana-seguida.png' })

  // Un frente en paralelo de verdad: el celular lo ve y le escribe, y el chat del proyecto no cambia.
  const copia = await win.evaluate(
    (ruta) => (window as unknown as { iridium: ApiIridium }).iridium.empezarParalelo(ruta, 'galeria'),
    alfa,
  )
  expect(copia.tipo).toBe('ok')
  const reloj = (await (await delCelular(`${camino}/anteriores`, { headers })).json()) as AnterioresCelular
  expect(reloj.frentes).toMatchObject([{ clave: 'galeria', nombre: 'Galería' }])
  await terminada('/frentes/galeria')
  expect((await pedir({ accion: 'enviar', texto: 'Hola, Galería' }, '/frentes/galeria')).tipo).toBe('hecho')
  await terminada('/frentes/galeria')
  const textos = (c: ConversacionCelular) => c.entradas.map((e) => ('texto' in e ? e.texto : '')).join('|')
  expect(textos(await leer('/frentes/galeria'))).toContain('Hola, Galería')
  expect(textos(await leer())).not.toContain('Hola, Galería')
  await app.close()
})

test('frenar y apagar el avance solo desde el celular: la PC lo detiene y su interruptor cambia (T-320)', async () => {
  test.setTimeout(50_000)
  for (const nombre of ['Alfa', 'Beta']) {
    const docs = join(raiz, nombre, 'docs')
    await mkdir(join(docs, 'modulos', 'galeria'), { recursive: true })
    await writeFile(join(docs, 'README.md'), '# Documentación\n\n**Framework:** 2099-01-01\n')
    await writeFile(
      join(docs, 'estado.md'),
      '# Estado\n\n## Hito actual\n10 — Operación — en curso\n\n## Módulos\n| Frente | Tipo | Paso | Estado |\n|---|---|---|---|\n| Galería (`modulos/galeria/estado.md`) | sección | 7. Construcción | en curso |\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nSeguir.\n',
    )
    await writeFile(
      join(docs, 'modulos', 'galeria', 'estado.md'),
      '# Estado del módulo: Galería\n\n## Ruta\n- [ ] Ver las fotos en una grilla (chico, sola)\n\n## Próximo paso\nLa grilla.\n',
    )
    await writeFile(
      join(raiz, nombre, '.proyecto.json'),
      JSON.stringify({
        version: 1,
        descripcion: 'Uno',
        estado: 'en-desarrollo',
        etiquetas: [],
        icono: null,
        archivado: false,
        reemplazadoPor: null,
      }),
    )
  }
  await writeFile(
    join(datos, 'config.json'),
    JSON.stringify({
      version: 1,
      raiz,
      avanceSolo: {
        prendido: true,
        horario: null,
        minutosSinUsar: 10,
        libre: 0,
        semana: 100,
        tamanos: ['chico', 'mediano', 'grande'],
      },
    }),
  )
  const { app, win } = await abrir('falso', {
    IRIDIUM_AVANCE_SIN_USAR: '1',
    IRIDIUM_FALSO_PERIODO: 'cerrado',
    // Los pasos no terminan solos durante la prueba.
    IRIDIUM_FALSO_PASO_MS: '20000',
  })
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await ajustes.getByRole('button', { name: 'Emparejar un celular' }).click()
  const codigo = await ajustes.locator('[data-codigo]').getAttribute('data-codigo')
  const r = await delCelular('/api/emparejar', {
    method: 'POST',
    body: JSON.stringify({ codigo, nombre: 'Pixel de prueba' }),
  })
  const headers = { Authorization: `Bearer ${((await r.json()) as { clave: string }).clave}` }
  await ajustes.getByRole('button', { name: 'Cerrar', exact: true }).first().click()
  type Fila = { id: string; nombre: string; avanza: string | null }
  const filas = async () =>
    ((await (await delCelular('/api/proyectos', { headers })).json()) as { proyectos: Fila[] }).proyectos
  // Los dos avanzan a la vez.
  await expect
    .poll(async () => (await filas()).filter((f) => f.avanza !== null).length, { timeout: 30_000 })
    .toBe(2)
  const alfa = (await filas()).find((f) => f.nombre === 'Alfa')?.id
  const beta = (await filas()).find((f) => f.nombre === 'Beta')?.id
  let n = 0
  const pedir = async (accion: string, id = alfa) =>
    (await (
      await delCelular(`/api/proyectos/${id}/avance`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ pedido: `avance-real-${++n}`, accion }),
      })
    ).json()) as ResultadoAvance

  // Apagar no corta lo que trabaja; frenar sí, solo en Alfa, y queda como cortado.
  const apagado = await pedir('apagar')
  expect(apagado).toMatchObject({
    tipo: 'hecho',
    frenados: 0,
    proyecto: { avance: { prendido: false, enLaPc: true } },
  })
  expect((await filas()).every((f) => f.avanza !== null)).toBe(true)
  const frenado = await pedir('frenar')
  expect(frenado).toMatchObject({ tipo: 'hecho', frenados: 1 })
  if (frenado.tipo === 'hecho') expect(frenado.proyecto.avanzo.map((p) => p.estado)).toEqual(['cortado'])
  expect((await filas()).map((f) => [f.nombre, f.avanza !== null]).sort()).toEqual([
    ['Alfa', false],
    ['Beta', true],
  ])
  expect(await pedir('frenar')).toMatchObject({ tipo: 'hecho', frenados: 0 })

  // La ventana, sin reiniciar, muestra el interruptor apagado; prenderlo ahí se ve en el celular.
  await win.locator('.tarjeta', { hasText: 'Alfa' }).click()
  await win.keyboard.press('Control+,')
  const cuadro = win.getByRole('dialog')
  await cuadro.getByRole('button', { name: 'Este proyecto' }).click()
  const interruptor = cuadro.getByRole('switch', { name: 'Avance solo' })
  await expect(interruptor).not.toBeChecked()
  await win.screenshot({ path: 'test-results/an12-pc-apagado.png' })
  await interruptor.click()
  await expect
    .poll(
      async () =>
        ((await (await delCelular(`/api/proyectos/${alfa}`, { headers })).json()) as ProyectoAbierto).avance
          ?.prendido,
    )
    .toBe(true)
  // Que después trabaje otra conversación en Alfa no da por hecho el paso cortado.
  const chatear = async (cuerpo: object) =>
    (await (
      await delCelular(`/api/conversaciones/${alfa}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ pedido: `avance-real-${++n}`, ...cuerpo }),
      })
    ).json()) as ResultadoConversacion
  for (const nueva of [false, true]) {
    const r = await chatear({ accion: 'enviar', texto: 'Otra cosa', ...(nueva ? { nueva } : {}) })
    expect(r).toMatchObject({ tipo: 'hecho', conversacion: { estado: 'trabajando' } })
    const abierto = (await (
      await delCelular(`/api/proyectos/${alfa}`, { headers })
    ).json()) as ProyectoAbierto
    expect(abierto.avanzo?.map((p) => p.estado)).toEqual(['cortado'])
    expect((await chatear({ accion: 'detener' })).tipo).toBe('hecho')
  }
  // Sin nada trabajando, Iridium se cierra sin preguntar.
  for (const id of [alfa, beta]) {
    await pedir('apagar', id)
    await pedir('frenar', id)
  }
  await app.close()
})

test('emparejar con el código, ver el celular en la PC y quitarlo', async () => {
  const { app, win } = await abrir('falso')
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await ajustes.getByRole('button', { name: 'Emparejar un celular' }).click()

  // El QR y el código, con su cuenta atrás y la dirección de la PC para escribirlo a mano.
  await expect(ajustes.getByRole('img', { name: 'Código para escanear con el celular' })).toBeVisible()
  await expect(ajustes.getByText(/^Vence en 4:5\d$|^Vence en 5:00$/)).toBeVisible()
  await expect(ajustes.getByText(`127.0.0.1:${PUERTO}`)).toBeVisible()
  const codigo = await ajustes.locator('[data-codigo]').getAttribute('data-codigo')
  expect(codigo).toMatch(/^[A-HJ-NP-Z2-9]{6}$/)
  await win.screenshot({ path: 'test-results/an1-celular-codigo.png' })

  // Un código equivocado no empareja; el bueno, sí.
  const mal = await delCelular('/api/emparejar', {
    method: 'POST',
    body: JSON.stringify({ codigo: codigo === 'AAAAAA' ? 'BBBBBB' : 'AAAAAA', nombre: 'Pixel de prueba' }),
  })
  expect(mal.status).toBe(400)
  const bien = await delCelular('/api/emparejar', {
    method: 'POST',
    body: JSON.stringify({ codigo, nombre: 'Pixel de prueba', modelo: 'Pixel 8' }),
  })
  expect(bien.status).toBe(200)
  const { clave } = (await bien.json()) as { clave: string }

  // La PC lo muestra sola, sin tocar nada.
  await expect(ajustes.getByText('Tu celular')).toBeVisible()
  await expect(ajustes.getByText(/^Pixel de prueba \(Pixel 8\) · emparejado hoy a las/)).toBeVisible()
  await win.screenshot({ path: 'test-results/an1-celular-emparejado.png' })

  // Con la clave ve tus proyectos.
  const proyectos = await delCelular('/api/proyectos', { headers: { Authorization: `Bearer ${clave}` } })
  expect(
    ((await proyectos.json()) as { proyectos: { nombre: string }[] }).proyectos.map((p) => p.nombre),
  ).toEqual(['Alfa'])

  // Quitar pide confirmación y le corta el acceso.
  await ajustes.getByRole('button', { name: 'Quitar el celular' }).click()
  await ajustes.getByRole('button', { name: 'Sí, quitarlo' }).click()
  await expect(ajustes.getByRole('button', { name: 'Emparejar un celular' })).toBeVisible()
  const despues = await delCelular('/api/yo', { headers: { Authorization: `Bearer ${clave}` } })
  expect(despues.status).toBe(401)
  await app.close()
})

test('sin celular, bajar la app con un QR desde Ajustes › Celular (T-282)', async () => {
  // Esta PC arma la app del celular: el APK está en los datos de Iridium, como lo deja `movil/armar-apk.mjs`.
  const apk = Buffer.alloc(3 * 1024 * 1024, 9)
  apk.write('PK', 0)
  await mkdir(join(datos, 'celular-app'), { recursive: true })
  await writeFile(join(datos, 'celular-app', 'Iridium-0.16.0.apk'), apk)
  await writeFile(
    join(datos, 'celular-app', 'version.json'),
    JSON.stringify({
      version: '0.16.0',
      codigo: 1600,
      bytes: apk.length,
      sha256: 'b'.repeat(64),
      archivo: 'Iridium-0.16.0.apk',
    }),
  )
  const { app, win } = await abrir('falso')
  const ajustes = win.getByRole('dialog', { name: 'Celular' })
  await expect(ajustes.getByText('Para un celular que todavía no tiene la app de Iridium.')).toBeVisible()
  await ajustes.getByRole('button', { name: 'Bajar la app con un QR' }).click()
  await expect(ajustes.getByRole('img', { name: 'Código para bajar la app con el celular' })).toBeVisible()
  await expect(ajustes.getByText('Iridium 0.16.0 · 3 MB')).toBeVisible()
  const url = (await ajustes.locator('.url-bajar').textContent()) ?? ''
  await win.screenshot({ path: 'test-results/t282-ajustes-qr.png' })
  const r = await fetch(url)
  expect(r.status).toBe(200)
  expect(r.headers.get('content-disposition')).toBe('attachment; filename="Iridium-0.16.0.apk"')
  expect((await r.arrayBuffer()).byteLength).toBe(apk.length)
  // Emparejar sigue a mano, en el mismo lugar.
  await expect(ajustes.getByRole('button', { name: 'Emparejar un celular' })).toBeVisible()
  // El foco no se perdió al desaparecer el botón: Escape cierra Ajustes, y el QR deja de servir.
  await win.keyboard.press('Escape')
  await expect(ajustes).toHaveCount(0)
  await expect
    .poll(() =>
      fetch(url).then(
        (x) => x.status,
        () => 'cerrado',
      ),
    )
    .not.toBe(200)
  await app.close()
})
