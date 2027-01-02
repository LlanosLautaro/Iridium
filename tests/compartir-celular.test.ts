// AN-I17 (frente Android, T-9): lo que comparte otra app, qué pasa con eso en cada destino (T-479) y el
// enlace con fotos que la PC no guardaría como enlace. Las pantallas se prueban en `e2e/compartir-movil.spec.ts` y en el teléfono emulado.
import { describe, expect, it } from 'vitest'
import {
  comoQueda,
  type Destino,
  MAXIMO_COMPARTIDO,
  MAXIMO_ESCRITO,
  MAXIMO_NOTA,
  preparar,
  proyectosParaEnviar,
  SIN_PROYECTO,
} from '../movil/src/compartido'
import { comoEnlace, comoIdea, leerAnotado } from '../src/compartido/anotado'
import { PedidoIdea, type ProyectoCelular } from '../src/compartido/celular'

describe('lo compartido desde otra app', () => {
  it('un texto con título: el título primero y el texto como nota', () => {
    const { texto, aviso } = preparar({ asunto: ' Ordenar  fotos ', texto: 'Por fecha.\r\nY por lugar.' })
    expect(texto).toBe('Ordenar fotos\nPor fecha.\nY por lugar.')
    expect(aviso).toBeNull()
    expect(leerAnotado(texto)).toEqual({
      tipo: 'idea',
      titulo: 'Ordenar fotos',
      nota: 'Por fecha.\nY por lugar.',
    })
  })
  it('no repite el título si ya es la primera línea, y no lo pierde si solo empieza igual', () => {
    expect(preparar({ asunto: 'Una receta', texto: 'Una receta\nCon pan' }).texto).toBe('Una receta\nCon pan')
    expect(preparar({ asunto: 'Una receta', texto: 'Una receta con pan' }).texto).toBe(
      'Una receta\nUna receta con pan',
    )
  })
  it('un enlace solo va sin título: la PC le pone el de la página', () => {
    expect(preparar({ asunto: 'La guía', texto: 'https://ejemplo.org/guia' }).texto).toBe(
      'https://ejemplo.org/guia',
    )
  })
  it('un trozo de página con su enlace guarda las dos cosas', () => {
    const { texto } = preparar({ asunto: 'La guía', texto: '"un trozo"\n https://ejemplo.org/guia' })
    expect(leerAnotado(texto)).toEqual({
      tipo: 'enlace',
      url: 'https://ejemplo.org/guia',
      descripcion: 'La guía\n"un trozo"',
    })
  })
  it('el rótulo de Chrome al compartir lo seleccionado no es un título', () => {
    expect(preparar({ asunto: 'Including link:', texto: '"un trozo"\n https://ejemplo.org' }).texto).toBe(
      '"un trozo"\n https://ejemplo.org',
    )
  })
  it('sin un enlace, un título que termina en dos puntos se conserva', () => {
    expect(preparar({ asunto: 'Compras:', texto: 'Leche y pan' }).texto).toBe('Compras:\nLeche y pan')
  })
  it('dice lo que no entró', () => {
    expect(preparar({ fotos: ['a'], demas: 3 }).aviso).toContain('hasta 5 fotos')
    expect(preparar({ texto: 'a'.repeat(30_000) })).toMatchObject({
      texto: 'a'.repeat(MAXIMO_COMPARTIDO),
      aviso: expect.stringContaining('muy largo'),
    })
    expect(preparar({}).aviso).toContain('no trae nada')
    expect(preparar({ fotos: ['a'] }).aviso).toBeNull()
  })
})

describe('un enlace con fotos es una idea que lo nombra', () => {
  it.each([
    ['https://www.ejemplo.org/a', 'Foto de ejemplo.org: https://www.ejemplo.org/a'],
    ['https://ejemplo.org/a para la portada', 'Foto de ejemplo.org: https://ejemplo.org/a para la portada'],
    ['La portada\nhttps://ejemplo.org/a\nasí', 'La portada\nEnlace: https://ejemplo.org/a\nasí'],
    ['<https://ejemplo.org/a>', 'Foto de ejemplo.org: <https://ejemplo.org/a>'],
  ])('%j', (antes, despues) => {
    expect(leerAnotado(antes)?.tipo).toBe('enlace')
    expect(comoIdea(antes)).toBe(despues)
    expect(leerAnotado(despues)?.tipo).toBe('idea')
  })
  it('lo que ya es una idea no cambia', () => {
    expect(comoIdea('ver https://ejemplo.org')).toBe('ver https://ejemplo.org')
    expect(comoIdea('')).toBe('')
  })
  it('lo más largo que se puede escribir entra en el pedido a la PC', () => {
    const url = `https://${'a'.repeat(60)}.org/`
    const texto = comoIdea(url + 'b'.repeat(MAXIMO_ESCRITO - url.length))
    expect(PedidoIdea.shape.texto.safeParse(texto).success).toBe(true)
  })
})

