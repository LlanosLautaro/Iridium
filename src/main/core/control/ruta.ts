// La ruta de cada frente (Mapa, MA-I1, D-145): que `## Ruta` sea una lista de casillas que el Mapa entiende, que nombre
// códigos que existen y que el frente en curso la tenga. Los frentes en operación o en pausa sin ruta no se avisan:
// la reciben la próxima vez que se trabaje en ellos (D-139). Además (D-174), que el trabajo cumplido no siga abierto:
// un `T-n` que la ruta solo nombra en pasos hechos, o el que originó un frente que ya está hecho. Y (D-200) que lo
// aprobado de un frente tenga lugar en su ruta: si no, la tarjeta del frente no lo cuenta y el avance solo no lo toma.
import type { Estado } from '../estados'
import { frenteDeEstado, leerFrentes, nombreDeModulo } from '../mapa'
import {
  esperaDeDepende,
  leerRuta,
  marcasDe,
  marcasDudosas,
  origenDeFrente,
  type PasoRuta,
  type RutaLeida,
  trabajoDeRuta,
} from '../ruta'
import { leerTrabajo } from '../trabajo'
import { type Aviso, type Regla, sinAcentos } from './tipos'

/**
 * Las `Q-n` que existen salen de todos los `estado.md`: en una copia en paralelo, las del frente van en el suyo
 * (framework › En una copia en paralelo), y una ruta que las nombra no está mal escrita. También la prueba que cerró el
 * evaluador aparte sin respuesta del usuario (D-347): existe su informe, `docs/evidencia/Q-n.md`.
 */
