// AN-I17 (frente Android, T-9): lo que comparte otra app, vuelto lo escrito en Anotar, y el enlace con fotos que la PC
// no guardaría como enlace. Las pantallas se prueban en `e2e/compartir-movil.spec.ts` y en el teléfono emulado.
import { describe, expect, it } from 'vitest'
import { MAXIMO_ESCRITO, preparar } from '../movil/src/compartido'
import { comoIdea, leerAnotado } from '../src/compartido/anotado'
import { PedidoIdea } from '../src/compartido/celular'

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
      texto: 'a'.repeat(MAXIMO_ESCRITO),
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
