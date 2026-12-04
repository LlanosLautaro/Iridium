// PG-I1 (frente Plugins, T-95, D-257, D-262): los plugins de botones. La ficha y lo que marca el control, la huella y si
// una ficha pide más, de dónde vino cada plugin con lo que dice git (y con repositorios de verdad: uno escrito acá, uno
// traído con `pull` desde un clon, uno de una copia en paralelo), qué se prende solo, `plugins.json` y un botón que solo
// corre lo aprobado.
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  type AvisoPlugin,
  apagar,
  decidir,
  entradaDeAca,
  type Ficha,
  huellaDe,
  ICONOS_PLUGIN,
  leerFicha,
  origenPlugin,
  pideDe,
  pideMas,
  prender,
  problemasDeFicha,
} from '../src/compartido/plugins'
import { Plugins } from '../src/main/app/plugins'
import { correrControl } from '../src/main/core/control'
import { pluginAfectado } from '../src/main/core/vigilancia'
import { ArchivoDePlugins, gitDePlugin, leerFichas } from '../src/main/infra/plugins'

const PRUEBAS = {
  contrato: 1,
  nombre: 'Pruebas',
  descripcion: 'Corre las pruebas y muestra cómo salieron',
  icono: 'check',
  botones: [
    { id: 'correr', texto: 'Correr las pruebas', comando: 'pnpm test' },
    { id: 'informe', texto: 'Abrir el informe', abrir: 'coverage/index.html' },
  ],
  avisa: false,
}

function ficha(cambios: Record<string, unknown> = {}): Ficha {
  const l = leerFicha(JSON.stringify({ ...PRUEBAS, ...cambios }))
  if (l.tipo !== 'ok') throw new Error(JSON.stringify(l))
  return l.ficha
}

describe('la ficha (contrato 1)', () => {
  it('lee una ficha válida, también con BOM', () => {
    expect(leerFicha(`\uFEFF${JSON.stringify(PRUEBAS)}`).tipo).toBe('ok')
    expect(leerFicha(JSON.stringify({ contrato: 1, nombre: 'Solo el nombre' })).tipo).toBe('ok')
  })

  it('dice por qué no carga, en palabras', () => {
    const sinNombre = leerFicha(JSON.stringify({ contrato: 1 }))
    expect(sinNombre).toMatchObject({ tipo: 'no-carga', motivo: 'nombre: falta' })
    expect(leerFicha('{ esto no es json')).toMatchObject({ motivo: 'la ficha no es un JSON válido' })
    const dos = leerFicha(JSON.stringify({ ...PRUEBAS, botones: [PRUEBAS.botones[0], PRUEBAS.botones[0]] }))
    expect(dos).toMatchObject({
      tipo: 'no-carga',
      motivo: 'dos botones con el id «correr»',
      nombre: 'Pruebas',
    })
    const ambos = leerFicha(
      JSON.stringify({ ...PRUEBAS, botones: [{ id: 'x', texto: 'X', comando: 'a', abrir: 'b' }] }),
    )
    expect(ambos).toMatchObject({ motivo: 'botones › 0: un botón lleva «comando» o «abrir», uno de los dos' })
    expect(leerFicha(JSON.stringify({ ...PRUEBAS, extra: 1 }))).toMatchObject({
      motivo: 'no se conoce «extra»',
    })
    expect(leerFicha(JSON.stringify({ ...PRUEBAS, avisa: 'si' }))).toMatchObject({
      motivo: 'avisa: tiene que ser true o false',
    })
    expect(leerFicha(JSON.stringify({ ...PRUEBAS, acceso: 'todo' })).tipo).toBe('no-carga')
  })

  it('un botón no abre algo fuera del proyecto; una dirección http sí', () => {
    for (const abrir of ['../otro/a.html', 'C:\\Windows', '/etc/passwd'])
      expect(leerFicha(JSON.stringify({ ...PRUEBAS, botones: [{ id: 'a', texto: 'A', abrir }] })).tipo).toBe(
        'no-carga',
      )
    expect(
      leerFicha(
        JSON.stringify({ ...PRUEBAS, botones: [{ id: 'a', texto: 'A', abrir: 'http://localhost:5173' }] }),
      ).tipo,
    ).toBe('ok')
    expect(leerFicha(JSON.stringify({ ...PRUEBAS, lee: ['../**'] })).tipo).toBe('no-carga')
    expect(leerFicha(JSON.stringify({ ...PRUEBAS, red: ['http://localhost:5173/ruta'] })).tipo).toBe(
      'no-carga',
    )
  })

  it('otra versión del contrato no es «no carga»: espera que la pongan al día', () => {
    expect(leerFicha(JSON.stringify({ ...PRUEBAS, contrato: 2 }))).toEqual({
      tipo: 'otra-version',
      contrato: 2,
      nombre: 'Pruebas',
    })
  })

  it('lo que marca el control: la carpeta, lo que no carga, el ícono y el contrato', () => {
    expect(problemasDeFicha('pruebas', JSON.stringify(PRUEBAS))).toEqual([])
    expect(problemasDeFicha('Mis Pruebas', JSON.stringify(PRUEBAS))[0]).toMatch(/minúsculas y guiones/)
    expect(problemasDeFicha('pruebas', JSON.stringify({ ...PRUEBAS, icono: 'cohete' }))[0]).toMatch(
      /el ícono «cohete» no existe/,
    )
    expect(problemasDeFicha('pruebas', JSON.stringify({ ...PRUEBAS, contrato: 3 }))[0]).toMatch(/versión 3/)
    expect(problemasDeFicha('pruebas', '{}')[0]).toMatch(/^no carga: contrato/)
  })

  it('los íconos que puede elegir existen en Iridium', async () => {
    const icono = await readFile(join(__dirname, '../src/renderer/ui/Icono.tsx'), 'utf8')
    for (const n of ICONOS_PLUGIN) expect(icono, n).toMatch(new RegExp(`^\\s+'?${n}'?: [(<]`, 'm'))
  })
})

