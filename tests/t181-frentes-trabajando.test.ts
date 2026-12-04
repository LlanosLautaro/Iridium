// T-181 (R-147, En paralelo, PA-I6): en Frentes, la fila de cada frente donde trabaja una IA lleva la ruedita de
// Trabajando de las pestañas. La ficha de la sesión dice en qué frente trabaja: el del paso del avance solo al empezar y
// después el del último documento de un frente que tocó; una copia en paralelo es de su frente.
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { CambioConversacion, CopiaParalelo, FichaSesion } from '../src/compartido/puente'
import { Conversaciones } from '../src/main/app/conversacion'
import { leerPreguntasAbiertas } from '../src/main/app/proyectos'
import { frenteDeObjeto } from '../src/main/core/paralelo'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import { crearMotorFalso } from '../src/main/motor/motor'
import { frentesTrabajando } from '../src/renderer/secciones/proyecto/frentes'

describe('el frente de lo que tocó una herramienta', () => {
  it('lee la carpeta de docs/modulos en una ruta o un comando, con cualquier barra', () => {
    expect(frenteDeObjeto('docs/modulos/galeria/estado.md')).toBe('galeria')
    expect(frenteDeObjeto('D:\\P\\Alfa\\docs\\modulos\\avisos\\diseno-tecnico.md')).toBe('avisos')
    expect(frenteDeObjeto('sed -n 1,80p docs/modulos/paralelo/estado.md')).toBe('paralelo')
    // Con dos, el último: el que va a editar.
    expect(frenteDeObjeto('diff docs/modulos/a/x.md docs/modulos/b/x.md')).toBe('b')
  })

  it('lo que no es de un frente no dice ninguno', () => {
    expect(frenteDeObjeto(null)).toBeNull()
    expect(frenteDeObjeto('docs/estado.md')).toBeNull()
    expect(frenteDeObjeto('src/modulos/galeria/index.ts')).toBeNull()
    expect(frenteDeObjeto('pnpm test')).toBeNull()
    // La carpeta de los frentes sola no es un frente.
    expect(frenteDeObjeto('ls docs/modulos/')).toBeNull()
  })
})

describe('los frentes con una IA trabajando', () => {
  const misma = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()
  const ficha = (ruta: string, estado: FichaSesion['estado'], frente?: string): FichaSesion => ({
    ruta,
    estado,
    preguntas: [],
    motivo: null,
    ...(frente ? { frente } : {}),
  })
  const copia = (frente: string, carpeta: string): CopiaParalelo =>
    ({
      frente,
      nombre: frente,
      carpeta,
      trabajando: false,
      falta: false,
      base: 'main',
      juntado: null,
    }) as CopiaParalelo

  it('el chat del proyecto por su frente y la copia por el suyo; lo que no trabaja, no', () => {
    const fichas = [
      ficha('C:\\P\\Alfa', 'trabajando', 'avisos'),
      ficha('C:\\Datos\\copias\\alfa-galeria', 'trabajando', 'otro'),
      ficha('C:\\P\\Beta', 'trabajando', 'notas'),
    ]
    const copias = [copia('galeria', 'C:\\Datos\\copias\\alfa-galeria')]
    expect([...frentesTrabajando('c:\\p\\alfa', fichas, copias, misma)].sort()).toEqual(['avisos', 'galeria'])
  })

  it('una sesión terminada o sin frente no marca nada', () => {
    const fichas = [ficha('C:\\P\\Alfa', 'terminada', 'avisos'), ficha('C:\\P\\Alfa', 'trabajando')]
    const copias = [copia('galeria', 'C:\\Datos\\copias\\alfa-galeria')]
    expect(frentesTrabajando('C:\\P\\Alfa', fichas, copias, misma).size).toBe(0)
  })
})

describe('la ficha dice en qué frente trabaja', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-t181-'))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  })

  async function hasta(condicion: () => boolean, ms = 3_000): Promise<void> {
    const fin = Date.now() + ms
    while (!condicion()) {
      if (Date.now() > fin) throw new Error('No pasó a tiempo')
      await new Promise((r) => setTimeout(r, 5))
    }
  }

  async function armar() {
    const alfa = join(dir, 'Alfa')
    await mkdir(join(alfa, 'docs'), { recursive: true })
    await writeFile(join(alfa, 'docs', 'estado.md'), '# Estado\n\n## Preguntas abiertas\n(ninguna)\n')
    const cambios: CambioConversacion[] = []
    const c = new Conversaciones({
      motor: crearMotorFalso({ pasoMs: 20 }),
      registro: new ArchivoSesiones(join(dir, 'datos', 'sesiones.json')),
      preguntas: leerPreguntasAbiertas,
      alCambio: (x) => cambios.push(x),
    })
    const ficha = () => cambios.filter((x) => x.ruta === alfa).at(-1)?.ficha ?? null
    return { c, alfa, ficha, cambios }
  }

  it('el avance solo, desde que empieza, con el frente de su paso; al terminar, ya no', async () => {
    const { c, alfa, ficha } = await armar()
    await c.seguir(
      alfa,
      { nueva: true, texto: 'Avance solo: seguí…' },
      { arranque: 1, motivo: 'avance', paso: 'Ver las fotos', frente: 'galeria' },
    )
    expect(ficha()).toMatchObject({ estado: 'trabajando', frente: 'galeria' })
    await hasta(() => ficha()?.estado === 'terminada')
    expect(ficha()?.frente).toBeUndefined()
  })

  it('el chat del proyecto, cuando la IA toca el documento de un frente', async () => {
    const { c, alfa, ficha, cambios } = await armar()
    await c.seguir(alfa, { texto: 'Seguí con el frente avisos' })
    expect(ficha()).toMatchObject({ estado: 'trabajando' })
    expect(ficha()?.frente).toBeUndefined()
    await hasta(() => cambios.some((x) => x.ruta === alfa && x.ficha?.frente === 'avisos'))
    await hasta(() => ficha()?.estado === 'terminada')
    expect(ficha()?.frente).toBeUndefined()
  })

  it('sin tocar un frente no dice ninguno', async () => {
    const { c, alfa, ficha, cambios } = await armar()
    await c.seguir(alfa, { texto: 'Hacé algo' })
    await hasta(() => ficha()?.estado === 'terminada')
    expect(cambios.some((x) => x.ficha?.frente)).toBe(false)
  })
})
