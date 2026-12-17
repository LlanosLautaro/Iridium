// La guía de la demo (frente Demo, D-264, D-269): el globo que dice qué tocar, junto a lo que señala (la marca
// `data-demo` del paso), y la bolita que recorre el borde de eso (T-191, T-201). Vive en el marco, encima de todo; la
// máquina de pasos está en el proceso principal y llega por `usarDemo`. Al entrar a un paso hace lo que la demo muestra:
// el paso 3 cita la ficha Demo en la conversación del proyecto (la manda la persona, D-196) y la vuelta (8 a 11) abre
// cada sección. Si la marca no está a la vista, el globo va a la esquina con Volver. Con la IA trabajando (pasos 4 y 6)
// la demo puede cortarse o tardar: el globo lo dice y ofrece la versión grabada (DE-I2), que en el paso 3 trae escrita
// la idea de ejemplo.
import {
  type CSSProperties,
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { IDEA_GRABADA, MARCAS_DEMO, PASOS_DEMO, parteDe, SECCION_DEMO } from '../../../compartido/demo'
import { CITA_DEMO } from '../../../compartido/demo-pedidos'
import type { Lado } from '../../../compartido/guias'
import { fichaDe, usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { cuandoSera } from '../../ui/tiempo'
import { usarDemo } from './estadoDemo'
import { partesConNegrita, TEXTOS_DEMO, TEXTOS_GRABADA, textoCorte } from './textos'

/** Dónde prefiere ir el globo en cada paso, respecto de lo que señala. El paso 5, arriba de las preguntas (R-166). */
const LADOS: Record<number, Lado[]> = {
  1: ['abajo', 'izquierda'],
  2: ['derecha', 'abajo', 'arriba'],
  3: ['izquierda', 'arriba'],
  4: ['izquierda', 'abajo'],
  5: ['arriba', 'abajo', 'derecha'],
  6: ['izquierda', 'abajo'],
  7: ['arriba', 'abajo', 'derecha'],
  8: ['derecha'],
  9: ['derecha'],
  10: ['derecha'],
  11: ['derecha'],
}

const ANCHO = 300
/** Con un corte, más ancho: lleva dos botones largos (piezas.css › PZ-18). */
const ANCHO_CORTE = 400
const SEPARACION = 14
const MARGEN = 8
/** La punta queda a esta altura del borde del globo (piezas.css › PZ-18). */
const ALTURA_PUNTA = 27

/** La punta del globo apunta al revés de donde va: a la derecha de lo señalado, la punta a la izquierda. */
const PUNTA: Record<Lado, string> = {
  derecha: 'izquierda',
  izquierda: 'derecha',
  abajo: 'arriba',
  arriba: 'abajo',
}

interface Lugar {
  left: number
  top: number
  punta: string | null
  /** Dónde va la punta en su lado (px desde el borde del globo), así apunta a lo señalado aunque el globo se corra. */
  puntaEn: number
}

/** El primer lado donde entra el globo entero; si ninguno, el primero, dentro de la ventana. */
export function ubicarGlobo(
  r: DOMRect,
  alto: number,
  lados: readonly Lado[],
  ancho = innerWidth,
  altoV = innerHeight,
  anchoGlobo = ANCHO,
): Lugar {
  const dentro = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max))
  const propuesta = (lado: Lado): Omit<Lugar, 'puntaEn'> & { entra: boolean } => {
    if (lado === 'derecha' || lado === 'izquierda') {
      const left = lado === 'derecha' ? r.right + SEPARACION : r.left - SEPARACION - anchoGlobo
      const top = dentro(r.top + r.height / 2 - ALTURA_PUNTA, MARGEN, altoV - alto - MARGEN)
      return { left, top, punta: PUNTA[lado], entra: left >= MARGEN && left + anchoGlobo <= ancho - MARGEN }
    }
    const top = lado === 'abajo' ? r.bottom + SEPARACION : r.top - SEPARACION - alto
    const left = dentro(r.left, MARGEN, ancho - anchoGlobo - MARGEN)
    return { left, top, punta: PUNTA[lado], entra: top >= MARGEN && top + alto <= altoV - MARGEN }
  }
  const elegido = lados.map(propuesta).find((p) => p.entra) ?? propuesta(lados[0] ?? 'derecha')
  const left = dentro(elegido.left, MARGEN, ancho - anchoGlobo - MARGEN)
  const top = dentro(elegido.top, MARGEN, altoV - alto - MARGEN)
  const deCostado = elegido.punta === 'izquierda' || elegido.punta === 'derecha'
  const puntaEn = deCostado
    ? dentro(r.top + r.height / 2 - top - 5, 12, alto - 24)
    : dentro(r.left + Math.min(r.width / 2, 34) - left - 5, 12, anchoGlobo - 24)
  return { left, top, punta: elegido.punta, puntaEn }
}

