// Ajustes › IA (AJ-2, AJ-3, CO-I1, AR-1, T-72): la cuenta de Claude y la de Codex (OA-I3), el nombre, la imagen y el color de la IA en la
// conversación, el tono, uno de
// los estilos de respuesta de Claude Code, y abrir el período de Claude mientras no está. El tono vale para las
// sesiones de Iridium; VS Code y la terminal siguen con el suyo. Y con qué IA y modelo arranca cada conversación nueva y
// el avance solo (T-229).
import { useEffect, useState } from 'react'
import { cualEsElPredeterminado, detalleCodex, NOMBRE_ESFUERZO } from '../../../compartido/modelos-ia'
import {
  type AjusteIa,
  ESFUERZOS,
  type Esfuerzo,
  type EstilosRespuesta,
  type IaPreferida,
  LARGO_AJUSTES,
  type ModeloIa,
  modelosDelMotor,
} from '../../../compartido/puente'
import { usarEstado } from '../../estado'
import { guardarLuego } from '../../ui/guardarLuego'
import { Icono } from '../../ui/Icono'
import { Perfil } from '../../ui/Perfil'
import type { PropsSeccion } from '../Ajustes'
import { Ajuste } from './Ajuste'
import { CampoTexto } from './CampoTexto'

/** Los estilos que trae Claude Code, en castellano. Los propios se muestran con su nombre y su descripción. */
const CONOCIDOS: Record<string, { nombre: string; descripcion: string }> = {
  Concise: { nombre: 'Conciso', descripcion: 'Respuestas cortas, solo lo necesario.' },
  Proactive: { nombre: 'Proactivo', descripcion: 'Toma la iniciativa y propone lo que sigue.' },
  Explanatory: { nombre: 'Explicativo', descripcion: 'Suma el porqué de lo que hace mientras trabaja.' },
  Learning: { nombre: 'Aprendizaje', descripcion: 'Explica y te deja partes chicas para hacer tú.' },
}

/** El de Claude Code: vacío, no se le pasa nada a la sesión. */
const NORMAL = { id: '', nombre: 'Normal', descripcion: 'Responde directo, sin explicaciones de más.' }

/** La sesión de Claude Code y el botón para entrar (Q-93): lo mismo que el chip de la barra, con más palabras. */
function CuentaClaude() {
  const motor = usarEstado((s) => s.motor)
  const iniciando = usarEstado((s) => s.iniciandoSesion)
  const iniciarSesion = usarEstado((s) => s.iniciarSesion)
  const plan =
    motor.tipo === 'listo' && motor.suscripcion ? ` · ${motor.suscripcion.replace(/^Claude\s+/i, '')}` : ''
  const texto = {
    verificando: 'Comprobando la sesión de Claude Code…',
    listo: `Sesión iniciada${plan}. Es la misma de VS Code y la terminal.`,
    'sin-sesion':
      'Sin sesión: la IA no puede responder. Se abre el navegador para entrar, como desde VS Code.',
    'clave-api': 'Claude Code usa una clave de API en vez de tu suscripción: gastaría por uso.',
    falla: `Claude Code no arranca${motor.tipo === 'falla' ? `: ${motor.motivo}` : ''}.`,
  }[motor.tipo]
  const conSesion = motor.tipo === 'listo'
  return (
    <Ajuste
      titulo="Cuenta de Claude"
      detalle="La que usa Claude Code"
      clase="cuenta-claude"
      atributos={{ 'data-motor': motor.tipo }}
    >
      <span className="estado-cuenta">
        {iniciando ? 'Termina de entrar en el navegador; Iridium lo nota solo.' : texto}
      </span>
      <button
        type="button"
        className={`boton ${conSesion ? 'sin-fondo' : 'principal'} chico`}
        disabled={iniciando || motor.tipo === 'verificando'}
        onClick={iniciarSesion}
      >
        <Icono nombre={iniciando ? 'sync' : 'abrir'} gira={iniciando} />
        {iniciando ? 'Esperando el navegador…' : conSesion ? 'Cambiar de cuenta' : 'Iniciar sesión'}
      </button>
    </Ajuste>
  )
}

