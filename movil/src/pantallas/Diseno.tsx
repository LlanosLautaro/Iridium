// Diseño de un proyecto en el celular (maqueta `movil-proyecto` › Diseño y › Una maqueta abierta, T-274): sus maquetas
// por sección, como la tabla de Pantallas de `docs/diseno/README.md`, cada una con su miniatura (la dibuja la PC) y si
// ya está en la app. Tocar una la abre entera a lo ancho, para acercar con dos dedos, con sus versiones abajo. Solo se
// miran: el Sistema, comentar una maqueta y elegir versiones siguen en la PC.
import type { DisenoCelular, MaquetaCelular, ProyectoCelular } from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { type TouchEvent as EventoToque, type TouchList as Toques, useEffect, useRef, useState } from 'react'
import { SinPc } from './SinPc'

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

/** «En la app desde el 2 dic» de `2026-12-02 10:30`; «Sin pasar a la app» si todavía no. */
export function lineaEnLaApp(enLaApp: string | null): string {
  const m = enLaApp ? /^\d{4}-(\d{2})-(\d{2})/.exec(enLaApp) : null
  if (!m) return 'Sin pasar a la app'
  return `En la app desde el ${Number(m[2])} ${MESES[Number(m[1]) - 1] ?? ''}`
}

/** Una imagen de maqueta: la que llegó, null si la PC no la pudo dibujar, o `undefined` mientras no llega. */
export type ImagenMaqueta = string | null | undefined

/** La miniatura: la imagen de la PC cuando llega; mientras, el dibujo de una pantalla. */
export function Mini({
  alta,
  imagen,
  alFallar,
}: {
  alta: boolean
  imagen: ImagenMaqueta
  alFallar?: () => void
}) {
  const clase = alta ? 'mini-pantalla alta' : 'mini-pantalla'
  if (imagen) return <img className={`${clase} con-imagen`} src={imagen} alt="" onError={alFallar} />
  return (
    <span className={clase} aria-hidden="true">
      <i />
      <b />
      {alta && <i />}
    </span>
  )
}

/** Pide la miniatura de cada maqueta cuando se ve en la pantalla (no todas de una). */
function FilaMaqueta({
  m,
  imagen,
  alVer,
  alAbrir,
}: {
  m: MaquetaCelular
  imagen: ImagenMaqueta
  alVer: () => void
  alAbrir: () => void
}) {
  const yo = useRef<HTMLButtonElement>(null)
  const pedida = useRef(false)
  // biome-ignore lint/correctness/useExhaustiveDependencies: se pide una vez, al verse.
  useEffect(() => {
    const el = yo.current
    if (!el || imagen !== undefined || m.rota) return
    if (typeof IntersectionObserver === 'undefined') {
      alVer()
      return
    }
    const o = new IntersectionObserver((vistas) => {
      if (vistas.some((v) => v.isIntersecting) && !pedida.current) {
        pedida.current = true
        alVer()
        o.disconnect()
      }
    })
    o.observe(el)
    return () => o.disconnect()
  }, [m.archivo, m.rota])
  const linea = m.rota ? `No se puede mostrar: ${m.rota}` : lineaEnLaApp(m.enLaApp)
  return (
    <button ref={yo} type="button" className="maq" onClick={alAbrir} disabled={m.rota !== null}>
      <Mini alta={m.alta} imagen={imagen} />
      <span className="cuerpo-m">
        <span>{m.nombre}</span>
        <span className={m.enLaApp && !m.rota ? 'linea verde' : 'linea'}>{linea}</span>
      </span>
    </button>
  )
}