/** La primera marca del paso que está a la vista. */
function buscarMarca(paso: number): HTMLElement | null {
  for (const marca of MARCAS_DEMO[paso] ?? []) {
    for (const el of document.querySelectorAll<HTMLElement>(`[data-demo="${marca}"]`)) {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight) return el
    }
  }
  return null
}

/**
 * Si hay un cuadro abierto (`.velo`) y la marca del paso no está adentro (DE-I3): el globo va por encima de los cuadros
 * para el del paso 2 (Nuevo proyecto), pero no tiene que tapar Ajustes ni una confirmación. Se mira unas veces por
 * segundo, como la marca.
 */
export function useTapado(buscar: () => HTMLElement | null, activo: boolean): boolean {
  const [tapado, setTapado] = useState(false)
  useEffect(() => {
    if (!activo) {
      setTapado(false)
      return
    }
    const mirar = () => {
      const velos = [...document.querySelectorAll<HTMLElement>('.velo')]
      const el = buscar()
      setTapado(velos.length > 0 && !velos.some((v) => el && v.contains(el)))
    }
    mirar()
    const reloj = setInterval(mirar, 150)
    return () => clearInterval(reloj)
  }, [buscar, activo])
  return tapado
}

const igual = (a: DOMRect | null, b: DOMRect | null) =>
  a === b ||
  (!!a && !!b && a.left === b.left && a.top === b.top && a.width === b.width && a.height === b.height)

/**
 * Mide un elemento cada poco mientras la demo está a la vista: sigue a la marca al desplazarse, al cambiar el tamaño
 * de la ventana o cuando aparece. Unas veces por segundo, sin mirar cada cuadro (Pulido).
 */
export function useMedida(
  buscar: () => HTMLElement | null,
  activo: boolean,
): { el: HTMLElement | null; r: DOMRect | null } {
  const [medida, setMedida] = useState<{ el: HTMLElement | null; r: DOMRect | null }>({ el: null, r: null })
  useEffect(() => {
    if (!activo) {
      setMedida({ el: null, r: null })
      return
    }
    const medir = () => {
      const el = buscar()
      const r = el?.getBoundingClientRect() ?? null
      setMedida((m) => (m.el === el && igual(m.r, r) ? m : { el, r }))
    }
    medir()
    const reloj = setInterval(medir, 120)
    addEventListener('resize', medir)
    return () => {
      clearInterval(reloj)
      removeEventListener('resize', medir)
    }
  }, [buscar, activo])
  return medida
}

/** El ancho del borde que se ve; 0 si no tiene (o es transparente). */
function anchoBorde(estilo: CSSStyleDeclaration): number {
  const color = estilo.borderTopColor
  const invisible =
    estilo.borderTopStyle === 'none' || color === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(color)
  return invisible ? 0 : Number.parseFloat(estilo.borderTopWidth) || 0
}

const SEP = 6
/** El radio de la cabeza y de cada bolita de la estela: del ancho de un borde (T-201). */
const ESTELA = [2.4, 2, 1.6, 1.25, 0.9]

