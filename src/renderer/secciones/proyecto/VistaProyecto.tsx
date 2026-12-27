// Vista de un proyecto (H-3, 04-ux.md › W-3, D-041): la sección elegida en la barra de íconos en el área grande y la
// conversación siempre a la derecha. Su borde se arrastra (o se mueve con las flechas) y el proyecto recuerda su ancho;
// doble clic vuelve al de entrada. Todo lo que se ve es del proyecto abierto. Cambiar de sección no recarga nada.
import { type CSSProperties, useEffect } from 'react'
import { seccionDePlugin } from '../../../compartido/plugins'
import type { TarjetaProyecto } from '../../../compartido/puente'
import { type SeccionProyecto, tarjetaDe, usarEstado, vistaDe } from '../../estado'
import { PanelConsolas } from '../../marco/Consolas'
import { Divisor, useAnchoConversacion } from '../../ui/Divisor'
import { SECCIONES_PROYECTO } from '..'
import { BibliotecaDelProyecto } from '../biblioteca/Biblioteca'
import { Archivos } from './Archivos'
import { Conversacion } from './Conversacion'
import { Docs } from './Docs'
import { Diseno } from './diseno/Diseno'
import { seccionDeEntrada } from './entrada'
import { Git } from './Git'
import { IdeasProyecto } from './IdeasProyecto'
import { Mapa, precargarMapa } from './Mapa'
import { Novedades } from './Novedades'
import { PanelPlugin } from './PanelPlugin'
import { mismaCarpeta, useParalelo } from './Paralelo'
import { PestanasChat } from './PestanasChat'
import { carpetaDeSeccion, prendidos, usarPlugins, usePlugins } from './plugins'
import { Resumen } from './Resumen'
import { Revision } from './Revision'
import { Scripts } from './Scripts'
import { SkillsProyecto } from './SkillsProyecto'
import { VistaMascota } from './VistaMascota'
import { VistaTerminado } from './VistaTerminado'

/** Las secciones que ya se abrieron en cada proyecto: quedan montadas (ocultas) para no recargar al volver. */
const abiertas = new Map<string, Set<SeccionProyecto>>()

function marcaDePlugin(ruta: string, id: SeccionProyecto): Record<string, string> {
  const carpeta = carpetaDeSeccion(id)
  if (carpeta === null) return {}
  return { 'data-iridium-plugin': carpeta, 'data-iridium-proyecto': ruta.split(/[\\/]/).at(-1) ?? '' }
}

function Seccion({ ruta, id }: { ruta: string; id: SeccionProyecto }) {
  const plugin = carpetaDeSeccion(id)
  if (plugin !== null) return <PanelPlugin ruta={ruta} carpeta={plugin} />
  switch (id) {
    case 'pendientes':
      return <Resumen ruta={ruta} />
    case 'mapa':
      return <Mapa ruta={ruta} />
    case 'ideas':
      return <IdeasProyecto ruta={ruta} />
    case 'docs':
      return <Docs ruta={ruta} />
    case 'archivos':
      return <Archivos ruta={ruta} />
    case 'revision':
      return <Revision ruta={ruta} />
    case 'git':
      return <Git ruta={ruta} />
    case 'scripts':
      return <Scripts ruta={ruta} />
    case 'skills':
      return <SkillsProyecto ruta={ruta} />
    case 'diseno':
      return <Diseno ruta={ruta} />
    case 'novedades':
      return <Novedades ruta={ruta} />
    case 'biblioteca':
      return <BibliotecaDelProyecto ruta={ruta} />
    case 'mascota':
      return <VistaMascota ruta={ruta} />
  }
}

/**
 * La conversación de la derecha: la del proyecto o, si se eligió en sus pestañas, la de un frente (PA-23). Si su copia ya
 * se cerró, queda para leerla; si no quedó nada, vuelve al chat del proyecto.
 */
function ChatDelProyecto({ p }: { p: TarjetaProyecto }) {
  const chatEn = usarEstado((s) => vistaDe(s.vistas, p.ruta).chatEn)
  const { copias, terminados } = useParalelo(p.ruta)
  const en = chatEn ? (copias.find((c) => mismaCarpeta(c.carpeta, chatEn))?.carpeta ?? null) : null
  const leer = chatEn && !en ? terminados.find((t) => mismaCarpeta(t.carpeta, chatEn)) : undefined
  return (
    <>
      <PestanasChat proyecto={p.ruta} actual={en ?? leer?.carpeta ?? null} />
      {leer ? (
        <VistaTerminado key={leer.carpeta} proyecto={p.ruta} t={leer} />
      ) : (
        <Conversacion key={en ?? p.ruta} p={p} en={en} />
      )}
    </>
  )
}