/**
 * La cuenta de Codex (OA-I3, D-245), como la de Claude: con sesión, el plan y el uso, y Cambiar de cuenta; sin sesión,
 * Iniciar sesión, que abre el navegador con ChatGPT y espera. No depende de Claude Code (T-228): en una PC sin Claude
 * se entra igual. Codex viene con Iridium, no se instala aparte: si no responde, lo dice, sin botón.
 */
function CuentaCodex() {
  const motor = usarEstado((s) => s.motor)
  const [entrando, setEntrando] = useState(false)
  const [fallo, setFallo] = useState(false)
  const cuenta = motor.codex
  const sinSesion = !cuenta && motor.codexSinSesion === true
  const instalado = Boolean(cuenta) || sinSesion
  const estado = cuenta
    ? 'con-sesion'
    : sinSesion
      ? 'sin-sesion'
      : motor.tipo === 'verificando'
        ? 'verificando'
        : motor.codexFalla
          ? 'falla'
          : 'sin-codex'
  const texto = {
    verificando: 'Comprobando la sesión de Codex…',
    'con-sesion': `Sesión iniciada · ${cuenta ? detalleCodex(cuenta.plan, cuenta.uso?.usado ?? null) : ''}. Es la misma de Codex en VS Code y la terminal.`,
    'sin-sesion':
      'Sin sesión: sus modelos no aparecen en el chat. Codex ya viene con Iridium, no hay que instalar nada: se abre el navegador para entrar con tu cuenta de ChatGPT.',
    falla: 'Codex no contesta. Iridium vuelve a probar solo; también puedes reintentar ahora.',
    'sin-codex':
      'Codex viene con Iridium (no hay que instalar nada), pero no respondió. Cierra Iridium y vuelve a abrirlo; si sigue igual, instala Iridium de nuevo.',
  }[estado]
  const entrar = () => {
    setEntrando(true)
    setFallo(false)
    void window.iridium
      .iniciarSesionCodex()
      .then((e) => setFallo(!e.codex))
      .catch(() => setFallo(true))
      .finally(() => setEntrando(false))
  }
  return (
    <Ajuste
      titulo="Cuenta de Codex"
      detalle="La de ChatGPT, que usa Codex"
      clase="cuenta-codex"
      atributos={{ 'data-codex': estado }}
    >
      <span className="estado-cuenta">
        {entrando ? 'Termina de entrar en el navegador; Iridium lo nota solo.' : texto}
      </span>
      {instalado && (
        <button
          type="button"
          className={`boton ${cuenta ? 'sin-fondo' : 'principal'} chico`}
          disabled={entrando}
          onClick={entrar}
        >
          <Icono nombre={entrando ? 'sync' : 'abrir'} gira={entrando} />
          {entrando ? 'Esperando el navegador…' : cuenta ? 'Cambiar de cuenta' : 'Iniciar sesión'}
        </button>
      )}
      {motor.codexFalla && !entrando && <ReintentarCodex conMotivo={Boolean(cuenta) || sinSesion} />}
      {fallo && !entrando && (
        <span className="expl" role="status">
          No quedó con la sesión iniciada: prueba de nuevo.
        </span>
      )}
    </Ajuste>
  )
}

/** Codex no contestó (T-341): Reintentar le pregunta de nuevo. `conMotivo`: si lo de al lado no dice qué pasa. */
export function ReintentarCodex({ conMotivo }: { conMotivo: boolean }) {
  const falla = usarEstado((s) => s.motor.codexFalla)
  const [probando, setProbando] = useState(false)
  return (
    <>
      <button
        type="button"
        className="boton secundario chico"
        disabled={probando}
        title={falla}
        onClick={() => {
          setProbando(true)
          void window.iridium
            .reintentarCodex()
            .catch(() => {})
            .finally(() => setProbando(false))
        }}
      >
        <Icono nombre={probando ? 'sync' : 'reintentar'} gira={probando} />
        {probando ? 'Probando…' : 'Reintentar'}
      </button>
      {conMotivo && (
        <span className="expl" role="status">
          Codex no contestó la última vez. Iridium vuelve a probar solo.
        </span>
      )}
    </>
  )
}

