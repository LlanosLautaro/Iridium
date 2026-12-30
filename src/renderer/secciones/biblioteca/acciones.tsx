// Lo que hace el usuario con las versiones de una entrada (PL-I29, D-447): volver, borrar, elegir y deshacer, con el
// aviso que lo cuenta y lo deshace. Cada pedido lleva el último cambio que se veía: si después hubo otro, no se toca nada.
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { type CambioVisto, deCuando, type HechoBiblioteca } from '../../../compartido/biblioteca'
import { useFocoEnVentana } from '../../ui/focoEnVentana'
import { Icono } from '../../ui/Icono'

interface Aviso {
  /** Dónde se hizo: al ir a otro lugar, se va. */
  donde: string
  clase: '' | 'aviso' | 'error'
  titulo: string
  texto: string
  /** El título de la entrada. */
  entrada: string
  deshacer?: () => Promise<HechoBiblioteca>
}
interface Pregunta {
  ruta: string
  titulo: string
  ultimo: string | null
  callado: boolean
  por: { ruta: string; titulo: string }[]
}
type Entrada = { ruta: string; titulo: string }

/** `lugar`: lo que se está viendo; `releer`: pone al día lo que se ve. */
export function useAcciones(lugar: string, releer: () => void) {
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const [pregunta, setPregunta] = useState<Pregunta | null>(null)
  const ocupado = useRef(false)
  const aca = useRef(lugar)
  aca.current = lugar
  useEffect(() => {
    setAviso((a) => (a && a.donde !== lugar ? null : a))
  }, [lugar])

  const hacer = useCallback(
    async (
      { titulo }: { titulo: string },
      pedir: () => Promise<HechoBiblioteca>,
      listo: (r: HechoBiblioteca & { tipo: 'ok' }) => Omit<Aviso, 'donde' | 'clase' | 'entrada'> | null,
    ): Promise<HechoBiblioteca | null> => {
      // Un doble clic no lo hace dos veces.
      if (ocupado.current) return null
      ocupado.current = true
      const donde = aca.current
      const r = await pedir()
        .catch((): HechoBiblioteca => ({ tipo: 'error', texto: 'prueba en un momento' }))
        .finally(() => {
          ocupado.current = false
        })
      if (r.tipo === 'ok') {
        const a = listo(r)
        setAviso(a && { ...a, donde, clase: '', entrada: titulo })
      } else if (r.tipo === 'cambio')
        setAviso({
          donde,
          clase: 'aviso',
          entrada: titulo,
          titulo: `«${titulo}» cambió mientras la mirabas`,
          texto: 'No se tocó nada. Mira lo que dice ahora y, si todavía quieres, hazlo de nuevo.',
        })
      else if (r.tipo === 'error')
        setAviso({
          donde,
          clase: 'error',
          entrada: titulo,
          titulo: 'No se pudo',
          texto: `${r.texto.replace(/\.$/, '')}.`,
        })
      releer()
      return r
    },
    [releer],
  )

  /** Vuelve atrás el cambio que se acaba de hacer. */
  const deshacerCambio = (id: string) => () => window.iridium.volverBiblioteca(id, 'antes', id)

  const volver = (e: Entrada, id: string, a: 'antes' | 'despues', ultimo: string) =>
    hacer(
      e,
      () => window.iridium.volverBiblioteca(id, a, ultimo),
      (r) => {
        const cual = r.version ? `la versión ${deCuando(r.version, new Date())}` : 'la versión anterior'
        if (!r.cambio)
          return { titulo: `«${e.titulo}» ya estaba en ${cual}`, texto: 'No hizo falta cambiar nada.' }
        return {
          titulo: `«${e.titulo}» volvió a ${cual}`,
          texto: 'Es la que usan tus IA desde ahora. La que tenías queda en sus versiones.',
          deshacer: deshacerCambio(r.cambio),
        }
      },
    )

  const borrar = async (e: Entrada, ultimo: string | null, aunque: string[] = [], callado = false) => {
    const r = await hacer(
      e,
      () => window.iridium.borrarBiblioteca(e.ruta, ultimo, aunque),
      // En la entrada abierta lo cuenta la misma pantalla, que pasa a la de una borrada.
      (x) =>
        callado || !x.cambio
          ? null
          : {
              titulo: `Borraste «${e.titulo}»`,
              texto: 'Tus IA ya no la usan, pero queda guardada.',
              deshacer: deshacerCambio(x.cambio),
            },
    )
    setPregunta(
      r?.tipo === 'nombrada' ? { ruta: e.ruta, titulo: e.titulo, ultimo, callado, por: r.por } : null,
    )
    return r
  }

  const elegir = (e: Entrada, cual: 'mia' | 'nueva', ultimo: string | null, huella: string) =>
    hacer(
      e,
      () => window.iridium.elegirBiblioteca(e.ruta, cual, ultimo, huella),
      (r) => ({
        ...(cual === 'mia'
          ? { titulo: 'Te quedaste con la tuya', texto: 'Te vuelve a avisar solo si sale otra.' }
          : {
              titulo: 'Ahora se usa la nueva',
              texto: 'La tuya queda en sus versiones y puedes volver a ella.',
            }),
        deshacer: () => window.iridium.deshacerEleccionBiblioteca(e.ruta, r.cambio ?? ultimo),
      }),
    )

  /** Deshacer lo del aviso; `despues`, a dónde va el foco (el botón ya no está). */
  const deshacer = async (
    e: { titulo: string },
    pedir: () => Promise<HechoBiblioteca>,
    despues: () => void,
  ) => {
    const r = await hacer(e, pedir, () => null)
    if (r?.tipo === 'ok') despues()
  }

  return {
    aviso: aviso?.donde === lugar ? aviso : null,
    pregunta,
    noPreguntar: () => setPregunta(null),
    volver,
    borrar,
    elegir,
    deshacer,
  }
}
export type Acciones = ReturnType<typeof useAcciones>