/**
 * La bolita con su estela sobre el borde que lo señalado ya tiene (T-191, T-201): una capa encima de la pantalla, así
 * sirve también para un campo. Se mueve con la animación del navegador sobre un SVG chico, no con una del CSS que
 * repinte la pantalla entera.
 */
export function Resalte({ el, r }: { el: HTMLElement; r: DOMRect }) {
  const estilo = getComputedStyle(el)
  const borde = anchoBorde(estilo)
  const radio = Number.parseFloat(estilo.borderTopLeftRadius) || 0
  const m = borde / 2
  const w = Math.max(0, r.width - borde)
  const h = Math.max(0, r.height - borde)
  const rx = Math.min(Math.max(radio - m, 0), h / 2)
  const largo = 2 * (w + h) - (8 - 2 * Math.PI) * rx
  const vuelta = Math.min(4, Math.max(1.6, largo / 260)) * 1000
  const svg = useRef<SVGSVGElement>(null)
  useLayoutEffect(() => {
    const bolitas = svg.current?.querySelectorAll<SVGRectElement>('.bolita') ?? []
    const animaciones = [...bolitas].map((b, i) =>
      b.animate([{ strokeDashoffset: i * SEP }, { strokeDashoffset: i * SEP - largo }], {
        duration: vuelta,
        iterations: Number.POSITIVE_INFINITY,
      }),
    )
    return () => {
      for (const a of animaciones) a.cancel()
    }
  }, [largo, vuelta])
  // Lo señalado enciende su borde un poco, como activo.
  useEffect(() => {
    el.classList.add('senalado-guia')
    return () => el.classList.remove('senalado-guia')
  }, [el])
  const caja = { x: m, y: m, width: w, height: h, rx }
  return (
    <div
      className={borde > 0 ? 'resalte-guia con-borde' : 'resalte-guia'}
      aria-hidden="true"
      style={{ left: r.left, top: r.top, width: r.width, height: r.height }}
    >
      <svg ref={svg} aria-hidden="true">
        <rect className="pista" {...caja} />
        {ESTELA.map((radioBolita, i) => (
          <rect
            // biome-ignore lint/suspicious/noArrayIndexKey: la estela tiene siempre las mismas bolitas, en orden.
            key={i}
            className="bolita"
            {...caja}
            style={{
              strokeWidth: radioBolita * 2,
              strokeDasharray: `0 ${largo}`,
              opacity: 1 - i * 0.18,
            }}
          />
        ))}
      </svg>
    </div>
  )
}

export function ConNegrita({ texto }: { texto: string }) {
  return (
    <>
      {partesConNegrita(texto).map((p, i) =>
        // biome-ignore lint/suspicious/noArrayIndexKey: las partes de un texto fijo no cambian de orden.
        i % 2 === 1 ? <b key={i}>{p}</b> : <Fragment key={i}>{p}</Fragment>,
      )}
    </>
  )
}

/** La sección de cada paso, para Volver: los primeros, Proyectos; del 3 al 7, la Bandeja; la vuelta, la suya. */
const seccionDelPaso = (paso: number) => SECCION_DEMO[paso] ?? 'pendientes'

