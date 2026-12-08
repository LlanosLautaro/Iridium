// Los diagramas de Mermaid se dibujan (R-191): un bloque de código ```mermaid (o uno que empieza como un diagrama:
// «flowchart TD», «sequenceDiagram»…) en cualquier texto de Iridium — un documento, una pregunta de la Bandeja, la
// conversación, la biblioteca — se ve como dibujo, con los colores del tema. Un solo vigía para toda la ventana: mira
// lo que aparece y dibuja lo que encuentra. Mermaid corre en la PC y se carga la primera vez que hace falta, en modo
// estricto (sin enlaces ni scripts del diagrama). Si el diagrama está mal escrito, queda el código como estaba.
// El dibujo va adentro del mismo `pre` (que esconde su código): así no se le cambia el árbol a React.

/** Lo que dice cómo va un `pre`: `dibujando`, `listo` o `roto`. */
const MARCA = 'data-diagrama'

const COMIENZO =
  /^\s*(flowchart|graph)\s+(TD|TB|BT|RL|LR)\b|^\s*(sequenceDiagram|stateDiagram(-v2)?|classDiagram|erDiagram|gantt|pie|mindmap|journey|timeline|gitGraph|quadrantChart)\b/

/** Si el bloque es un diagrama: marcado como `mermaid` o con el comienzo de uno. */
export function esDiagrama(clase: string, texto: string): boolean {
  return /\blanguage-mermaid\b/.test(clase) || COMIENZO.test(texto)
}

type Mermaid = typeof import('mermaid').default

let motor: Promise<Mermaid> | null = null
const dibujados = new Map<string, string>()
/** El texto que se miró en cada `pre`: si cambia (la conversación que va llegando), se vuelve a dibujar. */
const mirados = new WeakMap<HTMLElement, string>()
let siguiente = 1

/** Un color del tema ya resuelto (`rgb(…)`), que es lo que Mermaid sabe aclarar y oscurecer. */
function color(token: string): string {
  const el = document.createElement('span')
  el.style.color = `var(${token})`
  document.body.appendChild(el)
  const c = getComputedStyle(el).color
  el.remove()
  return c
}

function cargar(): Promise<Mermaid> {
  motor ??= import('mermaid').then(({ default: m }) => {
    const letra = getComputedStyle(document.documentElement).getPropertyValue('--ui').trim()
    m.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      fontFamily: letra || 'sans-serif',
      themeVariables: {
        darkMode: true,
        background: color('--fondo'),
        primaryColor: color('--tarjeta'),
        primaryBorderColor: color('--borde-fuerte'),
        primaryTextColor: color('--texto'),
        secondaryColor: color('--elevado'),
        tertiaryColor: color('--hover'),
        lineColor: color('--texto-3'),
        textColor: color('--texto-2'),
        edgeLabelBackground: color('--elevado'),
        clusterBkg: color('--elevado'),
        clusterBorder: color('--borde'),
        noteBkgColor: color('--elevado'),
        noteTextColor: color('--texto-2'),
        fontSize: '13px',
      },
    })
    return m
  })
  return motor
}

async function dibujar(pre: HTMLElement, texto: string): Promise<void> {
  pre.setAttribute(MARCA, 'dibujando')
  try {
    let svg = dibujados.get(texto)
    if (svg === undefined) {
      const m = await cargar()
      svg = (await m.render(`diagrama-${siguiente++}`, texto)).svg
      dibujados.set(texto, svg)
    }
    if (!pre.isConnected || mirados.get(pre) !== texto) return
    const dibujo = document.createElement('figure')
    dibujo.className = 'diagrama'
    dibujo.setAttribute('role', 'img')
    dibujo.setAttribute('aria-label', 'Diagrama')
    dibujo.innerHTML = svg
    pre.appendChild(dibujo)
    pre.setAttribute(MARCA, 'listo')
  } catch {
    // Mal escrito (o a medio llegar) o una clase que Mermaid no conoce: se ve el código, como antes.
    if (mirados.get(pre) === texto) pre.setAttribute(MARCA, 'roto')
    for (const sobra of document.querySelectorAll('body > [id^="ddiagrama-"]')) sobra.remove()
  }
}

function buscar(raiz: ParentNode): void {
  for (const codigo of raiz.querySelectorAll<HTMLElement>('pre > code')) {
    const pre = codigo.parentElement
    if (!pre) continue
    const texto = codigo.textContent ?? ''
    const antes = mirados.get(pre)
    if (antes === texto) continue
    mirados.set(pre, texto)
    if (antes !== undefined) {
      pre.querySelector(':scope > figure.diagrama')?.remove()
      pre.removeAttribute(MARCA)
    }
    if (esDiagrama(codigo.className, texto)) void dibujar(pre, texto)
  }
}

/** Empieza a mirar la ventana: lo que ya está y lo que aparezca. */
export function vigilarDiagramas(): void {
  let pendiente = false
  const mirar = () => {
    pendiente = false
    buscar(document)
  }
  new MutationObserver(() => {
    if (pendiente) return
    pendiente = true
    requestAnimationFrame(mirar)
  }).observe(document.body, { childList: true, subtree: true, characterData: true })
  mirar()
}