export function codigosQueExisten(
  estados: readonly string[],
  trabajo: string | null,
  respuestas: ReadonlyMap<string, string>,
  evidencia: ReadonlySet<string> = new Set(),
) {
  const q = new Set(estados.flatMap((e) => [...e.matchAll(/\*\*(Q-\d+)\s+—/g)].map((m) => m[1] ?? '')))
  for (const c of respuestas.keys()) q.add(c)
  for (const r of evidencia) {
    const m = /^evidencia\/(Q-\d+)\.md$/i.exec(r)
    if (m?.[1]) q.add(m[1].toUpperCase())
  }
  // Las que siguen en «Preguntas abiertas»: un paso que solo nombra otras no espera nada.
  const abiertas = new Set(
    estados.flatMap((e) => [...e.matchAll(/^\s*[-*]\s+\*\*(Q-\d+)\s+—/gm)].map((m) => m[1] ?? '')),
  )
  const t = new Set([...(trabajo ?? '').matchAll(/^##\s+(T-\d+)\s+—/gm)].map((m) => m[1] ?? ''))
  return { q, t, abiertas }
}

/**
 * Las marcas del paso que viene (Frentes, D-178): una palabra parecida que no es la marca, dos tamaños, o `sola` sin
 * tamaño (el avance solo no sabría si cabe). Lo hecho o descartado no se avisa.
 */
function avisosDeMarcas(linea: string, p: PasoRuta): string[] {
  if (p.marca !== 'viene') return []
  const r = marcasDudosas(linea).map(
    (x) =>
      `«${x}» no es una marca de la ruta: \`chico\`, \`mediano\`, \`grande\`, \`sola\` o \`depende\`, en minúscula`,
  )
  const { tamanos } = marcasDe(linea)
  if (tamanos.length > 1)
    r.push(`el paso tiene ${tamanos.length} tamaños: uno solo (\`chico\`, \`mediano\` o \`grande\`)`)
  if (p.sola && tamanos.length === 0)
    r.push(
      'un paso `sola` lleva su tamaño (`chico`, `mediano` o `grande`): sin él, el avance solo no lo toma',
    )
  return r
}

/** Un `depende` que en realidad espera al usuario (D-361): eso es una `Q-n`, o nadie se entera de que lo espera. */
const ESPERA_AL_USUARIO =
  /\bcuando\s+(?:(?:tú|el usuario)\s+)?(?:(?:lo|la|los|las)\s+)?(?:quieras|arranques|decidas|elijas|digas|pidas|quiera|decida|elija|diga|pida)(?![a-záéíóúñ])/i

/**
 * Lo que se revisa de los pasos de una ruta, la de un frente o la de un hito (T-165): las marcas, que los códigos
 * existan y que lo que sigue vaya solo o diga qué espera. `alTrabajo`, por cada `T-n` que nombra un paso.
 */
export function avisosDePasos(
  archivo: string,
  texto: string,
  ruta: RutaLeida,
  existen: ReturnType<typeof codigosQueExisten>,
  enPausa: boolean,
  alTrabajo?: (codigo: string, p: PasoRuta) => void,
  /** Los `T-n` `hecho` o `descartado` de `trabajo.md`: un `depende` que solo espera eso ya no espera nada (D-361). */
  cerrados: ReadonlySet<string> = new Set(),
): Aviso[] {
  const avisos: Aviso[] = []
  const lineas = texto.split(/\r?\n/)
  const revisar = (ps: PasoRuta[]) => {
    for (const p of ps) {
      for (const t of avisosDeMarcas(lineas[p.linea - 1] ?? '', p))
        avisos.push({ regla: 'ruta', archivo, linea: p.linea, texto: t })
      for (const c of p.preguntas.filter((x) => !existen.q.has(x)))
        avisos.push({
          regla: 'ruta',
          archivo,
          linea: p.linea,
          texto: `${c} no está en «Preguntas abiertas» ni en \`respuestas/\``,
        })
      for (const c of p.trabajo.filter((x) => !existen.t.has(x)))
        avisos.push({ regla: 'ruta', archivo, linea: p.linea, texto: `${c} no está en \`trabajo.md\`` })
      for (const c of p.trabajo) alTrabajo?.(c, p)
      revisar(p.ramas)
    }
  }
  revisar(ruta.pasos)
  // Lo que sigue y no va solo tiene que decir qué espera (D-n de esta regla): un paso con tamaño, sin `sola` y sin
  // una `Q-n` hace que Frentes diga «te necesita» sin nada en la Bandeja, y el frente queda quieto sin que se sepa.
  const enOrden = (ps: PasoRuta[]): PasoRuta[] => ps.flatMap((p) => [p, ...enOrden(p.ramas)])
  // Un `depende` no tapa al que viene después, y una `Q-n` ya procesada no es una espera.
  const sigue = enOrden(ruta.pasos).find((p) => p.marca === 'viene' && !p.depende)
  const espera = sigue?.preguntas.some((q) => existen.abiertas.has(q) || !existen.q.has(q))
  if (!enPausa && sigue?.tamano && !sigue.sola && !espera)
    avisos.push({
      regla: 'ruta',
      archivo,
      linea: sigue.linea,
      texto: `«${sigue.texto}» es lo que sigue, no va \`sola\` y no nombra una pregunta abierta con lo que espera del usuario: deja la \`Q-n\` con lo que le pides y nómbrala en el paso, o márcalo \`sola\` si no hace falta (pártelo si una parte puede ir sola); si espera otro frente o algo que tiene que pasar, \`depende\` y de qué en el paso`,
    })
  // Un `depende` que espera algo que ya se hizo (D-361): el frente se ve quieto, «depende de otra cosa», aunque ya
  // podría seguir. Cuenta lo que nombra el motivo: los `T-n` cerrados y las iteraciones de un paso hecho de esta ruta.
  const iteracionesHechas = new Set(
    enOrden(ruta.pasos)
      .filter((p) => p.marca === 'hecho')
      .flatMap((p) => (lineas[p.linea - 1] ?? '').match(/\b(?:[A-Z]{1,3}-I\d+|I-\d+)\b/g) ?? []),
  )
  if (!enPausa)
    for (const p of enOrden(ruta.pasos).filter((x) => x.marca === 'viene' && x.depende)) {
      if (ESPERA_AL_USUARIO.test(lineas[p.linea - 1] ?? ''))
        avisos.push({
          regla: 'ruta',
          archivo,
          linea: p.linea,
          texto: `«${p.texto}» es \`depende\`, pero espera al usuario: deja la \`Q-n\` que se lo pregunta y nómbrala en el paso en lugar de \`depende\``,
        })
      const espera = esperaDeDepende(lineas[p.linea - 1] ?? '')
      const listo = (c: string) => (c.startsWith('T-') ? cerrados.has(c) : iteracionesHechas.has(c))
      if (espera.length > 0 && espera.every(listo))
        avisos.push({
          regla: 'ruta',
          archivo,
          linea: p.linea,
          texto: `«${p.texto}» es \`depende\`, pero lo que espera (${espera.join(', ')}) ya está hecho: sácale el \`depende\` y ponle \`sola\` si va sin el usuario, o nombra la \`Q-n\` con lo que le pides (pártelo si una parte puede ir sola)`,
        })
    }
  return avisos
}

const ABIERTO: ReadonlySet<Estado> = new Set<Estado>(['nueva', 'pendiente', 'en curso', 'en pausa'])

export const reglaRuta: Regla = (a) => {
  const avisos: Aviso[] = []
  const general = a.estados.find((e) => e.ruta === 'docs/estado.md')
  const existen = codigosQueExisten(
    a.estados.map((e) => e.texto),
    a.trabajo,
    a.respuestas,
    a.evidencia,
  )
  const estadoDe = new Map(leerTrabajo(a.trabajo ?? '').items.map((i) => [i.codigo, i]))
  const cerrados = new Set(
    [...estadoDe.values()]
      .filter((i) => i.estado === 'hecho' || i.estado === 'descartado')
      .map((i) => i.codigo),
  )
  const filas = leerFrentes(general?.texto ?? '', true).map((f) => ({
    ...f,
    carpeta:
      f.carpeta ?? a.frentes.find((x) => sinAcentos(x.nombre) === sinAcentos(f.nombre))?.carpeta ?? null,
  }))
  const enCurso = new Set(filas.filter((f) => f.estado === 'en curso').map((f) => f.carpeta))
  // Por `T-n` abierto, los pasos de todas las rutas que lo nombran: si todos están hechos, el trabajo también.
  const pasosDe = new Map<string, { archivo: string; linea: number; hecho: boolean }[]>()
  for (const e of a.estados) {
    const carpeta = frenteDeEstado(e.ruta)
    if (!carpeta) continue
    const fila = filas.find((f) => f.carpeta === carpeta)
    if (fila?.estado === 'hecho')
      for (const c of new Set([...fila.trabajo, ...origenDeFrente(e.texto)])) {
        const item = estadoDe.get(c)
        if (item?.estado && ABIERTO.has(item.estado))
          avisos.push({
            regla: 'ruta',
            archivo: 'docs/trabajo.md',
            linea: item.linea + 1,
            texto: `${c} originó el frente ${fila.nombre}, que está \`hecho\`, y sigue \`${item.estado}\`: pásalo a \`hecho\` (o a \`descartado\` con el motivo)`,
          })
      }
    const ruta = leerRuta(e.texto)
    if (!ruta) {
      if (enCurso.has(carpeta))
        avisos.push({
          regla: 'ruta',
          archivo: e.ruta,
          linea: null,
          texto:
            'el frente en curso no tiene `## Ruta`: sus pasos concretos en orden, uno por línea (`- [ ] Paso`)',
        })
      continue
    }
    for (const p of ruta.problemas)
      avisos.push({ regla: 'ruta', archivo: e.ruta, linea: p.linea, texto: p.texto })
    // Lo aprobado (o empezado) de este frente que la ruta no nombra ni es el trabajo que lo originó.
    const nombres = [nombreDeModulo(e.texto, carpeta), carpeta, ...(fila ? [fila.nombre] : [])].map(
      sinAcentos,
    )
    const nombrados = trabajoDeRuta(ruta)
    const origen = new Set([...(fila?.trabajo ?? []), ...origenDeFrente(e.texto)])
    for (const item of estadoDe.values())
      if (
        (item.estado === 'pendiente' || item.estado === 'en curso') &&
        item.frente &&
        nombres.includes(sinAcentos(item.frente)) &&
        !nombrados.has(item.codigo) &&
        !origen.has(item.codigo)
      )
        avisos.push({
          regla: 'ruta',
          archivo: 'docs/trabajo.md',
          linea: item.linea + 1,
          texto: `${item.codigo} está \`${item.estado}\` en el frente ${fila?.nombre ?? nombreDeModulo(e.texto, carpeta)} y su ruta no lo nombra: súmalo a \`${e.ruta}\` › Ruta como un paso \`[ ]\` donde le toca, con su tamaño (y \`sola\` si va sin el usuario)`,
        })
    avisos.push(
      ...avisosDePasos(
        e.ruta,
        e.texto,
        ruta,
        existen,
        fila?.estado === 'en pausa',
        (c, p) =>
          pasosDe.set(c, [
            ...(pasosDe.get(c) ?? []),
            { archivo: e.ruta, linea: p.linea, hecho: p.marca === 'hecho' },
          ]),
        cerrados,
      ),
    )
  }
  for (const [c, pasos] of pasosDe) {
    const item = estadoDe.get(c)
    if (!item?.estado || !ABIERTO.has(item.estado) || pasos.some((p) => !p.hecho)) continue
    const ultimo = pasos.at(-1)
    if (ultimo)
      avisos.push({
        regla: 'ruta',
        archivo: ultimo.archivo,
        linea: ultimo.linea,
        texto: `${c} está hecho en la ruta y sigue \`${item.estado}\` en \`trabajo.md\`: pásalo a \`hecho\`, o nombra lo que le falta en un paso sin marcar`,
      })
  }
  return avisos
}
