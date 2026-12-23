// La ruta de los hitos y los frentes antes de operación (En paralelo, parte 6, T-165, D-278, D-327): que la ruta del
// hito en curso esté bien escrita (las reglas de la de un frente) y termine en el visto bueno del portón sin `sola`;
// que el hito en curso la tenga, en un proyecto al día con su novedad; que un frente no se adelante al proyecto; y que
// un hito no pase a `hecho` con su visto bueno sin responder.
import { leerHitos } from '../mapa'
import { leerRuta, type PasoRuta } from '../ruta'
import {
  construyeAntes,
  esVistoBueno,
  hitoDelProyecto,
  hitosEnCurso,
  OPERACION,
  pasoAdelantado,
} from '../ruta-hito'
import { leerTrabajo } from '../trabajo'
import { alDiaConNovedad } from './preguntas'
import { avisosDePasos, codigosQueExisten } from './ruta'
import { type Aviso, esEspacio, type Regla } from './tipos'

/** La novedad que trae la ruta de los hitos: desde que el proyecto se pone al día, el hito en curso la lleva. */
export const NOVEDAD_RUTA_HITO = {
  fecha: '2026-12-10',
  titulo: 'Los hitos tienen ruta y los frentes se abren en cualquier hito',
}

/** El documento de un hito tal como lo nombra la tabla: `04-ux.md` → `docs/04-ux.md`. */
function documentoDe(nombre: string | null, existe: (r: string) => boolean): string | null {
  if (!nombre) return null
  return [`docs/${nombre}`, nombre].find(existe) ?? null
}

export const reglaRutaHito: Regla = (a) => {
  const avisos: Aviso[] = []
  const general = a.estados.find((e) => e.ruta === 'docs/estado.md')
  if (!general || esEspacio(a)) return avisos
  const docs = new Map((a.documentos ?? []).map((d) => [d.ruta, d.texto]))
  const readme = docs.get('docs/README.md') ?? null
  const alDia = alDiaConNovedad(readme, NOVEDAD_RUTA_HITO)
  const existen = codigosQueExisten(
    a.estados.map((e) => e.texto),
    a.trabajo,
    a.respuestas,
    a.evidencia,
  )
  const cerrados = new Set(
    leerTrabajo(a.trabajo ?? '')
      .items.filter((i) => i.estado === 'hecho' || i.estado === 'descartado')
      .map((i) => i.codigo),
  )
  // Las preguntas sin responder: las que están en algún `estado.md` y no tienen respuesta.
  const abiertas = new Set(
    a.estados
      .flatMap((e) => [...e.texto.matchAll(/\*\*(Q-\d+)\s+—/g)].map((m) => m[1] ?? ''))
      .filter((q) => !a.respuestas.has(q)),
  )

  for (const h of hitosEnCurso(general.texto)) {
    const archivo = documentoDe(h.documento, (r) => docs.has(r))
    const texto = archivo ? docs.get(archivo) : undefined
    if (!archivo || texto === undefined) continue
    const ruta = leerRuta(texto)
    if (!ruta) {
      if (alDia)
        avisos.push({
          regla: 'ruta',
          archivo,
          linea: null,
          texto: `el hito ${h.numero} está en curso y su documento no tiene \`## Ruta\`: sus pasos en orden, después del encabezado (\`- [ ] Paso (mediano, sola)\`), y al final el visto bueno del portón`,
        })
      continue
    }
    for (const p of ruta.problemas) avisos.push({ regla: 'ruta', archivo, linea: p.linea, texto: p.texto })
    avisos.push(...avisosDePasos(archivo, texto, ruta, existen, false, undefined, cerrados))
    const ultimo = ruta.pasos.at(-1)
    if (!ultimo || !esVistoBueno(ultimo.texto))
      avisos.push({
        regla: 'ruta',
        archivo,
        linea: ultimo?.linea ?? null,
        texto: `la ruta del hito ${h.numero} termina en el visto bueno del portón: «El visto bueno del portón» como último paso (con su \`Q-n\` cuando la dejes)`,
      })
    else if (ultimo.sola)
      avisos.push({
        regla: 'ruta',
        archivo,
        linea: ultimo.linea,
        texto: 'el visto bueno del portón es del usuario: nunca va `sola`',
      })
  }

  // Un hito `hecho` con el visto bueno de su ruta sin responder.
  for (const h of leerHitos(general.texto, true)) {
    if (h.estado !== 'completo' || h.numero >= OPERACION) continue
    const archivo = documentoDe(h.documento, (r) => docs.has(r))
    const ruta = archivo ? leerRuta(docs.get(archivo) ?? '') : null
    const ultimo = ruta?.pasos.at(-1)
    const sinResponder =
      ultimo && esVistoBueno(ultimo.texto) ? ultimo.preguntas.find((q) => abiertas.has(q)) : null
    if (archivo && ultimo && sinResponder)
      avisos.push({
        regla: 'ruta',
        archivo: 'docs/estado.md',
        linea: null,
        texto: `el hito ${h.numero} está \`hecho\` y su visto bueno (${sinResponder}) no tiene respuesta: el hito pasa a \`hecho\` recién cuando el usuario lo aprueba`,
      })
  }

  // Un frente que se adelanta al proyecto: su diseño técnico espera el hito 5 y su construcción el 7.
  const hito = hitoDelProyecto(general.texto)
  if (hito !== null && hito < OPERACION)
    for (const e of a.estados) {
      if (e === general || !/^docs\/modulos\/[^/]+\/estado\.md$/.test(e.ruta)) continue
      const paso = pasoAdelantado(e.texto, hito)
      if (paso)
        avisos.push({
          regla: 'ruta',
          archivo: e.ruta,
          linea: null,
          texto: `el frente está en «${paso}» y el proyecto en el hito ${hito}: un paso del frente espera a que el proyecto llegue a su hito (su diseño técnico, el 5; su construcción, el 7)`,
        })
      const ruta = leerRuta(e.texto)
      const enOrden = (ps: PasoRuta[]): PasoRuta[] => ps.flatMap((p) => [p, ...enOrden(p.ramas)])
      for (const p of ruta ? enOrden(ruta.pasos) : [])
        if (p.marca === 'viene' && p.sola && construyeAntes(p, hito))
          avisos.push({
            regla: 'ruta',
            archivo: e.ruta,
            linea: p.linea,
            texto: `«${p.texto}» construye y el proyecto está en el hito ${hito}: va \`depende\` (cuando el proyecto llegue al hito 7), no \`sola\``,
          })
    }
  return avisos
}
