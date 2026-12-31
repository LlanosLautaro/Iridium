// Arma `src/main/core/palabras-comunes.ts`, las palabras de todos los días con las que el repaso de privacidad distingue
// «mi faro» del nombre de un proyecto (T-412). Se corre solo para cambiar los diccionarios. Las palabras salen de los de
// Hunspell para español e inglés (`npm pack dictionary-es dictionary-en`, su `index.dic`): sin los nombres propios.
// Uso: node --experimental-strip-types tools/armar-palabras.ts <es.dic> <en.dic>
import { readFileSync, writeFileSync } from 'node:fs'
import { brotliCompressSync, constants } from 'node:zlib'

const palabras = new Set<string>()
for (const archivo of process.argv.slice(2))
  for (const linea of readFileSync(archivo, 'utf8').split(/\r?\n/).slice(1)) {
    const palabra = linea.split(/[/\s]/)[0] ?? ''
    // En minúsculas, o una sigla entera («PC»); «Cloud» con mayúscula sola es un nombre propio.
    if (
      /^\p{L}{2,}$/u.test(palabra) &&
      (palabra === palabra.toLowerCase() || palabra === palabra.toUpperCase())
    )
      palabras.add(palabra.toLowerCase())
  }
const lista = [...palabras].sort().join('\n')
const datos = brotliCompressSync(lista, {
  params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: 24 },
}).toString('base64')
writeFileSync(
  'src/main/core/palabras-comunes.ts',
  `// Las palabras de todos los días, en español y en inglés (${palabras.size}), para el repaso de privacidad (T-412): un
// proyecto que se llama como una de ellas solo cuenta escrito como nombre (\`repaso.ts\`). Lo arma
// \`tools/armar-palabras.ts\`; no se edita a mano. Van comprimidas para que pesen poco.
// Salen de los diccionarios de Hunspell: español, de Santiago Bosio y colaboradores (RLA-ES), usado bajo la MPL 1.1
// (también GPL 3 o LGPL 3); inglés, de SCOWL, © 2000-2020 Kevin Atkinson, con permiso de uso y copia libres.
import { brotliDecompressSync } from 'node:zlib'

const DATOS =
  '${datos}'

let palabras: ReadonlySet<string> | null = null

/** Si está en el diccionario, sin mirar mayúsculas y también en plural («notas», «canciones»). */
export function esDeDiccionario(palabra: string): boolean {
  palabras ??= new Set(brotliDecompressSync(Buffer.from(DATOS, 'base64')).toString('utf8').split('\\n'))
  const p = palabra.toLowerCase()
  return [p, p.replace(/s$/, ''), p.replace(/es$/, '')].some((x) => x.length > 1 && palabras?.has(x))
}
`,
)
console.log(`${palabras.size} palabras, ${Math.round(datos.length / 1024)} KB`)