export function GuiaDemo() {
  const demo = usarDemo((s) => s.demo)
  const fin = usarDemo((s) => s.fin)
  const retomar = usarDemo((s) => s.retomar)
  // Mientras se mira la guía de una sección (T-216), la demo espera: un globo a la vez.
  const enGuia = usarDemo((s) => s.guia !== null)
  const abrirFin = usarDemo((s) => s.abrirFin)
  const enCurso = demo?.enCurso ?? null
  const paso = enCurso?.paso ?? 0
  const ruta = enCurso?.ruta ?? null
  const grabada = enCurso?.modo === 'grabada'
  const corte = demo?.corte ?? null
  const escribir = usarEstado((s) => s.escribir)
  const abrirProyecto = usarEstado((s) => s.abrirProyecto)
  const irASeccion = usarEstado((s) => s.irASeccion)
  const irA = usarEstado((s) => s.irA)
  const citar = usarEstado((s) => s.citar)
  const trabajando = usarEstado((s) => fichaDe(s.fichas, ruta)?.estado === 'trabajando')
  const [aviso, setAviso] = useState<string | null>(null)

  // Al entrar a un paso, lo que la demo muestra (una sola vez por paso).
  const hecho = useRef(0)
  useEffect(() => {
    if (!enCurso || hecho.current === paso) return
    hecho.current = paso
    setAviso(null)
    if (!ruta || paso < 3) return
    abrirProyecto(ruta)
    irASeccion(ruta, seccionDelPaso(paso))
    if (paso === 3) {
      citar(ruta, CITA_DEMO)
      // La versión grabada trae escrita la idea de ejemplo: la persona solo toca Enviar.
      if (grabada) escribir(ruta, IDEA_GRABADA)
    }
  }, [enCurso, paso, ruta, grabada, abrirProyecto, citar, escribir, irASeccion])

  const buscar = useCallback(() => buscarMarca(paso), [paso])
  // Con un cuadro abierto que no es el del paso (Ajustes, Eliminar…), el globo se esconde: no va encima del cuadro.
  const tapado = useTapado(buscar, enCurso !== null && !fin && !retomar && !enGuia)
  const activo = enCurso !== null && !fin && !retomar && !tapado && !enGuia
  const { el, r } = useMedida(buscar, activo)
  const globo = useRef<HTMLElement>(null)
  const [alto, setAlto] = useState(160)
  useLayoutEffect(() => {
    const h = globo.current?.offsetHeight
    if (h && h !== alto) setAlto(h)
  })
  // En la vuelta, lo que se toca es Continuar del globo; la sección se nombra con el borde punteado.
  const vuelta = paso >= 8
  useEffect(() => {
    if (!vuelta || !el) return
    el.classList.add('senalado-suave')
    return () => el.classList.remove('senalado-suave')
  }, [vuelta, el])
  const boton = useRef<HTMLButtonElement>(null)
  const botonMedido = useMedida(
    useCallback(() => boton.current, []),
    activo && vuelta,
  )
  // El paso 5 va en la página, arriba de las preguntas (R-166): la Bandeja le deja su lugar.
  const enPagina = useMedida(
    useCallback(() => document.querySelector<HTMLElement>('[data-demo-lugar="bandeja"]'), []),
    activo && paso === 5,
  ).el

  if (!enCurso || !activo) return null
  const texto = corte
    ? textoCorte(corte, corte.tipo === 'agotado' && corte.libera ? cuandoSera(corte.libera) : null)
    : ((grabada ? TEXTOS_GRABADA[paso] : undefined) ?? TEXTOS_DEMO[paso])
  if (!texto) return null
  const { parte, n, de } = parteDe(paso)
  const enLinea = enPagina !== null && r !== null
  const lugar: Lugar | null = enLinea
    ? { left: 0, top: 0, punta: 'abajo', puntaEn: 28 }
    : r
      ? ubicarGlobo(r, alto, LADOS[paso] ?? ['derecha'], innerWidth, innerHeight, corte ? ANCHO_CORTE : ANCHO)
      : null
  const estilo = (
    enLinea
      ? {}
      : lugar
        ? {
            left: lugar.left,
            top: lugar.top,
            [lugar.punta === 'izquierda' || lugar.punta === 'derecha' ? '--punta-y' : '--punta-x']:
              `${lugar.puntaEn}px`,
          }
        : { right: 24, bottom: 48 }
  ) as CSSProperties

  const saltar = () => {
    if (ruta) abrirFin()
    else void window.iridium.demoTerminar()
  }
  const volver = () => {
    if (paso <= 2 || !ruta) irA('proyectos')
    else {
      abrirProyecto(ruta)
      irASeccion(ruta, seccionDelPaso(paso))
    }
  }
  const abrirPagina = async () => setAviso(await window.iridium.demoAbrirPagina())
  const aLaGrabada = () => void window.iridium.demoGrabada()
  const clase = [
    'globo-guia',
    enLinea && 'en-linea',
    corte && (corte.tipo === 'tardando' ? 'tarda' : 'corte'),
  ]
    .filter(Boolean)
    .join(' ')

  const elGlobo = (
    <section
      ref={globo}
      className={clase}
      data-punta={lugar?.punta ?? undefined}
      data-demo-globo={paso}
      data-demo-ubicado={lugar ? 'si' : 'esquina'}
      style={estilo}
      aria-label={`Demo, ${parte.toLowerCase()}, paso ${n} de ${de}`}
    >
      <div className="cab-globo">
        {corte && <Icono nombre={corte.tipo === 'tardando' ? 'espera' : 'error'} />}
        <b>{parte}</b> · {n} de {de}
        <span className="puntos-pasos" aria-hidden="true">
          {Array.from({ length: de }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: un punto por paso, siempre los mismos.
            <i key={i} className={i + 1 < n ? 'hecho' : i + 1 === n ? 'ahora' : undefined} />
          ))}
        </span>
      </div>
      <p>
        <ConNegrita texto={texto.accion} />
      </p>
      {texto.detalle.map((d) => (
        <p key={d}>
          <ConNegrita texto={d} />
        </p>
      ))}
      {grabada && paso >= 3 && paso <= 7 && !corte && (
        <span className="trabajando">Versión grabada · no gasta · con una idea de ejemplo</span>
      )}
      {paso === 6 && trabajando && !grabada && !corte && (
        <span className="trabajando" role="status">
          <Icono nombre="sync" gira />
          La IA está trabajando
        </span>
      )}
      {!lugar && !corte && (
        <p>
          <ConNegrita texto="Lo que sigue está en otra pantalla: toca **Volver**." />
        </p>
      )}
      {aviso && (
        <p className="senal rojo" role="alert">
          {aviso}
        </p>
      )}
      <div className="pie-globo">
        <button type="button" className="boton sin-fondo chico" onClick={saltar}>
          Saltar la demo
        </button>
        <span className="derecha">
          {!lugar && !corte && (
            <button type="button" className="boton secundario chico" onClick={volver}>
              Volver
            </button>
          )}
          {corte?.tipo === 'conexion' && (
            <button
              type="button"
              className="boton sin-fondo chico"
              onClick={() => void window.iridium.demoReintentar()}
            >
              Reintentar
            </button>
          )}
          {corte?.tipo === 'tardando' && (
            <button
              type="button"
              className="boton sin-fondo chico"
              onClick={() => void window.iridium.demoEsperar()}
            >
              Esperar
            </button>
          )}
          {corte && (
            <button type="button" className="boton principal chico" data-demo="grabada" onClick={aLaGrabada}>
              Seguir con la versión grabada
            </button>
          )}
          {paso === 7 && (
            <button type="button" className="boton secundario chico" onClick={() => void abrirPagina()}>
              Abrir la página
            </button>
          )}
          {vuelta && (
            <button
              ref={boton}
              type="button"
              className="boton principal chico"
              data-demo={paso === PASOS_DEMO ? 'terminar' : 'continuar-vuelta'}
              onClick={() => (paso === PASOS_DEMO ? abrirFin() : void window.iridium.demoSiguiente())}
            >
              {paso === PASOS_DEMO ? 'Terminar' : 'Continuar'}
            </button>
          )}
        </span>
      </div>
    </section>
  )
  return (
    <>
      {el && r && !vuelta && <Resalte el={el} r={r} />}
      {botonMedido.el && botonMedido.r && <Resalte el={botonMedido.el} r={botonMedido.r} />}
      {enLinea && enPagina ? createPortal(elGlobo, enPagina) : elGlobo}
    </>
  )
}
