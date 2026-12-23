// Ordenar las etiquetas (T-317; `modulos/enlaces/ux.md` › EN-15): los tipos y los temas con cuántos enlaces tiene cada
// uno. Renombrar una la cambia en todos sus enlaces; con el nombre de otra (o con Juntar con…) quedan en una sola, y
// antes se dice cuántos pasan, porque no se puede deshacer.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  type ClaseEtiqueta,
  destinoDeEtiqueta,
  etiquetasDe,
  type ListaEnlaces,
  usosDeEtiquetas,
} from '../../../compartido/enlaces'
import { useFocoEnVentana } from '../../ui/focoEnVentana'
import { Icono } from '../../ui/Icono'

const contar = (n: number) => (n === 0 ? 'sin enlaces' : `${n} ${n === 1 ? 'enlace' : 'enlaces'}`)

interface Cambiando {
  clase: ClaseEtiqueta
  vieja: string
  texto: string
}

export function OrdenarEtiquetas({
  lista,
  cerrar,
  listo,
}: {
  lista: ListaEnlaces
  cerrar: () => void
  /** Una etiqueta cambió de nombre o se juntó con otra. */
  listo: (clase: ClaseEtiqueta, vieja: string, nombre: string) => void
}) {
  const [cambiando, setCambiando] = useState<Cambiando | null>(null)
  const [hecho, setHecho] = useState<{ texto: string; error: boolean } | null>(null)
  const [guardando, setGuardando] = useState(false)
  const cuadro = useRef<HTMLDivElement>(null)
  const botonCerrar = useRef<HTMLButtonElement>(null)
  useFocoEnVentana(cuadro)
  useEffect(() => botonCerrar.current?.focus(), [])

  /** El foco a Renombrar de una etiqueta: al cancelar, la misma; al guardar, la que quedó. */
  const enfocar = (clase: ClaseEtiqueta, nombre: string) =>
    requestAnimationFrame(() =>
      cuadro.current
        ?.querySelector<HTMLElement>(`[data-etiqueta="${CSS.escape(`${clase}:${nombre}`)}"] button`)
        ?.focus(),
    )
  const cancelar = () => {
    if (!cambiando) return
    enfocar(cambiando.clase, cambiando.vieja)
    setCambiando(null)
  }

  // Esc cancela lo que se escribe; sin nada a medio escribir, cierra la ventana.
  const alEsc = useRef(() => {})
  alEsc.current = () => (cambiando ? cancelar() : cerrar())
  useEffect(() => {
    const tecla = (x: KeyboardEvent) => {
      if (x.key !== 'Escape') return
      x.preventDefault()
      x.stopPropagation()
      alEsc.current()
    }
    window.addEventListener('keydown', tecla, true)
    return () => window.removeEventListener('keydown', tecla, true)
  }, [])

  const todas = etiquetasDe(lista.enlaces, lista.vocabulario)
  const grupos = [
    { clase: 'tipo' as const, titulo: 'Tipos', nombres: todas.tipos },
    { clase: 'tema' as const, titulo: 'Temas', nombres: todas.temas },
  ]

  const guardar = async (c: Cambiando) => {
    setGuardando(true)
    try {
      const r = await window.iridium.renombrarEtiqueta(c.clase, c.vieja, c.texto)
      setCambiando(null)
      if (!r) {
        setHecho({ texto: `«${c.vieja}» no cambió: ya no estaba así.`, error: true })
        return
      }
      setHecho({
        texto: r.junta
          ? `«${c.vieja}» se juntó con «${r.nombre}» (${contar(r.enlaces)}).`
          : `«${c.vieja}» ahora es «${r.nombre}» (${contar(r.enlaces)}).`,
        error: false,
      })
      listo(c.clase, c.vieja, r.nombre)
      // La lista llega un momento después: el foco, cuando la fila nueva ya está.
      setTimeout(() => enfocar(c.clase, r.nombre), 150)
    } catch {
      setHecho({ texto: `No se pudo cambiar «${c.vieja}».`, error: true })
    } finally {
      setGuardando(false)
    }
  }

  return createPortal(
    <div className="velo capa-cuadro">
      <div
        ref={cuadro}
        className="cuadro en-ordenar"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ordenar-etiquetas-t"
      >
        <h2 id="ordenar-etiquetas-t">Ordenar las etiquetas</h2>
        <p>Lo que cambies acá cambia en todos los enlaces, también en los del historial.</p>
        <div className="en-ordenar-lista">
          {grupos.map(({ clase, titulo, nombres }) => {
            const usos = usosDeEtiquetas(lista.enlaces, clase)
            return (
              nombres.length > 0 && (
                <section key={clase} aria-labelledby={`ordenar-${clase}`}>
                  <h3 className="bloque-titulo" id={`ordenar-${clase}`}>
                    {titulo} <span className="cuenta">{nombres.length}</span>
                  </h3>
                  <div className="filas con-lineas">
                    {nombres.map((n) =>
                      cambiando?.clase === clase && cambiando.vieja === n ? (
                        <Cambiar
                          key={n}
                          c={cambiando}
                          nombres={nombres}
                          usos={usos.get(n) ?? 0}
                          guardando={guardando}
                          escribir={(texto) => setCambiando({ ...cambiando, texto })}
                          guardar={() => void guardar(cambiando)}
                          cancelar={cancelar}
                        />
                      ) : (
                        <div className="fila en-etiqueta" key={n} data-etiqueta={`${clase}:${n}`}>
                          <span className="principal-fila">
                            <span className="titulo-fila" title={n}>
                              {n}
                            </span>
                          </span>
                          <span className="meta">{contar(usos.get(n) ?? 0)}</span>
                          <button
                            type="button"
                            className="boton sin-fondo chico"
                            aria-label={`Renombrar ${n}`}
                            onClick={() => {
                              setHecho(null)
                              setCambiando({ clase, vieja: n, texto: n })
                            }}
                          >
                            Renombrar
                          </button>
                          <select
                            className="selector sin-borde en-juntar"
                            aria-label={`Juntar ${n} con otra`}
                            value=""
                            disabled={nombres.length < 2}
                            onChange={(x) => {
                              setHecho(null)
                              setCambiando({ clase, vieja: n, texto: x.target.value })
                            }}
                          >
                            <option value="">Juntar con…</option>
                            {nombres
                              .filter((o) => o !== n)
                              .map((o) => (
                                <option key={o} value={o}>
                                  {o}
                                </option>
                              ))}
                          </select>
                        </div>
                      ),
                    )}
                  </div>
                </section>
              )
            )
          })}
        </div>
        <div className="pie en-ordenar-pie">
          <span className={hecho?.error ? 'senal rojo' : 'en-hecho'} role="status">
            {hecho?.texto}
          </span>
          <button ref={botonCerrar} type="button" className="boton secundario" onClick={cerrar}>
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/** La etiqueta que se está cambiando: el nombre nuevo y, si es el de otra, qué pasa al juntarlas. */
function Cambiar({
  c,
  nombres,
  usos,
  guardando,
  escribir,
  guardar,
  cancelar,
}: {
  c: Cambiando
  nombres: readonly string[]
  usos: number
  guardando: boolean
  escribir: (texto: string) => void
  guardar: () => void
  cancelar: () => void
}) {
  const campo = useRef<HTMLInputElement>(null)
  useEffect(() => {
    campo.current?.focus()
    campo.current?.select()
  }, [])
  const destino = destinoDeEtiqueta(c.texto, c.clase, c.vieja, nombres)
  const puede = destino !== null && !guardando
  // El aviso aparece debajo del campo: en la última fila a la vista quedaría tapado, y juntar no se puede deshacer.
  const bloque = useRef<HTMLDivElement>(null)
  // biome-ignore lint/correctness/useExhaustiveDependencies: se corre cada vez que cambia lo que dice el aviso.
  useLayoutEffect(() => {
    bloque.current?.scrollIntoView({ block: 'nearest' })
  }, [destino?.nombre, destino?.junta])
  return (
    <div className="en-cambiar" ref={bloque}>
      <div className="en-cambiar-linea">
        <input
          ref={campo}
          className="campo chico"
          aria-label={`El nombre nuevo de ${c.vieja}`}
          aria-describedby="en-que-pasa"
          maxLength={60}
          value={c.texto}
          onChange={(x) => escribir(x.target.value)}
          onKeyDown={(x) => {
            if (x.key !== 'Enter') return
            x.preventDefault()
            if (puede) guardar()
          }}
        />
        <button type="button" className="boton secundario chico" disabled={!puede} onClick={guardar}>
          {destino?.junta ? 'Juntar' : 'Renombrar'}
        </button>
        <button type="button" className="boton sin-fondo chico" onClick={cancelar}>
          Cancelar
        </button>
      </div>
      <p id="en-que-pasa" className="en-que-pasa" role="status">
        {destino?.junta ? (
          <>
            <Icono nombre="espera" />
            <span>
              Ya existe «{destino.nombre}». {pasan(usos, destino.nombre)} «{c.vieja}» deja de existir. No se
              puede deshacer.
            </span>
          </>
        ) : destino && destino.nombre !== c.texto.trim() ? (
          `Va a quedar como «${destino.nombre}».`
        ) : (
          ''
        )}
      </p>
    </div>
  )
}

const pasan = (n: number, a: string) =>
  n === 0
    ? 'Ningún enlace la tiene;'
    : n === 1
      ? `Su enlace pasa a «${a}» y`
      : `Sus ${n} enlaces pasan a «${a}» y`
