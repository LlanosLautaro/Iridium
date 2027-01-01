// En paralelo, parte 3 (T-157, PA-6 a PA-9, D-254): lo que la ventana muestra de los frentes que trabajan en una copia
// del proyecto. En Frentes, «Ver en paralelo» (empezarla a mano se quitó, R-159); sus pestañas en el chat están en
// `PestanasChat.tsx`; Terminar en paralelo, Descartar la
// copia y Quitar una copia que ya no está; y en Git, lo que se juntó y lo que choca, con «Juntar con la IA».
// Lo de git y cuándo se junta lo decide Iridium (`main/app/paralelo.ts`); esto solo muestra y pide.
import { useEffect, useRef, useState } from 'react'
import { pedidoJuntarChoca, porQueNoSeJunto } from '../../../compartido/juntar'
import type { ChatTerminado, CopiaParalelo, EnPapelera, FrenteMapa } from '../../../compartido/puente'
import { cantidadArchivos, tamanoLegible } from '../../../compartido/tamanos'
import { fichaDe, usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { cuandoFue } from '../../ui/tiempo'

/** Dos rutas de Windows son la misma sin importar mayúsculas ni el tipo de barra. */
export function mismaCarpeta(a: string, b: string): boolean {
  const n = (x: string) =>
    x
      .replace(/[\\/]+$/, '')
      .replace(/\//g, '\\')
      .toLowerCase()
  return n(a) === n(b)
}

/** Los frentes en paralelo de un proyecto y las conversaciones de los que ya cerraron su copia (PA-23). */
interface EnParalelo {
  copias: CopiaParalelo[]
  terminados: ChatTerminado[]
}
/** Lo último leído de cada proyecto: al volver a una pestaña se ve enseguida. */
const leidas = new Map<string, EnParalelo>()
const SIN_NADA: EnParalelo = { copias: [], terminados: [] }
/** Quienes muestran las copias de cada proyecto, para volver a leerlas sin esperar un aviso de Iridium. */
const lectores = new Set<{ ruta: string; leer: () => void }>()

/** Vuelve a leer las copias de un proyecto (al tocar una pestaña del chat: una copia borrada a mano no avisa). */
export function releerCopias(ruta: string): void {
  for (const l of lectores) if (mismaCarpeta(l.ruta, ruta)) l.leer()
}

/** Se leen juntos, para que un frente que cierra su copia no desaparezca un momento de sus pestañas. */
export function useParalelo(ruta: string): EnParalelo {
  const [leido, setLeido] = useState<{ ruta: string; todo: EnParalelo } | null>(null)
  useEffect(() => {
    let vigente = true
    const leer = () =>
      void Promise.all([
        window.iridium.paralelo(ruta),
        window.iridium.chatsTerminados(ruta).catch((): ChatTerminado[] => []),
      ])
        .then(([copias, terminados]) => {
          leidas.set(ruta, { copias, terminados })
          if (vigente) setLeido({ ruta, todo: { copias, terminados } })
        })
        .catch(() => {})
    leer()
    const lector = { ruta, leer }
    lectores.add(lector)
    const quitar = window.iridium.alCambiarParalelo((x) => {
      if (mismaCarpeta(x.ruta, ruta)) leer()
    })
    return () => {
      vigente = false
      lectores.delete(lector)
      quitar()
    }
  }, [ruta])
  // Al cambiar de proyecto, hasta leer el nuevo vale lo último que se leyó de él, nunca lo del anterior (R-232).
  return leido?.ruta === ruta ? leido.todo : (leidas.get(ruta) ?? SIN_NADA)
}

/** Los frentes en paralelo de un proyecto, al día con cada cambio que avisa Iridium (empezar, juntar, terminar). */
export function useCopias(ruta: string): CopiaParalelo[] {
  return useParalelo(ruta).copias
}

/** El pedido de «Juntar con la IA» (PA-8, PA-9): lo resuelve la IA del frente en su copia; nunca toca el proyecto. */
export function pedidoJuntar(c: CopiaParalelo, falta: string | null): string {
  if (c.choca) return pedidoJuntarChoca(c.choca.archivos, c.base, c.choca.repetidos)
  if (c.probar)
    return 'Esta copia ya tiene lo nuevo del proyecto. Compila y prueba que lo de las dos ande junto, corrige lo que falle y cierra con un commit: Iridium la junta con el proyecto.'
  return `Para terminar en paralelo falta esto: ${falta ?? 'lo que quedó sin juntar'}. Cierra lo que estés haciendo con un commit en la copia, así Iridium lo junta con el proyecto.`
}

/**
 * En la cabecera de un frente de Frentes (PA-6): «Ver en paralelo» cuando una copia trabaja ese frente (la abre el
 * avance solo, D-271). El botón para empezarla a mano se quitó (R-159): abrir frentes en paralelo a mano obliga a
 * vigilar que no choquen, y eso ya lo hace el avance solo.
 */
export function BotonParalelo({ ruta, f }: { ruta: string; f: FrenteMapa }) {
  const { copias, terminados } = useParalelo(ruta)
  const cambiarVista = usarEstado((s) => s.cambiarVista)
  const copia = copias.find((c) => c.frente === f.clave)
  // Con su pestaña cerrada, la conversación de una copia terminada se vuelve a leer desde aquí (R-238).
  const terminado = copia ? undefined : terminados.find((t) => t.frente === f.clave)
  const carpeta = copia?.carpeta ?? terminado?.carpeta
  if (!carpeta) return null
  return (
    <button
      type="button"
      className="boton sin-fondo chico paralelo-frente"
      title="Abrir su conversación a la derecha"
      onClick={() => cambiarVista(ruta, { chatEn: carpeta })}
    >
      {copia ? 'Ver en paralelo' : 'Leer su conversación'}
    </button>
  )
}

/**
 * Lo que dice la conversación de un frente en paralelo, arriba del hilo: que la copia ya no está (con Quitar) o que no
 * se pudo juntar (con Juntar con la IA). Sin nada de eso, nada.
 */
export function AvisoCopia({ proyecto, carpeta }: { proyecto: string; carpeta: string }) {
  const copias = useCopias(proyecto)
  const c = copias.find((x) => mismaCarpeta(x.carpeta, carpeta))
  const trabajando = usarEstado((s) => fichaDe(s.fichas, carpeta)?.estado === 'trabajando')
  const cambiarVista = usarEstado((s) => s.cambiarVista)
  const moverChats = usarEstado((s) => s.moverChats)
  /** Terminada a mano, su pestaña no queda para leer (PA-23). */
  const alProyecto = () => {
    cambiarVista(proyecto, { chatEn: null })
    moverChats([carpeta], { cerrada: Date.now(), visto: Date.now() })
  }
  const [quitando, setQuitando] = useState(false)
  const [terminando, setTerminando] = useState(false)
  if (!c) return null
  if (c.falta)
    return (
      <div className="recuadro aviso aviso-copia" role="status">
        <Icono nombre="espera" />
        <div className="cuerpo-recuadro">
          La copia ya no está: alguien la borró. Lo que se juntó sigue en el proyecto.
        </div>
        <button
          type="button"
          className="boton sin-fondo chico"
          disabled={quitando}
          onClick={() => {
            setQuitando(true)
            void window.iridium
              .terminarParalelo(proyecto, c.carpeta, true)
              .then((r) => {
                if (r.tipo === 'ok') alProyecto()
              })
              .finally(() => setQuitando(false))
          }}
        >
          Quitar
        </button>
      </div>
    )
  if (!c.choca && c.frenada)
    return (
      <div className="recuadro aviso aviso-copia" role="status">
        <Icono nombre="espera" />
        <div className="cuerpo-recuadro">{c.frenada}</div>
      </div>
    )
  if (!c.choca && c.probar)
    return (
      <div className="recuadro aviso-copia" role="status">
        <Icono nombre="espera" />
        <div className="cuerpo-recuadro">
          El proyecto cambió mientras {c.nombre} trabajaba: la IA prueba las dos cosas juntas antes de
          juntarla. Lo hace el avance solo.
        </div>
        {!trabajando && (
          <button
            type="button"
            className="boton sin-fondo chico"
            onClick={() => void window.iridium.seguir(c.carpeta, { texto: pedidoJuntar(c, null) })}
          >
            Probar ahora
          </button>
        )}
      </div>
    )
  if (!c.choca) {
    // PA-9: el frente está hecho y no queda nada sin juntar a la vista: ofrece terminar, sin hacerlo solo.
    if (!c.hecho || trabajando || c.deEncargo) return null
    return (
      <div className="recuadro aviso-copia" role="status">
        <Icono nombre="check" />
        <div className="cuerpo-recuadro">El frente está hecho: puedes terminar en paralelo.</div>
        <button type="button" className="boton sin-fondo chico" onClick={() => setTerminando(true)}>
          Terminar en paralelo
        </button>
        {terminando && (
          <Terminar
            proyecto={proyecto}
            c={c}
            cerrar={() => setTerminando(false)}
            listo={() => {
              setTerminando(false)
              alProyecto()
            }}
          />
        )}
      </div>
    )
  }
  return (
    <div className="recuadro aviso aviso-copia" role="status">
      <Icono nombre="espera" />
      <div className="cuerpo-recuadro">
        {c.nombre} no se pudo juntar: {porQueNoSeJunto(c.choca)}.
      </div>
      <button
        type="button"
        className="boton sin-fondo chico"
        disabled={trabajando}
        title={
          trabajando
            ? 'La IA del frente está trabajando'
            : 'Le pide a la IA del frente que lo resuelva en su copia'
        }
        onClick={() => void window.iridium.seguir(c.carpeta, { texto: pedidoJuntar(c, null) })}
      >
        Juntar con la IA
      </button>
    </div>
  )
}

/**
 * Terminar en paralelo (PA-9): con todo juntado, borra la copia y la conversación del frente queda en Anteriores; si
 * falta algo, lo dice y ofrece Juntar con la IA o Descartar la copia (con lo que se pierde). El foco empieza en
 * Cancelar, como Quedarme con lo de la nube: Enter no borra nada.
 */
export function Terminar({
  proyecto,
  c,
  cerrar,
  listo,
}: {
  proyecto: string
  c: CopiaParalelo
  cerrar: () => void
  listo: () => void
}) {
  const [falta, setFalta] = useState<string | null | undefined>(c.falta ? null : undefined)
  const [haciendo, setHaciendo] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [llena, setLlena] = useState(false)
  const cancelar = useRef<HTMLButtonElement>(null)
  const trabajando = usarEstado((s) => fichaDe(s.fichas, c.carpeta)?.estado === 'trabajando')

  useEffect(() => {
    if (c.falta) return
    let vigente = true
    void window.iridium
      .faltaParaTerminar(c.carpeta)
      .then((f) => vigente && setFalta(f))
      .catch((e: unknown) => vigente && setFalta(e instanceof Error ? e.message : String(e)))
    return () => {
      vigente = false
    }
  }, [c])
  useEffect(() => cancelar.current?.focus(), [])
  useEffect(() => {
    const alTeclado = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !haciendo) {
        e.preventDefault()
        cerrar()
      }
    }
    window.addEventListener('keydown', alTeclado)
    return () => window.removeEventListener('keydown', alTeclado)
  }, [cerrar, haciendo])

  const terminar = async (descartar: boolean) => {
    setHaciendo(true)
    setError(null)
    setLlena(false)
    try {
      const r = await window.iridium.terminarParalelo(proyecto, c.carpeta, descartar)
      if (r.tipo === 'ok') listo()
      else {
        setError(r.mensaje)
        setLlena(r.papeleraLlena === true)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setHaciendo(false)
    }
  }
  const juntarConIa = () => {
    void window.iridium.seguir(c.carpeta, { texto: pedidoJuntar(c, falta ?? null) })
    cerrar()
  }

  const titulo = c.falta ? `¿Quitar ${c.nombre} de En paralelo?` : `¿Terminar ${c.nombre} en paralelo?`
  return (
    <div className="velo capa-cuadro">
      <div
        className="cuadro terminar-paralelo"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="terminar-paralelo-t"
        aria-describedby="terminar-paralelo-d"
      >
        <h2 id="terminar-paralelo-t">{titulo}</h2>
        <div id="terminar-paralelo-d">
          {c.falta ? (
            <p>La copia ya no está. Lo que se juntó sigue en el proyecto; su pestaña se cierra.</p>
          ) : falta === undefined ? (
            <p className="nota">Mirando si está todo juntado…</p>
          ) : falta === null ? (
            <p>
              Está todo juntado con el proyecto. Se borra la copia y su conversación queda en las anteriores
              del proyecto. Si hay archivos que git no guarda, van un mes a la papelera.
            </p>
          ) : (
            <>
              <p>Todavía no se puede terminar: {falta}.</p>
              <p>
                <b>Juntar con la IA</b> le pide a la IA del frente que lo cierre con un commit.{' '}
                <b>Descartar la copia</b> la borra igual y se pierde lo que no se juntó; lo ya juntado sigue
                en el proyecto. Los archivos que git no guarda van un mes a la papelera.
              </p>
            </>
          )}
        </div>
        {error && (
          <div className="recuadro error" role="alert">
            <Icono nombre="error" />
            <div className="cuerpo-recuadro">{error}</div>
            {llena && (
              <button
                type="button"
                className="boton sin-fondo chico"
                onClick={() =>
                  void window.iridium
                    .abrirPapeleraParalelo(proyecto, { entera: true })
                    .then((r) => r.tipo === 'error' && setError(r.mensaje))
                    .catch(() => setError('No se pudo abrir la papelera.'))
                }
              >
                Abrir la papelera
              </button>
            )}
          </div>
        )}
        <div className="pie">
          <button
            ref={cancelar}
            type="button"
            className="boton sin-fondo"
            disabled={haciendo}
            onClick={cerrar}
          >
            Cancelar
          </button>
          {c.falta ? (
            <button
              type="button"
              className="boton principal"
              disabled={haciendo}
              onClick={() => void terminar(true)}
            >
              Quitar
            </button>
          ) : falta === null ? (
            <button
              type="button"
              className="boton principal"
              disabled={haciendo}
              onClick={() => void terminar(false)}
            >
              {haciendo ? 'Terminando…' : 'Terminar en paralelo'}
            </button>
          ) : falta !== undefined ? (
            <>
              <button
                type="button"
                className="boton secundario"
                disabled={haciendo || trabajando}
                title={trabajando ? 'La IA del frente está trabajando' : undefined}
                onClick={juntarConIa}
              >
                Juntar con la IA
              </button>
              <button
                type="button"
                className="boton principal peligroso"
                disabled={haciendo || trabajando}
                onClick={() => void terminar(true)}
              >
                {haciendo ? 'Descartando…' : 'Descartar la copia'}
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}

/** Cuántas copias cerradas de la papelera se ven en Git; el resto, abriendo la carpeta. */
const PAPELERA_A_LA_VISTA = 3

/** «guardia.fbx», «guardia.fbx y 1 archivo más». */
export function nombresEnPapelera(p: Pick<EnPapelera, 'nombres' | 'archivos'>): string {
  const primero = p.nombres[0]?.split('/').at(-1)
  if (!primero) return cantidadArchivos(p.archivos)
  return p.archivos === 1 ? primero : `${primero} y ${cantidadArchivos(p.archivos - 1)} más`
}

/** La papelera de las copias de un proyecto (T-340): se vuelve a leer cuando cambian sus copias. */
function usePapelera(ruta: string, copias: CopiaParalelo[]) {
  const [papelera, setPapelera] = useState<(EnPapelera & { nombre: string })[]>([])
  // biome-ignore lint/correctness/useExhaustiveDependencies: `copias` cambia al cerrarse una; ahí se lee de nuevo.
  useEffect(() => {
    let vigente = true
    window.iridium
      .papeleraParalelo(ruta)
      .then((p) => vigente && setPapelera(p))
      .catch(() => {})
    return () => {
      vigente = false
    }
  }, [ruta, copias])
  return papelera
}

/** En Git (PA-8): lo que se juntó de cada frente en paralelo y lo que no se pudo juntar. Sin frentes, nada. */
export function ParaleloEnGit({ ruta }: { ruta: string }) {
  const copias = useCopias(ruta)
  const fichas = usarEstado((s) => s.fichas)
  const papelera = usePapelera(ruta, copias)
  const [error, setError] = useState<string | null>(null)
  const filas = copias.filter((c) => c.juntado || c.choca)
  const llenas = copias.filter((c) => c.noCierra)
  if (filas.length === 0 && llenas.length === 0 && papelera.length === 0) return null
  const abrir = (id: string | null | { entera: true }) =>
    void window.iridium
      .abrirPapeleraParalelo(ruta, id)
      .then((r) => setError(r.tipo === 'error' ? r.mensaje : null))
      .catch(() => setError('No se pudo abrir la papelera.'))
  return (
    <div className="git-paralelo">
      {llenas.map((c) => (
        <div key={`llena-${c.carpeta}`} className="recuadro aviso" role="status">
          <Icono nombre="espera" />
          <div className="cuerpo-recuadro">
            {c.nombre} no se pudo cerrar. {c.noCierra}
          </div>
          <button type="button" className="boton sin-fondo chico" onClick={() => abrir({ entera: true })}>
            Abrir la papelera
          </button>
        </div>
      ))}
      {papelera.slice(0, PAPELERA_A_LA_VISTA).map((p) => (
        <div key={p.id} className="git-en-papelera">
          <p className="git-juntado" title={p.nombres.join('\n')}>
            En la papelera, de {p.nombre}: {nombresEnPapelera(p)} · {tamanoLegible(p.bytes)} · hasta el{' '}
            {new Date(p.vence).toLocaleDateString('es-AR', { day: 'numeric', month: 'long' })}
          </p>
          <button
            type="button"
            className="boton sin-fondo chico"
            aria-label={`Abrir lo de ${p.nombre} en la papelera`}
            title="Son archivos que git no guarda, de una copia que se cerró"
            onClick={() => abrir(p.id)}
          >
            Abrir
          </button>
        </div>
      ))}
      {papelera.length > PAPELERA_A_LA_VISTA && (
        <button type="button" className="boton sin-fondo chico" onClick={() => abrir(null)}>
          Ver todo lo de la papelera
        </button>
      )}
      {error && (
        <p className="git-juntado" role="alert">
          {error}
        </p>
      )}
      {filas.map((c) =>
        c.choca ? (
          <div key={c.carpeta} className="recuadro aviso" role="status">
            <Icono nombre="espera" />
            <div className="cuerpo-recuadro">
              {c.nombre} no se pudo juntar: {porQueNoSeJunto(c.choca)}.
            </div>
            <button
              type="button"
              className="boton sin-fondo chico"
              disabled={fichaDe(fichas, c.carpeta)?.estado === 'trabajando'}
              onClick={() => void window.iridium.seguir(c.carpeta, { texto: pedidoJuntar(c, null) })}
            >
              Juntar con la IA
            </button>
          </div>
        ) : (
          c.juntado && (
            <p key={c.carpeta} className="git-juntado">
              Se juntó {c.nombre} · {c.juntado.commits} {c.juntado.commits === 1 ? 'commit' : 'commits'} ·{' '}
              {cuandoFue(c.juntado.cuando)}
            </p>
          )
        ),
      )}
    </div>
  )
}
