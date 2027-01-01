// Las pestañas del chat (En paralelo, PA-23, T-354, D-420; maqueta `chat-pestanas`): el Director, que no se cierra, y una
// por frente que trabaja, corre un programa o tiene algo sin leer. Los que están en la fila de un turno van juntos en un
// botón (T-440, D-479). Si no entran, pasan a otro renglón.
// Reemplazan al selector de PA-7. Las reglas, en `compartido/pestanas-chat.ts`.
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import type { RecursoVisto } from '../../../compartido/encargos-vista'
import {
  decir,
  dicho,
  type EnFila,
  type EstadoIA,
  estadoDe,
  estadoDeEncargo,
  nombreDeFila,
  porRecurso,
} from '../../../compartido/estado-ia'
import {
  claveChat,
  type DatosPestana,
  faltaLeer,
  type MarcaChat,
  marcaDe,
  ordenar,
  porLeer,
  SIN_MOVIMIENTO,
  seCierra,
  seVe,
} from '../../../compartido/pestanas-chat'
import type { CopiaParalelo } from '../../../compartido/puente'
import { usarEstado } from '../../estado'
import { MarcaIA, useIas, useMinutos } from '../../marco/MarcaIA'
import { Icono } from '../../ui/Icono'
import { Menu } from '../../ui/Menu'
import { MenuContextual, type Punto, puntoDelMenu } from '../../ui/MenuContextual'
import { useAhora } from './Ahora'
import { mismaCarpeta, releerCopias, Terminar, useParalelo } from './Paralelo'

const DICHO: Record<MarcaChat, string> = {
  trabaja: 'trabajando',
  espera: 'espera',
  leer: 'sin leer',
  quieta: 'leída',
}

interface Pestana {
  /** La carpeta de su conversación. */
  ruta: string
  clave: string
  nombre: string
  marca: MarcaChat
  estado: EstadoIA | null
  /** Cómo está, en palabras: para el lector de pantalla y, en `titulo`, para el mouse. */
  dicho: string
  titulo: string
  abierta: boolean
  leer: boolean
  /** Se puede cerrar: no trabaja ni tiene algo sin leer. */
  cierra: boolean
  /** Se cerró: si se vuelve a abrir, se queda hasta cerrarla de nuevo. */
  cerrada: boolean
  /** El título de su encargo abierto. */
  encargo: string | null
  /** La carpeta del frente en `docs/modulos/`; null, la del Director. */
  frente: string | null
  /** Su copia, si sigue abierta. */
  copia: CopiaParalelo | null
  movio: number
}

/** Un frente en la fila de un turno: no tiene pestaña, está en el botón. */
type PestanaEnFila = Pestana & { estado: EnFila }

function usePestanas(
  proyecto: string,
  actual: string | null,
): { director: Pestana; frentes: Pestana[]; fila: [RecursoVisto, PestanaEnFila[]][] } {
  const { copias, terminados } = useParalelo(proyecto)
  const ahora = useAhora(proyecto)
  const ias = useIas()
  const hora = useMinutos()
  const movimientos = usarEstado((s) => s.preferencias.movimientosChat)
  const armar = (
    ruta: string,
    nombre: string,
    frente: string | null,
    copia: CopiaParalelo | null,
  ): Pestana & { ve: boolean } => {
    const encargo =
      copia &&
      [...(ahora?.trabajando ?? []), ...(ahora?.cola ?? [])].find((e) => e.frente === copia.frente && e.copia)
    const estado =
      estadoDe(ias, ruta) ?? (ahora && encargo ? quieto(estadoDeEncargo(ahora, encargo, ias)) : null)
    const movimiento = movimientos[claveChat(ruta)] ?? SIN_MOVIMIENTO
    const d: DatosPestana = {
      trabaja: estado?.e === 'trabaja',
      espera: estado !== null && estado.e !== 'trabaja',
      abierta: frente ? !!actual && mismaCarpeta(actual, ruta) : actual === null,
      choca: copia?.choca?.cuando ?? null,
      movimiento,
    }
    const marca = marcaDe(d)
    const espera = marca === 'espera' && estado !== null
    const hace = espera ? dicho(estado, hora) : DICHO[marca]
    // El punto no se ve mientras trabaja o espera: que hay algo nuevo se dice acá (R-247).
    const nuevo = marca !== 'leer' && porLeer(d)
    const falta = copia?.falta ? 'la copia ya no está' : null
    return {
      ruta,
      clave: claveChat(ruta),
      nombre,
      marca,
      estado,
      dicho: falta ?? (nuevo ? `${hace}, y tiene algo sin leer` : hace),
      titulo:
        falta === null && espera
          ? `${decir(estado, hora)}${nuevo ? '. Tiene algo sin leer' : ''}`
          : `${frente ? nombre : 'El chat del proyecto'}: ${falta ?? (nuevo ? `${hace}, y tiene algo sin leer` : hace)}`,
      abierta: d.abierta,
      encargo: encargo?.titulo ?? null,
      frente,
      leer: faltaLeer(d),
      cierra: seCierra(d),
      cerrada: movimiento.cerrada > 0,
      copia,
      movio: movimiento.movio || (copia?.desde ?? 0),
      // La de una copia ya cerrada, solo si se movió desde que hay pestañas: las de antes están en Anteriores.
      ve: seVe(d) && (!frente || !!copia || d.abierta || movimiento.movio > 0),
    }
  }
  const todas = [
    ...copias.map((c) => armar(c.carpeta, c.nombre, c.frente, c)),
    ...terminados.map((t) => armar(t.carpeta, t.nombre, t.frente, null)),
  ]
  const enFila = todas.filter((p): p is typeof p & { estado: EnFila } => p.estado?.e === 'fila')
  return {
    director: armar(proyecto, 'Director', null, null),
    // La de uno en la fila se ve solo mientras se lo mira.
    frentes: todas.filter((p) => (p.estado?.e === 'fila' ? p.abierta : p.ve)),
    fila: porRecurso(
      enFila.sort((a, b) => a.estado.lugar - b.estado.lugar),
      (p) => p.estado.recurso,
    ),
  }
}