/** La hora como la guarda `config.json`: `HH:MM`. */
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/

/** Abrir el período de Claude (AR-1, D-146): el interruptor y la hora; apagado, la hora en gris. Se guarda solo. */
function AbrirPeriodo({ cambiar }: PropsSeccion) {
  const ajuste = usarEstado((s) => s.preferencias.arranque)
  const [hora, setHora] = useState(ajuste.hora)
  // Si cambió afuera o volvió atrás por un error, se muestra lo guardado.
  useEffect(() => setHora(ajuste.hora), [ajuste.hora])
  return (
    <Ajuste
      titulo="Abrir el período de Claude"
      detalle="Mientras no estás, con trabajo listo"
      id="ajuste-arranque"
      clase="abrir-periodo"
    >
      <label className="interruptor">
        <input
          type="checkbox"
          role="switch"
          aria-checked={ajuste.prendido}
          aria-labelledby="ajuste-arranque"
          checked={ajuste.prendido}
          onChange={(e) => void cambiar({ arranque: { ...ajuste, prendido: e.target.checked } })}
        />
        {ajuste.prendido ? 'Prendido' : 'Apagado'}
      </label>
      <label className={ajuste.prendido ? 'hora' : 'hora apagada'}>
        A las{' '}
        <input
          type="time"
          className="campo chico"
          value={hora}
          disabled={!ajuste.prendido}
          aria-label="Hora del primer arranque"
          onChange={(e) => {
            setHora(e.target.value)
            if (HORA.test(e.target.value))
              void cambiar({ arranque: { ...ajuste, hora: e.target.value } }).then((ok) => {
                if (!ok) setHora(usarEstado.getState().preferencias.arranque.hora)
              })
          }}
        />{' '}
        y al vencer cada período
      </label>
      <span className="expl">
        Sigue el proyecto que espera hace más con tus respuestas. No arranca si la semana pasó el 90 %.
        Necesita Iridium abierta.
      </span>
    </Ajuste>
  )
}

/** El naranja de Claude (el token --ia-claude): el color si no se eligió otro (D-223). */
const NARANJA_CLAUDE = '#d97757'

/** La imagen y el color de la IA en la conversación (T-72, D-223): la imagen la elige Windows; el color, libre. */
function ImagenYColor({ cambiar }: PropsSeccion) {
  const nombre = usarEstado((s) => s.preferencias.nombreIa) || 'IA'
  const imagen = usarEstado((s) => s.preferencias.imagenIa)
  const color = usarEstado((s) => s.preferencias.colorIa)
  const [error, setError] = useState<string | null>(null)
  const elegir = async () => {
    setError(null)
    try {
      const p = await window.iridium.elegirImagenIa()
      if (p) usarEstado.setState({ preferencias: p })
    } catch {
      setError('No se pudo usar esa imagen. Prueba con una PNG o JPG.')
    }
  }
  return (
    <>
      <Ajuste titulo="Imagen" detalle="Va al lado de su nombre en la conversación" id="ajuste-imagen-ia">
        <div className="fila-perfil">
          <Perfil nombre={nombre} grande />
          <button type="button" className="boton secundario chico" onClick={() => void elegir()}>
            {imagen ? 'Cambiar…' : 'Elegir imagen…'}
          </button>
          {imagen && (
            <button
              type="button"
              className="boton sin-fondo chico"
              onClick={() => void cambiar({ imagenIa: '' })}
            >
              Quitar
            </button>
          )}
        </div>
        {(error || !imagen) && (
          <span className="expl">{error ?? 'Sin imagen, se ve su inicial sobre su color.'}</span>
        )}
      </Ajuste>
      <Ajuste titulo="Color" detalle="El de su nombre y su imagen en la conversación" id="ajuste-color-ia">
        <div className="fila-perfil">
          <input
            type="color"
            className="color-ia"
            aria-labelledby="ajuste-color-ia"
            value={color || NARANJA_CLAUDE}
            onChange={(e) => {
              const valor = e.target.value.toLowerCase()
              guardarLuego(
                'ajustes|colorIa',
                () => void cambiar({ colorIa: valor === NARANJA_CLAUDE ? '' : valor }),
              )
            }}
          />
          {color && (
            <button
              type="button"
              className="boton sin-fondo chico"
              onClick={() => void cambiar({ colorIa: '' })}
            >
              Volver al naranja de Claude
            </button>
          )}
        </div>
      </Ajuste>
    </>
  )
}

