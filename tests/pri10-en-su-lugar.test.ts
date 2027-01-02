// PR-I10 (T-401, E-183): cada cosa junto a su casilla o su opción, en la tarjeta, el celular, el chat y el control.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { PendienteVista } from '../src/compartido/puente'
import { htmlParaCelular, preguntaEntera } from '../src/main/app/celular'
import { controlarProyecto } from '../src/main/app/control'
import { Documentos } from '../src/main/app/documentos'
import { Pendientes } from '../src/main/app/pendientes'
import { leerPregunta, lineasDePregunta } from '../src/main/core/anotar'
import { ArchivoBorradores } from '../src/main/infra/borradores'
import { ImagenesDeDocs } from '../src/main/infra/imagenes-docs'

const ESTADO = `# Estado
## Preguntas abiertas
- **Q-1 — Prueba el buscador**
  Tipo: prueba
  Contexto: abre el catálogo con \`scripts.md\` › Abrir el catálogo. De base (la portada \`evidencia/portada.png\`).
  1. Escribe «lám».
  2. Borra letra por letra.
  - [ ] La lista queda así (así tiene que quedar \`evidencia/lista.png\`)
  - [ ] Se ve como la maqueta (\`diseno/pantallas/buscar.html\`) y como antes (\`evidencia/no.png\`)
  - [ ] Cierra con \`scripts.md\` › Cerrar todo.
  - [ ] Sigue igual (\`evidencia/lista.png\`)
- **Q-2 — ¿Qué lámpara?**
  Tipo: decisión
  Decide: cuál va primero.
  Contexto: las dos salen de la portada (\`evidencia/portada.png\`).
  Opciones:
  A) Cónica (\`evidencia/conica.png\`) (recomendada: alumbra más) — alumbra la mesa (de noche \`evidencia/noche.png\`)
  B) Redonda — más cara
- **Q-3 — Muchas**
  Tipo: prueba
  Contexto: míralas.
  - [ ] Todas (\`evidencia/m1.png\`, \`evidencia/m2.png\`, \`evidencia/m3.png\`, \`evidencia/m4.png\`, \`evidencia/m5.png\`)
  - [ ] Suelta (así \`foto.png\`)
- **Q-4 — Deja una foto**
  Tipo: tarea
  Contexto: va en la carpeta.
  - [ ] Está en \`evidencia/tuya.png\` (o en \`otra.png\`)
- **Q-5 — De antes**
  Tipo: prueba
  Contexto: mira \`evidencia/portada.png\`.
  1. Abre la app
  2. Ciérrala
`

let alfa: string
let p: Pendientes
const im = new ImagenesDeDocs()
const documentos = () =>
  new Documentos(
    (c) => im.de(c),
    (c) => im.mirar(c),
  )
const escribir = async (ruta: string, texto: string) => {
  await mkdir(dirname(join(alfa, ruta)), { recursive: true })
  await writeFile(join(alfa, ruta), texto)
}
beforeAll(async () => {
  alfa = await mkdtemp(join(tmpdir(), 'iridium-pri10-'))
  await escribir('docs/estado.md', ESTADO)
  await escribir('docs/README.md', '# Alfa\n\n**Framework:** 2026-12-20 · Otra\n')
  await escribir(
    'docs/scripts.md',
    '# Scripts\n\n## Abrir el catálogo\n**Abrir:** `docs`\n\n## Cerrar todo\n**Ejecutar:** `cerrar`\n\n## Perdido\n**Abrir:** `no-esta`\n',
  )
  await escribir('docs/diseno/pantallas/buscar.html', '<h1>Buscar</h1>')
  for (const n of ['portada', 'lista', 'conica', 'noche', 'm1', 'm2', 'm3', 'm4', 'm5'])
    await escribir(`docs/evidencia/${n}.png`, 'png')
  p = new Pendientes(new ArchivoBorradores(join(alfa, 'b.json')), () => 1, documentos())
})
afterAll(() => rm(alfa, { recursive: true, force: true }))

