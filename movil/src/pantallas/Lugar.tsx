// Cada cosa en su lugar, en el celular (T-401, D-491; maqueta `movil-pregunta-piezas`): las imágenes y las maquetas que
// la IA puso en una casilla, una opción o toda la pregunta, a todo el ancho y con su nombre; un script, por su nombre, porque se
// corre en la PC; y cómo se prueba, a la vista. Tocar una imagen la abre en grande y no marca nada.
import type { LugarCelular, SeDecideCelular, SitioCelular } from '@iridium/src/compartido/celular'
import { Icono } from '@iridium/src/renderer/ui/Icono'
import { RENGLONES_INSTRUCCIONES, useRenglones } from '@iridium/src/renderer/ui/renglones'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import type { ImagenMaqueta } from './Diseno'

/** Cómo se le pide a la PC una maqueta de un lugar: por su ruta, como lo que nombra el chat, que llega más nítida. */
export const rutaDeMaqueta = (archivo: string) => `docs/diseno/${archivo}`

/** Lo que hace falta para ver y abrir las imágenes de la PC. */
export interface ConImagenes {
  imagenes: (archivo: string) => ImagenMaqueta
  hayPc: boolean
  alVer: (archivo: string) => void
  alAbrir: (archivo: string) => void
  alFallar: (archivo: string) => void
}

/** Las que se pueden abrir en grande de una pregunta, sin repetir, en el orden en que se ven. */
export function paraAbrir(lugares: readonly LugarCelular[]): { archivo: string; nombre: string }[] {
  const r = new Map<string, string>()
  for (const l of lugares) {
    for (const m of l.maquetas)
      if (!m.falta && !r.has(rutaDeMaqueta(m.archivo))) r.set(rutaDeMaqueta(m.archivo), m.nombre)
    for (const c of l.capturas) if (!c.falta && !r.has(c.ruta)) r.set(c.ruta, c.nombre)
  }
  return [...r].map(([archivo, nombre]) => ({ archivo, nombre }))
}

