// T-220: la app habla de «tú», sin voseo (D-110). Recorre los textos de la app (sin los comentarios) y las maquetas,
// y marca las formas de voseo más comunes: el presente («podés», «querés», «preferís»), los imperativos («probá»,
// «tocá», «seguí») y los imperativos con pronombre («pedile», «fijate», «tocalo»), y «vos».
// Si marca una palabra que no es voseo (un nombre, la IA que habla de sí en pasado: «Escribí index.html»),
// súmala a PALABRAS_BIEN o a LINEAS_BIEN con el motivo.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const RAIZ = join(__dirname, '..')

/** Dónde están los textos que ve quien usa Iridium: la app, el celular, la extensión y las maquetas. */
const CARPETAS = ['src', 'movil/src', 'extension/src', 'docs/diseno/pantallas']
const SUELTOS = ['movil/index.html', 'docs/diseno/piezas.html', 'docs/diseno/piezas.js']

/** Palabras terminadas en -ás, -és o -ís que no son voseo. */
const PALABRAS_BIEN = new Set([
  'más',
  'después',
  'atrás',
  'además',
  'demás',
  'jamás',
  'quizás',
  'través',
  'revés',
  'detrás',
  'estás',
  'estés',
  'inglés',
  'francés',
  'portugués',
  'japonés',
  'holandés',
  'interés',
  'cortés',
  'país',
  'anís',
  'compás',
  'ciprés',
])

/** Imperativos y otras formas del voseo que se usan en una app (las que ya aparecieron, y las de todos los días). */
const VOSEO = new Set(
  (
    'probá tocá seguí mirá usá dejá poné hacé decí pasá volvé cerrá corré leé escribí andá vení sacá agregá armá ' +
    'revisá arreglá terminá procesá marcá esperá preguntá anotá proponé nombrá renumerá dibujá guardá buscá editá ' +
    'respondé creá descartá borrá iniciá traé resolvé avisá pegá invitá arrastrá instalá escaneá emparejá publicá ' +
    'tachá recorré aplicá corregí arrancá apretá elegí contestá mandá copiá bajá subí activá apagá prendé cambiá ' +
    'sumá fijá abrí pedí contá llamá probalo tocalo fijate pedile pedime decime decile avisame avisale mandale ' +
    'mandalo mandala mandame contame contalo dejalo dejala ponelo ponele ponete hacela haceme cerralo cerralos ' +
    'sumalo pasalo pasame anotalo citala citalo leela leelos usala usalas usalo buscalo marcalo nombrala partilo ' +
    'preguntalo escribilo escribile escribime procesala procesalas resolvelos tenelas sacalo commitealo borrala ' +
    'quedate prendelo revisalo contestalas elegilo elegila recargala instalalas instalala corregilo corregila ' +
    'decidilo frenala bajala cambiala envialo separalo abrilo pegalo vos'
  ).split(' '),
)

/**
 * Líneas con una palabra de VOSEO que no lo es: el archivo y un trozo de la línea.
 * «Escribí …» en los pasos de la IA es ella misma en pasado; «abrí»/«escribí» en una idea de muestra, el usuario.
 */
const LINEAS_BIEN: [string, string][] = [
  ['docs/diseno/pantallas/demo-paso-5.html', 'Escribí la propuesta'],
  ['docs/diseno/pantallas/demo-paso-6.html', 'Escribí la propuesta'],
  ['docs/diseno/pantallas/demo-paso-7.html', 'Escribí index.html'],
  ['docs/diseno/pantallas/error-ia.html', 'Escribí pantallas/skill.html'],
  ['docs/diseno/piezas.js', 'Escribí tokens.css'],
  ['docs/diseno/pantallas/mascotas-crear.html', 'Escribí mascota.svg'],
  ['docs/diseno/pantallas/mascotas-crear-aviso.html', 'Escribí mascota.svg'],
  ['docs/diseno/pantallas/ideas.html', 'la última vez que abrí'],
  ['docs/diseno/pantallas/biblioteca-publicar.html', 'Pedí que lo corrija'],
  ['docs/diseno/pantallas/biblioteca-version-nueva.html', 'Pedí que las junte'],
  ['docs/diseno/pantallas/hilos.js', 'te digo cuáles abrí'],
  ['docs/diseno/pantallas/mapa-b.html', 'de si y escribí algo'],
  // Reconoce los mensajes de la Revisión que ya estaban en una conversación, escritos antes de T-220.
  ['src/compartido/mensaje-revision.ts', '(?:ciérralo|cerralo)'],
]

