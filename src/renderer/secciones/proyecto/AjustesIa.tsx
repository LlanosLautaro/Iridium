// En la barra del cuadro de la conversación (D-045, C-58): el modelo y el esfuerzo del proyecto, que valen desde el
// próximo mensaje, con el nombre de los que usa Claude Code si no se eligen (Q-77); y cuánto contexto lleva la
// conversación (H-12): un círculo que se llena con los tokens y cuándo vence la caché; tocándolo, el detalle (D-060).
import { type CSSProperties, Fragment, useEffect, useState } from 'react'
import {
  ajusteAlElegir,
  descripcionModelo,
  detalleCodex,
  elegidoDe,
  NOMBRE_ESFUERZO,
  nombreModelo,
} from '../../../compartido/modelos-ia'
import {
  type AjusteIa,
  ajustePreferido,
  type CategoriaContexto,
  CONTEXTO_ALTO,
  type ContextoConversacion,
  type Esfuerzo,
  esDeCodex,
  esDeGrabada,
  type MemoriaConversacion,
  modelosParaElegir,
  modelosSabidos,
} from '../../../compartido/puente'
import { usarEstado } from '../../estado'
import { Icono } from '../../ui/Icono'
import { Menu } from '../../ui/Menu'
import { hora, pc } from '../../ui/tiempo'

const DETALLE_ESFUERZO: Record<Esfuerzo, string> = {
  low: 'Rápido y gasta menos; para cosas simples',
  medium: 'Un equilibrio entre rapidez y cuidado',
  high: 'Piensa más antes de responder',
  xhigh: 'Para trabajo difícil; gasta más',
  max: 'Lo más profundo; gasta mucho',
}

/** El de la conversación del proyecto; sin nada elegido en el chat, el preferido de Ajustes › IA (T-229). */
function useAjuste(ruta: string) {
  const elegido = usarEstado((s) => s.preferencias.ajustesIa[ruta])
  const preferida = usarEstado((s) => s.preferencias.iaPreferida)
  const motor = usarEstado((s) => s.motor)
  const ajuste = elegido ?? ajustePreferido(preferida, modelosSabidos(motor))
  const guardar = usarEstado((s) => s.guardarPreferencias)
  const cambiar = (nuevo: AjusteIa) => {
    const todos = usarEstado.getState().preferencias.ajustesIa
    guardar({ ajustesIa: { ...todos, [ruta]: nuevo } })
  }
  return [ajuste, cambiar] as const
}

/**
 * `conversacion`: la que está abierta (null, una nueva). Una conversación sigue con la IA con la que empezó (D-241):
 * elegir un modelo de la otra IA abre una nueva (`alCambiarDeIa`).
 */