/** Lo que no está en marcha según las fichas: la lista de encargos puede ir atrás, y no la enciende. */
const quieto = (e: EstadoIA | null) => (e?.e === 'espera' || e?.e === 'frenado' ? e : null)

/** La del Director guarda su lugar aunque esté quieta, para que al trabajar no corra a las demás. */
function Marca({ p }: { p: Pestana }) {
  if (p.marca === 'quieta') return p.frente ? null : <span className="marca-chat" />
  return (
    <span className="marca-chat">
      {p.marca === 'leer' ? <span className="punto acento" /> : p.estado && <MarcaIA estado={p.estado} />}
    </span>
  )
}

/** Los que están en la fila, en su orden: no trabajan, y como pestañas se confundían con los que sí (D-479). */
function BotonFila({
  grupos,
  elegir,
}: {
  grupos: [RecursoVisto, PestanaEnFila[]][]
  elegir: (p: Pestana) => void
}) {
  const n = grupos.reduce((t, [, xs]) => t + xs.length, 0)
  return (
    <Menu
      clase="menu-fila"
      titulo="Esperan un turno: su IA está apagada y vuelve sola cuando le toca"
      enLista
      boton={
        <>
          En la fila <span className="cuenta">{n}</span>
        </>
      }
    >
      {(cerrar) =>
        grupos.map(([recurso, xs]) => (
          // biome-ignore lint/a11y/useSemanticElements: un grupo de opciones de un menú, no de un formulario.
          <div key={recurso} role="group" aria-label={nombreDeFila(recurso)}>
            {(grupos.length > 1 || recurso !== 'pruebas') && (
              <p className="titulo-menu">{nombreDeFila(recurso)}</p>
            )}
            {xs.map((p) => (
              <button
                key={p.clave}
                type="button"
                role="menuitem"
                title={p.titulo}
                aria-current={p.abierta || undefined}
                onClick={() => {
                  cerrar()
                  elegir(p)
                }}
              >
                <MarcaIA estado={p.estado} />
                <span className="principal-fila">
                  <span className="titulo-fila">{p.nombre}</span>
                  {p.encargo && <span className="detalle">{p.encargo}</span>}
                </span>
              </button>
            ))}
          </div>
        ))
      }
    </Menu>
  )
}