/** Lo que se acaba de hacer, con Deshacer: fuera de lo que se desliza, para que se vea esté donde esté la lista. */
export function AvisoDeAccion({ acciones }: { acciones: Acciones }) {
  const { aviso } = acciones
  const boton = useRef<HTMLButtonElement>(null)
  const caja = useRef<HTMLDivElement>(null)
  // El botón que se tocó puede haberse ido con el cambio: el foco va a Deshacer, o al aviso.
  useEffect(() => {
    if (aviso) (boton.current ?? caja.current)?.focus()
  }, [aviso])
  if (!aviso) return null
  const { deshacer } = aviso
  return (
    <div
      ref={caja}
      tabIndex={-1}
      className={`recuadro bi-aviso ${aviso.clase}`}
      role={aviso.clase ? 'alert' : 'status'}
    >
      <Icono nombre={aviso.clase ? 'espera' : 'check'} />
      <div className="cuerpo-recuadro">
        <strong>{aviso.titulo}</strong>
        <span>{aviso.texto}</span>
        {deshacer && (
          <div className="acciones-recuadro">
            <button
              ref={boton}
              type="button"
              className="boton secundario chico"
              onClick={() => {
                const cuerpo =
                  caja.current?.parentElement?.querySelector<HTMLElement>('.bi-cuerpo:not([hidden])')
                void acciones.deshacer({ titulo: aviso.entrada }, deshacer, () => cuerpo?.focus())
              }}
            >
              Deshacer
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

const enumerar = (t: readonly string[]) =>
  t.length < 2 ? (t[0] ?? '') : `${t.slice(0, -1).join(', ')} y ${t.at(-1)}`
/** Cuántas se nombran en el cuadro; el resto se cuenta. */
const NOMBRADAS = 6

/** Antes de borrar una que otras nombran: cuáles son. */
export function PreguntaBorrar({ acciones, alBorrar }: { acciones: Acciones; alBorrar: () => void }) {
  const p = acciones.pregunta
  return p ? createPortal(<Cuadro p={p} acciones={acciones} alBorrar={alBorrar} />, document.body) : null
}
function Cuadro({ p, acciones, alBorrar }: { p: Pregunta; acciones: Acciones; alBorrar: () => void }) {
  const cuadro = useRef<HTMLDivElement>(null)
  const no = useRef<HTMLButtonElement>(null)
  useFocoEnVentana(cuadro)
  useEffect(() => no.current?.focus(), [])
  const una = p.por.length === 1
  const nombres = p.por.slice(0, NOMBRADAS).map((x) => `«${x.titulo}»`)
  if (p.por.length > NOMBRADAS) nombres.push(`${p.por.length - NOMBRADAS} más`)
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: el velo solo cierra con un clic afuera del cuadro.
    // biome-ignore lint/a11y/useKeyWithClickEvents: Esc lo atiende el cuadro.
    <div className="velo" onClick={(e) => e.target === e.currentTarget && acciones.noPreguntar()}>
      <div
        ref={cuadro}
        className="cuadro"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="borrar-entrada-t"
        aria-describedby="borrar-entrada-d"
        onKeyDown={(e) => {
          if (e.key !== 'Escape') return
          e.stopPropagation()
          acciones.noPreguntar()
        }}
      >
        <h2 id="borrar-entrada-t">¿Borrar «{p.titulo}»?</h2>
        <p id="borrar-entrada-d">
          Tus IA dejan de usarla. {una ? 'Otra entrada la nombra' : `${p.por.length} entradas la nombran`} y
          ese enlace deja de llevar a algún lado: {enumerar(nombres)}.
        </p>
        <p>Queda guardada: la recuperas cuando quieras desde Cambios.</p>
        <div className="pie">
          <button ref={no} type="button" className="boton sin-fondo" onClick={acciones.noPreguntar}>
            Cancelar
          </button>
          <button
            type="button"
            className="boton peligroso"
            onClick={() =>
              void acciones
                .borrar(
                  p,
                  p.ultimo,
                  p.por.map((x) => x.ruta),
                  p.callado,
                )
                .then((r) => r?.tipo === 'ok' && alBorrar())
            }
          >
            Borrar la entrada
          </button>
        </div>
      </div>
    </div>
  )
}

/** Si el último cambio de una entrada se puede deshacer borrándola: la sumó, y no hay anterior. */
export const seDeshaceBorrando = (c: CambioVisto) => c.que === 'sumada' || c.que === 'recuperada'
