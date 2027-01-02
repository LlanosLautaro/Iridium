// Lo que una pregunta manda a mirar se ve (T-352, R-228, R-234): las imágenes que cita por su ruta, en la tarjeta y en
// el celular; el control marca la que no está y la prueba que no muestra nada.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { acotar, escalaEntera } from '../src/compartido/zoom'
import { citadoCelular } from '../src/main/app/celular'
import { controlarProyecto } from '../src/main/app/control'
import { Documentos } from '../src/main/app/documentos'
import { Pendientes } from '../src/main/app/pendientes'
import { capturasCitadas, TOPE_CAPTURAS_CITADAS } from '../src/main/core/citado'
import { ArchivoBorradores } from '../src/main/infra/borradores'
import { ImagenesDeDocs } from '../src/main/infra/imagenes-docs'

let alfa: string
const escribir = async (ruta: string, texto: string) => {
  await mkdir(join(alfa, ruta, '..'), { recursive: true })
  await writeFile(join(alfa, ruta), texto)
}
const ESTADO = `# Estado

## Preguntas abiertas
- **Q-1 — ¿Va la curtida?**
  Tipo: decisión
  Decide: cuál va.
  Contexto: en \`research/capturas/curtidas.jpg\`; otra vez \`docs/research/capturas/curtidas.jpg\`, y \`research/capturas/no.jpg\`.
  Opciones:
  A) Sí (recomendada: se ve bien) — sigo
  B) No — la rehago
- **Q-2 — Mira la tarjeta**
  Tipo: prueba
  Contexto: con la próxima versión.
  Comprobado: \`evidencia/T-1.md\`
  - [ ] Se entiende
- **Q-3 — Deja tu foto**
  Tipo: tarea
  Contexto: en \`research/capturas/tuya.png\`.
  - [ ] La dejé
- **Q-4 — Mira muchas**
  Tipo: prueba
  Contexto: ${Array.from({ length: 8 }, (_, i) => `\`evidencia/T-1/c${i}.png\``).join(', ')}.
  Comprobado: \`evidencia/T-1.md\`
  - [ ] Se entienden

## Próximo paso
Seguir.
`
const README = (f: string) => `# Docs\n\n**Framework:** ${f}\n`

beforeAll(async () => {
  alfa = await mkdtemp(join(tmpdir(), 'iridium-t352-'))
  await escribir('docs/estado.md', ESTADO)
  await escribir('docs/research/capturas/curtidas.jpg', 'jpg')
  for (let i = 0; i < 8; i++) await escribir(`docs/evidencia/T-1/c${i}.png`, 'png')
  await escribir(
    'docs/evidencia/T-1.md',
    '# Comprobado — T-1 · Algo\n**Quién:** otra IA\n**Fecha:** 2026-12-26\n**Cómo:** así\n**Gasto:** 5 mil tokens en 1 min\n\n- [x] Anda — `evidencia/T-1/c0.png`\n',
  )
})
afterAll(() => rm(alfa, { recursive: true, force: true }))

const documentos = () => {
  const im = new ImagenesDeDocs()
  return new Documentos(
    (c) => im.de(c),
    (c) => im.mirar(c),
  )
}

describe('las imágenes que cita una pregunta', () => {
  it('se reconocen por su ruta con la carpeta; un nombre suelto, una maqueta o un sitio, no', () => {
    expect(
      capturasCitadas([
        '`a/b c.png`, docs/x.jpg y `a/b c.png`; `suelta.png`, `diseno/pantallas/x.html`, https://e.org/i.png',
      ]),
    ).toEqual(['a/b c.png', 'docs/x.jpg'])
  })
  it('van a la tarjeta y al celular una vez y con tope; la que no está lo dice (T-401)', async () => {
    const p = new Pendientes(new ArchivoBorradores(join(alfa, 'b.json')), () => 1, documentos())
    const r = await p.proyecto(alfa)
    if (r.tipo !== 'ok') throw new Error(r.mensaje)
    const q = (c: string) => r.pendientes.find((x) => x.codigo === c)
    expect(q('Q-1')?.citado.capturas).toEqual([
      {
        ruta: 'docs/research/capturas/curtidas.jpg',
        src: expect.stringMatching(/^imagen-doc:/),
        nombre: 'curtidas.jpg',
      },
      { ruta: 'research/capturas/no.jpg', src: null, nombre: 'no.jpg' },
    ])
    expect(q('Q-4')?.citado.capturas).toHaveLength(TOPE_CAPTURAS_CITADAS)
    const q1 = q('Q-1')
    expect(q1 && citadoCelular(q1, new Map())?.capturas).toEqual(['docs/research/capturas/curtidas.jpg'])
  })
})

describe('el control', () => {
  const avisos = async (framework: string) => {
    await escribir('docs/README.md', README(framework))
    return ((await controlarProyecto(alfa)) ?? []).map((a) => a.texto).filter((t) => /imagen|mirar/.test(t))
  }
  it('marca la imagen que no está, salvo en una tarea, y la prueba que no muestra sus capturas', async () => {
    const r = await avisos('2026-12-26 · Una prueba muestra lo que pide mirar')
    expect(r).toHaveLength(2)
    expect(r[0]).toMatch(/^Q-1: cita la imagen `research\/capturas\/no\.jpg`/)
    expect(r[1]).toMatch(/^Q-2: pide mirar algo y no lo muestra/)
  })
  it('antes de la novedad, solo la que no está', async () => {
    expect(await avisos('2026-12-20 · Otra')).toHaveLength(1)
  })
})

it('el zoom: entera entra en su lugar, y acercar tiene un tope (R-233)', () => {
  expect(escalaEntera({ ancho: 2000, alto: 1000 }, { ancho: 1000, alto: 900 })).toBe(0.5)
  expect(escalaEntera({ ancho: 10, alto: 10 }, { ancho: 1000, alto: 900 })).toBe(2)
  expect(acotar(0.4, 0.5)).toBeNull()
  expect(acotar(1, 0.5)).toBe(1)
  expect(acotar(50, 0.5)).toBe(8)
})