function Cosa({
  ruta,
  nombre,
  sinPie = false,
  falta = false,
  con,
}: {
  ruta: string
  nombre: string
  sinPie?: boolean
  falta?: boolean
  con: ConImagenes
}) {
  const { hayPc, alVer } = con
  // Se pide al abrir la pregunta y, si la PC no estaba, cuando vuelve.
  // biome-ignore lint/correctness/useExhaustiveDependencies: se pide por archivo, no con cada vuelta.
  useEffect(() => {
    if (hayPc && !falta) alVer(ruta)
  }, [ruta, hayPc, falta])
  const imagen = con.imagenes(ruta)
  if (falta || imagen === null)
    return (
      <figure className="cosa-pz">
        <div className="mini-pz falta">
          <Icono nombre="error" />
          {falta ? 'No está en la PC.' : 'La PC no la pudo mostrar.'}
        </div>
        <figcaption className="nombre-pz">
          {nombre} · <code>{ruta.replace(/^docs\//, '')}</code>
        </figcaption>
      </figure>
    )
  return (
    <figure className="cosa-pz">
      <button
        type="button"
        className={imagen ? 'mini-pz' : 'mini-pz falta'}
        aria-label={`Ver en grande: ${nombre}`}
        onClick={() => con.alAbrir(ruta)}
      >
        {imagen ? (
          <img src={imagen} alt="" onError={() => con.alFallar(ruta)} />
        ) : (
          <>
            <Icono nombre="reloj" />
            {hayPc ? 'Trayéndola de la PC…' : 'Se ve cuando la PC responda'}
          </>
        )}
      </button>
      {!sinPie && <figcaption className="nombre-pz">{nombre}</figcaption>}
    </figure>
  )
}

/** Un sitio citado con su vista previa; se abre en el navegador del celular. */
export function Sitio({ s }: { s: SitioCelular }) {
  return (
    <a
      className={s.titulo ? 'nota-vista sitio-citado' : 'nota-vista sitio-citado sin-vista'}
      href={s.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      {s.imagen ? (
        <img src={s.imagen} alt="" />
      ) : (
        <span className="sin-imagen" aria-hidden="true">
          {s.titulo ? (s.sitio[0] ?? '?').toUpperCase() : <Icono nombre="abrir" />}
        </span>
      )}
      <div className="vista-texto">
        <span className="vista-titulo">{s.titulo ?? s.url}</span>
        {s.descripcion && <span className="vista-descripcion">{s.descripcion}</span>}
        <span className="vista-sitio">{s.sitio}</span>
      </div>
    </a>
  )
}

/** Lo de una casilla, una opción o toda la pregunta; nada si no tiene nada. */
export function Lugar({
  l,
  sitios,
  con,
  seccion,
}: {
  l: LugarCelular | undefined
  /** Cómo se muestra un documento o una sección, entero. */
  seccion: (s: SeDecideCelular, i: number) => ReactNode
  sitios: readonly SitioCelular[]
  con: ConImagenes
}) {
  if (!l) return null
  const { secciones = [], faltan = [] } = l
  if ([l.maquetas, l.capturas, l.sitios, l.scripts, secciones, faltan].every((x) => x.length === 0))
    return null
  return (
    <div className="suyo">
      {l.maquetas.map((m) => (
        <Cosa
          key={m.archivo}
          ruta={rutaDeMaqueta(m.archivo)}
          nombre={m.nombre}
          falta={m.falta === true}
          con={con}
        />
      ))}
      {l.capturas.map((c) => (
        <Cosa
          key={c.ruta}
          ruta={c.ruta}
          nombre={c.nombre}
          sinPie={c.sinPie === true}
          falta={c.falta === true}
          con={con}
        />
      ))}
      {l.sitios.map((url) => (
        <Sitio key={url} s={sitios.find((x) => x.url === url) ?? { url, sitio: url }} />
      ))}
      {l.scripts.map((nombre) => (
        <div key={nombre} className="en-la-pc">
          <Icono nombre="scripts" />
          <div>
            {nombre}
            <span>Esto se hace en la PC</span>
          </div>
        </div>
      ))}
      {secciones.map(seccion)}
      {faltan.map((f) => (
        <figure key={f.cita} className="cosa-pz">
          <div className="mini-pz falta">
            <Icono nombre="error" />
            No se encontró.
          </div>
          <figcaption className="nombre-pz">
            {f.nombre && `${f.nombre} · `}
            <code>{f.cita}</code>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

/** El contexto, en texto. `oculto`: no se ve, pero se sigue midiendo por si se gira el teléfono. */
export function TextoContexto({
  texto,
  oculto = false,
  clase = '',
  alMedir,
}: {
  texto: string
  oculto?: boolean
  clase?: string
  alMedir: (renglones: number) => void
}) {
  const ref = useRef<HTMLParagraphElement>(null)
  useRenglones(ref, texto, alMedir)
  return (
    <div className={oculto ? 'contexto-oculto' : undefined} inert={oculto}>
      <p ref={ref} className={`contexto ${clase}`.trim()}>
        {texto}
      </p>
    </div>
  )
}

/** Cómo se hace una prueba o una tarea, a la vista hasta ocho renglones. */
export function Instrucciones({ texto }: { texto: string }) {
  const [renglones, setRenglones] = useState(0)
  const [abierto, setAbierto] = useState(false)
  const largo = renglones > RENGLONES_INSTRUCCIONES
  return (
    <div>
      <TextoContexto
        texto={texto}
        clase={largo && !abierto ? 'instrucciones-pz cerrado' : 'instrucciones-pz'}
        alMedir={setRenglones}
      />
      {largo && (
        <button
          type="button"
          className="boton sin-fondo chico detalles"
          aria-expanded={abierto}
          onClick={() => setAbierto((a) => !a)}
        >
          <Icono nombre="chev" style={abierto ? { transform: 'rotate(90deg)' } : undefined} />
          {abierto ? 'Mostrar menos' : 'Mostrar todo'}
        </button>
      )}
    </div>
  )
}