export function Diseno({
  fila,
  diseno,
  imagenes,
  sinPc,
  cargando,
  alVolver,
  alReintentar,
  alVer,
  alAbrir,
}: {
  fila: ProyectoCelular
  /** null mientras llega; `vieja`, la Iridium de la PC todavía no lo ofrece. */
  diseno: DisenoCelular | null | 'vieja'
  /** Las miniaturas que ya llegaron, por archivo. */
  imagenes: Record<string, ImagenMaqueta>
  sinPc: number | null
  cargando: boolean
  alVolver: () => void
  alReintentar: () => void
  /** Una maqueta se ve en la pantalla: pedir su miniatura. */
  alVer: (m: MaquetaCelular) => void
  alAbrir: (m: MaquetaCelular, seccion: string) => void
}) {
  return (
    <div className="pantalla con-abajo">
      <header className="cab-cel">
        <button type="button" className="boton solo-icono volver" aria-label="Volver" onClick={alVolver}>
          <Icono nombre="izquierda" />
        </button>
        <h1 className="chico">{fila.nombre}</h1>
      </header>
      <div className="cuerpo-cel">
        {sinPc !== null && <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} />}
        {diseno === 'vieja' && (
          <div className="recuadro vacio">
            <strong>Actualiza Iridium en la PC</strong>
            <span>
              La Iridium de tu PC todavía no muestra las maquetas en el celular. Actualízala (abajo a la
              izquierda, Actualizar) y vuelve a abrir Diseño.
            </span>
          </div>
        )}
        {diseno === null && cargando && <p className="gris">Cargando…</p>}
        {diseno !== null &&
          diseno !== 'vieja' &&
          (diseno.tipo === 'sin-diseno' || diseno.grupos.length === 0) && (
            <div className="recuadro vacio">
              <strong>Este proyecto todavía no tiene maquetas</strong>
              <span>Se piden desde Diseño, en la PC.</span>
            </div>
          )}
        {diseno !== null &&
          diseno !== 'vieja' &&
          diseno.tipo === 'diseno' &&
          diseno.grupos.map((g) => (
            <section key={g.seccion} className="grupo-maq">
              <h2 className="bloque-titulo">{g.seccion}</h2>
              <div className="maquetas">
                {g.maquetas.map((m) => (
                  <FilaMaqueta
                    key={m.archivo}
                    m={m}
                    imagen={imagenes[m.archivo]}
                    alVer={() => alVer(m)}
                    alAbrir={() => alAbrir(m, g.seccion)}
                  />
                ))}
              </div>
            </section>
          ))}
      </div>
    </div>
  )
}

/** Hasta cuánto se acerca una maqueta. */
const ESCALA_MAXIMA = 5

/** La distancia entre los dos dedos y su punto medio, relativos al visor. */
function dosDedos(t: Toques, caja: DOMRect) {
  const a = t[0]
  const b = t[1]
  if (!a || !b) return null
  return {
    distancia: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
    x: (a.clientX + b.clientX) / 2 - caja.left,
    y: (a.clientY + b.clientY) / 2 - caja.top,
  }
}