describe('la huella y lo que pide de más', () => {
  const antes = pideDe(ficha())

  it('cambiar un texto no cambia la huella; cambiar un comando, sí', () => {
    const otroTexto = pideDe(
      ficha({ botones: [{ ...PRUEBAS.botones[0], texto: 'Probar' }, PRUEBAS.botones[1]] }),
    )
    expect(huellaDe(otroTexto)).toBe(huellaDe(antes))
    expect(pideMas(antes, otroTexto)).toEqual([])
    const otroComando = pideDe(
      ficha({ botones: [{ ...PRUEBAS.botones[0], comando: 'pnpm e2e' }, PRUEBAS.botones[1]] }),
    )
    expect(huellaDe(otroComando)).not.toBe(huellaDe(antes))
    expect(pideMas(antes, otroComando)).toEqual(['el botón «Correr las pruebas» ahora corre «pnpm e2e»'])
  })

  it('menos no es más: sacar un botón o la red', () => {
    expect(pideMas(antes, pideDe(ficha({ botones: [PRUEBAS.botones[0]] })))).toEqual([])
    const conRed = pideDe(ficha({ red: ['http://localhost:5173'] }))
    expect(pideMas(conRed, antes)).toEqual([])
  })

  it('cuenta cada cosa nueva: un botón, avisar, red, leer más y el acceso completo', () => {
    const acotado = pideDe(ficha({ lee: ['src/**'] }))
    const mas = pideDe(
      ficha({
        botones: [...PRUEBAS.botones, { id: 'borrar', texto: 'Borrar', comando: 'rd /s /q dist' }],
        avisa: true,
        lee: ['src/**', 'tests/**'],
        red: ['http://localhost:5173'],
        acceso: 'completo',
      }),
    )
    expect(pideMas(acotado, mas)).toEqual([
      'un botón nuevo, «Borrar», que corre «rd /s /q dist»',
      'dar avisos',
      'leer tests/**',
      'salir a http://localhost:5173',
      'acceso completo a la PC: correr comandos y leer y escribir fuera del proyecto',
    ])
    // Sin `lee`, todo el proyecto: no hay nada más amplio que eso.
    expect(pideMas(antes, pideDe(ficha({ lee: ['src/**'] })))).toEqual([])
  })
})