export function PestanasChat({ proyecto, actual }: { proyecto: string; actual: string | null }) {
  const { director, frentes: sueltas, fila: enFila } = usePestanas(proyecto, actual)
  const cambiarVista = usarEstado((s) => s.cambiarVista)
  const irASeccion = usarEstado((s) => s.irASeccion)
  const moverChats = usarEstado((s) => s.moverChats)
  const [menu, setMenu] = useState<{ en: Punto; clave: string } | null>(null)
  const [terminando, setTerminando] = useState<CopiaParalelo | null>(null)
  const [fijas, setFijas] = useState<string[] | null>(null)
  const fila = useRef<HTMLDivElement>(null)
  const enfocar = useRef(false)
  const frentes = ordenar(sueltas, fijas)
  const abierta = [director, ...frentes].find((p) => p.abierta) ?? director

  // Lo que llega a la que se está viendo ya se lee, también mientras trabaja: al salir no vuelve a decirlo (T-399).
  useEffect(() => {
    if (abierta.leer) moverChats([abierta.ruta], { visto: Date.now() })
  }, [abierta.leer, abierta.ruta, moverChats])

  // Abrir una cerrada (Ver en paralelo) la trae de vuelta: se queda aunque después se mire otra.
  useEffect(() => {
    if (abierta.frente && abierta.cerrada) moverChats([abierta.ruta], { cerrada: 0 })
  }, [abierta.frente, abierta.cerrada, abierta.ruta, moverChats])

  // Con el teclado, el foco sigue a la elegida.
  useEffect(() => {
    if (!enfocar.current) return
    enfocar.current = false
    fila.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus()
  })

  const elegir = (p: Pestana) => {
    // Una copia borrada a mano no avisa: se mira al tocarla.
    releerCopias(proyecto)
    cambiarVista(proyecto, { chatEn: p.frente ? p.ruta : null })
  }
  const cerrar = (cuales: Pestana[]) => {
    if (cuales.length === 0) return
    // Primero se sale de ella: abierta, dejaría de contar como cerrada.
    if (cuales.some((p) => p.abierta)) cambiarVista(proyecto, { chatEn: null })
    moverChats(
      cuales.map((p) => p.ruta),
      { cerrada: Date.now(), visto: Date.now() },
    )
  }
  const conTecla = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.shiftKey || !(e.target as HTMLElement).matches('[role="tab"]')) return
    const todas = [director, ...frentes]
    const i = todas.indexOf(abierta)
    if (e.key === 'Delete') {
      if (!abierta.frente || !abierta.cierra) return
      cerrar([abierta])
    } else {
      const a: Record<string, number> = {
        ArrowRight: (i + 1) % todas.length,
        ArrowLeft: (i - 1 + todas.length) % todas.length,
        Home: 0,
        End: todas.length - 1,
      }
      const destino = todas[a[e.key] ?? -1]
      if (!destino) return
      elegir(destino)
    }
    e.preventDefault()
    enfocar.current = true
  }

  const delMenu = menu ? frentes.find((p) => p.clave === menu.clave) : undefined
  const leidas = frentes.filter((p) => p.cierra && !p.abierta)
  const pestana = (p: Pestana) => {
    const cerrable = p.frente !== null && p.cierra
    return (
      // biome-ignore lint/a11y/noStaticElementInteractions: el menú también se abre con el teclado, desde la pestaña.
      <div
        key={p.clave}
        role="presentation"
        className={[
          'pestana-chat',
          p.abierta && 'elegida',
          p.marca === 'leer' && 'sin-leer',
          p.copia?.falta && 'falta',
        ]
          .filter(Boolean)
          .join(' ')}
        onContextMenu={(e) => {
          if (!p.frente) return
          e.preventDefault()
          setMenu({ en: puntoDelMenu(e), clave: p.clave })
        }}
      >
        <button
          type="button"
          role="tab"
          aria-selected={p.abierta}
          tabIndex={p.abierta ? 0 : -1}
          aria-label={`${p.nombre}, ${p.dicho}`}
          title={`${p.titulo}${p.copia?.porAvance ? ' · la abrió el avance solo' : ''}`}
          onClick={() => elegir(p)}
        >
          <span className="nombre-pestana">{p.nombre}</span>
          <Marca p={p} />
        </button>
        {cerrable && (
          <button
            type="button"
            className="cerrar"
            tabIndex={-1}
            title="Cerrar"
            aria-label={`Cerrar ${p.nombre}`}
            onClick={() => cerrar([p])}
          >
            <Icono nombre="x" />
          </button>
        )}
      </div>
    )
  }

  return (
    <>
      {(frentes.length > 0 || enFila.length > 0) && (
        // biome-ignore lint/a11y/noStaticElementInteractions: el mouse encima solo deja quietas las pestañas.
        <div
          className="pestanas-chat"
          onMouseEnter={() => setFijas(frentes.map((p) => p.clave))}
          onMouseLeave={() => setFijas(null)}
        >
          <div
            ref={fila}
            className="solo-pestanas"
            role="tablist"
            aria-label="Con quién hablas"
            onKeyDown={conTecla}
          >
            {[director, ...frentes].map(pestana)}
          </div>
          {enFila.length > 0 && <BotonFila grupos={enFila} elegir={elegir} />}
        </div>
      )}
      {menu && delMenu && (
        <MenuContextual en={menu.en} etiqueta={`Pestaña ${delMenu.nombre}`} cerrar={() => setMenu(null)}>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenu(null)
              cambiarVista(proyecto, { pestanaMapa: delMenu.frente })
              irASeccion(proyecto, 'mapa')
            }}
          >
            Ver en Frentes
          </button>
          {delMenu.copia && !delMenu.copia.deEncargo && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenu(null)
                setTerminando(delMenu.copia)
              }}
            >
              {delMenu.copia.falta ? 'Quitar' : 'Terminar en paralelo'}
            </button>
          )}
          <hr />
          <button
            type="button"
            role="menuitem"
            disabled={delMenu.marca === 'trabaja'}
            title={delMenu.marca === 'trabaja' ? 'Se puede cerrar cuando termine' : undefined}
            onClick={() => {
              setMenu(null)
              cerrar([delMenu])
            }}
          >
            Cerrar
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={leidas.length === 0}
            onClick={() => {
              setMenu(null)
              cerrar(leidas)
            }}
          >
            Cerrar las leídas
          </button>
        </MenuContextual>
      )}
      {terminando && (
        <Terminar
          proyecto={proyecto}
          c={terminando}
          cerrar={() => setTerminando(null)}
          listo={() => {
            const era = terminando.carpeta
            setTerminando(null)
            if (actual && mismaCarpeta(actual, era)) cambiarVista(proyecto, { chatEn: null })
            moverChats([era], { cerrada: Date.now(), visto: Date.now() })
          }}
        />
      )}
    </>
  )
}