/** Una maqueta abierta: la imagen entera a lo ancho; se acerca con dos dedos (o dos toques) y se recorre arrastrando. */
export function Visor({
  nombre,
  linea,
  volverA,
  nota,
  otras,
  elegida,
  imagen,
  sinPc,
  cargando,
  conAbajo,
  que = 'maqueta',
  alVolver,
  alReintentar,
  alElegir,
}: {
  /** Lo que se mira: una maqueta, que dibuja la PC, o una imagen del proyecto (T-322). */
  que?: 'maqueta' | 'imagen'
  nombre: string
  linea: string
  /** Cómo se llama la flecha: «Volver a Diseño», «Volver a la pregunta». */
  volverA: string
  nota: string | null
  /** Las que se eligen abajo (sus versiones, o las otras que cita la pregunta), con la que se ve; con una, nada. */
  otras: { archivo: string; nombre: string }[]
  elegida: string
  imagen: ImagenMaqueta
  sinPc: number | null
  cargando: boolean
  /** Debajo está la barra del proyecto. */
  conAbajo: boolean
  alVolver: () => void
  alReintentar: () => void
  alElegir: (archivo: string) => void
}) {
  const [escala, setEscala] = useState(1)
  const visor = useRef<HTMLDivElement>(null)
  const gesto = useRef<{ distancia: number; escala: number } | null>(null)
  const toque = useRef(0)

  // Otra empieza sin acercar.
  // biome-ignore lint/correctness/useExhaustiveDependencies: vuelve a 1 al cambiar de maqueta.
  useEffect(() => setEscala(1), [elegida])

  /** Cambia la escala dejando quieto el punto (x, y) del visor que está bajo los dedos. */
  const escalar = (nueva: number, x: number, y: number) => {
    const v = visor.current
    const n = Math.min(ESCALA_MAXIMA, Math.max(1, nueva))
    if (!v) return setEscala(n)
    setEscala((antes) => {
      const r = n / antes
      const izq = (v.scrollLeft + x) * r - x
      const arriba = (v.scrollTop + y) * r - y
      requestAnimationFrame(() => {
        v.scrollLeft = izq
        v.scrollTop = arriba
      })
      return n
    })
  }

  const alTocar = (e: EventoToque) => {
    const v = visor.current
    if (!v) return
    if (e.touches.length === 2) {
      const d = dosDedos(e.touches, v.getBoundingClientRect())
      if (d) gesto.current = { distancia: d.distancia, escala }
      return
    }
    // Dos toques seguidos: acerca al doble o vuelve a entera.
    const ahora = Date.now()
    const t = e.touches[0]
    if (t && ahora - toque.current < 300) {
      const caja = v.getBoundingClientRect()
      escalar(escala > 1 ? 1 : 2.5, t.clientX - caja.left, t.clientY - caja.top)
      toque.current = 0
    } else toque.current = ahora
  }
  const alMover = (e: EventoToque) => {
    const v = visor.current
    const g = gesto.current
    if (!v || !g || e.touches.length !== 2) return
    const d = dosDedos(e.touches, v.getBoundingClientRect())
    if (d && g.distancia > 0) escalar(g.escala * (d.distancia / g.distancia), d.x, d.y)
  }

  return (
    <div className={conAbajo ? 'pantalla con-abajo' : 'pantalla'}>
      <header className="cab-cel">
        <button type="button" className="boton solo-icono volver" aria-label={volverA} onClick={alVolver}>
          <Icono nombre="izquierda" />
        </button>
        <span className="nombre-conv">
          <b>{nombre}</b>
          <span>{linea}</span>
        </span>
      </header>
      {sinPc !== null && imagen === undefined && (
        <div className="aviso-cel">
          <SinPc hora={sinPc} ocupado={cargando} alReintentar={alReintentar} />
        </div>
      )}
      <div
        ref={visor}
        className="visor-maq"
        onTouchStart={alTocar}
        onTouchMove={alMover}
        onTouchEnd={(e) => {
          if (e.touches.length < 2) gesto.current = null
        }}
      >
        {imagen ? (
          <img
            src={imagen}
            alt={`La ${que} ${nombre}`}
            style={{ width: `${escala * 100}%` }}
            draggable={false}
          />
        ) : (
          <p className="gris vacio-maq">
            {imagen === null
              ? que === 'maqueta'
                ? 'La PC no pudo dibujar esta maqueta. Mírala en Diseño, en la PC.'
                : 'La PC no pudo mandar esta imagen. Mírala en la PC.'
              : sinPc !== null
                ? `Sin la PC no se puede ver la ${que}.`
                : que === 'maqueta'
                  ? 'La PC está dibujando la maqueta…'
                  : 'Trayendo la imagen…'}
          </p>
        )}
      </div>
      {imagen && (
        <span className="ayuda-maq">{escala > 1 ? 'Dos toques: entera' : 'Acerca con dos dedos'}</span>
      )}
      {nota && <p className="nota-maq">{nota}</p>}
      {otras.length > 1 && (
        <div className="filtros filtros-cel versiones-maq">
          {otras.map((x) => (
            <button
              key={x.archivo}
              type="button"
              className={elegida === x.archivo ? 'filtro elegido' : 'filtro'}
              aria-pressed={elegida === x.archivo}
              onClick={() => alElegir(x.archivo)}
            >
              {x.nombre}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** Una maqueta de Diseño abierta, con sus versiones abajo. */
export function Maqueta({
  m,
  seccion,
  version,
  alVersion,
  ...visor
}: {
  m: MaquetaCelular
  seccion: string
  /** El archivo de la versión que se ve; null, la de ahora. */
  version: string | null
  imagen: ImagenMaqueta
  sinPc: number | null
  cargando: boolean
  alVolver: () => void
  alReintentar: () => void
  alVersion: (archivo: string | null) => void
}) {
  const descripcion = m.versiones.find((x) => x.archivo === version)?.descripcion
  return (
    <Visor
      {...visor}
      nombre={m.nombre}
      linea={`${seccion} · ${lineaEnLaApp(m.enLaApp).toLowerCase()}`}
      volverA="Volver a Diseño"
      nota={descripcion ? `«${descripcion}»` : null}
      otras={[
        { archivo: m.archivo, nombre: 'La de ahora' },
        ...m.versiones.map((x) => ({ archivo: x.archivo, nombre: `Versión ${x.letra}` })),
      ]}
      elegida={version ?? m.archivo}
      conAbajo
      alElegir={(a) => alVersion(a === m.archivo ? null : a)}
    />
  )
}
