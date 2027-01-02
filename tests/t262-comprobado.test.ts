// Lo comprobado por el evaluador aparte (T-262, D-341): una prueba cita en `Comprobado:` el informe de otra IA que
// recorrió la app con los criterios; Iridium lo lee (la tarjeta ya no lo muestra, D-356) y el control marca el
// informe o las capturas que faltan y un criterio que no anda sin su porqué.
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Pendientes } from '../src/main/app/pendientes'
import { leerPregunta, lineasDePregunta } from '../src/main/core/anotar'
import { avisosDeInforme, informeCitado, leerGasto, leerInforme } from '../src/main/core/comprobado'
import { reglaEvidencia, reglaPreguntas } from '../src/main/core/control/preguntas'
import type { ArchivosControl } from '../src/main/core/control/tipos'
import { partesDelContexto } from '../src/main/core/responder'
import { ArchivoBorradores } from '../src/main/infra/borradores'

const INFORME = `# Comprobado — PR-I4 · Lo comprobado en la Bandeja
**Quién:** otra IA (un subagente de Claude que no hizo el trabajo)
**Fecha:** 2026-12-13
**Cómo:** \`pnpm e2e tests/e2e/t262-comprobado.spec.ts\`, con el motor falso
**Gasto:** 52 mil tokens en 9 min · 18.000 tokens en 3,5 min (segunda vuelta)

- [x] La tarjeta muestra lo comprobado — \`evidencia/PR-I4/tarjeta.png\`
- [x] La captura se agranda — \`evidencia/PR-I4/grande.png\` y \`docs/evidencia/PR-I4/pie.png\`
- [ ] El informe se abre en Docs — falla: abre Docs vacío
- [-] Se entiende sin explicación — necesita tu ojo: va en la prueba
`

describe('el informe (core/comprobado)', () => {
  it('lee quién, la fecha, cómo y cada criterio con su estado, su nota y sus capturas', () => {
    const inf = leerInforme(INFORME)
    expect(inf.titulo).toBe('Comprobado — PR-I4 · Lo comprobado en la Bandeja')
    expect(inf.otraIa).toBe(true)
    expect(inf.fecha).toBe('2026-12-13')
    expect(inf.como).toContain('pnpm e2e')
    expect(
      inf.criterios.map(({ estado, texto, nota, capturas }) => ({
        estado,
        texto,
        nota,
        capturas,
      })),
    ).toEqual([
      {
        estado: 'anda',
        texto: 'La tarjeta muestra lo comprobado',
        nota: '',
        capturas: ['evidencia/PR-I4/tarjeta.png'],
      },
      {
        estado: 'anda',
        texto: 'La captura se agranda',
        nota: '',
        capturas: ['evidencia/PR-I4/grande.png', 'evidencia/PR-I4/pie.png'],
      },
      {
        estado: 'falla',
        texto: 'El informe se abre en Docs',
        nota: 'falla: abre Docs vacío',
        capturas: [],
      },
      {
        estado: 'no',
        texto: 'Se entiende sin explicación',
        nota: 'necesita tu ojo: va en la prueba',
        capturas: [],
      },
    ])
  })

  it('el gasto de cada pasada: tokens y minutos, sumados; «sin medir» con su porqué', () => {
    const g = leerInforme(INFORME).gasto
    expect(g?.pasadas).toEqual([
      { tokens: 52000, minutos: 9 },
      { tokens: 18000, minutos: 3.5 },
    ])
    expect([g?.tokens, g?.minutos, g?.sinMedir]).toEqual([70000, 12.5, false])
    expect(leerGasto('1,2 millones de tokens en 20 minutos')?.tokens).toBe(1_200_000)
    expect(leerGasto('64512 tokens en 7 min; 9 mil tokens en 1 min')?.tokens).toBe(73512)
    expect(leerGasto('sin medir (Codex no lo dice)')).toMatchObject({
      sinMedir: true,
      pasadas: [],
    })
    expect(leerGasto('mucho')).toBeNull()
    expect(leerGasto('52 mil tokens en 9 min · un rato')).toBeNull()
    expect(leerGasto('')).toBeNull()
  })

  it('«la misma IA» se dice tal cual: no cuenta como otra', () => {
    expect(leerInforme('**Quién:** la misma IA (Codex no pudo abrir otra)\n- [x] Algo').otraIa).toBe(false)
    expect(leerInforme('- [x] Algo').otraIa).toBe(false)
  })

  it('la ruta del informe en la línea Comprobado:, con o sin docs/ y comillas', () => {
    expect(informeCitado('`evidencia/PR-I4.md`')).toBe('evidencia/PR-I4.md')
    expect(informeCitado('docs/evidencia/PR-I4.md, con 3 capturas')).toBe('evidencia/PR-I4.md')
    expect(informeCitado('otra IA lo comprobó')).toBeNull()
  })

  it('el control del informe: quién, criterios, el porqué de lo que no anda y las capturas que existen', () => {
    const hay = new Set(['evidencia/PR-I4/tarjeta.png', 'evidencia/PR-I4/grande.png'])
    expect(avisosDeInforme(INFORME, (r) => hay.has(r)).map((a) => [a.linea, a.texto])).toEqual([
      [8, 'la captura `evidencia/PR-I4/pie.png` no está en `docs/evidencia/`: corrige la ruta o sácala'],
    ])
    const mal = avisosDeInforme('# Comprobado\n- [ ] Falla sin decir qué\n- [-] Sin comprobar', () => true)
    expect(mal.map((a) => a.texto)).toEqual([
      expect.stringContaining('falta «**Quién:**»'),
      expect.stringContaining('falta «**Gasto:**»'),
      expect.stringContaining('un criterio que falla dice qué pasó'),
      expect.stringContaining('un criterio sin comprobar dice por qué'),
    ])
    expect(avisosDeInforme('**Quién:** otra IA\n**Gasto:** sin medir', () => true)[0]?.texto).toContain(
      'no tiene criterios',
    )
    expect(
      avisosDeInforme('**Quién:** otra IA\n**Gasto:** mucho\n- [x] Algo', () => true).map((a) => a.texto),
    ).toEqual([expect.stringContaining('«**Gasto:** mucho» no se entiende')])
  })
})