describe('de dónde vino (D-262)', () => {
  it('sin git, sin commitear o ignorado: de acá', () => {
    expect(origenPlugin({ conGit: false })).toBe('aca')
    expect(origenPlugin({ conGit: true, sinCommitear: true, commit: null, trajo: null })).toBe('aca')
    expect(origenPlugin({ conGit: true, sinCommitear: false, commit: null, trajo: null })).toBe('aca')
  })

  it('un commit hecho acá o lo de una copia en paralelo: de acá', () => {
    for (const trajo of [
      'commit: PG-I1',
      'commit (amend): PG-I1',
      'commit (initial): inicio',
      'commit (merge): Merge branch',
      'cherry-pick: algo',
      'merge paralelo/plugins: Fast-forward',
    ])
      expect(origenPlugin({ conGit: true, sinCommitear: false, commit: 'abc', trajo }), trajo).toBe('aca')
  })

  it('un pull, un clone, un reset o lo que no se sabe: de afuera', () => {
    for (const trajo of [
      'pull: Fast-forward',
      'pull --rebase (finish): returning to refs/heads/dev',
      'clone: from https://github.com/x/y',
      'reset: moving to origin/dev',
      'merge origin/dev: Fast-forward',
      'checkout: moving from dev to otra',
      null,
    ])
      expect(origenPlugin({ conGit: true, sinCommitear: false, commit: 'abc', trajo }), String(trajo)).toBe(
        'afuera',
      )
    expect(entradaDeAca('rebase (finish): returning')).toBe(true)
  })
})

describe('qué se prende solo (diseño técnico › Encontrar y prender › 4)', () => {
  const pide = pideDe(ficha())
  const huella = huellaDe(pide)

  it('nuevo de acá: prendido y el aviso de sumado; de afuera: espera, con el aviso de nuevo', () => {
    expect(decidir(undefined, pide, 'aca')).toMatchObject({ estado: 'prendido', aviso: 'sumado' })
    const afuera = decidir(undefined, pide, 'afuera')
    expect(afuera).toMatchObject({ estado: 'nuevo', aviso: 'nuevo' })
    // La segunda vez, sin aviso: ya salió en esta PC.
    expect(decidir(afuera.entrada, pide, 'afuera')).toMatchObject({ estado: 'nuevo', aviso: null })
  })

  it('prendido que cambia: de acá sigue prendido aunque pida más; de afuera y pide más, espera con un aviso', () => {
    const prendido = decidir(undefined, pide, 'aca').entrada
    const mas = pideDe(ficha({ red: ['http://localhost:5173'] }))
    const deAca = decidir(prendido, mas, 'aca')
    expect(deAca).toMatchObject({ estado: 'prendido', aviso: null })
    expect(deAca.entrada.huella).toBe(huellaDe(mas))
    const deAfuera = decidir(prendido, mas, 'afuera')
    expect(deAfuera).toMatchObject({
      estado: 'pide-mas',
      aviso: 'pide-mas',
      nuevo: ['salir a http://localhost:5173'],
    })
    expect(deAfuera.entrada.huella).toBe(huella)
    expect(decidir(deAfuera.entrada, mas, 'afuera').aviso).toBeNull()
    // De afuera, pero pide menos: se anota y sigue prendido.
    const menos = pideDe(ficha({ botones: [PRUEBAS.botones[0]] }))
    expect(decidir(prendido, menos, 'afuera')).toMatchObject({ estado: 'prendido' })
  })

  it('apagado a mano sigue apagado aunque la IA lo cambie', () => {
    const apagado = apagar(decidir(undefined, pide, 'aca').entrada)
    const otro = pideDe(ficha({ avisa: true }))
    expect(decidir(apagado, otro, 'aca').estado).toBe('apagado')
  })

  it('Prender solo con la huella que se vio', () => {
    const nuevo = decidir(undefined, pide, 'afuera').entrada
    expect(prender(nuevo, pide, 'otra-huella-0000')).toBeNull()
    expect(prender(nuevo, pide, huella)).toMatchObject({ prendido: true, huella, aprobado: pide })
  })

  it('la vigía ve los cambios de `.iridium/plugins/` de un proyecto', () => {
    expect(pluginAfectado('Alfa\\.iridium\\plugins\\pruebas\\plugin.json')).toBe('Alfa')
    expect(pluginAfectado('Alfa/.iridium/plugins')).toBe('Alfa')
    expect(pluginAfectado('Alfa/.iridium')).toBe('Alfa')
    expect(pluginAfectado('Alfa/.iridium/otra/cosa')).toBeNull()
    expect(pluginAfectado('Alfa/src/plugins/x.ts')).toBeNull()
  })
})

