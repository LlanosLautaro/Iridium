// PR-I10 (T-401, T-483, D-491): una pregunta muestra solo lo que dice «Muestra:», cada cosa en su lugar, en la tarjeta, el
// celular y el control; las de antes, igual que siempre.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { PendienteVista } from '../src/compartido/puente'
import { anotar } from '../src/main/app/anotar'
import { htmlParaCelular, preguntaEntera } from '../src/main/app/celular'
import { controlarProyecto } from '../src/main/app/control'
import { Documentos } from '../src/main/app/documentos'
import { Pendientes } from '../src/main/app/pendientes'
import { leerPregunta, lineasDePregunta } from '../src/main/core/anotar'
import { NOVEDAD_MUESTRA } from '../src/main/core/control/preguntas'
import { leerCosas } from '../src/main/core/muestra'
import { CITA } from '../src/main/core/visor/codigos'
import { ArchivoBorradores } from '../src/main/infra/borradores'
import { ImagenesDeDocs } from '../src/main/infra/imagenes-docs'

const ESTADO = `# Estado
## Preguntas abiertas
- **Q-1 — Prueba el buscador**
  Tipo: prueba
  Contexto: abre el catálogo y escribe; sale de \`04-ux.md\` › F-2 y del aviso de la tecla F8.
  Muestra: La portada: \`evidencia/portada.png\` · \`scripts.md\` › Abrir el catálogo
  1. Escribe «lám».
  2. Borra letra por letra.
  - [ ] La lista queda así
    Muestra: Así tiene que quedar: \`evidencia/lista.png\` · Antes: \`docs/evidencia/conica.png\`
  - [ ] Se ve como la maqueta
    Muestra: \`diseno/pantallas/buscar.html\` · La de antes: \`evidencia/no.png\`
  - [ ] Cierra
    Muestra: \`scripts.md\` › Cerrar todo · Otro: \`scripts.md\` › Nadie
  - [ ] Sigue igual
    Muestra: \`evidencia/lista.png\`
- **Q-2 — ¿Qué lámpara?**
  Tipo: decisión
  Decide: cuál va primero.
  Muestra: El alcance: \`02-definicion.md\` › Alcance
  Contexto: las dos salen de la portada.
  Opciones:
  A) Cónica (recomendada: alumbra más) — alumbra la mesa
     Muestra: \`evidencia/conica.png\` · De noche: \`evidencia/noche.png\`
  B) Redonda — más cara
     Muestra: La guía: https://ejemplo.org/guia
- **Q-3 — Muchas**
  Tipo: prueba
  Contexto: míralas, con \`scripts.md\` › Cerrar todo y \`evidencia/portada.png\`.
  - [ ] Todas
    Muestra: \`evidencia/m1.png\` · \`evidencia/m2.png\` · \`evidencia/m3.png\` · \`evidencia/m4.png\` · \`evidencia/m5.png\`
  - [ ] Suelta
    Muestra: Así: \`foto.png\`
  - [ ] Dice lo del documento
    Muestra: \`nop.md\` · \`nop.md\` › Uno
- **Q-4 — Deja una foto**
  Tipo: tarea
  Contexto: va en la carpeta.
  Muestra: nada
  - [ ] Está en \`evidencia/tuya.png\`
- **Q-5 — De antes**
  Tipo: prueba
  Contexto: mira \`evidencia/portada.png\` y \`04-ux.md\` › F-2. Con F8 se comenta.
  1. Abre la app
  - [ ] Ciérrala
- **Q-6 — Nada que ver**
  Tipo: consulta
  Contexto: cuenta cómo va \`04-ux.md\` › F-2 (D-1).
  Muestra: nada
- **Q-7 — De antes, dicho**
  Tipo: consulta
  Contexto: mira \`evidencia/portada.png\`.
  Muestra: como antes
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
  await escribir(
    'docs/04-ux.md',
    '# UX\n\n## F-2 — Buscar\n```mermaid\nflowchart TD\nA-->B\n```\n\n## F-8 — Comentar\n```mermaid\nflowchart TD\nC-->D\n```\n',
  )
  await escribir('docs/02-definicion.md', '# Definición\n\n## Alcance\nTres lámparas.\n\n## Otra\nNo va.\n')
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
  it('cada cosa va con su casilla y su nombre, solo la que dice «Muestra:»', async () => {
    const x = await q('Q-1')
    expect(x.aProposito).toBe(true)
    expect(nombres(x.citado)).toEqual(['La portada'])
    expect(x.puntos).toEqual(['La lista queda así', 'Se ve como la maqueta', 'Cierra', 'Sigue igual'])
    expect(x.junto.puntos.map((j) => nombres(j.citado))).toEqual([
      ['Así tiene que quedar', 'Antes'],
      ['buscar', 'La de antes'],
      [],
      // Una sola y sin nombre: el de su casilla, sin pie.
      ['Sigue igual'],
    ])
    expect(x.junto.puntos[3]?.citado.capturas[0]?.sinPie).toBe(true)
    expect(x.contextoHtml).not.toContain('Muestra')
  })

  it('lo que nombra el texto queda como enlace: ni dibujos ni citas plegadas', async () => {
    for (const c of ['Q-1', 'Q-6']) {
      const x = await q(c)
      expect(x.citado.dibujos).toEqual([])
      expect(x.citas).toEqual([])
      expect(x.contextoHtml).toMatch(/<a [^>]*data-doc="docs\/04-ux\.md"/)
    }
    // Una imagen que está, también; en una de antes, su texto sigue igual.
    expect((await q('Q-3')).contextoHtml).toContain('data-archivo="docs/evidencia/portada.png"')
    expect((await q('Q-5')).contextoHtml).not.toContain('data-archivo')
    expect((await q('Q-6')).citado).toEqual({
      maquetas: [],
      capturas: [],
      plugins: [],
      dibujos: [],
      sitios: [],
    })
  })

  it('lo que no está lo dice en su lugar, con su nombre y su ruta', async () => {
    const j = (await q('Q-1')).junto.puntos
    expect(j[1]?.citado.capturas[0]).toMatchObject({
      ruta: 'evidencia/no.png',
      src: null,
      nombre: 'La de antes',
    })
    expect(j[2]?.citado.faltan).toEqual([{ nombre: 'Otro', cita: 'scripts.md › Nadie' }])
    expect((await q('Q-3')).junto.puntos[1]?.citado.faltan).toHaveLength(1)
  })

  it('los pasos van en el contexto como lista, y cada script en su lugar', async () => {
    const x = await q('Q-1')
    expect(x.contextoHtml).toMatch(/<ol>\s*<li>Escribe «lám»\.<\/li>/)
    expect(x.scripts.map((s) => s.nombre)).toEqual(['Abrir el catálogo'])
    expect(x.junto.puntos.map((j) => j.scripts.map((s) => s.nombre))).toEqual([[], [], ['Cerrar todo'], []])
  })

  it('pasado el tope se ven cuatro', async () => {
    expect(nombres((await q('Q-3')).junto.puntos[0]?.citado)).toEqual([
      'm1.png',
      'm2.png',
      'm3.png',
      'm4.png',
    ])
  })
})

describe('una de antes, sin «Muestra:» o con «como antes»', () => {
  it('sigue igual: lo que cita, todo arriba, con sus dibujos, sus citas y sus pasos como casillas', async () => {
    const x = await q('Q-5')
    expect(x.aProposito).toBe(false)
    expect(x.puntos).toEqual(['Abre la app', 'Ciérrala'])
    expect(nombres(x.citado)).toEqual(['portada.png'])
    expect(x.junto).toEqual({ puntos: [], opciones: [] })
    expect(x.contextoHtml).toContain('evidencia/portada.png')
    expect(nombres((await q('Q-7')).citado)).toEqual(['portada.png'])
    expect((await q('Q-7')).contextoHtml).not.toContain('como antes')
  })

  it('la tecla F8 no es el flujo F-8: no muestra su dibujo ni lo cita (T-483)', async () => {
    const x = await q('Q-5')
    expect(x.citado.dibujos.map((d) => d.etiqueta)).toEqual(['04-ux.md › F-2'])
    expect(x.citas.map((c) => c.etiqueta)).toEqual(['04-ux.md › F-2'])
  })
})

it('solo F1 a F24 sin guion son teclas; los demás códigos se citan igual con guion o sin él', () => {
  const t = 'F8, F12 y F24; F-8, F25, F08, H15, D001, R-39, FF8.'
  expect([...t.matchAll(CITA)].map((m) => m[0])).toEqual(['F-8', 'F25', 'F08', 'H15', 'D001', 'R-39', 'FF8'])
})

describe('en una decisión', () => {
  it('lo de cada opción va con ella, y lo que se aprueba, entero debajo de «Qué se decide»', async () => {
    const x = await q('Q-2')
    const [a, b] = x.junto.opciones
    expect(x.opciones.map((o) => [o.texto, o.cambia])).toEqual([
      ['Cónica (alumbra más)', 'alumbra la mesa'],
      ['Redonda', 'más cara'],
    ])
    expect(nombres(a?.citado)).toEqual(['conica.png', 'De noche'])
    expect(b?.citado.sitios).toEqual([
      { url: 'https://ejemplo.org/guia', sitio: 'ejemplo.org', nombre: 'La guía' },
    ])
    expect(x.seDecide).toMatchObject({ titulo: 'El alcance', ruta: 'docs/02-definicion.md' })
    expect(x.seDecide?.html).toContain('Tres lámparas.')
    expect(x.citado.secciones).toBeUndefined()
  })

  it('la respuesta dice la opción como está escrita, sin lo que muestra', async () => {
    const x = await q('Q-2')
    await p.responder(alfa, {
      codigo: 'Q-2',
      borrador: { ...x.borrador, opcion: 'A' },
      huella: x.huella,
      forzar: false,
    })
    const texto = await readFile(join(alfa, 'docs/respuestas/Q-2.md'), 'utf8')
    expect(texto).toContain('**Opción:** A) Cónica (alumbra más)\n')
    expect(texto).not.toContain('Muestra')
    expect((await q('Q-2')).borrador.opcion).toBe('A')
  })
})

describe('en el celular', () => {
  const entera = async (codigo: string) =>
    preguntaEntera({ ruta: alfa, nombre: 'Alfa' } as Parameters<typeof preguntaEntera>[0], await q(codigo))

  it('cada cosa en su lugar, los scripts por su nombre y todo junto para una app de antes', async () => {
    const e = await entera('Q-1')
    expect(e.contexto).toContain('\n1. Escribe «lám».\n2. Borra letra por letra.')
    expect(e.lugares?.arriba).toMatchObject({
      capturas: [{ ruta: 'docs/evidencia/portada.png', nombre: 'La portada' }],
      scripts: ['Abrir el catálogo'],
    })
    expect(e.lugares?.puntos[1]).toEqual({
      maquetas: [{ nombre: 'buscar', archivo: 'pantallas/buscar.html' }],
      capturas: [{ ruta: 'evidencia/no.png', nombre: 'La de antes', falta: true }],
      sitios: [],
      scripts: [],
    })
    expect(e.lugares?.puntos[2]?.faltan).toEqual([{ nombre: 'Otro', cita: 'scripts.md › Nadie' }])
    expect(e.citado?.capturas).toEqual([
      'docs/evidencia/portada.png',
      'docs/evidencia/lista.png',
      'docs/evidencia/conica.png',
    ])
    expect((await entera('Q-2')).citado?.sitios[0]?.titulo).toBe('La guía')
  })

  it('una de antes no dice lugares: se ve como siempre', async () => {
    const e = await entera('Q-5')
    expect(e.lugares).toBeUndefined()
    expect(e.citado?.capturas).toEqual(['docs/evidencia/portada.png'])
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

const avisos = async (carpeta = alfa) =>
  ((await controlarProyecto(carpeta)) ?? []).filter((a) => a.regla === 'preguntas').map((a) => a.texto)

describe('el control', () => {
  it('avisa de lo que no está, lo que sobra, lo que no se entiende y lo nombrado sin mostrar, y de nada más', async () => {
    const r = await avisos()
    expect(r).toHaveLength(8)
    for (const x of [
      /^Q-1: cita la imagen `evidencia\/no\.png`, que no está/,
      /^Q-1: nombra el script «Nadie» y no sale su botón/,
      /^Q-3: «Muestra:» en la casilla 1 trae 5 cosas y se ven 4/,
      /^Q-3: «Muestra:» en la casilla 2 no se entiende.*con su carpeta/,
      /^Q-3: «Muestra:» en la casilla 3 nombra `nop\.md`, que no está en el proyecto/,
      /^Q-3: nombra `evidencia\/portada\.png` en el texto y no lo muestra/,
      /^Q-3: nombra el script `scripts\.md` › Cerrar todo en el texto y no lo muestra/,
    ])
      expect(r).toContainEqual(expect.stringMatching(x))
  })

  it('con el proyecto al día pide la línea en la que no la tiene; la de antes lo dice y no se marca', async () => {
    await escribir(
      'docs/README.md',
      `# Alfa\n\n**Framework:** ${NOVEDAD_MUESTRA.fecha} · ${NOVEDAD_MUESTRA.titulo}\n`,
    )
    const r = (await avisos()).filter((t) => t.includes('no dice qué muestra'))
    expect(r).toEqual([expect.stringMatching(/^Q-5: .*`Muestra: nada`.*`Muestra: como antes`/)])
    await escribir('docs/README.md', '# Alfa\n\n**Framework:** 2026-12-20 · Otra\n')
  })

  it('la novedad del framework se llama como la espera el control', async () => {
    const t = await readFile('recursos/plugins/iridium/skills/iridium/novedades.md', 'utf8')
    expect(t).toContain(`## ${NOVEDAD_MUESTRA.fecha} — ${NOVEDAD_MUESTRA.titulo}\n`)
  })
})

