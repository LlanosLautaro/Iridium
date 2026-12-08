// La IA falsa en el proyecto de la demo (frente Demo, D-264 › El motor grabado): con `IRIDIUM_MOTOR=falso` hace lo que
// pide la ficha Demo, así la prueba automática recorre la demo en vivo entera sin gastar. El primer turno deja la
// propuesta y dos preguntas sobre la idea; con las dos contestadas, el turno que sigue (Continuar) las procesa, arma la
// página según lo elegido y deja una prueba con tres casillas. Mira el proyecto, no el texto del mensaje: así anda
// igual con el primer mensaje que con Continuar. La versión grabada (`motor/grabado.ts`) tiene su propio guion, el de la corrida de Haiku.
import { existsSync } from 'node:fs'
import { appendFile, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const PREGUNTAS = (a: number, b: number) => [
  `- **Q-${a} — ¿Qué colores lleva la página?**`,
  '  Tipo: decisión · frena',
  '  Contexto: cambia el fondo y los títulos de toda la página.',
  '  Opciones: A) Cálidos, crema y marrón (recomendada: se sienten de panadería) · B) Claros, blanco y celeste',
  `- **Q-${b} — ¿Qué va primero?**`,
  '  Tipo: decisión · frena',
  '  Contexto: lo primero que se ve al abrir la página.',
  '  Opciones: A) Lo que venden, con sus precios (recomendada: es lo que más se busca) · B) La dirección y el horario',
]

const PRUEBA = (n: number) => [
  `- **Q-${n} — Prueba la página**`,
  '  Tipo: prueba',
  '  Contexto: abre index.html con doble clic. Fíjate:',
  '  - [ ] Se abre sin errores y se lee bien',
  '  - [ ] Están los productos con sus precios',
  '  - [ ] Los colores son los que elegiste',
]

const PAGINA = `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><title>Panadería</title></head>
<body><h1>Panadería</h1><p>Pan, facturas y tortas.</p></body>
</html>
`

/** El bloque de cada `Q-n` de «Preguntas abiertas»: su línea y las de dos espacios que le siguen. */
export function bloques(estado: string): { codigo: string; tipo: string; desde: number; hasta: number }[] {
  const lineas = estado.split('\n')
  const lista: { codigo: string; tipo: string; desde: number; hasta: number }[] = []
  for (let i = 0; i < lineas.length; i++) {
    const m = /^- \*\*(Q-\d+) —/.exec(lineas[i] ?? '')
    if (!m?.[1]) continue
    let fin = i + 1
    while (fin < lineas.length && (lineas[fin] ?? '').startsWith('  ')) fin++
    const tipo = /Tipo:\s*([^·\r]+)/.exec(lineas.slice(i, fin).join('\n'))?.[1]?.trim() ?? ''
    lista.push({ codigo: m[1], tipo, desde: i, hasta: fin })
  }
  return lista
}

export const numeroMayor = (texto: string) =>
  Math.max(0, ...[...texto.matchAll(/Q-(\d+)/g)].map((m) => Number(m[1])))

/** Agrega líneas al principio de «Preguntas abiertas», en lugar de «(ninguna)». */
export const sumarPreguntas = (estado: string, lineas: string[]) =>
  estado.replace(/(## Preguntas abiertas\r?\n)(\(ninguna\)\r?\n)?/, `$1${lineas.join('\n')}\n`)

export async function turnoDemoFalso(carpeta: string): Promise<void> {
  const ficha = await readFile(join(carpeta, '.proyecto.json'), 'utf8').catch(() => '')
  if (!/"demo"\s*:\s*true/.test(ficha)) return
  const ruta = join(carpeta, 'docs', 'estado.md')
  const estado = await readFile(ruta, 'utf8').catch(() => null)
  if (estado === null || existsSync(join(carpeta, 'index.html'))) return
  const decisiones = bloques(estado).filter((b) => /^decisi/i.test(b.tipo))
  const n = numeroMayor(estado)
  if (decisiones.length === 0) {
    const propuesta =
      'Propuesta: una página de un solo archivo para la panadería, con lo que venden y dónde están. Antes de armarla, dos preguntas.'
    const conPropuesta = estado.replace(/(## En qué estamos ahora\r?\n)[^\n]*\n/, `$1${propuesta}\n`)
    await writeFile(ruta, sumarPreguntas(conPropuesta, PREGUNTAS(n + 1, n + 2)))
    return
  }
  // Con Continuar: si están todas contestadas, las procesa, arma la página y deja la prueba.
  const respuesta = (c: string) => join(carpeta, 'docs', 'respuestas', `${c}.md`)
  if (!decisiones.every((d) => existsSync(respuesta(d.codigo)))) return
  const hoy = new Date().toISOString().slice(0, 10)
  for (const d of decisiones) await appendFile(respuesta(d.codigo), `\n> Procesada el ${hoy} → index.html\n`)
  const quitar = new Set(
    decisiones.flatMap((d) => Array.from({ length: d.hasta - d.desde }, (_, i) => d.desde + i)),
  )
  const sin = estado
    .split('\n')
    .filter((_, i) => !quitar.has(i))
    .join('\n')
  await writeFile(join(carpeta, 'index.html'), PAGINA)
  await writeFile(ruta, sumarPreguntas(sin, PRUEBA(n + 1)))
}