describe('el control revisa las fichas', () => {
  it('marca la que no carga y la que no tiene ficha', () => {
    const avisos = correrControl({
      estados: [],
      trabajo: null,
      respuestas: new Map(),
      documentos: [],
      frentes: [],
      plugins: [
        { carpeta: 'pruebas', texto: JSON.stringify(PRUEBAS) },
        { carpeta: 'rota', texto: '{"contrato":1}' },
        { carpeta: 'vacia', texto: null },
      ],
    }).filter((a) => a.regla === 'plugins')
    expect(avisos.map((a) => [a.archivo, a.texto])).toEqual([
      ['.iridium/plugins/rota/plugin.json', 'el plugin no carga: nombre: falta'],
      ['.iridium/plugins/vacia/plugin.json', 'falta la ficha del plugin (`plugin.json`)'],
    ])
  })
})

// Con repositorios de verdad (como las copias de En paralelo): Alfa, su clon en «otra PC» y lo que trae cada lado.
let raiz: string
let alfa: string
let otra: string

function git(carpeta: string, ...args: string[]): string {
  return execFileSync('git', ['-C', carpeta, ...args], { encoding: 'utf8', windowsHide: true })
}

async function escribir(carpeta: string, ruta: string, contenido: string): Promise<void> {
  await mkdir(join(carpeta, ruta, '..'), { recursive: true })
  await writeFile(join(carpeta, ruta), contenido, 'utf8')
}

function commit(carpeta: string, mensaje: string): void {
  git(carpeta, 'add', '-A')
  git(carpeta, 'commit', '-qm', mensaje)
}

function configurar(carpeta: string): void {
  git(carpeta, 'config', 'user.name', 'Prueba')
  git(carpeta, 'config', 'user.email', 'prueba@ejemplo.com')
  git(carpeta, 'config', 'core.autocrlf', 'false')
}

const FICHA = '.iridium/plugins/pruebas/plugin.json'

