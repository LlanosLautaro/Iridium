// Las pestañas del chat (En paralelo, PA-23, T-354, D-420; maqueta `chat-pestanas`): el Director, que no se cierra, y una
// por frente que trabaja, espera algo que dejó en marcha o tiene algo sin leer. Si no entran, pasan a otro renglón.
// Reemplazan al selector de PA-7. Las reglas, en `compartido/pestanas-chat.ts`.
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { deFondoDe, esperaFondo, esperaPrograma } from '../../../compartido/avanzando'
import { ordenCorta } from '../../../compartido/encargos-vista'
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
import { fichaDe, usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { MenuContextual, type Punto, puntoDelMenu } from '../../ui/MenuContextual'
import { useAhora } from './Ahora'
import { mismaCarpeta, releerCopias, Terminar, useParalelo } from './Paralelo'

const DICHO: Record<MarcaChat, string> = {
  trabaja: 'trabajando',
  espera: 'espera algo que dejó en marcha',
  leer: 'sin leer',
  quieta: 'leída',
}

interface Pestana {
  /** La carpeta de su conversación. */
  ruta: string
  clave: string
  nombre: string
  marca: MarcaChat
  /** Cómo está, en palabras: para el mouse y el lector de pantalla. */
  dicho: string
  abierta: boolean
  leer: boolean
  /** Se puede cerrar: no trabaja ni tiene algo sin leer. */
  cierra: boolean
  /** Se cerró: si se vuelve a abrir, se queda hasta cerrarla de nuevo. */
  cerrada: boolean
  /** La carpeta del frente en `docs/modulos/`; null, la del Director. */
  frente: string | null
  /** Su copia, si sigue abierta. */
  copia: CopiaParalelo | null
  movio: number
}

function usePestanas(proyecto: string, actual: string | null): { director: Pestana; frentes: Pestana[] } {
  const { copias, terminados } = useParalelo(proyecto)
  const ahora = useAhora(proyecto)
  const fichas = usarEstado((s) => s.fichas)
  const programas = usarEstado((s) => s.programas)
  const movimientos = usarEstado((s) => s.preferencias.movimientosChat)
  const armar = (
    ruta: string,
    nombre: string,
    frente: string | null,
    copia: CopiaParalelo | null,
  ): Pestana & { ve: boolean } => {
    const ficha = fichaDe(fichas, ruta)
    const enCola = copia && !ahora?.frenada ? ahora?.cola.find((e) => e.frente === copia.frente) : undefined
    const suyos = programas.filter((p) => mismaCarpeta(p.copia, ruta))
    const movimiento = movimientos[claveChat(ruta)] ?? SIN_MOVIMIENTO
    const d: DatosPestana = {
      trabaja: ficha?.estado === 'trabajando',
      espera: !!ficha?.fondo?.length || !!enCola || suyos.length > 0,
      abierta: frente ? !!actual && mismaCarpeta(actual, ruta) : actual === null,
      choca: copia?.choca?.cuando ?? null,
      movimiento,
    }
    const marca = marcaDe(d)
    const fondo = deFondoDe(ficha)
    const deSuyos = suyos.map((p) => ordenCorta(p.orden)).join(' · ')
    // Con las palabras de su chat (`useEspera`): lo de fondo primero (T-395).
    const enMarcha = (
      fondo.length > 0
        ? esperaFondo([...fondo, ...suyos.map((p) => p.orden)])
        : deSuyos
          ? esperaPrograma(deSuyos)
          : ''
    ).replace(/^E/, 'e')
    const hace = (marca === 'espera' && (enMarcha || enCola?.detalle)) || DICHO[marca]
    // El punto no se ve mientras trabaja o espera: que hay algo nuevo se dice acá (R-247).
    const dicho = marca !== 'leer' && porLeer(d) ? `${hace}, y tiene algo sin leer` : hace
    return {
      ruta,
      clave: claveChat(ruta),
      nombre,
      marca,
      dicho: copia?.falta ? 'la copia ya no está' : dicho,
      abierta: d.abierta,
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
  return {
    director: armar(proyecto, 'Director', null, null),
    frentes: [
      ...copias.map((c) => armar(c.carpeta, c.nombre, c.frente, c)),
      ...terminados.map((t) => armar(t.carpeta, t.nombre, t.frente, null)),
    ].filter((p) => p.ve),
  }
}

/** `fija`, la del Director: guarda su lugar aunque esté quieta, para que al trabajar no corra a las demás.
 * Esperar lleva el ícono de trabajar sin el verde, como la pestaña de un proyecto (R-246). */
function Marca({ marca, fija }: { marca: MarcaChat; fija: boolean }) {
  if (marca === 'quieta') return fija ? <span className="marca-chat" /> : null
  return (
    <span className={marca === 'trabaja' ? 'marca-chat trabaja' : 'marca-chat'}>
      {marca === 'leer' ? <span className="punto acento" /> : <Icono nombre="sync" gira />}
    </span>
  )
}

export function PestanasChat({ proyecto, actual }: { proyecto: string; actual: string | null }) {
  const { director, frentes: sueltas } = usePestanas(proyecto, actual)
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
          title={`${p.frente ? p.nombre : 'El chat del proyecto'}: ${p.dicho}${p.copia?.porAvance ? ' · la abrió el avance solo' : ''}`}
          onClick={() => elegir(p)}
        >
          <span className="nombre-pestana">{p.nombre}</span>
          <Marca marca={p.marca} fija={!p.frente} />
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
      {frentes.length > 0 && (
        <div
          ref={fila}
          className="pestanas-chat"
          role="tablist"
          aria-label="Con quién hablas"
          onKeyDown={conTecla}
          onMouseEnter={() => setFijas(frentes.map((p) => p.clave))}
          onMouseLeave={() => setFijas(null)}
        >
          {[director, ...frentes].map(pestana)}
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