function archivos(): string[] {
  const lista: string[] = []
  const recorrer = (dir: string) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const ruta = join(dir, e.name)
      if (e.isDirectory()) recorrer(ruta)
      else if (/\.(tsx?|html|js|mjs)$/.test(e.name) && !e.name.endsWith('.d.ts')) lista.push(ruta)
    }
  }
  for (const c of CARPETAS) recorrer(join(RAIZ, c))
  for (const s of SUELTOS) if (statSync(join(RAIZ, s), { throwIfNoEntry: false })) lista.push(join(RAIZ, s))
  return lista
}

/** El texto sin comentarios, con las líneas en su lugar (los comentarios quedan en blanco). */
function sinComentarios(texto: string, html: boolean): string {
  const blanco = (m: string) => m.replace(/[^\n]/g, ' ')
  let t = texto.replace(/\r\n/g, '\n')
  if (html) t = t.replace(/<!--[\s\S]*?-->/g, blanco)
  t = t.replace(/\/\*[\s\S]*?\*\//g, blanco)
  // Un `//` al principio de la línea o después de un espacio (no el de «https://»).
  return t.replace(/(^|[\s;])\/\/[^\n]*/g, (m, antes: string) => antes + blanco(m.slice(antes.length)))
}

/** Las palabras de voseo de un texto ya sin comentarios: [línea, palabra, la línea]. */
function voseoEn(texto: string): [number, string, string][] {
  const halladas: [number, string, string][] = []
  texto.split('\n').forEach((linea, i) => {
    for (const m of linea.matchAll(/(?<![\p{L}\w$])\p{L}+(?![\p{L}\w$])/gu)) {
      const palabra = m[0]
      const minuscula = palabra.toLowerCase()
      // Nombres en código (camelCase o MAYÚSCULAS) no son texto.
      if (/\p{Lu}/u.test(palabra.slice(1))) continue
      const presente = /(?:ás|és|ís)$/.test(minuscula) && !PALABRAS_BIEN.has(minuscula)
      if (minuscula === 'vos' && /^\s*[=.[(]/.test(linea.slice((m.index ?? 0) + 3))) continue
      if (presente || VOSEO.has(minuscula)) halladas.push([i + 1, palabra, linea.trim()])
    }
  })
  return halladas
}

describe('los textos de la app hablan de tú (T-220, D-110)', () => {
  it('marca el voseo y deja pasar lo que no lo es', () => {
    const t = sinComentarios(
      [
        "const a = 'Probá de nuevo: si querés, tocalo.'",
        '// probá esto en un comentario',
        "const b = 'Prueba de nuevo: si quieres, tócalo. Más atrás, después.' // podés",
        '<p>Elegí el tema</p> <!-- seguí -->',
        'const vos = [] ; vos.push(1)',
        "const url = 'https://ejemplo.com/podés'",
        'const podesHacer = estásListo',
      ].join('\n'),
      true,
    )
    expect(voseoEn(t).map(([l, p]) => `${l}:${p}`)).toEqual([
      '1:Probá',
      '1:querés',
      '1:tocalo',
      '4:Elegí',
      '6:podés',
    ])
  })

  it('no queda voseo en la app, el celular, la extensión ni las maquetas', () => {
    const encontrado: string[] = []
    for (const ruta of archivos()) {
      const rel = relative(RAIZ, ruta).split('\\').join('/')
      const texto = sinComentarios(readFileSync(ruta, 'utf8'), rel.endsWith('.html'))
      for (const [linea, palabra, entera] of voseoEn(texto)) {
        if (LINEAS_BIEN.some(([archivo, trozo]) => archivo === rel && entera.includes(trozo))) continue
        encontrado.push(`${rel}:${linea} «${palabra}» — ${entera.slice(0, 120)}`)
      }
    }
    expect(encontrado, 'Pásalo a «tú» (D-110); si no es voseo, súmalo a PALABRAS_BIEN o LINEAS_BIEN').toEqual(
      [],
    )
  })
})