describe('con repositorios de verdad', { timeout: 60_000 }, () => {
  beforeEach(async () => {
    raiz = await mkdtemp(join(tmpdir(), 'iridium-pg1-'))
    alfa = join(raiz, 'Alfa')
    otra = join(raiz, 'otra-pc', 'Alfa')
    await mkdir(alfa)
    git(alfa, 'init', '-q', '-b', 'dev')
    configurar(alfa)
    await escribir(alfa, 'README.md', '# Alfa\n')
    commit(alfa, 'inicio')
    await mkdir(join(raiz, 'otra-pc'))
    execFileSync('git', ['clone', '-q', alfa, otra], { windowsHide: true })
    configurar(otra)
  })

  afterEach(async () => {
    await rm(raiz, { recursive: true, force: true })
  })

  it('sin commitear y commiteado acá: de acá', async () => {
    await escribir(alfa, FICHA, JSON.stringify(PRUEBAS))
    expect(origenPlugin(await gitDePlugin(alfa, 'pruebas'))).toBe('aca')
    commit(alfa, 'el plugin')
    const g = await gitDePlugin(alfa, 'pruebas')
    expect(g).toMatchObject({ conGit: true, sinCommitear: false, trajo: 'commit: el plugin' })
    expect(origenPlugin(g)).toBe('aca')
  })

  it('traído con pull desde la otra PC: de afuera; el clon ve todo de afuera', async () => {
    await escribir(otra, FICHA, JSON.stringify(PRUEBAS))
    commit(otra, 'el plugin en la otra PC')
    await escribir(otra, 'otra.md', 'y algo más\n')
    commit(otra, 'otra cosa')
    git(alfa, 'pull', '-q', otra, 'dev')
    const g = await gitDePlugin(alfa, 'pruebas')
    expect(g).toMatchObject({ conGit: true, sinCommitear: false })
    expect(g.conGit && g.trajo).toMatch(/^pull/)
    expect(origenPlugin(g)).toBe('afuera')
    // Uno escrito en Alfa y clonado: en el clon, de afuera.
    await escribir(
      alfa,
      '.iridium/plugins/vista/plugin.json',
      JSON.stringify({ contrato: 1, nombre: 'Vista' }),
    )
    commit(alfa, 'vista')
    const clon = join(raiz, 'clon')
    execFileSync('git', ['clone', '-q', alfa, clon], { windowsHide: true })
    expect(origenPlugin(await gitDePlugin(clon, 'vista'))).toBe('afuera')
  })

  it('de una copia en paralelo (avance rápido desde paralelo/…): de acá', async () => {
    git(alfa, 'checkout', '-q', '-b', 'paralelo/plugins')
    await escribir(alfa, FICHA, JSON.stringify(PRUEBAS))
    commit(alfa, 'el plugin en la copia')
    await escribir(alfa, 'otra.md', 'después\n')
    commit(alfa, 'después')
    git(alfa, 'checkout', '-q', 'dev')
    git(alfa, 'merge', '--ff-only', '-q', 'paralelo/plugins')
    git(alfa, 'branch', '-q', '-D', 'paralelo/plugins')
    // El commit del plugin ya está en el reflog de HEAD (se hizo en este repo); lo que se mira es que no sea «de afuera».
    expect(origenPlugin(await gitDePlugin(alfa, 'pruebas'))).toBe('aca')
  })

  it('Iridium: uno escrito acá se prende solo y avisa; uno traído por git espera y, si pide más, espera de nuevo', async () => {
    const datos = join(raiz, 'datos', 'plugins.json')
    const avisos: AvisoPlugin[] = []
    const cambios: string[] = []
    const plugins = new Plugins({
      archivo: new ArchivoDePlugins(datos),
      leerFichas,
      gitDe: gitDePlugin,
      alCambiar: (r) => cambios.push(r),
      alAviso: (a) => avisos.push(a),
    })
    expect(await plugins.lista(alfa)).toEqual([])
    // Escrito acá (sin commitear): prendido, con el aviso de sumado.
    await escribir(alfa, FICHA, JSON.stringify(PRUEBAS))
    const [p] = await plugins.lista(alfa)
    expect(p).toMatchObject({ carpeta: 'pruebas', estado: 'prendido', origen: 'aca', icono: 'check' })
    expect(avisos.map((a) => a.tipo)).toEqual(['sumado'])
    expect(cambios).toEqual([alfa])
    // Llega por git otro plugin: espera, con su aviso una sola vez.
    await escribir(
      otra,
      '.iridium/plugins/vista/plugin.json',
      JSON.stringify({ contrato: 1, nombre: 'Vista' }),
    )
    commit(otra, 'vista')
    commit(alfa, 'pruebas')
    git(alfa, 'pull', '-q', '--no-rebase', otra, 'dev')
    let lista = await plugins.lista(alfa)
    expect(lista.find((x) => x.carpeta === 'vista')).toMatchObject({ estado: 'nuevo', origen: 'afuera' })
    await plugins.lista(alfa)
    expect(avisos.map((a) => a.tipo)).toEqual(['sumado', 'nuevo'])
    // Un botón de un plugin sin prender no corre.
    expect(await plugins.boton(alfa, 'vista', 'x')).toMatchObject({ tipo: 'error' })
    // Prender con la huella que se vio.
    const vista = lista.find((x) => x.carpeta === 'vista')
    expect(await plugins.prender(alfa, 'vista', 'ffffffffffffffff')).toEqual({ tipo: 'cambio' })
    expect(await plugins.prender(alfa, 'vista', vista?.huella ?? '')).toEqual({ tipo: 'ok' })
    // La otra PC le suma un botón: pide más y espera, con su aviso.
    await escribir(
      otra,
      '.iridium/plugins/vista/plugin.json',
      JSON.stringify({
        contrato: 1,
        nombre: 'Vista',
        botones: [{ id: 'abrir', texto: 'Abrir', comando: 'pnpm dev' }],
      }),
    )
    commit(otra, 'vista con botón')
    git(alfa, 'pull', '-q', '--no-rebase', otra, 'dev')
    lista = await plugins.lista(alfa)
    expect(lista.find((x) => x.carpeta === 'vista')).toMatchObject({
      estado: 'pide-mas',
      nuevo: ['un botón nuevo, «Abrir», que corre «pnpm dev»'],
    })
    expect(avisos.at(-1)).toMatchObject({ tipo: 'pide-mas', carpeta: 'vista' })
    expect(await plugins.boton(alfa, 'vista', 'abrir')).toMatchObject({ tipo: 'error' })
    // El de acá: cambiarle el comando lo deja prendido y el botón corre lo nuevo, en la carpeta del proyecto.
    await escribir(
      alfa,
      FICHA,
      JSON.stringify({ ...PRUEBAS, botones: [{ id: 'correr', texto: 'Correr', comando: 'pnpm e2e' }] }),
    )
    lista = await plugins.lista(alfa)
    expect(lista.find((x) => x.carpeta === 'pruebas')?.estado).toBe('prendido')
    expect(await plugins.boton(alfa, 'pruebas', 'correr')).toEqual({
      tipo: 'terminal',
      nombre: 'Pruebas › Correr',
      cwd: alfa,
      comando: 'pnpm e2e',
    })
    // Apagado a mano: sigue apagado aunque cambie, y su botón no corre.
    await plugins.apagar(alfa, 'pruebas')
    await escribir(alfa, FICHA, JSON.stringify({ ...PRUEBAS, avisa: true }))
    lista = await plugins.lista(alfa)
    expect(lista.find((x) => x.carpeta === 'pruebas')?.estado).toBe('apagado')
    expect(await plugins.boton(alfa, 'pruebas', 'correr')).toMatchObject({ tipo: 'error' })
    // Lo recuerda esta PC, en sus datos.
    const guardado = JSON.parse(await readFile(datos, 'utf8'))
    expect(Object.keys(guardado.proyectos[alfa])).toEqual(['pruebas', 'vista'])
  })

  it('un botón que abre algo: dentro del proyecto y que exista', async () => {
    const plugins = new Plugins({
      archivo: new ArchivoDePlugins(join(raiz, 'datos', 'plugins.json')),
      leerFichas,
      gitDe: gitDePlugin,
      alCambiar: () => {},
      alAviso: () => {},
    })
    await escribir(alfa, FICHA, JSON.stringify(PRUEBAS))
    await plugins.lista(alfa)
    expect(await plugins.boton(alfa, 'pruebas', 'informe')).toMatchObject({ tipo: 'error' })
    await escribir(alfa, 'coverage/index.html', '<p>informe</p>')
    expect(await plugins.boton(alfa, 'pruebas', 'informe')).toMatchObject({
      tipo: 'sistema',
      modo: 'abrir',
      nombre: 'Pruebas › Abrir el informe',
    })
  })

  it('una ficha rota queda «No carga» y no se olvida lo aprobado', async () => {
    const plugins = new Plugins({
      archivo: new ArchivoDePlugins(join(raiz, 'datos', 'plugins.json')),
      leerFichas,
      gitDe: gitDePlugin,
      alCambiar: () => {},
      alAviso: () => {},
    })
    await escribir(alfa, FICHA, JSON.stringify(PRUEBAS))
    await plugins.lista(alfa)
    await escribir(alfa, FICHA, '{ "contrato": 1, ')
    expect((await plugins.lista(alfa))[0]).toMatchObject({ estado: 'no-carga', nombre: 'pruebas' })
    await escribir(alfa, FICHA, JSON.stringify(PRUEBAS))
    expect((await plugins.lista(alfa))[0]).toMatchObject({ estado: 'prendido' })
  })
})