export function ModeloYEsfuerzo({
  ruta,
  conversacion = null,
  trabajaCon = null,
  alCambiarDeIa,
}: {
  ruta: string
  conversacion?: string | null
  /** Con qué trabaja de verdad la conversación del avance solo (T-268): se muestra en vez del elegido en el chat. */
  trabajaCon?: AjusteIa | null
  alCambiarDeIa?: () => void
}) {
  const motor = usarEstado((s) => s.motor)
  const [delProyecto, ponerEnProyecto] = useAjuste(ruta)
  const cambiar = (nuevo: AjusteIa) => {
    ponerEnProyecto(nuevo)
    // Queda con la conversación aunque no se mande nada (T-321); uno de la otra IA es de la que empieza.
    if (conversacion !== null) void window.iridium.recordarModelo(ruta, conversacion, nuevo)
  }
  const ajuste = (conversacion !== null && trabajaCon) || delProyecto
  // Sin Claude Code listo quedan los de Codex, si tiene sesión (T-228).
  const modelos = modelosParaElegir(motor, ajuste.modelo)
  // El proyecto de la demo con la versión grabada (DE-I2): no hay modelo que elegir; lo pone y lo saca la demo.
  if (esDeGrabada(ajuste.modelo))
    return (
      <div className="ajustes-ia">
        <span className="ajustes-ia-grabada" title="La versión grabada de la demo: no usa una IA ni gasta">
          <Icono nombre="atomo" />
          Versión grabada
        </span>
      </div>
    )
  if (modelos.length === 0) return null
  const deClaude = modelos.filter((m) => m.motor !== 'codex')
  const deCodex = modelos.filter((m) => m.motor === 'codex')
  const conCodex = conversacion !== null && esDeCodex(conversacion)
  // Sin elegir, se ve el que se usa de verdad (Q-77): «Opus 5.5» y «Medio», no «Predeterminado».
  const con = elegidoDe(modelos, ajuste, conversacion)
  if (!con) return null
  const { modelo: elegido, esfuerzo, esfuerzoQueSeUsa, nombre: nombreBoton } = con
  const esfuerzos = elegido.esfuerzos

  return (
    <div className="ajustes-ia">
      <Menu
        clase="elegir-ia"
        enLista
        titulo={`Modelo: ${nombreModelo(elegido, modelos)}. Vale desde el próximo mensaje.`}
        boton={
          <>
            <Icono nombre="atomo" />
            <span className="nom">{nombreBoton}</span>
          </>
        }
      >
        {(cerrar) => (
          <>
            {deClaude.length > 0 && (
              <h4 className="titulo-menu">{deCodex.length > 0 ? 'Claude' : 'Modelo de esta conversación'}</h4>
            )}
            {[...deClaude, ...deCodex].map((m, i) => (
              <Fragment key={m.id}>
                {i === deClaude.length && (
                  <h4 className="titulo-menu" title="Trabaja con Codex, con tu cuenta de ChatGPT">
                    OpenAI · Codex
                    <span className="detalle">
                      {' '}
                      {detalleCodex(motor.codex?.plan ?? null, motor.codex?.uso?.usado ?? null)}
                    </span>
                  </h4>
                )}
                <button
                  key={m.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={m.id === elegido.id}
                  className={m.id === elegido.id ? 'actual' : undefined}
                  onClick={() => {
                    cerrar()
                    cambiar(ajusteAlElegir(m, con))
                    if (conversacion !== null && esDeCodex(m.id) !== conCodex) alCambiarDeIa?.()
                  }}
                  title={
                    conversacion !== null && esDeCodex(m.id) !== conCodex
                      ? 'Es otra IA: empieza una conversación nueva'
                      : undefined
                  }
                >
                  <span className="principal-fila">
                    <span className="titulo-fila">{nombreModelo(m, modelos)}</span>
                    <span className="detalle">{descripcionModelo(m)}</span>
                  </span>
                </button>
              </Fragment>
            ))}
          </>
        )}
      </Menu>
      <Menu
        clase="elegir-ia"
        enLista
        deshabilitado={esfuerzos.length === 0}
        titulo={
          esfuerzos.length === 0
            ? 'Este modelo no tiene niveles de esfuerzo'
            : `Esfuerzo: ${esfuerzoQueSeUsa ? NOMBRE_ESFUERZO[esfuerzoQueSeUsa] : 'el de Claude Code'}${esfuerzo || !esfuerzoQueSeUsa ? '' : ' (el de Claude Code)'}. Vale desde el próximo mensaje.`
        }
        boton={
          <span className="nom">{esfuerzoQueSeUsa ? NOMBRE_ESFUERZO[esfuerzoQueSeUsa] : 'Esfuerzo'}</span>
        }
      >
        {(cerrar) => (
          <>
            <h4 className="titulo-menu">Esfuerzo de esta conversación</h4>
            <button
              type="button"
              role="menuitemradio"
              aria-checked={esfuerzo === null}
              className={esfuerzo === null ? 'actual' : undefined}
              onClick={() => {
                cerrar()
                cambiar({ modelo: ajuste.modelo, esfuerzo: null })
              }}
            >
              <span className="principal-fila">
                <span className="titulo-fila">
                  Predeterminado
                  {elegido.esfuerzoPredeterminado && ` (${NOMBRE_ESFUERZO[elegido.esfuerzoPredeterminado]})`}
                </span>
                <span className="detalle">El que usa Claude Code para este modelo</span>
              </span>
            </button>
            {esfuerzos.map((e) => (
              <button
                key={e}
                type="button"
                role="menuitemradio"
                aria-checked={e === esfuerzo}
                className={e === esfuerzo ? 'actual' : undefined}
                onClick={() => {
                  cerrar()
                  cambiar({ modelo: ajuste.modelo, esfuerzo: e })
                }}
              >
                <span className="principal-fila">
                  <span className="titulo-fila">{NOMBRE_ESFUERZO[e]}</span>
                  <span className="detalle">{DETALLE_ESFUERZO[e]}</span>
                </span>
              </button>
            ))}
          </>
        )}
      </Menu>
    </div>
  )
}

const miles = (n: number) => n.toLocaleString('es-AR')

/** «76k», «1M», «1,2M»: corto, como en Claude Code. */
export function tokensCortos(n: number): string {
  if (n >= 1_000_000) return `${String(Math.round(n / 100_000) / 10).replace('.', ',')}M`
  if (n >= 1000) return `${Math.round(n / 1000)}k`
  return String(n)
}

/** Desde acá el círculo se pone naranja; desde CONTEXTO_ALTO, rojo (y se sugiere Nueva). */
const CONTEXTO_MEDIO = 60

export function nivelContexto(porcentaje: number): 'alta' | 'critica' | undefined {
  if (porcentaje >= CONTEXTO_ALTO) return 'critica'
  return porcentaje >= CONTEXTO_MEDIO ? 'alta' : undefined
}

/** Los nombres del desglose, por el id que da Claude Code; uno nuevo queda con el suyo. */
const NOMBRES_CATEGORIA: Record<string, string> = {
  system_prompt: 'Instrucciones del sistema',
  system_tools: 'Herramientas',
  mcp_tools: 'Herramientas de conectores',
  mcp_instructions: 'Instrucciones de conectores',
  custom_agents: 'Agentes',
  memory_files: 'Instrucciones y memoria',
  skills: 'Skills',
  messages: 'La conversación',
  autocompact_buffer: 'Reserva para resumir',
  compact_buffer: 'Reserva para resumir',
  free_space: 'Libre',
}

/** Cuándo vence la caché de la conversación (ms); null si no se sabe. */
export function venceCache(c: ContextoConversacion): number | null {
  return c.cacheMs !== null && c.ultimoPedido !== null ? c.ultimoPedido + c.cacheMs : null
}

/** Lo que le queda a la caché, corto: «42 min», «1 h», «vencida». */
export function cacheCorta(vence: number, ahora: number): string {
  const falta = vence - ahora
  if (falta <= 0) return 'vencida'
  const min = Math.ceil(falta / 60_000)
  return min >= 60 ? '1 h' : `${min} min`
}

/** La hora de ahora cada medio minuto: para que la caché diga cuánto le queda sin que nadie toque nada. */
function useAhora(): number {
  const [ahora, setAhora] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 30_000)
    return () => clearInterval(t)
  }, [])
  return ahora
}

