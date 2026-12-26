// Prueba real de PA-I20 contra Claude Code, con Haiku y una carpeta descartable: que resumir y contarle después ande con
// la IA de verdad, y que la conversación nueva sepa lo último que se habló. El tamaño y la hora se le mienten a la regla.
// Con `frente`, lo mismo con la de un frente al recibir la carpeta (PA-I26).
// Gasta un poco de uso. Uso: npx jiti tools/probar-donde-sigue.ts <carpeta vacía fuera de este repo> [frente]
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { CambioConversacion, Entrada } from '../src/compartido/puente'
import { Conversaciones } from '../src/main/app/conversacion'
import { dejar, type Encargo, SIN_ENCARGOS } from '../src/main/core/encargos'
import { leerBorrador, mensajeDeEncargo, mensajeDeParte } from '../src/main/core/encargos-textos'
import { ArchivoSesiones } from '../src/main/infra/sesiones'
import type { Motor } from '../src/main/motor/motor'
import { crearMotorSdk } from '../src/main/motor/sdk'

const carpeta = process.argv[2] ?? ''
if (!carpeta) throw new Error('Falta la carpeta del proyecto de prueba')
await mkdir(join(carpeta, 'docs'), { recursive: true })
await writeFile(join(carpeta, 'docs', 'estado.md'), '# Estado\n\n## Próximo paso\nNada por ahora.\n')

const DESPIERTA =
  'Iridium te despierta: terminó «La pistola».\nEste mensaje no lo escribió el usuario. Sin usar herramientas, di en una ' +
  'línea qué color te pidió el usuario para la pistola y qué encargos hay en marcha.'
const real = crearMotorSdk({ modelo: 'haiku' })
let usados = 0
let adelanto = 0
const motor: Motor = {
  ...real,
  abrir: (o, alEvento) =>
    real.abrir(o, (e) => alEvento(e.tipo === 'contexto' ? { ...e, contexto: { ...e.contexto, usados } } : e)),
}
const t0 = Date.now()
const armar = () =>
  new Conversaciones({
    motor,
    registro: new ArchivoSesiones(join(carpeta, 'sesiones.json')),
    preguntas: async () => [],
    alCambio: (c: CambioConversacion) => {
      for (const e of c.entradas) console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ver(e))
    },
    novedades: async () => ({ texto: '- E-1 «La pistola» (armas) terminó', dicho: async () => {} }),
    enMarcha: async () => '- E-2 «El arco» (armas): trabajando.',
    nombreDelModelo: () => 'Haiku',
    ahora: () => Date.now() + adelanto,
  })
const ver = (e: Entrada) =>
  e.tipo === 'ia' ? `ia: ${e.html.trim()}` : 'texto' in e ? `${e.tipo}: ${e.texto}` : e.tipo
const c = armar()
const decir = async (texto: string, despierta = false, encargo?: string) => {
  await c.seguir(
    carpeta,
    { texto },
    despierta ? { despierta: true } : encargo ? { motivo: 'avance', encargo, entrePartes: true } : {},
  )
  while (c.ocupadaEn(carpeta)) await new Promise((r) => setTimeout(r, 100))
  await new Promise((r) => setTimeout(r, 1500))
}
if (process.argv[3] === 'frente') {
  const b = leerBorrador(
    {
      frente: 'armas',
      titulo: 'La pistola',
      lograr: 'Que `pistola.txt`, en tu copia y después en el proyecto, diga de qué color es: turquesa.',
      comprobar: 'Leer el archivo.',
      cambia: ['pistola.txt'],
    },
    'C:/Proyecto',
  )
  const r = dejar(SIN_ENCARGOS, b, Date.now())
  if (!r.ok) throw new Error(r.falta.join())
  const e = { ...r.datos.encargos[0], avisos: [{ por: 'turno', parte: true }] } as Encargo
  const entero = mensajeDeEncargo(e, { proyecto: e.proyecto })
  const pregunta =
    '\n\n(Es una prueba: sin usar herramientas, di en tres líneas qué te encargaron, qué dejaste hecho y qué haces ahora.)'
  console.log('== 1) El encargo ==')
  await decir(
    `${entero}\n\n(Es una prueba: sin usar herramientas, responde solo «Escribí pistola.txt en la copia, lo guardé en git y pedí la carpeta. Con verde no se leía».)`,
  )
  const primera = c.idDe(carpeta)
  for (const [que, tokens, pasan] of [
    ['2) Viva y pesada: la resume y le avisa', 250_000, 0],
    ['3) Vencida y pesada: otra conversación', 150_000, 60 * 60_000],
  ] as const) {
    console.log(`== ${que} ==`)
    // El tamaño de la que está abierta se sabe al terminar un turno.
    usados = tokens
    await decir('Responde solo «sigo».')
    adelanto += pasan
    await decir(`${mensajeDeParte(e, e.proyecto)}${pregunta}`, false, entero)
    console.log('la misma conversación:', c.idDe(carpeta) === primera)
  }
  process.exit(0)
}
console.log('== 1) Un pedido ==')
usados = 250_000
await decir('Quiero la pistola de color turquesa. Sin usar herramientas, responde solo «anotado».')
const primera = c.idDe(carpeta)
console.log('== 2) Viva y pesada: la resume y le cuenta ==')
usados = 150_000
await decir(DESPIERTA, true)
console.log('la misma conversación:', c.idDe(carpeta) === primera)
console.log('== 3) Vencida y pesada: otra conversación ==')
adelanto = 60 * 60_000
await decir(DESPIERTA, true)
console.log('otra conversación:', c.idDe(carpeta) !== primera)
console.log('== 4) Al reabrir ==')
for (const e of (await armar().abrir(carpeta)).entradas) console.log('  ', ver(e).slice(0, 160))
console.log((await c.lista(carpeta)).map((x) => x.titulo))
process.exit(0)
