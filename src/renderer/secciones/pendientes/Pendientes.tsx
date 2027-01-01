// Los pendientes de un proyecto (H-9, F-3, 04-ux.md › W-5), en su Bandeja de entrada (D-043): todas sus preguntas con
// lo que citan, en Bloques (PZ-3) con su cuenta, la más nueva arriba (R-104), filtros por frente y las en pausa al final. Sin la Bandeja de todos (D-111): lo que espera de cada
// proyecto se ve en el suyo y, desde la grilla, en la cuenta de su tarjeta. Lo escrito vive en el estado de la ventana
// (no se pierde al cambiar de proyecto ni de filtro) y se guarda a medias solo (R-3). El frente elegido se recuerda
// por proyecto en `config.json`: queda al cambiar de proyecto y al cerrar Iridium (R-55).
import { type ReactNode, useEffect } from 'react'
import {
  type Destino,
  type PendienteVista,
  PROYECTOS_CON_FILTRO,
  type TarjetaProyecto,
} from '../../../compartido/puente'
import { tarjetaDe, usarEstado } from '../../estado'
import { usarDemo } from '../../marco/demo/estadoDemo'
import { Cabecera, Filtros } from '../../ui/Cabecera'
import { Cuenta } from '../../ui/Cuenta'
import { Icono } from '../../ui/Icono'
import { comoEstaban } from './cambioAfuera'
import { aparte, delFiltro, enPausa, filtrosPorFrente, paraProbar, TODOS } from './filtros'
import { Pendiente } from './Pendiente'

// Una a medias se queda en su grupo (R-130, R-131): lo que se escribe o se elige se guarda solo y antes la mandaba al
// final de la lista mientras se respondía, y perdía el foco. Su señal «A medias» dice que tiene algo sin enviar.
const sinEnviar = (p: PendienteVista) => p.estado === 'sin-responder' || p.estado === 'a-medias'
const GRUPOS: { titulo: string; frenan?: boolean; de: (p: PendienteVista) => boolean }[] = [
  { titulo: 'Frenan el proyecto', frenan: true, de: (p) => sinEnviar(p) && p.frena },
  { titulo: 'Sin responder', de: (p) => sinEnviar(p) && !p.frena },
  { titulo: 'Respondidas, sin procesar', de: (p) => p.estado === 'respondida' },
]

function Siluetas() {
  return (
    <div className="pendientes carga" role="status" aria-busy="true" aria-label="Cargando pendientes">
      {[1, 2].map((n) => (
        <div key={n} className="silueta-pregunta">
          <span className="linea-silueta" style={{ width: '30%' }} />
          <span className="linea-silueta" style={{ width: '80%', height: 14 }} />
          <span className="linea-silueta" style={{ height: 48 }} />
        </div>
      ))}
    </div>
  )
}

/** El número de una pregunta, para poner la más nueva arriba (R-104). */
const numero = (x: PendienteVista) => Number(/\d+/.exec(x.codigo)?.[0] ?? 0)
const masNuevaPrimero = (a: PendienteVista, b: PendienteVista) => numero(b) - numero(a)

/** La lectura en marcha de cada proyecto y para qué tarjeta se pidió: la Bandeja y Frentes la comparten (T-420). */
const leyendo = new Map<string, TarjetaProyecto | null>()

function leerPendientes(ruta: string, tarjeta: TarjetaProyecto | null): void {
  if (leyendo.has(ruta) && leyendo.get(ruta) === tarjeta) return
  leyendo.set(ruta, tarjeta)
  // Si mientras tanto se pidió otra, vale la otra.
  const esta = () => leyendo.get(ruta) === tarjeta
  void window.iridium
    .pendientes(ruta)
    .then((x) => {
      if (esta()) usarEstado.getState().ponerPendientes(x)
    })
    .finally(() => {
      if (esta()) leyendo.delete(ruta)
    })
}

/**
 * Lee los pendientes de un proyecto y los vuelve a leer cuando cambia su tarjeta: la vigilancia la manda de nuevo cuando
 * cambia algo de su `docs/` (trae la hora de lo último escrito). Lo de otros proyectos no la cambia (T-420). Los usan la
 * Bandeja y Frentes (R-105).
 */
export function useLeerPendientes(ruta: string): void {
  const hayLista = usarEstado((s) => s.lista !== null)
  const tarjeta = usarEstado((s) => tarjetaDe(s.lista, ruta))
  useEffect(() => {
    if (hayLista) leerPendientes(ruta, tarjeta)
  }, [ruta, hayLista, tarjeta])
}

