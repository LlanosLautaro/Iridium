// Publicar la Biblioteca y ponerla al día (PL-I30, T-372, E-113; `definicion-biblioteca-aparte.md`), con un GitHub de
// mentira en la PC y carpetas temporales: publicar, que otra copia lo baje y lo sume sin pisar lo suyo, todo lo malo que
// puede traer lo bajado, los cortes de la subida, y lo que lleva la versión siguiente de Iridium.
import { createHash } from 'node:crypto'
import { rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { detalleDePublicar } from '../src/compartido/biblioteca'
import { citaCorregir } from '../src/compartido/citas'
import { repoDeLasVersiones } from '../src/compartido/versiones'
import { leerPorPublicar, leerQueSePublica } from '../src/main/app/biblioteca-publicar'
import { huellaDe, rutaDeBiblioteca } from '../src/main/core/biblioteca-cambios'
import { armarPublicada, repasarBiblioteca } from '../src/main/core/biblioteca-publicar'
import { leerZip } from '../src/main/core/zip'
import { CarpetaBiblioteca } from '../src/main/infra/biblioteca'
import {
  entradasDelFramework,
  guardarPublicada,
  leerGuardada,
  paraLaVersion,
  ponerEnLaApp,
} from '../src/main/infra/biblioteca-guardada'
import { ponerEnLaVersion } from '../src/main/infra/biblioteca-subir'
import { githubDePrueba, REPO_DE_PRUEBA } from '../src/main/infra/github-de-prueba'
import {
  A,
  B,
  base,
  C,
  Copia,
  dosCopias,
  entrada,
  escribir,
  github,
  limpiar,
  PRIVADO,
  preparar,
  registro,
  TRES,
  todo,
} from './pl30-copias'

beforeEach(preparar)
afterEach(limpiar)

describe('publicar', () => {
  it('sin el clic no se sube nada: mirar y repasar solo leen', async () => {
    const una = new Copia('una')
    await una.sembrar(TRES)
    await una.abrir()
    const por = await leerPorPublicar(una.para())
    expect(por).toMatchObject({
      tipo: 'ok',
      total: 3,
      publicada: null,
      nuevas: [],
      corregidas: [],
      borradas: [],
    })
    expect(await una.publicador.repasar(una.para())).toMatchObject({ tipo: 'ok', hallados: [], falta: false })
    expect(github.cambios).toEqual([])
    expect(github.pedidos.length).toBeGreaterThan(0)
  })
  it('sube el zip y su ficha en lugar de los que había, y nada queda con otro nombre', async () => {
    const { una } = await dosCopias()
    github.poner('Iridium-Setup-1.0.0.exe', 'x')
    const antes = github.de('biblioteca.zip')
    await una.poner({ [A]: entrada('Mapas', 'Dos.') })
    expect(await una.publicar()).toEqual({ tipo: 'ok', publicada: '2026-12-29T10:00:00.000Z', entradas: 3 })
    expect(github.ultima.archivos.map((a) => a.name).sort()).toEqual([
      'Iridium-Setup-1.0.0.exe',
      'biblioteca.json',
      'biblioteca.zip',
    ])
    expect(github.de('biblioteca.zip')?.equals(antes ?? Buffer.alloc(0))).toBe(false)
  })
  it('el zip abierto: solo entradas y sus archivos, ni `.iridium/` ni nada privado', async () => {
    const una = new Copia('una')
    await una.sembrar({
      ...TRES,
      [C]: entrada('Colores', '`diseno/c/papel.css`'),
      'diseno/c/papel.css': ':root { --a: 1; }\n',
    })
    await una.abrir()
    await una.poner({ [A]: entrada('Mapas', 'Dos.') })
    await una.publicar()
    const zip = github.de('biblioteca.zip') ?? Buffer.alloc(0)
    const archivos = leerZip(zip, { archivos: 100, bytes: 1e6 }, () => true)
    expect(archivos.map((x) => x.ruta)).toEqual(['diseno/c.md', 'diseno/c/papel.css', A, B])
    const crudo = [
      zip.toString('latin1'),
      github.de('biblioteca.json'),
      ...archivos.map((x) => x.datos),
    ].join('\n')
    expect(crudo).not.toMatch(/\.iridium|PROYECTOS|perez|Zafiro|\w@\w+\.\w/)
    // La ficha lleva lo que dice la definición, y nada más.
    const ficha = JSON.parse(String(github.de('biblioteca.json')))
    expect(Object.keys(ficha).sort()).toEqual(['archivos', 'formato', 'huella', 'publicada'])
    expect(ficha.huella).toBe(createHash('sha256').update(zip).digest('hex'))
  })
  it('qué cambió: nuevas, corregidas y borradas, con quién y cuántas veces, y los programas por su nombre', async () => {
    const { una } = await dosCopias(
      {
        ...TRES,
        'juegos/sonidos.md': entrada('Sonidos', '`juegos/sonidos/medir.py`'),
        'juegos/sonidos/medir.py': 'print(1)\n',
      },
      true,
    )
    await new Promise((r) => setTimeout(r, 5))
    expect(await leerPorPublicar(una.para())).toMatchObject({ nuevas: [], corregidas: [], borradas: [] })
    const guardar = async (ruta: string, texto: string, huella: string | null) =>
      expect(
        await una.escritor.guardar(una.carpeta, {
          ruta,
          texto,
          huella,
          de: 'ia',
          proyecto: 'Alfa',
          porque: 'x',
        }),
      ).toMatchObject({ tipo: 'ok' })
    await guardar(A, entrada('Mapas', 'Dos.'), huellaDe(TRES[A] ?? ''))
    await guardar(A, entrada('Mapas', 'Tres.'), huellaDe(entrada('Mapas', 'Dos.')))
    await guardar('juegos/d.md', entrada('Viento'), null)
    await una.poner({ 'juegos/sonidos/medir.py': 'print(2)\n' })
    await una.sacar(C)
    const por = await leerPorPublicar(una.para())
    if (por.tipo !== 'ok') throw new Error(por.motivo)
    const hoy = new Date()
    const vistos = (['nuevas', 'corregidas', 'borradas'] as const).map((k) =>
      por[k].map((r) => [
        r.titulo,
        detalleDePublicar(
          r,
          k === 'nuevas' ? 'nueva' : k === 'corregidas' ? 'corregida' : 'borrada',
          hoy,
        ).replace(/\d+:\d\d/g, 'H'),
      ]),
    )
    expect(vistos).toEqual([
      [['Viento', 'De la IA de Alfa · hoy, H']],
      [
        ['Mapas', '2 cambios · el último, de la IA de Alfa, hoy, H'],
        ['Sonidos', '1 cambio · a mano, hoy, H · cambia el programa medir.py'],
      ],
      [
        [
          'Colores',
          'Borrada a mano · hoy, H · también se saca de las demás copias, salvo donde alguien la haya cambiado',
        ],
      ],
    ])
    expect(await leerQueSePublica(una.para(), A)).toEqual([{ archivo: null, antes: 'Uno.', ahora: 'Tres.' }])
    // El programa cambiado se avisa, y no frena.
    const r = await una.publicador.repasar(una.para())
    expect(r).toMatchObject({ hallados: [{ ruta: 'juegos/sonidos.md', frena: false }] })
  })
  it('si algo cambió después del repaso, no se sube', async () => {
    const { una } = await dosCopias()
    await una.poner({ [A]: entrada('Mapas', 'Dos.') })
    const r = await una.publicador.repasar(una.para())
    if (r.tipo !== 'ok') throw new Error()
    await una.poner({ [A]: entrada('Mapas', 'Dos. Zafiro Nublado.') })
    github.pedidos = []
    expect(await una.publicador.publicar(una.para(), r.foto)).toEqual({ tipo: 'cambio' })
    expect(github.pedidos).toEqual([])
  })
  it('lo que el repaso frena no sube aunque se lo pidan, y el pedido a la IA no lleva el dato', async () => {
    const { una } = await dosCopias()
    await una.poner({
      [A]: entrada('Mapas', 'Como en Zafiro Nublado.'),
      [B]: entrada('Mundos', 'Ver `juegos/no-esta.md`.'),
    })
    const r = await una.publicador.repasar(una.para())
    if (r.tipo !== 'ok') throw new Error()
    expect(r.hallados.map((h) => [h.ruta, h.frena, h.abre])).toEqual(
      expect.arrayContaining([
        [A, true, true],
        [B, true, true],
      ]),
    )
    const suyo = r.hallados.find((h) => h.ruta === A)?.que[0]
    expect(suyo?.texto).toBe('Dice el nombre de uno de tus proyectos, en la línea 10')
    expect(suyo?.renglones).toEqual([{ linea: 10, texto: 'Como en Zafiro Nublado.' }])
    github.pedidos = []
    expect(await una.publicador.publicar(una.para(), r.foto)).toEqual({ tipo: 'cambio' })
    expect(github.cambios).toEqual([])
    const cita = citaCorregir(r.hallados.map((h) => ({ ...h.sinDato, que: h.que.map((q) => q.texto) })))
    expect(cita.texto).toContain(A)
    expect(`${cita.nombre} ${cita.texto} ${registro.join()}`).not.toContain('Zafiro')
  })
  it('lo privado en el título y en el nombre del archivo tampoco va en el pedido; una mal escrita dice dónde', async () => {
    const ruta = 'juegos/zz-zafiro-nublado.md'
    const hallados = await repasarBiblioteca({
      textos: new Map([
        ...Object.entries(TRES),
        [ruta, entrada('Granizo del Zafiro Nublado')],
        [B, entrada('Mundos', `Ver \`juegos/no-esta.md\`.`)],
        ['juegos/d.md', entrada('La clave es Tr0mp0Az8l')],
      ]),
      privado: PRIVADO,
      comunes: '',
      fijas: new Set(),
      esperan: [],
      programas: {},
    })
    const cita = citaCorregir(hallados.map((h) => ({ ...h.sinDato, que: h.que.map((q) => q.texto) })))
    expect(cita.texto).toContain('«Granizo del …» (`juegos/zz-….md`)')
    expect(cita.texto).not.toMatch(/zafiro|Tr0mp0/i)
    // En la pantalla, sí.
    expect(hallados.find((h) => h.ruta === ruta)?.titulo).toBe('Granizo del Zafiro Nublado')
    expect(hallados.find((h) => h.ruta === B)?.que).toEqual([
      {
        texto: 'Está mal escrita, en la línea 10: nombra juegos/no-esta.md, que no existe',
        renglones: [{ linea: 10, texto: 'Ver `juegos/no-esta.md`.' }],
      },
    ])
  })
  it('de un renglón largo se ve el pedazo donde está lo encontrado, y si sigue abajo, también ese', async () => {
    const largo = 'El viento mueve las hojas y las ramas. '.repeat(12)
    const ver = async (texto: string) =>
      (
        await repasarBiblioteca({
          textos: new Map(Object.entries({ ...TRES, [A]: entrada('Mapas', texto) })),
          privado: PRIVADO,
          comunes: '',
          fijas: new Set(),
          esperan: [],
          programas: {},
        })
      ).flatMap((h) => h.que.flatMap((q) => q.renglones.map((l) => l.texto)))
    const [uno = ''] = await ver(`${largo}La clave es Tr0mp0Az8l y ${largo}`)
    expect(uno).toMatch(/^….*La clave es Tr0mp0Az8l.*…$/)
    expect(uno.length).toBeLessThan(260)
    expect((await ver(`${largo}La clave es Tr0mp0Az8l`)).join()).toContain('Tr0mp0Az8l')
    expect((await ver('Contraseña:\n\nPerro2024')).join()).toContain('Perro2024')
    expect((await ver(`${largo}ver \`juegos/no-esta.md\``)).join()).toContain('no-esta.md')
    // Dos en el mismo renglón, lejos una de la otra.
    const dos = (await ver(`Zafiro Nublado. ${largo}Como en Zafiro Nublado.`)).join('|')
    expect(dos.match(/Zafiro Nublado/g)).toHaveLength(2)
    // Dos cerca en un renglón largo: un solo pedazo con las dos, y no dos que se pisan.
    const cerca = await ver(`${largo}Zafiro Nublado y ${largo.slice(0, 60)} Zafiro Nublado. ${largo}`)
    expect(cerca).toHaveLength(1)
    expect(cerca.join().match(/Zafiro Nublado/g)).toHaveLength(2)
    // Con un proyecto, un correo, una clave y dos enlaces rotos en el mismo renglón, sale una sola vez, con todo.
    for (const l of ['', largo]) {
      const todo = await ver(
        `${l}Zafiro Nublado, pepe@sitio.com, contraseña Perro2024, \`juegos/no-esta.md\` y \`juegos/tampoco.md\``,
      )
      expect(todo).toHaveLength(1)
      for (const x of ['Zafiro', 'pepe@', 'Perro2024', 'no-esta.md', 'tampoco.md'])
        expect(todo[0]).toContain(x)
    }
    // El enlace roto, y no el mismo nombre en un ejemplo de código de más arriba.
    const ejemplo = '```\njuegos/no-esta.md\n```\n'
    expect((await ver(`${ejemplo}${largo}ver [algo](juegos/no-esta.md)`)).join()).toContain('ver [algo](')
  })
  it('una que nombra el framework y no está, una con mal nombre y una que espera', async () => {
    const hallados = await repasarBiblioteca({
      textos: new Map([...Object.entries(TRES), ['juegos/Mi entrada.md', entrada('Mal')]]),
      privado: PRIVADO,
      comunes: '',
      fijas: new Set(['juegos/falta.md']),
      esperan: [B],
      programas: {},
    })
    expect(hallados.map((h) => [h.ruta, h.frena])).toEqual([
      ['juegos/Mi entrada.md', true],
      ['juegos/falta.md', true],
      [B, false],
    ])
  })
  it('una biblioteca entera pasa, también lo de antes de pedir si se probó', async () => {
    const muestra = await todo(join('tests', 'muestras', 'biblioteca'))
    const textos = new Map(Object.entries(muestra).filter(([r]) => rutaDeBiblioteca(r)))
    expect(textos.size).toBeGreaterThan(20)
    const deAntes = '**Fuente:** propia, una investigación (https://ejemplo.com)'
    textos.set(A, entrada('Mapas').replace('**Fuente:** propia (D-1)', deAntes))
    expect(textos.get(A)).toContain(deAntes)
    const hallados = await repasarBiblioteca({
      textos,
      privado: PRIVADO,
      comunes: '',
      fijas: new Set(['juegos/motor.md']),
      esperan: [],
      programas: {},
    })
    expect(hallados.filter((h) => h.frena)).toEqual([])
  })
  it('lo que ya se publicó y la última versión de Iridium no tiene se vuelve a subir igual', async () => {
    const { una } = await dosCopias()
    const zip = github.de('biblioteca.zip')
    github.versiones.push({ id: 2, archivos: [] })
    expect(await una.publicador.repasar(una.para())).toMatchObject({ falta: true })
    expect(await una.publicar()).toMatchObject({ tipo: 'ok', publicada: '2026-12-28T10:00:00.000Z' })
    expect(github.de('biblioteca.zip')?.equals(zip ?? Buffer.alloc(0))).toBe(true)
  })
  it('si sale otra versión de Iridium durante la subida, también va a esa', async () => {
    const { una } = await dosCopias()
    await una.poner({ [A]: entrada('Mapas', 'Dos.') })
    let hecho = false
    github.antes = (p) => {
      if (hecho || !p.startsWith('PATCH')) return
      hecho = true
      github.versiones.push({ id: 2, archivos: [] })
    }
    expect(await una.publicar()).toMatchObject({ tipo: 'ok' })
    for (const v of github.versiones)
      expect(v.archivos.map((a) => a.name).sort()).toEqual(['biblioteca.json', 'biblioteca.zip'])
    expect(github.versiones).toHaveLength(2)
  })
  it('después de publicar, lo tuyo no parece cambiado en los dos lados', async () => {
    const { una } = await dosCopias()
    await una.poner({ [A]: entrada('Mapas', 'Dos.') })
    await una.publicar()
    await una.poner({ [A]: entrada('Mapas', 'Tres.') })
    await una.ponerseAlDia()
    await una.abrir()
    expect(await una.esperan()).toEqual([])
    expect((await una.entradas())[A]).toContain('Tres.')
  })
})

describe('un corte en la subida', () => {
  it('antes de cambiar nada: en internet sigue la de antes, y volver a intentar la termina', async () => {
    const { una, otra } = await dosCopias()
    const antes = String(github.de('biblioteca.json'))
    await una.poner({ [A]: entrada('Mapas', 'Dos.') })
    const r = await una.publicador.repasar(una.para())
    if (r.tipo !== 'ok') throw new Error()
    github.cortar = (p) => p.includes('biblioteca.json.nuevo')
    expect(await una.publicador.publicar(una.para(), r.foto)).toMatchObject({ tipo: 'error', aMedias: false })
    expect(String(github.de('biblioteca.json'))).toBe(antes)
    expect(await otra.ponerseAlDia()).toEqual({ tipo: 'igual' })
    github.cortar = () => false
    expect(await una.publicador.publicar(una.para(), r.foto)).toMatchObject({ tipo: 'ok' })
    expect(github.ultima.archivos.map((a) => a.name).sort()).toEqual(['biblioteca.json', 'biblioteca.zip'])
    await otra.ponerseAlDia()
    expect((await otra.entradas())[A]).toContain('Dos.')
  })
  // Los cuatro pedidos del cambio: sacar el zip viejo, ponerle su nombre al nuevo, y lo mismo con la ficha.
  for (const cual of [1, 2, 3, 4])
    it(`a medias, en el pedido ${cual} del cambio: nadie toma una mezcla, y volver a intentar la termina`, async () => {
      const { una, otra } = await dosCopias()
      await una.poner({ [A]: entrada('Mapas', 'Dos.') })
      const r = await una.publicador.repasar(una.para())
      if (r.tipo !== 'ok') throw new Error()
      const suyos = await otra.entradas()
      github.cortar = () => github.cambios.filter((p) => /^(?:PATCH|DELETE)/.test(p)).length >= desde + cual
      const desde = github.cambios.filter((p) => /^(?:PATCH|DELETE)/.test(p)).length
      expect(await una.publicador.publicar(una.para(), r.foto)).toMatchObject({
        tipo: 'error',
        aMedias: true,
      })
      github.cortar = () => false
      const m = await otra.ponerseAlDia()
      expect(['error', 'ninguna', 'igual']).toContain(m.tipo)
      expect(await otra.entradas()).toEqual(suyos)
      expect(await una.publicador.publicar(una.para(), r.foto)).toMatchObject({ tipo: 'ok' })
      expect(github.ultima.archivos.map((a) => a.name).sort()).toEqual(['biblioteca.json', 'biblioteca.zip'])
      expect(await otra.ponerseAlDia()).toMatchObject({ tipo: 'nueva' })
      expect((await otra.entradas())[A]).toContain('Dos.')
    })
})

// Definición › Cómo se pone al día sin pisar lo tuyo: cada fila, de punta a punta.
describe('otra copia la baja y se pone al día', () => {
  const con = (t: string) => entrada('Una', t)
  const r = (n: string) => `juegos/${n}.md`
  const DE1 = Object.fromEntries(
    ['igual', 'mia', 'las-dos', 'misma', 'borrada', 'borrada-y-cambio', 'se-saca', 'se-saca-tocada'].map(
      (n) => [r(n), con('Uno.')],
    ),
  )
  it('cada fila de la tabla termina como dice', async () => {
    const { una, otra } = await dosCopias(DE1)
    // Lo que cambia quien publica.
    await una.poner({
      [r('igual')]: con('Dos.'),
      [r('las-dos')]: con('Dos.'),
      [r('misma')]: con('Dos.'),
      [r('borrada-y-cambio')]: con('Dos.'),
      [r('nueva')]: con('Uno.'),
      [r('sumada-dos')]: con('Uno.'),
    })
    await una.sacar(r('se-saca'))
    await una.sacar(r('se-saca-tocada'))
    expect(await una.publicar()).toMatchObject({ tipo: 'ok' })
    // Lo que cambió la otra copia.
    await otra.poner({
      [r('mia')]: con('Mío.'),
      [r('las-dos')]: con('Mío.'),
      [r('misma')]: con('Dos.'),
      [r('se-saca-tocada')]: con('Mío.'),
      [r('sumada')]: con('Mío.'),
      [r('sumada-dos')]: con('Mío.'),
    })
    await otra.sacar(r('borrada'))
    await otra.sacar(r('borrada-y-cambio'))
    expect(await otra.ponerseAlDia()).toMatchObject({ tipo: 'nueva' })
    const quedan = Object.fromEntries(
      Object.entries(await otra.entradas()).map(([k, t]) => [k.slice(7, -3), t.split('\n')[9]]),
    )
    expect(quedan).toEqual({
      igual: 'Dos.',
      mia: 'Mío.',
      'las-dos': 'Mío.',
      misma: 'Dos.',
      'se-saca-tocada': 'Mío.',
      sumada: 'Mío.',
      'sumada-dos': 'Mío.',
      nueva: 'Uno.',
    })
    expect(await otra.esperan()).toEqual([r('las-dos'), r('sumada-dos')])
    // Lo que se sacó queda en sus versiones, y otra vez no cambia nada.
    const antes = await todo(otra.carpeta)
    expect(await otra.ponerseAlDia()).toEqual({ tipo: 'igual' })
    expect(await todo(otra.carpeta)).toEqual(antes)
    expect(Object.keys(antes).some((k) => k.startsWith('.iridium/versiones/juegos/se-saca'))).toBe(true)
  })
  it('las entradas del repo no vuelven atrás lo publicado, aunque se hayan armado después', async () => {
    const { una, otra } = await dosCopias()
    await una.poner({ [A]: entrada('Mapas', 'Dos.') })
    await una.publicar()
    await otra.ponerseAlDia()
    await otra.sembrar({ ...TRES, [A]: entrada('Mapas', 'Del repo.') }, '2027-01-15T10:00:00.000Z')
    await otra.abrir()
    expect((await otra.entradas())[A]).toContain('Dos.')
  })
  it('si falta la carpeta, vuelve con lo último publicado, no con lo que trajo la app', async () => {
    const { una, otra } = await dosCopias()
    await una.poner({ [A]: entrada('Mapas', 'Dos.') })
    await una.publicar()
    await otra.ponerseAlDia()
    await rm(otra.carpeta, { recursive: true })
    await otra.abrir()
    expect((await otra.entradas())[A]).toContain('Dos.')
  })
  it('una más vieja no entra', async () => {
    const { una, otra } = await dosCopias()
    const [ficha, zip] = [github.de('biblioteca.json'), github.de('biblioteca.zip')]
    await una.poner({ [A]: entrada('Mapas', 'Dos.') })
    await una.publicar()
    await otra.ponerseAlDia()
    github.poner('biblioteca.json', ficha ?? '')
    github.poner('biblioteca.zip', zip ?? '')
    expect(await otra.ponerseAlDia()).toEqual({ tipo: 'igual' })
    expect((await otra.entradas())[A]).toContain('Dos.')
  })
})

describe('lo que lleva cada versión de Iridium', () => {
  const o = (carpeta: string) => ({
    carpeta,
    privado: PRIVADO,
    comunes: '',
    fijas: new Set<string>(),
    registrar: (t: string) => void registro.push(t),
  })
  const de = (texto: string, dia: number) =>
    armarPublicada(
      new Map(Object.entries({ ...TRES, [A]: entrada('Mapas', texto) })),
      `2026-12-${dia}T10:00:00.000Z`,
    )
  it('la última publicada, tal cual; sin ninguna, la app sale con lo suyo y queda dicho', async () => {
    const carpeta = join(base, 'datos')
    expect(await paraLaVersion(o(carpeta))).toBeNull()
    expect(registro.join()).toContain('no hay ninguna que sirva')
    await guardarPublicada(carpeta, de('Uno.', 20))
    await guardarPublicada(carpeta, de('Dos.', 21))
    const p = await paraLaVersion(o(carpeta))
    expect(p?.zip.equals(de('Dos.', 21).zip)).toBe(true)
    if (!p) return
    const app = join(base, 'app', 'biblioteca')
    await escribir(app, { 'juegos/vieja.md': 'x' })
    await ponerEnLaApp(app, p)
    expect(Object.keys(await todo(app)).sort()).toEqual(['biblioteca.json', C, A, B])
    // Una copia nueva nace de ahí.
    const nueva = new Copia('nueva')
    await new CarpetaBiblioteca({ semilla: app, registrar: () => {} }).abrir(nueva.carpeta)
    expect((await nueva.entradas())[A]).toContain('Dos.')
  })
  it('al publicar una versión se sube con ella, y si ya tenía otra queda en su lugar', async () => {
    const falso = githubDePrueba(github.base)
    if (!falso) throw new Error()
    github.versiones.push({ id: 7, archivos: [] })
    const a = { repo: REPO_DE_PRUEBA, id: 7, encabezados: {}, pedir: falso.pedir }
    for (const p of [de('Uno.', 20), de('Dos.', 21)]) {
      await ponerEnLaVersion(a, p)
      expect(github.ultima.archivos.map((x) => x.name).sort()).toEqual(['biblioteca.json', 'biblioteca.zip'])
      expect(github.de('biblioteca.zip')?.equals(p.zip)).toBe(true)
    }
    const otra = new Copia('otra')
    expect(await otra.nube.mirar()).toMatchObject({ tipo: 'nueva' })
  })
  it('si la última no pasa el repaso o está rota, va la anterior, y se dice sin el dato', async () => {
    const carpeta = join(base, 'datos')
    await guardarPublicada(carpeta, de('Uno.', 20))
    await guardarPublicada(carpeta, de('Zafiro Nublado.', 21))
    expect((await paraLaVersion(o(carpeta)))?.ficha.publicada).toBe('2026-12-20T10:00:00.000Z')
    expect(registro.join()).toMatch(/no pasa el repaso y no va — juegos\/a\.md/)
    expect(registro.join()).not.toContain('Zafiro')
    await writeFile(join(carpeta, 'publicada', 'biblioteca.zip'), 'roto')
    expect((await paraLaVersion(o(carpeta)))?.ficha.publicada).toBe('2026-12-20T10:00:00.000Z')
    expect(registro.join()).toContain('la publicada no sirve')
  })
  it('si falta el zip de la última, o toda la última, va la anterior y queda dicho', async () => {
    const carpeta = join(base, 'datos')
    await guardarPublicada(carpeta, de('Uno.', 20))
    await guardarPublicada(carpeta, de('Dos.', 21))
    await rm(join(carpeta, 'publicada', 'biblioteca.zip'))
    expect((await paraLaVersion(o(carpeta)))?.ficha.publicada).toBe('2026-12-20T10:00:00.000Z')
    expect(registro.join()).toContain('la publicada no sirve — le falta su zip')
    registro.length = 0
    await rm(join(carpeta, 'publicada'), { recursive: true })
    expect((await paraLaVersion(o(carpeta)))?.ficha.publicada).toBe('2026-12-20T10:00:00.000Z')
    expect(registro.join()).toContain('la publicada no está; se usa la anterior')
  })
  it('guardar otra con un corte en el medio nunca deja a la PC sin ninguna', async () => {
    const carpeta = join(base, 'datos')
    await guardarPublicada(carpeta, de('Uno.', 20))
    await guardarPublicada(carpeta, de('Dos.', 21))
    // El corte entre los dos cambios de nombre: la última no está y la nueva sí.
    const { rename } = await import('node:fs/promises')
    await rename(join(carpeta, 'publicada'), join(carpeta, 'nueva'))
    expect((await leerGuardada(carpeta))?.ficha.publicada).toBe('2026-12-21T10:00:00.000Z')
    await guardarPublicada(carpeta, de('Tres.', 22))
    expect((await leerGuardada(carpeta))?.ficha.publicada).toBe('2026-12-22T10:00:00.000Z')
  })
})

it('de dónde se baja: el repo del que esta copia se actualiza, y el de mentira solo en esta PC', () => {
  expect(repoDeLasVersiones('provider: github\nowner: muestra\nrepo: iridium\n')).toBe('muestra/iridium')
  expect(repoDeLasVersiones('provider: generic\nurl: http://x\n')).toBeNull()
  for (const mala of ['https://ejemplo.com', 'http://127.0.0.1.ejemplo.com:80', 'http://127.0.0.1:80/x', ''])
    expect(githubDePrueba(mala)).toBeNull()
})
