// «Para revisar» de Ideas (frente Enlaces, EN-I3, D-377; `modulos/enlaces/ux.md` › EN-8 y EN-W3; la maqueta
// `ideas-proyecto-enlaces.html`): los enlaces por ver del proyecto o, en el inicio, los que no tienen proyecto. Viven en
// Enlaces: acá se abren, se citan para revisarlos con la IA, se marcan vistos y se borran (T-381); lo demás (la ficha, el
// historial) está allá.
import { type MouseEvent, useState } from 'react'
import { type Enlace, enHistorial, fechaCorta, SIN_PROYECTO, tituloDe } from '../../../compartido/enlaces'
import { citaRevisar, detalleParaRevisar, type EnlacesDeIdeas } from '../../../compartido/ideas'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { MenuContextual, type Punto, puntoDelMenu } from '../../ui/MenuContextual'
import { CuadroBorrar } from '../enlaces/CuadroBorrar'

/** Los que se ven: por ver, lo más nuevo arriba, y los que dejaron de estarlo mientras se miraba Ideas (`quedan`). */
export function enlacesALaVista(e: EnlacesDeIdeas | undefined, quedan: ReadonlySet<string>): Enlace[] {
  return (e?.lista ?? [])
    .filter((x) => x.estado === 'por-ver' || (quedan.has(x.id) && !enHistorial(x)))
    .sort((a, b) => b.anotado.localeCompare(a.anotado))
}

/** Cuántos se ven en «Todo» (T-308): con muchos, la lista de enlaces dejaba las ideas del proyecto muy abajo. */
export const ENLACES_EN_TODO = 5

export const cuantosPorVer = (e: EnlacesDeIdeas | undefined): number =>
  (e?.lista ?? []).filter((x) => x.estado === 'por-ver').length

/** Lleva a Enlaces con los de este proyecto (o los sin proyecto); null si no hay ninguno para ver allá. */
export function VerEnEnlaces({ enlaces, nombre }: { enlaces: EnlacesDeIdeas; nombre: string }) {
  const irAEnlaces = useIrAEnlaces(enlaces)
  const n = enlaces.lista.filter((e) => !enHistorial(e)).length
  if (!n) return null
  const de = enlaces.carpeta === null ? 'sin proyecto' : `de ${nombre}`
  return (
    <button type="button" className="derecha boton sin-fondo chico" onClick={() => irAEnlaces(null)}>
      <Icono nombre="enlace" />
      {n === 1 ? `El enlace ${de} en Enlaces` : `Los ${n} ${de} en Enlaces`}
    </button>
  )
}

function useIrAEnlaces(enlaces: EnlacesDeIdeas) {
  const cambiarEnlaces = usarEstado((s) => s.cambiarEnlaces)
  const irA = usarEstado((s) => s.irA)
  return (abrir: string | null) => {
    cambiarEnlaces({
      filtro: 'todos',
      busqueda: '',
      etiqueta: '',
      proyecto: enlaces.carpeta ?? SIN_PROYECTO,
      abrir,
    })
    irA('enlaces')
  }
}