/** «El de Claude Code (Opus 5.6)»: el que usa de verdad si no se elige otro (T-304). */
function elDeClaudeCode(m: ModeloIa, modelos: readonly ModeloIa[]): string {
  const cual = cualEsElPredeterminado(m, modelos)
  return cual ? `El de Claude Code (${cual})` : 'El de Claude Code'
}

/** Un modelo y su esfuerzo preferidos (T-229): dos menús en una fila. `modelos`, los de esa IA. */
function ModeloPreferido({
  ia,
  modelos,
  ajuste,
  poner,
}: {
  ia: 'claude' | 'codex'
  modelos: readonly ModeloIa[]
  ajuste: AjusteIa
  poner: (a: AjusteIa) => void
}) {
  // Claude sin elegir es su fila «default» (el de Claude Code); Codex sin elegir, el primero que ofrece.
  const elegido =
    modelos.find((m) => m.id === (ajuste.modelo ?? (ia === 'claude' ? 'default' : ''))) ?? modelos[0]
  const esfuerzos: readonly Esfuerzo[] = elegido?.esfuerzos ?? []
  const esfuerzo = ajuste.esfuerzo && esfuerzos.includes(ajuste.esfuerzo) ? ajuste.esfuerzo : null
  const nombre = ia === 'claude' ? 'Claude' : 'Codex'
  return (
    <div className="fila-cond">
      <select
        className="selector"
        aria-label={`Modelo preferido de ${nombre}`}
        value={elegido?.id ?? ''}
        onChange={(e) => {
          const m = modelos.find((x) => x.id === e.target.value)
          if (!m) return
          poner({
            modelo: m.id === 'default' ? null : m.id,
            esfuerzo: esfuerzo && m.esfuerzos.includes(esfuerzo) ? esfuerzo : null,
          })
        }}
      >
        {modelos.map((m) => (
          <option key={m.id} value={m.id}>
            {m.id === 'default' ? elDeClaudeCode(m, modelos) : m.nombre}
          </option>
        ))}
      </select>
      <select
        className="selector"
        aria-label={`Esfuerzo preferido de ${nombre}`}
        disabled={esfuerzos.length === 0}
        value={esfuerzo ?? ''}
        onChange={(e) => {
          const v = e.target.value
          poner({
            modelo: ajuste.modelo ?? (ia === 'codex' ? (elegido?.id ?? null) : null),
            esfuerzo: ESFUERZOS.find((x) => x === v) ?? null,
          })
        }}
      >
        <option value="">
          {elegido?.esfuerzoPredeterminado
            ? `Predeterminado (${NOMBRE_ESFUERZO[elegido.esfuerzoPredeterminado]})`
            : 'Predeterminado'}
        </option>
        {esfuerzos.map((e) => (
          <option key={e} value={e}>
            {NOMBRE_ESFUERZO[e]}
          </option>
        ))}
      </select>
    </div>
  )
}

