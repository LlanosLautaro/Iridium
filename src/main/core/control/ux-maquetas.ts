// La UX en maquetas vivas (frente Biblioteca, T-259, D-340): mientras el hito 4 está en curso, en un proyecto al día con
// su novedad, cada pantalla `W-n` de `04-ux.md` cita su maqueta de `docs/diseno/` (y esa maqueta está), y el documento,
// con alguna pantalla ya escrita, lleva `## Dirección provisional`. Lo que ya pasó el hito 4 no se toca.
import { maquetasCitadas } from '../citado'
import { hitosEnCurso } from '../ruta-hito'
import { partirLineas, titulos } from '../visor/lineas'
import { alDiaConNovedad } from './preguntas'
import { type Aviso, esEspacio, type Regla, sinAcentos } from './tipos'

/** La novedad que trae las maquetas desde el hito 4: desde que el proyecto se pone al día, el control las pide. */
export const NOVEDAD_UX_MAQUETAS = {
  fecha: '2026-12-13',
  titulo: 'La UX se ve en maquetas vivas desde el hito 4',
}

const UX = 4
const PANTALLA = /^(W-\d+)\b/

export interface PantallaUx {
  codigo: string
  /** Desde 1: la línea de su título. */
  linea: number
  /** Las maquetas que cita su sección, relativas a `docs/diseno/`. */
  maquetas: string[]
}

/** Las pantallas `W-n` de un documento de UX, cada una con las maquetas que cita en su sección. */
export function pantallasDeUx(texto: string): PantallaUx[] {
  const lineas = partirLineas(texto)
  const ts = titulos(lineas)
  const r: PantallaUx[] = []
  ts.forEach((t, i) => {
    const codigo = PANTALLA.exec(t.texto)?.[1]
    if (!codigo) return
    const fin = ts.slice(i + 1).find((o) => o.nivel <= t.nivel)?.n ?? lineas.length
    // `n` es desde 0: la sección va de la línea siguiente al título hasta el próximo de su nivel.
    const seccion = lineas.slice(t.n + 1, fin).join('\n')
    r.push({ codigo, linea: t.n + 1, maquetas: maquetasCitadas([seccion]) })
  })
  return r
}

/** Si el documento lleva `## Dirección provisional` (con o sin tilde). */
export function tieneDireccionProvisional(texto: string): boolean {
  return titulos(partirLineas(texto)).some(
    (t) => t.nivel === 2 && sinAcentos(t.texto).startsWith('direccion provisional'),
  )
}

export const reglaUxMaquetas: Regla = (a) => {
  const general = a.estados.find((e) => e.ruta === 'docs/estado.md')
  if (!general || esEspacio(a)) return []
  const docs = new Map((a.documentos ?? []).map((d) => [d.ruta, d.texto]))
  if (!alDiaConNovedad(docs.get('docs/README.md') ?? null, NOVEDAD_UX_MAQUETAS)) return []
  const ux = hitosEnCurso(general.texto).find((h) => h.numero === UX)
  if (!ux) return []
  const archivo = [`docs/${ux.documento ?? '04-ux.md'}`, 'docs/04-ux.md'].find((r) => docs.has(r))
  const texto = archivo ? docs.get(archivo) : undefined
  if (!archivo || texto === undefined) return []

  const avisos: Aviso[] = []
  const pantallas = pantallasDeUx(texto)
  const hay = new Set([...(a.diseno?.existentes ?? [])].map((x) => x.toLowerCase()))
  for (const p of pantallas) {
    if (!p.maquetas.length) {
      avisos.push({
        regla: 'ux',
        archivo,
        linea: p.linea,
        texto: `${p.codigo}: cita su maqueta viva en su sección (\`Maqueta: diseno/pantallas/….html\`): desde el hito 4 cada pantalla se dibuja en Diseño (D-340)`,
      })
      continue
    }
    for (const m of p.maquetas)
      if (!hay.has(m.toLowerCase()))
        avisos.push({
          regla: 'ux',
          archivo,
          linea: p.linea,
          texto: `${p.codigo}: cita la maqueta \`diseno/${m}\`, que no está en \`docs/diseno/\`: dibújala o corrige la ruta`,
        })
  }
  if (pantallas.length && !tieneDireccionProvisional(texto))
    avisos.push({
      regla: 'ux',
      archivo,
      linea: null,
      texto:
        'falta `## Dirección provisional`: la frase de la dirección elegida para las maquetas (con su `Q-n`) y lo que el hito 6 tiene que afinar',
    })
  return avisos
}