describe('leer la lista', () => {
  const tipos = (t: string) => leerCosas(t).map((c) => [c.tipo, c.nombre])
  it('lee cada clase de cosa, con su nombre o sin él, y tolera cómo se suele escribir', () => {
    expect(
      tipos(
        'Así: `a/b.png` · `diseno/pantallas/x.html` · [La mochila](plugin:modelos/mochila) (`a/m.png`) · La guía: https://a.com/b · `04-ux.md` › F-2 · sigue',
      ),
    ).toEqual([
      ['imagen', 'Así'],
      ['maqueta', ''],
      ['plugin', 'La mochila'],
      ['sitio', 'La guía'],
      ['documento', ''],
    ])
    expect(leerCosas('`04-ux.md` › Uno · dos')[0]?.cita).toBe('`04-ux.md` › Uno · dos')
    expect(tipos('antes evidencia/a.png · [Después](evidencia/b.png)')).toEqual([
      ['imagen', 'Antes'],
      ['imagen', 'Después'],
    ])
    expect(tipos('nada')).toEqual([])
    expect(tipos('Nada.')).toEqual([])
    expect(tipos('la foto nueva')).toEqual([['mal', '']])
    expect(tipos('`a/b.png` y otra')).toEqual([['mal', '']])
  })
})

describe('anotar_pregunta', () => {
  const proyecto = () => ({ numerar: async () => 'Q-90', frenteDeCopia: async () => null })
  const prueba = {
    titulo: 'Prueba la lista',
    tipo: 'prueba',
    contexto: 'x.',
    pasos: ['1. Abre', 'Cierra'],
    muestra: [{ que: 'scripts.md › Cerrar todo' }],
    casillas: [
      { texto: 'Anda', muestra: [{ nombre: 'Así tiene que quedar:', que: 'evidencia/lista.png' }] },
      'Sigue',
    ],
  }

  it('escribe la lista debajo de cada lugar, y «nada» si no hay', () => {
    const de = (a: Record<string, unknown>) => {
      const r = leerPregunta(a)
      if (!('ok' in r)) throw new Error(r.error)
      return lineasDePregunta('Q-9', r.ok, null).slice(1)
    }
    expect(de(prueba)).toEqual([
      '  Tipo: prueba',
      '  Contexto: x.',
      '  Muestra: `scripts.md` › Cerrar todo',
      '  1. Abre',
      '  2. Cierra',
      '  - [ ] Anda',
      '    Muestra: Así tiene que quedar: `evidencia/lista.png`',
      '  - [ ] Sigue',
    ])
    expect(de({ titulo: 'a', tipo: 'consulta', contexto: 'x' }).at(-1)).toBe('  Muestra: nada')
    expect(
      de({
        titulo: '¿Va el alcance?',
        tipo: 'decisión',
        decide: 'el alcance.',
        aprueba: { que: '02-definicion.md › Alcance' },
        contexto: 'x',
        opciones: [
          {
            texto: 'Sí',
            cambia: 'sigo',
            recomendada: 'alcanza',
            muestra: [
              { nombre: 'La mochila', que: 'plugin:modelos/la mochila', captura: 'evidencia/m1.png' },
            ],
          },
          { texto: 'No', cambia: 'espero' },
        ],
      }).slice(1),
    ).toEqual([
      '  Decide: el alcance.',
      '  Muestra: `02-definicion.md` › Alcance',
      '  Contexto: x',
      '  Opciones:',
      '  A) Sí (recomendada: alcanza) — sigo',
      '     Muestra: [La mochila](<plugin:modelos/la mochila>) (`evidencia/m1.png`)',
      '  B) No — espero',
    ])
  })

  it('contesta qué se va a ver', async () => {
    const r = await anotar(alfa, 'pregunta', prueba, proyecto())
    expect(r.texto).toMatch(
      /Se va a ver: arriba, `scripts\.md` › Cerrar todo \(script\); en la casilla 1, Así tiene que quedar \(imagen: evidencia\/lista\.png\)\./,
    )
    expect(r.ok).toBe(true)
    await escribir('docs/estado.md', ESTADO)
  })

  it('no la escribe si algo no está o no se entiende, y dice qué y qué sí se vería', async () => {
    const r = await anotar(
      alfa,
      'pregunta',
      { ...prueba, muestra: [{ que: 'evidencia/perdida.png' }] },
      proyecto(),
    )
    expect(r.ok).toBe(false)
    expect(r.texto).toMatch(
      /`evidencia\/perdida\.png`, que no está en el proyecto.*Lo demás se va a ver: en la casilla 1/,
    )
    expect(r.texto).not.toMatch(/arriba, evidencia/)
    expect(await readFile(join(alfa, 'docs/estado.md'), 'utf8')).toBe(ESTADO)
    const nop = await anotar(alfa, 'pregunta', { ...prueba, muestra: [{ que: 'nop.md' }] }, proyecto())
    expect(nop.ok).toBe(false)
    expect(nop.texto).toMatch(/`nop\.md`, que no está en el proyecto/)
    expect(nop.texto).not.toMatch(/Se va a ver: .*nop/)
    expect(await readFile(join(alfa, 'docs/estado.md'), 'utf8')).toBe(ESTADO)
    const mal = await anotar(alfa, 'pregunta', { ...prueba, muestra: [{ que: 'la foto' }] }, proyecto())
    expect(mal.texto).toMatch(/No se entiende.*«muestra» \(arriba\)/)
  })
})