const q = async (codigo: string): Promise<PendienteVista> => {
  const r = await p.proyecto(alfa)
  const x = r.tipo === 'ok' ? r.pendientes.find((y) => y.codigo === codigo) : undefined
  if (!x) throw new Error(`falta ${codigo}`)
  return x
}
const nombres = (x: PendienteVista['citado'] | undefined) =>
  [...(x?.maquetas ?? []), ...(x?.capturas ?? [])].map((c) => c.nombre)

describe('en una prueba', () => {
  it('cada cosa va con su casilla y su nombre, su ruta sale del texto y no se repite arriba', async () => {
    const x = await q('Q-1')
    expect(nombres(x.citado)).toEqual(['La portada'])
    expect(x.junto.puntos.map((j) => j.texto)).toEqual([
      'La lista queda así',
      'Se ve como la maqueta y como antes',
      'Cierra con `scripts.md` › Cerrar todo.',
      'Sigue igual',
    ])
    expect(x.puntosHtml[0]).toBe('La lista queda así')
    expect(x.junto.puntos.map((j) => nombres(j.citado))).toEqual([
      ['Así tiene que quedar'],
      ['buscar', 'no.png'],
      [],
      // Una sola y sin nombre: el de su casilla, sin pie.
      ['Sigue igual'],
    ])
    expect(x.junto.puntos[3]?.citado.capturas[0]?.sinPie).toBe(true)
  })

  it('la que no está va igual, sin dirección', async () => {
    const c = (await q('Q-1')).junto.puntos[1]?.citado.capturas[0]
    expect(c).toMatchObject({ ruta: 'evidencia/no.png', src: null })
  })

  it('los pasos van en el contexto como lista, y cada script en su lugar', async () => {
    const x = await q('Q-1')
    expect(x.contextoHtml).toMatch(/<ol>\s*<li>Escribe «lám»\.<\/li>/)
    expect(x.contextoHtml).not.toContain('portada.png')
    expect(x.puntos).toHaveLength(4)
    expect(x.scripts.map((s) => s.nombre)).toEqual(['Abrir el catálogo'])
    expect(x.junto.puntos.map((j) => j.scripts.map((s) => s.nombre))).toEqual([[], [], ['Cerrar todo'], []])
  })

  it('pasado el tope se ven cuatro y el paréntesis queda entero', async () => {
    const j = (await q('Q-3')).junto.puntos[0]
    expect(nombres(j?.citado)).toEqual(['m1.png', 'm2.png', 'm3.png', 'm4.png'])
    expect(j?.texto).toContain('`evidencia/m5.png`')
  })

  it('en una tarea, la que no está no se marca: puede ser la que se pide', async () => {
    const x = await q('Q-4')
    expect(nombres(x.junto.puntos[0]?.citado)).toEqual([])
    expect(x.junto.puntos[0]?.texto).toContain('tuya.png')
  })

  it('una de antes, sin casillas, sigue con sus pasos como casillas y lo suyo arriba', async () => {
    const x = await q('Q-5')
    expect(x.puntos).toEqual(['Abre la app', 'Ciérrala'])
    expect(nombres(x.citado)).toEqual(['portada.png'])
    expect(x.contextoHtml).toContain('evidencia/portada.png')
  })
})

describe('en una decisión', () => {
  it('lo de cada opción va con ella, también lo que nombra en lo que cambia', async () => {
    const [a, b] = (await q('Q-2')).junto.opciones
    expect(a).toMatchObject({ texto: 'Cónica (alumbra más)', cambia: 'alumbra la mesa' })
    expect(nombres(a?.citado)).toEqual(['conica.png', 'De noche'])
    expect(nombres(b?.citado)).toEqual([])
  })

  it('la respuesta dice lo mismo que antes, con la ruta', async () => {
    const x = await q('Q-2')
    await p.responder(alfa, {
      codigo: 'Q-2',
      borrador: { ...x.borrador, opcion: 'A' },
      huella: x.huella,
      forzar: false,
    })
    expect(await readFile(join(alfa, 'docs/respuestas/Q-2.md'), 'utf8')).toContain(
      '**Opción:** A) Cónica (`evidencia/conica.png`)',
    )
    expect((await q('Q-2')).borrador.opcion).toBe('A')
  })
})