/**
 * Con qué arranca (T-229, R-184): la IA preferida y el modelo preferido de cada una. Cada conversación nueva y el avance
 * solo («Trabaja con: el preferido») empiezan con el de la preferida; lo que se elige en el chat vale para esa
 * conversación. Codex se puede elegir solo si ofrece modelos (instalado y con sesión).
 */
function ConQueArranca({ cambiar }: PropsSeccion) {
  const p = usarEstado((s) => s.preferencias.iaPreferida)
  const motor = usarEstado((s) => s.motor)
  const modelos = modelosDelMotor(motor)
  const deClaude = modelos.filter((m) => m.motor !== 'codex')
  const deCodex = modelos.filter((m) => m.motor === 'codex')
  // Si ya estaba elegido y Codex no contesta, sigue elegido (T-341).
  const codexElegible = deCodex.length > 0 || (p.ia === 'codex' && motor.codexFalla !== undefined)
  const poner = (cambio: Partial<IaPreferida>) => void cambiar({ iaPreferida: { ...p, ...cambio } })
  const elegirIa = (ia: 'claude' | 'codex') => {
    // Codex sin un modelo elegido toma el primero que ofrece, con el esfuerzo más bajo (D-242).
    const primero = deCodex[0]
    const codex =
      ia === 'codex' && !p.codex.modelo && primero
        ? { modelo: primero.id, esfuerzo: primero.esfuerzos.includes('low') ? ('low' as const) : null }
        : p.codex
    poner({ ia, codex })
  }
  return (
    <Ajuste
      titulo="Con qué empieza"
      detalle="Cada conversación nueva y el avance solo. Lo que eliges en el chat vale solo para esa conversación."
      id="ajuste-ia-preferida"
      clase="ia-preferida"
    >
      <div className="opciones eleccion" role="radiogroup" aria-labelledby="ajuste-ia-preferida">
        <label className="opcion">
          <input
            type="radio"
            name="ia-preferida"
            checked={p.ia === 'claude' || !codexElegible}
            onChange={() => elegirIa('claude')}
          />
          <span>Claude</span>
        </label>
        <label className="opcion">
          <input
            type="radio"
            name="ia-preferida"
            disabled={!codexElegible}
            checked={p.ia === 'codex' && codexElegible}
            onChange={() => elegirIa('codex')}
          />
          <span>Codex</span>
        </label>
      </div>
      {modelos.length === 0 ? (
        <span className="expl">Los modelos aparecen cuando Claude Code o Codex estén disponibles.</span>
      ) : (
        <div className="filas-preferida">
          {deClaude.length > 0 && (
            <>
              <span className="rot">Claude</span>
              <ModeloPreferido
                ia="claude"
                modelos={deClaude}
                ajuste={p.claude}
                poner={(claude) => poner({ claude })}
              />
            </>
          )}
          {deCodex.length > 0 && (
            <>
              <span className="rot">Codex</span>
              <ModeloPreferido
                ia="codex"
                modelos={deCodex}
                ajuste={p.codex}
                poner={(codex) => poner({ codex })}
              />
            </>
          )}
        </div>
      )}
      {p.ia === 'codex' && deCodex.length === 0 && (
        <span className="expl">
          {motor.codexFalla
            ? 'Codex no contesta ahora. Lo elegido queda: no se cambia a Claude.'
            : 'Codex no está disponible ahora: se empieza con Claude.'}
        </span>
      )}
    </Ajuste>
  )
}

/** Las dos formas de mandar con la IA trabajando (T-198); «Poner en cola», arriba del cuadro, cambia a la otra. */
const CON_IA_TRABAJANDO = [
  {
    id: 'ahora',
    nombre: 'Sale en el momento',
    descripcion: 'Se suma a lo que está haciendo la IA. Marca «Poner en cola» para que espere.',
  },
  {
    id: 'cola',
    nombre: 'Queda en cola',
    descripcion: 'Sale solo cuando la IA termina. Desmarca «Poner en cola» para mandarlo ya.',
  },
] as const