// T-446 (D-480): lo que falló y se cerró sin una segunda vuelta del evaluador.
describe('un criterio arreglado sin segunda vuelta', () => {
  const informe = (...criterios: string[]) =>
    `**Quién:** otra IA\n**Gasto:** 52 mil tokens en 9 min\n${criterios.map((c) => `- ${c}`).join('\n')}`
  const avisos = (...criterios: string[]) =>
    avisosDeInforme(informe(...criterios), () => true).map((a) => [a.linea, a.texto])
  const falta = expect.stringContaining('nombra la prueba automática que lo cubre')

  it('con su prueba pasa, y se lee qué fallaba y cuál es', () => {
    const c =
      '[x] El informe se abre — arreglado: abría vacío; lo cubre `tests/informe.test.ts` › «abre el informe», `evidencia/I-1/abre.png`'
    expect(avisos(c)).toEqual([])
    const leido = leerInforme(informe(c)).criterios[0]
    expect(leido?.estado).toBe('anda')
    expect(leido?.capturas).toEqual(['evidencia/I-1/abre.png'])
    expect(leido?.arreglo).toMatchObject({
      sinCodigo: false,
      prueba: 'tests/informe.test.ts',
    })
    expect(leido?.arreglo?.que).toContain('abría vacío')
    // Con la captura adelante, y la prueba de un motor de juego, que no es un archivo.
    expect(
      leerInforme(
        informe('[x] Suena — `evidencia/I-1/a.png` — arreglado: no sonaba; la cubre `Juego.Sonido.Puerta`'),
      ).criterios[0]?.arreglo?.prueba,
    ).toBe('Juego.Sonido.Puerta')
  })

  it('sin la prueba, lo marca', () => {
    expect(avisos('[x] Anda', '[x] Se abre — arreglado: abría vacío')).toEqual([[4, falta]])
    expect(avisos('[x] Se abre — arreglado, ahora abre `docs/estado.md`')).toEqual([[3, falta]])
    expect(avisos('[x] Se abre — `evidencia/I-1/a.png`. Arreglado: lo cubre una prueba')).toEqual([
      [3, falta],
    ])
  })

  it('nombrar una vuelta no lo salva si es esta forma', () => {
    expect(avisos('[x] Se abre — arreglado: abría vacío en la primera vuelta')).toEqual([[3, falta]])
    expect(avisos('[x] Se abre — arreglado sin segunda vuelta: abría vacío')).toEqual([[3, falta]])
  })

  it('lo que no toca código no la lleva, pero dice qué fallaba', () => {
    expect(avisos('[x] La guía dice los pasos — arreglado sin código: faltaba el tercero; releído')).toEqual(
      [],
    )
    expect(avisos('[x] La guía dice los pasos — arreglado sin código')).toEqual([
      [3, expect.stringContaining('dice qué fallaba')],
    ])
  })

  it('uno con dos vueltas, como los de antes, sigue pasando', () => {
    const dos = [
      '[x] El botón está en verde — arreglado y comprobado en la segunda vuelta; en la primera fallaba',
      '[x] La línea se pliega — Primera vuelta: aparecía una barra. Segunda vuelta: arreglado, no hay barra',
      '[x] La lista dice lo mismo — arreglado después de la segunda vuelta: lo comprobó la prueba automática',
      '[x] El enlace roto no se toca — se ve igual que uno que anda. Arreglado después: se ve como texto',
    ]
    expect(avisos(...dos)).toEqual([])
    expect(leerInforme(informe(...dos)).criterios.map((c) => c.arreglo)).toEqual([null, null, null, null])
  })

  it('los informes que ya hay en docs/evidencia/ no dan ningún aviso por esto', async () => {
    const dir = join(import.meta.dirname, '..', 'docs', 'evidencia')
    const informes = (await readdir(dir)).filter((a) => a.endsWith('.md'))
    expect(informes.length).toBeGreaterThan(100)
    for (const a of informes)
      expect(
        avisosDeInforme(await readFile(join(dir, a), 'utf8'), () => true, false).filter((x) =>
          x.texto.includes('un criterio arreglado'),
        ),
        a,
      ).toEqual([])
  })
})