/** Un círculo que se llena en el sentido del reloj con el porcentaje. */
function Anillo({ porcentaje }: { porcentaje: number }) {
  const r = 6
  const largo = 2 * Math.PI * r
  const lleno = (Math.min(100, Math.max(0, porcentaje)) / 100) * largo
  return (
    <svg className="anillo" viewBox="0 0 16 16" aria-hidden="true">
      <circle className="fondo" cx="8" cy="8" r={r} />
      <circle
        className="lleno"
        cx="8"
        cy="8"
        r={r}
        strokeDasharray={`${lleno} ${largo}`}
        transform="rotate(-90 8 8)"
      />
    </svg>
  )
}

/** El color de cada parte del contexto (R-179); una que Claude Code sume después va en gris, sin romper nada. */
const COLORES_CATEGORIA: Record<string, string> = {
  system_prompt: 'var(--ctx-sistema)',
  system_tools: 'var(--ctx-herramientas)',
  mcp_tools: 'var(--ctx-conectores)',
  mcp_instructions: 'var(--ctx-conectores)',
  custom_agents: 'var(--ctx-agentes)',
  memory_files: 'var(--ctx-memoria)',
  skills: 'var(--ctx-skills)',
  messages: 'var(--ctx-conversacion)',
  autocompact_buffer: 'var(--ctx-reserva)',
  compact_buffer: 'var(--ctx-reserva)',
  free_space: 'var(--borde-fuerte)',
}

const colorDe = (c: CategoriaContexto) =>
  COLORES_CATEGORIA[c.id] ??
  (c.clase === 'libre'
    ? 'var(--borde-fuerte)'
    : c.clase === 'reserva'
      ? 'var(--ctx-reserva)'
      : 'var(--texto-3)')