describe('una frase con una dirección, como enlace', () => {
  it.each([
    ['https://ejemplo.org/a', 'https://ejemplo.org/a'],
    ['Mira este video: https://ejemplo.org/v?x=1', 'https://ejemplo.org/v?x=1\nMira este video:'],
    ['Está en (https://ejemplo.org/a).', 'https://ejemplo.org/a\nEstá en ('],
    ['ver https://ejemplo.org/a_(b)', 'https://ejemplo.org/a_(b)\nver'],
  ])('%j', (antes, despues) => {
    expect(comoEnlace(antes)).toBe(despues)
    expect(leerAnotado(despues)?.tipo).toBe('enlace')
  })
  it('sin una sola dirección no se puede', () => {
    for (const t of ['', 'solo texto', 'https://a.org y https://b.org']) expect(comoEnlace(t)).toBeNull()
  })
})

const fila = (nombre: string, mas: Partial<ProyectoCelular> = {}): ProyectoCelular => ({
  id: nombre,
  nombre,
  inicial: nombre[0] ?? '',
  estado: null,
  detalle: null,
  preguntas: { sinResponder: 0, frenan: 0 },
  archivado: false,
  avanza: null,
  ...mas,
})

describe('a dónde va lo compartido y cómo queda (T-479)', () => {
  const [sueltas, enlaces] = SIN_PROYECTO as [Destino, Destino]
  const alfa: Destino = { id: 'Alfa', nombre: 'Alfa', proyecto: fila('Alfa') }
  const url = 'https://ejemplo.org/guia'
  const queda = (d: Destino, texto: string, fotos = 0, nota = '') => comoQueda(d, { texto, nota, fotos })

  it('un enlace: por revisar en un proyecto y en Enlaces, una idea entre las sueltas', () => {
    expect(queda(alfa, url)).toEqual({ como: 'enlace', texto: url })
    expect(queda(enlaces, url)).toEqual({ como: 'enlace', texto: url })
    expect(queda(sueltas, url)).toEqual({ como: 'idea', texto: `Enlace de ejemplo.org: ${url}` })
  })
  it('un texto y una foto son ideas, y Enlaces dice por qué no los recibe', () => {
    for (const d of [alfa, sueltas]) {
      expect(queda(d, 'Leche y pan')).toEqual({ como: 'idea', texto: 'Leche y pan' })
      expect(queda(d, '', 1)).toEqual({ como: 'idea', texto: '' })
      expect(queda(d, url, 1)).toEqual({ como: 'idea', texto: `Foto de ejemplo.org: ${url}` })
    }
    expect(queda(enlaces, 'Leche y pan')).toEqual({ como: null, porQue: 'Solo para enlaces' })
    expect(queda(enlaces, '', 1)).toEqual({ como: null, porQue: 'Solo para enlaces, sin fotos' })
    expect(queda(enlaces, `${url} ${url}`)).toEqual({ como: null, porQue: 'Solo para un enlace por vez' })
  })
  it('la nota va con lo compartido, y lo dicho es lo que va a entender la PC', () => {
    expect(queda(enlaces, url, 0, ' Para la portada ')).toEqual({
      como: 'enlace',
      texto: `${url}\nPara la portada`,
    })
    expect(queda(alfa, 'Leche', 0, 'y pan')).toEqual({ como: 'idea', texto: 'Leche\ny pan' })
    expect(queda(alfa, '', 2, 'El cuaderno')).toEqual({ como: 'idea', texto: 'El cuaderno' })
    for (const d of [alfa, sueltas, enlaces])
      for (const t of [url, `mira ${url}`, `hola\n${url}`, 'hola']) {
        const q = queda(d, t, 0, 'una nota')
        if (q.como) expect(leerAnotado(q.texto)?.tipo).toBe(q.como)
      }
  })
  it('un proyecto sin el framework no se puede elegir', () => {
    expect(queda({ ...alfa, proyecto: fila('Alfa', { sinIdeas: true }) }, url)).toMatchObject({ como: null })
  })
  it('lo más largo con su nota entra en el pedido a la PC', () => {
    const q = queda(sueltas, url.padEnd(MAXIMO_COMPARTIDO, 'b'), 0, 'n'.repeat(MAXIMO_NOTA))
    expect(q.como).toBe('idea')
    expect(PedidoIdea.shape.texto.safeParse(q.como && q.texto).success).toBe(true)
  })
  it('los últimos usados van primero; el resto, como en la PC, y sin los archivados', () => {
    const todos = ['A', 'B', 'C', 'D'].map((n) => fila(n, { archivado: n === 'B' }))
    expect(proyectosParaEnviar(todos, ['D', 'sueltas', 'C', 'B']).map((d) => d.id)).toEqual(['D', 'C', 'A'])
    expect(proyectosParaEnviar(todos, []).map((d) => d.id)).toEqual(['A', 'C', 'D'])
  })
})