const ESTADO = `# Estado

## Preguntas abiertas
- **Q-1 — Probá lo comprobado**
  Tipo: prueba
  Contexto: con la próxima versión.
  Comprobado: \`evidencia/PR-I4.md\`
  - [ ] Se entiende sin explicación
- **Q-2 — Probá otra cosa**
  Tipo: prueba
  Contexto: sin informe.
  Comprobado: \`evidencia/borrado.md\`
  - [ ] Algo
- **Q-3 — Probá sin evaluador**
  Tipo: prueba
  Contexto: como antes.
  - [ ] Algo

## Próximo paso
Seguir.
`

describe('la línea Comprobado: de la pregunta', () => {
  it('no es parte del contexto ni una casilla', () => {
    const p = partesDelContexto(
      'Tipo: prueba\nContexto: con la próxima versión.\nComprobado: `evidencia/PR-I4.md`\n- [ ] Algo',
    )
    expect(p).toEqual({
      texto: 'con la próxima versión.',
      puntos: ['Algo'],
      decide: '',
      comprobado: '`evidencia/PR-I4.md`',
    })
  })

  it('el control marca el informe que no está (y uno que no dice cuál)', () => {
    const a: ArchivosControl = {
      estados: [
        {
          ruta: 'docs/estado.md',
          texto: ESTADO.replace('como antes.', 'como antes.\n  Comprobado: otra IA'),
        },
      ],
      trabajo: null,
      respuestas: new Map(),
      documentos: [{ ruta: 'docs/evidencia/PR-I4.md', texto: INFORME }],
      frentes: [],
    }
    const avisos = reglaPreguntas(a).filter((x) => x.texto.includes('Comprobado'))
    expect(avisos.map((x) => x.texto)).toEqual([
      'Q-2: «Comprobado:» cita `evidencia/borrado.md`, que no está en `docs/`: corrige la ruta o escribe el informe',
      'Q-3: «Comprobado:» cita el informe del evaluador entre comillas invertidas: `evidencia/<iteración>.md`',
    ])
  })

  it('reglaEvidencia mira solo los informes de docs/evidencia/, con sus capturas', () => {
    const a: ArchivosControl = {
      estados: [],
      trabajo: null,
      respuestas: new Map(),
      documentos: [
        { ruta: 'docs/evidencia/PR-I4.md', texto: INFORME },
        { ruta: 'docs/otro.md', texto: '- [ ] cualquier cosa' },
      ],
      frentes: [],
      evidencia: new Set(['evidencia/PR-I4.md', 'evidencia/PR-I4/tarjeta.png', 'evidencia/PR-I4/grande.png']),
    }
    expect(reglaEvidencia(a).map((x) => [x.archivo, x.linea, x.regla])).toEqual([
      ['docs/evidencia/PR-I4.md', 8, 'evidencia'],
    ])
  })

  it('el gasto que falta lo pide solo el proyecto al día con su novedad; uno que no se entiende, siempre', () => {
    const sinGasto = '**Quién:** otra IA\n- [x] Algo'
    const avisos = (readme: string | null, informe: string) =>
      reglaEvidencia({
        estados: [],
        trabajo: null,
        respuestas: new Map(),
        documentos: [
          ...(readme ? [{ ruta: 'docs/README.md', texto: readme }] : []),
          { ruta: 'docs/evidencia/I-1.md', texto: informe },
        ],
        frentes: [],
        evidencia: new Set(['evidencia/I-1.md']),
      }).map((x) => x.texto)
    const alDia = '**Framework:** 2026-12-13 · El informe del evaluador anota cuánto gastó'
    expect(avisos(alDia, sinGasto)).toEqual([expect.stringContaining('falta «**Gasto:**»')])
    expect(avisos('**Framework:** 2026-12-14 · Otra', sinGasto)).toHaveLength(1)
    expect(
      avisos('**Framework:** 2026-12-11 · Los dibujos en texto tienen el marco parejo', sinGasto),
    ).toEqual([])
    expect(avisos(null, sinGasto)).toEqual([])
    expect(avisos(null, `${sinGasto}\n**Gasto:** mucho`)).toEqual([expect.stringContaining('no se entiende')])
    expect(avisos(alDia, `${sinGasto}\n**Gasto:** sin medir (Codex no lo dice)`)).toEqual([])
  })

  it('anotar_pregunta escribe la línea después del contexto; una ruta que no es .md, no', () => {
    const leida = leerPregunta({
      titulo: 'Probá lo comprobado',
      tipo: 'prueba',
      contexto: 'con la próxima versión.',
      comprobado: 'docs/evidencia/PR-I4.md',
      casillas: ['Se entiende sin explicación'],
    })
    if (!('ok' in leida)) throw new Error(leida.error)
    expect(lineasDePregunta('Q-9', leida.ok, null)).toEqual([
      '- **Q-9 — Probá lo comprobado**',
      '  Tipo: prueba',
      '  Contexto: con la próxima versión.',
      '  Muestra: nada',
      '  Comprobado: `evidencia/PR-I4.md`',
      '  - [ ] Se entiende sin explicación',
    ])
    expect(
      leerPregunta({
        titulo: 'X',
        tipo: 'prueba',
        contexto: 'c',
        comprobado: 'evidencia/PR-I4/',
        casillas: ['a'],
      }),
    ).toHaveProperty('error')
  })
})