function Desglose({ categorias, maximo }: { categorias: CategoriaContexto[]; maximo: number }) {
  // La barra, una parte por color en el orden de la lista; lo libre es el fondo que queda.
  const partes = categorias.filter((c) => c.clase !== 'libre' && c.tokens > 0)
  return (
    <>
      <span className="barra-ctx" aria-hidden="true">
        {partes.map((c) => (
          <i
            key={c.id}
            style={{ width: `${(c.tokens / maximo) * 100}%`, background: colorDe(c) } as CSSProperties}
          />
        ))}
      </span>
      <ul className="desglose">
        {categorias.map((c) => (
          <li key={c.id} data-clase={c.clase} style={{ '--color-parte': colorDe(c) } as CSSProperties}>
            <span className="n">{NOMBRES_CATEGORIA[c.id] ?? c.nombre}</span>
            <span className="t">{tokensCortos(c.tokens)}</span>
            <span className="p">{pc((c.tokens / maximo) * 100)}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

function Cache({ c, ahora }: { c: ContextoConversacion; ahora: number }) {
  const vence = venceCache(c)
  if (vence === null)
    return <p className="nota">Todavía no se sabe cuánto dura la caché de esta conversación.</p>
  const dura = c.cacheMs !== null && c.cacheMs >= 3_600_000 ? '1 hora' : '5 minutos'
  if (vence > ahora)
    return (
      <p className="cache" data-vencida="no">
        <Icono nombre="reloj" />
        <span>
          Vence en <b>{cacheCorta(vence, ahora)}</b> (a las {hora(vence)}; dura {dura} desde el último
          mensaje). Mientras dure, el próximo mensaje relee la conversación de la caché y gasta mucho menos.
        </span>
      </p>
    )
  return (
    <p className="cache" data-vencida="si">
      <Icono nombre="espera" />
      <span>
        Venció a las {hora(vence)}. El próximo mensaje vuelve a cargar los{' '}
        <b>{tokensCortos(c.usados)} tokens</b> de la conversación: gasta más uso que uno común. Si cambió el
        tema, conviene una <b>Nueva</b>.
      </span>
    </p>
  )
}

/** La memoria de la conversación a la vista (T-448); null si no se puede elegir o todavía no se sabe. */
function useMemoria(ruta: string, conversacion: string | null, maximo: number) {
  const [{ modelo }] = useAjuste(ruta)
  const [memoria, setMemoria] = useState<MemoriaConversacion | null>(null)
  // `maximo`: si cambia, pudo volver sola a lo normal.
  // biome-ignore lint/correctness/useExhaustiveDependencies: se vuelve a leer a propósito
  useEffect(() => {
    let vigente = true
    setMemoria(null)
    if (conversacion !== null)
      void window.iridium
        .memoria(ruta, conversacion, modelo)
        .then((m) => vigente && setMemoria(m))
        .catch(() => {})
    return () => {
      vigente = false
    }
  }, [ruta, conversacion, modelo, maximo])
  const poner = (completa: boolean) => {
    if (conversacion === null) return
    void window.iridium
      .ponerMemoria(ruta, conversacion, modelo, completa)
      .then(setMemoria)
      .catch(() => {})
  }
  return [memoria, poner] as const
}

/** «400 mil», «1 millón»: para leer en una frase. */
const enPalabras = (n: number) =>
  n >= 1_000_000
    ? n === 1_000_000
      ? '1 millón'
      : `${String(Math.round(n / 100_000) / 10).replace('.', ',')} millones`
    : `${miles(Math.round(n / 1000))} mil`

/** El contexto de la conversación (H-12, Q-77): el círculo, los tokens y la caché; tocándolo, el detalle. */
export function MedidorContexto({
  ruta,
  conversacion,
  contexto,
  resumir,
}: {
  ruta: string
  conversacion: string | null
  contexto: ContextoConversacion
  /** Resumir la conversación (T-309); null si la IA no sabe (Codex). `frenado`: por qué ahora no se puede. */
  resumir: { hacer: () => void; frenado: string | null } | null
}) {
  const ahora = useAhora()
  const [memoria, ponerMemoria] = useMemoria(ruta, conversacion, contexto.maximo)
  const nivel = nivelContexto(contexto.porcentaje)
  const vence = venceCache(contexto)
  const vigente = vence !== null && vence > ahora
  const cache =
    vence === null ? '' : vigente ? `; la caché vence en ${cacheCorta(vence, ahora)}` : '; la caché venció'
  return (
    <Menu
      clase="elegir-ia ctx"
      titulo={`Contexto: ${miles(contexto.usados)} de ${miles(contexto.maximo)} tokens (${pc(contexto.porcentaje)})${cache}. Toca para ver el detalle.`}
      boton={
        <span className="medidor-ctx" data-nivel={nivel}>
          <Anillo porcentaje={contexto.porcentaje} />
          <span className="tok">
            {tokensCortos(contexto.usados)}/{tokensCortos(contexto.maximo)}
          </span>
          {vence !== null && (
            <span className="vence" data-vencida={vigente ? undefined : 'si'}>
              · {vigente ? cacheCorta(vence, ahora) : 'caché vencida'}
            </span>
          )}
        </span>
      }
    >
      {(cerrar) => (
        <div className="detalle-ctx">
          <h4 className="titulo-menu">Contexto de esta conversación</h4>
          <div className="ventana-uso" data-nivel={nivel}>
            <b>
              {miles(contexto.usados)} de {miles(contexto.maximo)} tokens
            </b>
            <span className="pc">{pc(contexto.porcentaje)}</span>
            {!contexto.categorias && (
              <span
                className="barra"
                style={{ '--v': `${Math.min(100, contexto.porcentaje)}%` } as CSSProperties}
              >
                <b />
              </span>
            )}
          </div>
          {contexto.categorias && <Desglose categorias={contexto.categorias} maximo={contexto.maximo} />}
          {contexto.enVivo ? (
            <p className="nota">
              {contexto.categorias
                ? 'Mientras la IA trabaja es aproximado: lo nuevo se suma a la conversación y el desglose exacto llega al terminar el turno.'
                : 'Mientras la IA trabaja se ve el total; el desglose, si la IA lo da, llega al terminar el turno.'}
            </p>
          ) : contexto.categorias ? null : (
            <p className="nota">
              El desglose lo da la IA al terminar un turno en Iridium: esta conversación siguió afuera (VS
              Code) o es anterior. Llega con el próximo turno.
            </p>
          )}
          <h4 className="titulo-menu">Caché</h4>
          <Cache c={contexto} ahora={ahora} />
          {memoria && (
            <>
              <h4 className="titulo-menu">Memoria completa</h4>
              <label className="interruptor memoria-completa">
                <input
                  type="checkbox"
                  checked={memoria.completa}
                  onChange={(e) => ponerMemoria(e.target.checked)}
                />
                Resumir recién cerca de {enPalabras(memoria.maximo)} de tokens
              </label>
              <p className="nota">
                Vale desde el próximo mensaje y solo en esta conversación. Cada paso relee todo: cuanto más
                llena, más gasta. En los chats que ya se resumían, cerca de un 36 % más.
              </p>
              {!memoria.completa && contexto.usados > memoria.normal && (
                <p className="nota memoria-pasada" role="status">
                  Ya ocupa más de {enPalabras(memoria.normal)}: se resume en el próximo mensaje.
                </p>
              )}
            </>
          )}
          {resumir && (
            <>
              <h4 className="titulo-menu">Resumir</h4>
              <p className="nota">
                Se resume sola al acercarse a {tokensCortos(contexto.maximo)}. También puedes resumirla ahora:
                ocupa menos, pero la IA puede olvidar detalles y hacerlo gasta uso. Si cambia el tema,
                conviene una <b>Nueva</b>.
              </p>
              {!memoria && contexto.usados > contexto.maximo && (
                <p className="nota memoria-pasada" role="status">
                  Ya ocupa más de {enPalabras(contexto.maximo)}: se resume en el próximo mensaje.
                </p>
              )}
              <button
                type="button"
                role="menuitem"
                disabled={resumir.frenado !== null}
                title={resumir.frenado ?? 'La IA la resume y sigue desde ahí, en esta misma conversación'}
                onClick={() => {
                  cerrar()
                  resumir.hacer()
                }}
              >
                <Icono nombre="sync" />
                Resumir la conversación
              </button>
            </>
          )}
        </div>
      )}
    </Menu>
  )
}