export function VistaProyecto() {
  const ruta = usarEstado((s) => s.proyectoAbierto)
  const lista = usarEstado((s) => s.lista)
  const seccion = usarEstado((s) => (ruta ? vistaDe(s.vistas, ruta).seccion : 'pendientes'))
  const ancho = useAnchoConversacion(ruta ? { proyecto: ruta } : null)
  const irA = usarEstado((s) => s.irA)
  const irASeccion = usarEstado((s) => s.irASeccion)
  const volver = usarEstado((s) => s.volver)
  const p = tarjetaDe(lista, ruta)
  const plugins = usePlugins(ruta)
  const delPlugin = carpetaDeSeccion(seccion)
  const conPlugins = usarPlugins((s) => (ruta ? s.porRuta[ruta] !== undefined : false))
  // La sección de un plugin que se apaga (o que ya no está) vuelve a la de entrada (`ux.md` › Se apagó solo o pide más).
  const sigue = delPlugin === null || plugins.some((x) => x.carpeta === delPlugin && x.estado === 'prendido')
  useEffect(() => {
    if (ruta && conPlugins && !sigue)
      irASeccion(ruta, seccionDeEntrada(tarjetaDe(usarEstado.getState().lista, ruta)))
  }, [ruta, conPlugins, sigue, irASeccion])

  // Al entrar a un proyecto, Iridium trae lo que haya en GitHub si hace más de un minuto que no lo mira (D-159).
  useEffect(() => {
    if (ruta) void window.iridium.revisarRemoto(ruta).catch(() => {})
  }, [ruta])

  // Frentes se lee de antemano al entrar (R-128): al abrirlo ya está, sin la espera de leer todos los documentos.
  useEffect(() => {
    if (!ruta) return
    // Un momento después, para no competir con lo que se ve primero: la sección de entrada y la conversación (T-187).
    const t = window.setTimeout(() => precargarMapa(ruta), 1200)
    return () => window.clearTimeout(t)
  }, [ruta])

  // Alt+← y el botón lateral del mouse vuelven un paso (F-4, Q-63), en cualquier sección del proyecto.
  useEffect(() => {
    if (!ruta) return
    const alTeclado = (e: globalThis.KeyboardEvent) => {
      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault()
        volver(ruta)
      }
    }
    // El botón «atrás» del mouse es el 3 (el 4 es «adelante», que no hay).
    const alMouse = (e: MouseEvent) => {
      if (e.button !== 3) return
      e.preventDefault()
      if (e.type === 'mouseup') volver(ruta)
    }
    window.addEventListener('keydown', alTeclado)
    window.addEventListener('mousedown', alMouse)
    window.addEventListener('mouseup', alMouse)
    return () => {
      window.removeEventListener('keydown', alTeclado)
      window.removeEventListener('mousedown', alMouse)
      window.removeEventListener('mouseup', alMouse)
    }
  }, [ruta, volver])

  if (!ruta) return null
  if (!p) {
    return (
      <main className="trabajo">
        <div className="lienzo">
          <div className="mensaje" role="status">
            <h2>Este proyecto ya no está en la carpeta de proyectos</h2>
            <span className="ruta">{ruta}</span>
            <div className="acc">
              <button type="button" className="boton secundario" onClick={() => irA('proyectos')}>
                Volver a Proyectos
              </button>
            </div>
          </div>
        </div>
      </main>
    )
  }

  let vistas = abiertas.get(ruta)
  if (!vistas) {
    vistas = new Set()
    abiertas.set(ruta, vistas)
  }
  vistas.add(seccion)

  return (
    <main className="trabajo proyecto" style={{ '--ancho-chat': `${ancho}px` } as CSSProperties}>
      <section className="zona-principal" aria-label={p.nombre}>
        {/* Sin cabecera a la vista (D-125): el nombre lo dice la pestaña; el título queda para el lector de pantalla. */}
        <h1 className="solo-lector">{p.nombre}</h1>
        <div className="vista">
          {[
            ...SECCIONES_PROYECTO.map((s) => s.id),
            ...prendidos(plugins).map((x) => seccionDePlugin(x.carpeta)),
          ]
            .filter((id) => vistas.has(id))
            .map((id) => ({ id }))
            .map((s) => (
              <div
                key={`${ruta}|${s.id}`}
                className="seccion-vista"
                data-seccion={s.id}
                // Lo que se señala con F8 en un plugin va a su proyecto, no a Iridium (D-387).
                {...marcaDePlugin(ruta, s.id)}
                hidden={s.id !== seccion}
              >
                <Seccion ruta={ruta} id={s.id} />
              </div>
            ))}
        </div>
        {/* Las consolas, abajo de la sección y no de la conversación (T-116). */}
        <PanelConsolas lugar={ruta} />
      </section>
      <Divisor vista={{ proyecto: ruta }} ancho={ancho} />
      <aside className="chat" aria-label="Conversación">
        <ChatDelProyecto p={p} />
      </aside>
    </main>
  )
}