let carpeta: string
let datos: string

async function escribir(ruta: string, texto: string | Buffer) {
  await mkdir(join(carpeta, ruta, '..'), { recursive: true })
  await writeFile(join(carpeta, ruta), texto)
}

// Un PNG de 1×1.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)

beforeEach(async () => {
  carpeta = await mkdtemp(join(tmpdir(), 'iridium-comprobado-'))
  datos = await mkdtemp(join(tmpdir(), 'iridium-comprobado-datos-'))
  await escribir('docs/estado.md', ESTADO)
  await escribir('docs/evidencia/PR-I4.md', INFORME)
  await escribir('docs/evidencia/PR-I4/tarjeta.png', PNG)
  await escribir('docs/evidencia/PR-I4/grande.png', PNG)
})

afterEach(async () => {
  await rm(carpeta, { recursive: true, force: true })
  await rm(datos, { recursive: true, force: true })
})

// D-356 (T-277): la tarjeta no muestra el informe; la pregunta queda con las casillas del usuario.
describe('lo comprobado no va a la tarjeta (D-356)', () => {
  it('la prueba con Comprobado: trae solo sus casillas, sin el informe ni sus capturas', async () => {
    const p = new Pendientes(new ArchivoBorradores(join(datos, 'borradores.json')), () => 1000)
    const r = await p.proyecto(carpeta)
    if (r.tipo !== 'ok') throw new Error(r.mensaje)
    const q1 = r.pendientes.find((x) => x.codigo === 'Q-1')
    expect(q1?.puntos).toEqual(['Se entiende sin explicación'])
    expect(q1).not.toHaveProperty('comprobado')
    expect(q1?.contextoHtml).not.toContain('Comprobado')
    expect(JSON.stringify(q1)).not.toContain('data:image')
  })
})