/** Lo que se manda con la IA trabajando, si no tocás «Poner en cola» arriba del cuadro (T-198). Claude y Codex. */
function ConIaTrabajando({ cambiar }: PropsSeccion) {
  const actual = usarEstado((s) => s.preferencias.conIaTrabajando)
  return (
    <Ajuste
      titulo="Mensajes con la IA trabajando"
      detalle="Lo que pasa si no tocas «Poner en cola», arriba del cuadro"
      id="ajuste-con-ia-trabajando"
    >
      <div className="opciones" role="radiogroup" aria-labelledby="ajuste-con-ia-trabajando">
        {CON_IA_TRABAJANDO.map((o) => (
          <label key={o.id} className="opcion">
            <input
              type="radio"
              name="con-ia-trabajando"
              checked={actual === o.id}
              onChange={() => void cambiar({ conIaTrabajando: o.id })}
            />
            <span>
              {o.nombre}
              <span className="expl">{o.descripcion}</span>
            </span>
          </label>
        ))}
      </div>
    </Ajuste>
  )
}

export function Ia({ cambiar }: PropsSeccion) {
  const tono = usarEstado((s) => s.preferencias.tono)
  // undefined = todavía no llegaron; null = no se pudieron leer.
  const [estilos, setEstilos] = useState<EstilosRespuesta | undefined>(undefined)
  useEffect(() => {
    let vigente = true
    void window.iridium
      .estilosDeRespuesta()
      .catch(() => null)
      .then((e) => {
        if (vigente) setEstilos(e)
      })
    return () => {
      vigente = false
    }
  }, [])

  const opciones = [
    NORMAL,
    ...(estilos ?? [])
      .filter((e) => e.id !== 'default')
      .map((e) => ({
        id: e.id,
        nombre: CONOCIDOS[e.id]?.nombre ?? e.id,
        descripcion: CONOCIDOS[e.id]?.descripcion ?? e.descripcion ?? '',
      })),
  ]
  // Un tono guardado que Claude Code ya no ofrece se sigue mostrando, para que se vea cuál está.
  if (tono && estilos && !opciones.some((o) => o.id === tono))
    opciones.push({ id: tono, nombre: tono, descripcion: 'Ya no está en Claude Code.' })

  return (
    <>
      <CuentaClaude />
      <CuentaCodex />
      <ConQueArranca cambiar={cambiar} />
      <CampoTexto
        clave="nombreIa"
        titulo="Nombre"
        ayuda="Opcional. Si queda vacío, la conversación dice «IA»."
        sugerencia="IA"
        largo={LARGO_AJUSTES.nombreIa}
        cambiar={cambiar}
      />
      <ImagenYColor cambiar={cambiar} />
      <Ajuste titulo="Tono" detalle="Cómo te explica las cosas" id="ajuste-tono">
        <div className="opciones" role="radiogroup" aria-labelledby="ajuste-tono">
          {opciones.map((o) => (
            <label key={o.id || 'normal'} className="opcion">
              <input
                type="radio"
                name="tono"
                checked={tono === o.id}
                onChange={() => void cambiar({ tono: o.id })}
              />
              <span>
                {o.nombre}
                <span className="expl">{o.descripcion}</span>
              </span>
            </label>
          ))}
          {estilos === undefined && <span className="expl">Buscando los estilos de Claude Code…</span>}
          {estilos === null && (
            <span className="expl">Los demás estilos aparecen cuando Claude Code esté disponible.</span>
          )}
        </div>
        <span className="expl">
          Los estilos de respuesta de Claude Code. Vale para las sesiones de Iridium desde el próximo mensaje;
          VS Code y la terminal siguen con el suyo. Codex no tiene estilos: con él no cambia nada.
        </span>
      </Ajuste>
      <ConIaTrabajando cambiar={cambiar} />
      <AbrirPeriodo cambiar={cambiar} />
    </>
  )
}