describe('en el celular', () => {
  it('cada cosa en su lugar, los scripts por su nombre y todo junto para una app de antes', async () => {
    const e = preguntaEntera(
      { ruta: alfa, nombre: 'Alfa' } as Parameters<typeof preguntaEntera>[0],
      await q('Q-1'),
    )
    expect(e.contexto).toContain('\n1. Escribe «lám».\n2. Borra letra por letra.')
    expect(e.puntos[0]).toBe('La lista queda así')
    expect(e.lugares?.arriba).toMatchObject({
      capturas: [{ ruta: 'docs/evidencia/portada.png', nombre: 'La portada' }],
      scripts: ['Abrir el catálogo'],
    })
    expect(e.lugares?.puntos[1]).toEqual({
      maquetas: [{ nombre: 'buscar', archivo: 'pantallas/buscar.html' }],
      capturas: [{ ruta: 'evidencia/no.png', nombre: 'no.png', falta: true }],
      sitios: [],
      scripts: [],
    })
    expect(e.citado?.capturas).toEqual(['docs/evidencia/portada.png', 'docs/evidencia/lista.png'])
    expect(e.citado?.maquetas.map((m) => m.nombre)).toEqual(['buscar'])
  })
})

describe('en el chat', () => {
  it('un script nombrado lleva su botón una vez; uno que falta lo dice; en el celular, su nombre', async () => {
    const d = await documentos().de(alfa)
    const html = d.htmlDelChat(
      '- Con Scripts › «Cerrar todo».\n- Otra vez `scripts.md` › Cerrar todo.\n- Y `scripts.md` › Perdido.',
    )
    expect(html.match(/data-correr=/g)).toHaveLength(2)
    expect(html).toMatch(/data-correr="cerrar-todo" title="Corre «cerrar»[^"]*">/)
    expect(html).toMatch(/data-correr="perdido"[^>]* disabled>.*No se encuentra/)
    const cel = htmlParaCelular(html)
    expect(cel).not.toContain('<button')
    expect(cel).toContain('Cerrar todo · Esto se hace en la PC')
    expect(d.htmlDelChat('Los scripts andan.')).not.toContain('<button')
  })
})

describe('el control y anotar', () => {
  it('avisa de lo que sobra, lo que no está y lo que va sin su carpeta, y de nada más', async () => {
    const r = ((await controlarProyecto(alfa)) ?? [])
      .filter((a) => a.regla === 'preguntas')
      .map((a) => a.texto)
    expect(r).toEqual([
      expect.stringMatching(/^Q-5: una prueba lleva un `- \[ \]`/),
      expect.stringMatching(/^Q-1: cita la imagen `evidencia\/no\.png`/),
      expect.stringMatching(/^Q-3: la casilla 1 nombra 5 cosas para mirar y al lado se ven 4/),
      expect.stringMatching(/^Q-3: la casilla 2 nombra `foto\.png` sin su carpeta/),
    ])
  })

  it('anotar_pregunta escribe los pasos con su número, antes de las casillas', () => {
    const r = leerPregunta({
      titulo: 'Prueba',
      tipo: 'prueba',
      contexto: 'x.',
      pasos: ['1. Abre', 'Cierra'],
      casillas: ['Anda (así `evidencia/a.png`)'],
    })
    if (!('ok' in r)) throw new Error(r.error)
    expect(lineasDePregunta('Q-9', r.ok, null).slice(-3)).toEqual([
      '  1. Abre',
      '  2. Cierra',
      '  - [ ] Anda (así `evidencia/a.png`)',
    ])
  })
})