export function ParaRevisar({
  ruta,
  enlaces,
  visibles,
  nombre,
  yaEstaba,
  verTodos,
  quedar,
  alCambiar,
  alBorrar,
  alFallo,
}: {
  ruta: string
  enlaces: EnlacesDeIdeas
  visibles: Enlace[]
  /** El proyecto, como lo nombra el pedido de revisar. */
  nombre: string
  /** El que se acaba de pegar y ya estaba (EN-2). */
  yaEstaba: string | null
  /** En «Todo» se ven los primeros y esto lleva a los demás; null si se ven todos. */
  verTodos: (() => void) | null
  /** Sigue a la vista hasta salir de Ideas, aunque deje de estar por ver (EN-8). */
  quedar: (id: string) => void
  alCambiar: () => void
  /** Se borró uno: vuelve a leer la lista y deja el foco en un lugar útil. */
  alBorrar: () => Promise<void>
  alFallo: (titulo: string, mensaje: string) => void
}) {
  const citar = usarEstado((s) => s.citar)
  const irAEnlaces = useIrAEnlaces(enlaces)
  const [menu, setMenu] = useState<{ id: string; en: Punto } | null>(null)
  /** El que pide confirmar Borrar del todo… (EN-8). */
  const [borrando, setBorrando] = useState<Enlace | null>(null)
  const hoy = new Date()
  const delMenu = menu ? visibles.find((e) => e.id === menu.id) : undefined

  const hacer = async (e: Enlace, titulo: string, que: () => Promise<void>) => {
    quedar(e.id)
    try {
      await que()
    } catch (x) {
      alFallo(titulo, x instanceof Error ? x.message : String(x))
    }
    alCambiar()
  }
  const abrir = (e: Enlace) =>
    hacer(e, 'No se pudo abrir el enlace', () => window.iridium.abrirEnlaceGuardado(e.id))
  // El mismo botón otra vez lo vuelve a por ver.
  const yaLoVi = (e: Enlace) =>
    hacer(e, 'No se pudo cambiar el enlace', () =>
      window.iridium.estadoEnlace(e.id, e.estado === 'por-ver' ? 'visto' : 'por-ver'),
    )
  // Revisar con la IA (ID-9, Q-182): el pedido queda citado en la conversación de al lado, sin enviar.
  const revisar = (e: Enlace) => citar(ruta, citaRevisar(e, nombre))
  // El que se acaba de pegar y ya estaba se ve siempre, aunque por su fecha quede más abajo.
  const alaVista = verTodos ? visibles.filter((e, i) => i < ENLACES_EN_TODO || e.id === yaEstaba) : visibles
  const faltan = visibles.length - alaVista.length
  const nombreVisto = (e: Enlace) => (e.estado === 'por-ver' ? 'Ya lo vi' : 'Volver a por ver')

  return (
    <section className="bloque" aria-label="Para revisar">
      <h2 className="bloque-titulo">
        Para revisar <span className="cuenta">{cuantosPorVer(enlaces)}</span>
        <VerEnEnlaces enlaces={enlaces} nombre={nombre} />
      </h2>
      <div className="filas con-lineas">
        {alaVista.map((e) => (
          <div key={e.id} className="fila idp-item con-detalle" data-id={e.id}>
            <button
              type="button"
              className="idp-abrir"
              title={e.url}
              onClick={() => void abrir(e)}
              onContextMenu={(x: MouseEvent<HTMLElement>) => {
                x.preventDefault()
                setMenu({ id: e.id, en: puntoDelMenu(x) })
              }}
            >
              <span className="icono-fila">
                <Icono nombre="enlace" />
              </span>
              <span className="principal-fila">
                <span className="titulo-fila">{tituloDe(e)}</span>
                <span className="detalle">{detalleParaRevisar(e)}</span>
              </span>
            </button>
            <span className="acciones">
              <button
                type="button"
                className="boton solo-icono chico"
                aria-label="Enviar a la conversación"
                title="Revisar con la IA: lo cita en la conversación de al lado y va con tu próximo mensaje"
                onClick={() => revisar(e)}
              >
                <Icono nombre="compartir" />
              </button>
              <button
                type="button"
                className="boton solo-icono chico"
                aria-label={nombreVisto(e)}
                title={nombreVisto(e)}
                onClick={() => void yaLoVi(e)}
              >
                <Icono nombre={e.estado === 'por-ver' ? 'check' : 'reintentar'} />
              </button>
            </span>
            <span className="meta idp-meta">
              {yaEstaba === e.id && <span className="senal">Ya estaba</span>}
              {e.estado === 'visto' && <span className="senal">Visto</span>}
              {e.estado === 'en-uso' && <span className="senal verde">En uso</span>}
              {fechaCorta(e.anotado, hoy)}
            </span>
          </div>
        ))}
      </div>
      {verTodos && faltan > 0 && (
        <button type="button" className="boton sin-fondo chico idp-mas" onClick={verTodos}>
          {faltan === 1 ? 'Ver el otro' : `Ver los otros ${faltan}`}
        </button>
      )}
      {menu && delMenu && (
        <MenuContextual en={menu.en} etiqueta={`Enlace ${tituloDe(delMenu)}`} cerrar={() => setMenu(null)}>
          {(
            [
              ['abrir', 'Abrir en el navegador', () => void abrir(delMenu)],
              ['comentar', 'Revisar con la IA', () => revisar(delMenu)],
              [
                delMenu.estado === 'por-ver' ? 'check' : 'reintentar',
                nombreVisto(delMenu),
                () => void yaLoVi(delMenu),
              ],
              ['enlace', 'Ver su ficha en Enlaces', () => irAEnlaces(delMenu.id)],
              ['eliminar', 'Borrar del todo…', () => setBorrando(delMenu)],
            ] as const
          ).map(([icono, texto, hacerlo]) => (
            <button
              key={texto}
              type="button"
              role="menuitem"
              onClick={() => {
                setMenu(null)
                hacerlo()
              }}
            >
              <Icono nombre={icono} />
              {texto}
            </button>
          ))}
        </MenuContextual>
      )}
      {borrando && (
        <CuadroBorrar
          e={borrando}
          cerrar={() => setBorrando(null)}
          // No pasa por `hacer`: ese lo deja a la vista, y uno borrado sale en el momento.
          listo={async () => {
            await alBorrar()
            setBorrando(null)
          }}
          alFallo={(mensaje) => {
            setBorrando(null)
            alFallo('No se pudo borrar el enlace', mensaje)
            alCambiar()
          }}
        />
      )}
    </section>
  )
}