/** Los pendientes de un proyecto en los grupos de W-5; también dentro del proyecto (D-043). */
export function ListaPendientes({
  p,
  abrirDoc,
  cabecera,
}: {
  p: TarjetaProyecto
  abrirDoc: (d: Destino) => void
  /** La cabecera de la sección (W-9): la cuenta y los filtros por frente los pone la lista. */
  cabecera: { titulo: string; icono?: ReactNode; sub?: ReactNode; acciones?: ReactNode }
}) {
  const datos = usarEstado((s) => s.pendientes[p.ruta])
  const cambios = usarEstado((s) => s.cambiosAfuera)
  const ponerPendientes = usarEstado((s) => s.ponerPendientes)
  const filtro = usarEstado((s) => s.preferencias.filtrosBandeja[p.ruta]) ?? TODOS
  const guardarPreferencias = usarEstado((s) => s.guardarPreferencias)
  // El globo de la demo va en la página, arriba de las preguntas, en su paso 5 (R-166): la conversación no lo tapa.
  const conGlobo = usarDemo((s) => s.demo?.enCurso?.paso === 5 && s.demo.enCurso.ruta === p.ruta)
  const setFiltro = (clave: string) => {
    // Todos no se guarda: es lo de siempre. El último elegido va al final, y se olvidan los más viejos.
    const { [p.ruta]: _, ...otros } = usarEstado.getState().preferencias.filtrosBandeja
    const filas = Object.entries(clave === TODOS ? otros : { ...otros, [p.ruta]: clave })
    guardarPreferencias({ filtrosBandeja: Object.fromEntries(filas.slice(-PROYECTOS_CON_FILTRO)) })
  }
  const cuenta = <Cuenta n={p.preguntas.sinResponder} frenan={p.preguntas.frenan} />
  if (!datos)
    return (
      <>
        <Cabecera {...cabecera} cuenta={cuenta} />
        <Siluetas />
      </>
    )
  if (datos.tipo === 'error')
    return (
      <>
        <Cabecera {...cabecera} cuenta={cuenta} />
        <div className="pendientes">
          <div className="recuadro error" role="alert">
            <Icono nombre="error" />
            <div className="cuerpo-recuadro">
              <strong>No se puede ver la bandeja de {p.nombre}</strong>
              <span>{datos.mensaje}</span>
              <div className="acciones-recuadro">
                <button
                  type="button"
                  className="boton secundario chico"
                  onClick={() => void window.iridium.pendientes(p.ruta).then(ponerPendientes)}
                >
                  <Icono nombre="reintentar" />
                  Reintentar
                </button>
              </div>
            </div>
          </div>
        </div>
      </>
    )
  // La que espera que el usuario elija entre la suya y la de afuera no se mueve de su lugar (T-332).
  const pendientes = comoEstaban(p.ruta, datos.pendientes, cambios)
  const filtros = filtrosPorFrente(pendientes)
  // Si el frente elegido ya no tiene ninguna pregunta, tampoco en pausa o para probar (T-390), vuelve a Todos.
  const elegido = filtros.some((f) => f.clave === filtro) ? filtro : TODOS
  // El frente elegido vale para todos los grupos, también los plegados del final (R-243).
  const visibles = pendientes.filter((x) => delFiltro(x, elegido)).sort(masNuevaPrimero)
  const activas = visibles.filter((x) => !aparte(x))
  const pausadas = visibles.filter(enPausa)
  const aProbar = visibles.filter(paraProbar)
  const vacia = pendientes.every(aparte)
  const grupos = GRUPOS.map((g) => ({ ...g, ps: activas.filter(g.de) })).filter((g) => g.ps.length > 0)
  return (
    <>
      <Cabecera
        {...cabecera}
        cuenta={cuenta}
        filtros={
          filtros.length > 0 && (
            <Filtros
              filtros={filtros}
              elegido={elegido}
              elegir={setFiltro}
              etiqueta="Filtrar por frente"
              enLinea
            />
          )
        }
      />
      <div className="pendientes">
        {/* Vacía, en la misma columna que las preguntas, como el vacío de Revisión (T-108) */}
        {vacia && (
          <div className="recuadro vacio">
            <strong>Nada en tu bandeja</strong>
            <span>Cuando la IA necesite algo de ti, aparece aquí.</span>
          </div>
        )}
        {conGlobo && <div data-demo-lugar="bandeja" />}
        {grupos.map((g) => (
          <section key={g.titulo} className="bloque grupo-q" aria-label={g.titulo}>
            <h2 className="bloque-titulo">
              {g.titulo} <span className={g.frenan ? 'cuenta frena' : 'cuenta'}>{g.ps.length}</span>
            </h2>
            <div className="preguntas">
              {g.ps.map((x) => (
                <Pendiente key={x.codigo} ruta={p.ruta} p={x} abrirDoc={abrirDoc} />
              ))}
            </div>
          </section>
        ))}
        {pausadas.length > 0 && (
          <details className="grupo-q en-pausa">
            <summary className="bloque-titulo">
              <Icono nombre="chev" />
              En pausa <span className="cuenta">{pausadas.length}</span>
            </summary>
            <div className="preguntas">
              {pausadas.map((x) => (
                <Pendiente key={x.codigo} ruta={p.ruta} p={x} abrirDoc={abrirDoc} />
              ))}
            </div>
          </details>
        )}
        {aProbar.length > 0 && (
          <details className="grupo-q en-pausa para-probar">
            <summary className="bloque-titulo">
              <Icono nombre="chev" />
              Para probar con el uso <span className="cuenta">{aProbar.length}</span>
            </summary>
            <p className="nota-grupo">
              Las aprobaste provisionalmente: la IA siguió como si anduvieran. Contéstalas cuando las pruebes;
              lo que falle vuelve como trabajo del frente.
            </p>
            <div className="preguntas">
              {aProbar.map((x) => (
                <Pendiente key={x.codigo} ruta={p.ruta} p={x} abrirDoc={abrirDoc} />
              ))}
            </div>
          </details>
        )}
      </div>
    </>
  )
}
