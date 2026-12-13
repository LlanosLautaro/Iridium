// Ajustes › Capacidades (frente Paridad, segunda parte, T-28; ux.md › PA-7 a PA-9; maqueta
// diseno/pantallas/paridad-capacidades.html): los complementos que cargan las sesiones de Iridium y sus conectores con
// el estado en palabras, Conectar en la consola de abajo y un interruptor para apagarlos solo en Iridium. Se pide cada
// vez que se abre la sección, sin gastar; mientras llega, va la última lista que se supo (Q-287), con «Poniéndose al
// día…». Arriba, el navegador (PA-I5, PA-10): un interruptor para las conversaciones nuevas y con qué navegador va; y la
// PC (PA-I6, D-189 › 5 y 6): Windows-MCP, con Instalar en la consola de abajo si falta. Antes que todo, el avance solo
// (D-217): si la IA puede ponerse a trabajar sola, para todos los proyectos. Va siempre; lo demás, solo si el motor dice
// sus complementos y conectores (PA-6). Con Codex en la PC (OA-I3, D-245), su fila (la cuenta de ChatGPT, con Iniciar
// sesión si falta) y sus conectores aparte; el navegador y la PC valen para las dos IA.
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import {
  accionDe,
  cambiarApagado,
  deDonde,
  detalleComplemento,
  esDeCodexConector,
  estadoEnPalabras,
  type Navegador,
  nombreVisible,
  ordenarComplementos,
  ordenarConectores,
  PAGINA_EXTENSION_CLAUDE,
  textoNavegador,
  type VistaCapacidades,
} from '../../../compartido/capacidades'
import type { AjusteCapacidades } from '../../../compartido/puente'
import { textoTurnoPc } from '../../../compartido/turno-pc'
import { usarEstado } from '../../estado'
import { detalleCodex } from '../../secciones/proyecto/AjustesIa'
import { nombreDeRuta, useTurnoPc } from '../../turno-pc'
import { Icono } from '../../ui/Icono'
import type { PropsSeccion } from '../Ajustes'
import { usarDemo } from '../demo/estadoDemo'
import { MenuModeloDemo, nombreIa } from '../demo/MenuModeloDemo'
import { Ajuste } from './Ajuste'
import { AvanceSolo } from './AvanceSolo'

type Carga = { tipo: 'cargando' } | VistaCapacidades

export function Capacidades({ cambiar }: PropsSeccion) {
  const ajuste = usarEstado((e) => e.preferencias.capacidades)
  const poner = (cambio: Partial<AjusteCapacidades>) =>
    void cambiar({ capacidades: { ...ajuste, ...cambio } })
  const [conConectores, setConConectores] = useState(false)
  useEffect(() => {
    void window.iridium
      .capacidadesMotor()
      .then((c) => setConConectores(c.conectores))
      .catch(() => {})
  }, [])
  return (
    <div className="capacidades">
      <AvanceSolo cambiar={cambiar} />
      {conConectores && (
        <>
          <FilaNavegador prendido={ajuste.navegador} poner={(navegador) => poner({ navegador })} />
          <FilaPc prendido={ajuste.pc} poner={(pc) => poner({ pc })} />
        </>
      )}
      <FilaDemo />
      {conConectores && (
        <>
          <FilaCodex />
          <Lista ajuste={ajuste} poner={poner} />
        </>
      )}
    </div>
  )
}

/** El navegador (PA-10, D-189 › 4): el interruptor, con qué navegador va y, si ninguno tiene la extensión, el aviso. */
function FilaNavegador({ prendido, poner }: { prendido: boolean; poner: (prendido: boolean) => void }) {
  const hayCodex = useHayCodex()
  const [encontrados, setEncontrados] = useState<Navegador[] | null>(null)
  useEffect(() => {
    void window.iridium
      .navegadoresConClaude()
      .catch((): Navegador[] => [])
      .then(setEncontrados)
  }, [])
  const con = encontrados && textoNavegador(encontrados)
  return (
    <Ajuste
      titulo="Navegador"
      detalle="La IA abre páginas, lee y hace clic en tu navegador, con tus cuentas"
      id="ajuste-navegador"
      atributos={{ 'data-navegador': prendido ? 'prendido' : 'apagado' }}
    >
      <label className="interruptor">
        <input
          type="checkbox"
          role="switch"
          aria-label="Usar el navegador"
          aria-checked={prendido}
          aria-describedby={encontrados && !con && prendido ? 'navegador-falta' : undefined}
          checked={prendido}
          onChange={(e) => poner(e.target.checked)}
        />
        {prendido ? 'Prendido' : 'Apagado'}
      </label>
      {con && (
        <span className="senal">
          <Icono nombre="check" />
          {con}
        </span>
      )}
      {encontrados && !con && prendido && (
        <>
          <span id="navegador-falta" className="senal ambar" role="status">
            <Icono nombre="espera" />
            No encontré la extensión «Claude»
          </span>
          <span className="expl">
            La busqué en Chrome, Brave y Edge. El interruptor queda prendido: vale cuando la instales.
          </span>
          <a className="boton chico" href={PAGINA_EXTENSION_CLAUDE} target="_blank" rel="noreferrer">
            Cómo instalarla
          </a>
        </>
      )}
      <span className="expl">
        Para las conversaciones nuevas. Una página puede traer instrucciones escondidas: préndelo cuando lo
        uses. La extensión te pide permiso por sitio.
        {hayCodex && ' Con Codex, va con su navegador propio.'}
      </span>
    </Ajuste>
  )
}

/**
 * Usar la PC (D-189 › 5 y 6): Windows-MCP. Sin instalar, el interruptor no se puede prender y la fila tiene Instalar,
 * que corre en la consola de abajo; al terminar, la fila se pone al día.
 */
function FilaPc({ prendido, poner }: { prendido: boolean; poner: (prendido: boolean) => void }) {
  const hayCodex = useHayCodex()
  const [instalada, setInstalada] = useState<boolean | null>(null)
  const [instalando, setInstalando] = useState(false)
  /** Se intentó y no quedó instalado. */
  const [fallo, setFallo] = useState(false)
  useEffect(() => {
    void window.iridium
      .pcInstalada()
      .catch(() => false)
      .then(setInstalada)
  }, [])
  const instalar = () => {
    setInstalando(true)
    setFallo(false)
    void window.iridium
      .instalarPc()
      .catch(() => false)
      .then((listo) => {
        setInstalada(listo)
        setFallo(!listo)
        // Recién instalado, queda prendido: para eso se instaló.
        if (listo && !prendido) poner(true)
      })
      .finally(() => setInstalando(false))
  }
  // Prendido de antes y sin instalar (lo desinstalaron): se ve prendido, pero las sesiones van sin la PC.
  const falta = instalada === false
  // Una IA por vez (T-166): quién la está usando y quiénes esperan su turno.
  const turno = textoTurnoPc(useTurnoPc(), nombreDeRuta)
  return (
    <Ajuste
      titulo="Usar la PC"
      detalle="Mouse, teclado y capturas de pantalla"
      id="ajuste-pc"
      atributos={{ 'data-pc': prendido ? 'prendido' : 'apagado' }}
    >
      <label className="interruptor">
        <input
          type="checkbox"
          role="switch"
          aria-label="Usar la PC"
          aria-checked={prendido}
          aria-describedby={falta ? 'pc-falta' : undefined}
          checked={prendido}
          disabled={falta && !prendido && !hayCodex}
          onChange={(e) => poner(e.target.checked)}
        />
        {prendido ? 'Prendido' : 'Apagado'}
      </label>
      {instalada && (
        <span className="senal">
          <Icono nombre="check" />
          Windows-MCP, instalado
        </span>
      )}
      {falta && (
        <>
          <span
            id="pc-falta"
            className={prendido ? 'senal ambar' : 'senal'}
            role={prendido ? 'status' : undefined}
          >
            {prendido && <Icono nombre="espera" />}
            Windows-MCP · falta instalarlo
          </span>
          <button type="button" className="boton chico" disabled={instalando} onClick={instalar}>
            {instalando ? 'Instalando…' : 'Instalar'}
          </button>
        </>
      )}
      {instalando && (
        <span className="expl" role="status">
          Se está instalando en la consola de abajo; al terminar, esta fila se pone al día.
        </span>
      )}
      {fallo && !instalando && (
        <span className="expl" role="status">
          No quedó instalado: mira en la consola de abajo qué pasó y prueba Instalar de nuevo.
        </span>
      )}
      {turno && (
        <span className="senal" role="status" data-turno-pc>
          <Icono nombre="pc" />
          {turno}
        </span>
      )}
      <span className="expl">
        Se instala una vez, en la consola de abajo. Con la PC prendida, la IA mueve el mouse y escribe:
        préndelo solo cuando lo uses. La usa una conversación por vez: las otras esperan su turno y siguen
        solas.
        {hayCodex && ' Con Codex, usa la PC con lo suyo, sin Windows-MCP.'}
      </span>
    </Ajuste>
  )
}

/**
 * La demo (frente Demo, D-261): verla cuando quieras, con el modelo que usaría y lo que gasta. Cambiar elige otro entre
 * los que hay (DE-I3). Ver la demo cierra Ajustes y la guía empieza en Proyectos; Ver la versión grabada la hace sin
 * IA, con una idea de ejemplo (DE-I2). Con una demo a medio hacer, Seguir o Empezar de nuevo, que deja aquel proyecto
 * como está y empieza con uno nuevo.
 */
function FilaDemo() {
  const demo = usarDemo((s) => s.demo)
  const cerrarAjustes = usarEstado((s) => s.cerrarAjustes)
  const irA = usarEstado((s) => s.irA)
  const enCurso = demo?.enCurso ?? null
  // Con una demo a medio hacer, el de esa demo; Cambiar elige con qué empieza la próxima.
  const [elegido, setElegido] = useState<string | null>(enCurso?.modelo ?? null)
  const [error, setError] = useState<string | null>(null)
  const modelo = demo?.modelos.find((m) => m.id === elegido) ?? demo?.modelo ?? null
  const ver = async (modo: 'vivo' | 'grabada', deNuevo = false) => {
    setError(null)
    try {
      if (!enCurso || deNuevo)
        await window.iridium.demoEmpezar(modo === 'vivo' ? (modelo?.id ?? null) : null, modo)
      cerrarAjustes()
      irA('proyectos')
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '')
          : String(e),
      )
    }
  }
  return (
    <Ajuste
      titulo="Demo"
      detalle={
        modelo
          ? `Un tour por la app con un proyecto tuyo · con ${nombreIa(modelo)} ${modelo.nombre}: ${modelo.estimado}`
          : 'Un tour por la app con un proyecto tuyo · sin sesión de una IA, solo la versión grabada'
      }
      id="ajuste-demo"
      atributos={{ 'data-demo': 'capacidad-demo' }}
    >
      {modelo && demo && (
        <MenuModeloDemo
          modelos={demo.modelos}
          actual={modelo}
          elegir={setElegido}
          claseBoton="boton secundario chico"
        />
      )}
      {enCurso ? (
        <>
          <button type="button" className="boton secundario chico" onClick={() => void ver(enCurso.modo)}>
            Seguir con la demo
          </button>
          <button
            type="button"
            className="boton secundario chico"
            onClick={() => void ver(modelo ? 'vivo' : 'grabada', true)}
          >
            Empezar de nuevo
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            className="boton secundario chico"
            disabled={!modelo}
            onClick={() => void ver('vivo')}
          >
            Ver la demo
          </button>
          <button type="button" className="boton secundario chico" onClick={() => void ver('grabada')}>
            Ver la versión grabada
          </button>
        </>
      )}
      {error && (
        <span className="senal rojo" role="alert">
          {error}
        </span>
      )}
      {enCurso ? (
        <span className="expl">
          Vas por el paso {enCurso.paso}
          {enCurso.modo === 'grabada' ? ' de la versión grabada' : ''}. Empezar de nuevo deja ese proyecto
          como está y empieza con uno nuevo.
        </span>
      ) : (
        demo?.ofrecida && (
          <span className="expl">Empieza con un proyecto nuevo; los que ya tienes quedan como están.</span>
        )
      )}
    </Ajuste>
  )
}

/** Si Codex está en la PC, con sesión o sin ella (OA-I3). */
function useHayCodex(): boolean {
  return usarEstado((s) => s.motor.codex !== undefined || s.motor.codexSinSesion === true)
}

/**
 * Codex (OA-I3, D-245): con sesión, el plan y el uso; sin sesión, Iniciar sesión con ChatGPT, que abre el navegador y
 * espera a que termines; al terminar, la fila y el selector del chat se ponen al día solos.
 */
function FilaCodex() {
  const motor = usarEstado((s) => s.motor)
  const [entrando, setEntrando] = useState(false)
  const [fallo, setFallo] = useState(false)
  if (!motor.codex && !motor.codexSinSesion) return null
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
      titulo="Codex"
      detalle="La IA de OpenAI, con tu cuenta de ChatGPT"
      id="ajuste-codex"
      atributos={{ 'data-codex': motor.codex ? 'con-sesion' : 'sin-sesion' }}
    >
      {motor.codex ? (
        <span className="senal">
          <Icono nombre="check" />
          {detalleCodex(motor.codex.plan, motor.codex.uso?.usado ?? null)}
        </span>
      ) : (
        <>
          <span className="senal">Falta iniciar sesión</span>
          <button type="button" className="boton chico" disabled={entrando} onClick={entrar}>
            {entrando ? 'Esperando al navegador…' : 'Iniciar sesión con ChatGPT'}
          </button>
        </>
      )}
      {entrando && (
        <span className="expl" role="status">
          Inicia sesión en el navegador que se abrió; al terminar, esta fila se pone al día.
        </span>
      )}
      {fallo && !entrando && (
        <span className="expl" role="status">
          No quedó con la sesión iniciada: prueba de nuevo.
        </span>
      )}
      <span className="expl">
        Sus modelos aparecen en el selector del chat, debajo de los de Claude. El navegador, la PC y los
        conectores de abajo valen también para Codex.
      </span>
    </Ajuste>
  )
}

/** Los complementos y los conectores (PA-7 a PA-9). */
function Lista({
  ajuste,
  poner,
}: {
  ajuste: AjusteCapacidades
  poner: (cambio: Partial<AjusteCapacidades>) => void
}): ReactNode {
  const [carga, setCarga] = useState<Carga>({ tipo: 'cargando' })
  const [conectando, setConectando] = useState<string | null>(null)
  /** Se muestra la lista guardada y se está pidiendo la nueva (`poniendo`), o la nueva no llegó (`sin-poner`). */
  const [alDia, setAlDia] = useState<'si' | 'poniendo' | 'sin-poner'>('si')
  const llego = useRef(false)

  const pedir = useCallback(() => {
    llego.current = false
    setCarga({ tipo: 'cargando' })
    setAlDia('si')
    // La guardada se ve solo si llega antes que la nueva.
    void window.iridium
      .capacidadesGuardadas()
      .then((v) => {
        if (v?.tipo !== 'ok' || llego.current) return
        setCarga(v)
        setAlDia('poniendo')
      })
      .catch(() => {})
    void window.iridium
      .capacidadesSesion()
      .then((v) => v ?? { tipo: 'error' as const })
      .catch(() => ({ tipo: 'error' as const }))
      .then((v) => {
        llego.current = true
        // Si falla con la guardada a la vista, queda la guardada y lo dice.
        setCarga((antes) => (v.tipo === 'error' && antes.tipo === 'ok' ? antes : v))
        setAlDia((antes) => (v.tipo === 'error' && antes === 'poniendo' ? 'sin-poner' : 'si'))
      })
  }, [])
  useEffect(pedir, [pedir])

  const conectar = (nombre: string) => {
    setConectando(nombre)
    void window.iridium
      .conectar(nombre)
      .then((v) => {
        // Si la lista de después no llega, queda la de antes y lo dice, como al abrir.
        if (!v || v.tipo === 'error') setAlDia('sin-poner')
        else {
          setCarga(v)
          setAlDia('si')
        }
      })
      .catch(() => {})
      .finally(() => setConectando(null))
  }

  const usar = (nombre: string, prendido: boolean) =>
    poner({ conectoresApagados: cambiarApagado(ajuste.conectoresApagados, nombre, prendido) })

  if (carga.tipo === 'cargando')
    return (
      <div role="status" aria-busy="true" aria-label="Leyendo lo que tiene la IA">
        {[0, 1, 2, 3].map((n) => (
          <div key={n} className="silueta-capacidad">
            <span className="linea-silueta" />
            <span className="linea-silueta" />
          </div>
        ))}
      </div>
    )

  if (carga.tipo === 'error')
    return (
      <div className="recuadro error" role="alert">
        <Icono nombre="error" />
        <div className="cuerpo-recuadro">
          No se pudo saber qué tiene la IA.
          <div className="acciones-recuadro">
            <button type="button" className="boton chico" onClick={pedir}>
              Reintentar
            </button>
          </div>
        </div>
      </div>
    )

  if (carga.complementos.length === 0 && carga.conectores.length === 0)
    return (
      <p className="nota-capacidades">
        La IA usa solo lo de Claude Code. Los complementos se suman en claude.ai.
      </p>
    )

  // El orden es el de cuando se abrió: apagar uno no lo mueve de lugar. Los de Codex, en su grupo (OA-I3).
  const todos = ordenarConectores(carga.conectores)
  const conectores = todos.filter((c) => !esDeCodexConector(c.nombre))
  const deCodex = todos.filter((c) => esDeCodexConector(c.nombre))
  const filas = (lista: typeof todos) => (
    <div className="filas con-lineas">
      {lista.map((c) => {
        const nombre = nombreVisible(c.nombre)
        const apagado = ajuste.conectoresApagados.includes(c.nombre)
        const estado = estadoEnPalabras(c.estado, apagado, esDeCodexConector(c.nombre))
        const accion = accionDe(c.estado, apagado)
        const esperando = conectando === c.nombre
        return (
          <div key={c.nombre} className="fila" data-conector={c.nombre}>
            <span className="principal-fila">
              <span className="titulo-fila">{nombre}</span>
              <span className="detalle">{deDonde(c.nombre)}</span>
            </span>
            <span className={estado.tono ? `senal ${estado.tono}` : 'senal'}>
              {estado.tono === 'verde' && <Icono nombre="check" />}
              {estado.tono === 'rojo' && <Icono nombre="error" />}
              {estado.texto}
            </span>
            <span className="acciones siempre">
              {accion === 'conectar' && (
                <button
                  type="button"
                  className="boton chico"
                  disabled={conectando !== null}
                  aria-label={`Conectar ${nombre}`}
                  onClick={() => conectar(c.nombre)}
                >
                  {esperando ? 'Conectando…' : 'Conectar'}
                </button>
              )}
              {accion === 'reintentar' && (
                <button
                  type="button"
                  className="boton sin-fondo chico"
                  aria-label={`Reintentar ${nombre}`}
                  onClick={pedir}
                >
                  Reintentar
                </button>
              )}
              <label className="interruptor">
                <input
                  type="checkbox"
                  role="switch"
                  aria-label={`Usar ${nombre}`}
                  aria-checked={!apagado}
                  checked={!apagado}
                  onChange={(e) => usar(c.nombre, e.target.checked)}
                />
              </label>
            </span>
          </div>
        )
      })}
    </div>
  )
  return (
    <div aria-busy={alDia === 'poniendo'}>
      {alDia === 'poniendo' && (
        <p className="nota-capacidades" role="status">
          Poniéndose al día…
        </p>
      )}
      {alDia === 'sin-poner' && (
        <p className="nota-capacidades" role="status">
          Es la lista de la última vez: no se pudo poner al día.{' '}
          <button type="button" className="boton sin-fondo chico" onClick={pedir}>
            Reintentar
          </button>
        </p>
      )}
      {carga.complementos.length > 0 && (
        <>
          <h4>Complementos</h4>
          <div className="filas con-lineas">
            {ordenarComplementos(carga.complementos).map((c) => (
              <div key={`${c.origen}:${c.nombre}`} className="fila con-detalle">
                <span className="icono-fila">
                  <Icono nombre="archivos" />
                </span>
                <span className="principal-fila">
                  <span className="titulo-fila">{c.nombre}</span>
                  <span className="detalle">{detalleComplemento(c)}</span>
                </span>
                <span className="meta">{c.origen === 'iridium' ? 'de Iridium' : 'de tu cuenta'}</span>
              </div>
            ))}
          </div>
          <p className="nota-capacidades">
            Se suman o se sacan en claude.ai. Lo que traen se ve en «/» y en Skills.
          </p>
        </>
      )}
      {conectores.length > 0 && (
        <>
          <h4>Conectores</h4>
          {filas(conectores)}
        </>
      )}
      {deCodex.length > 0 && (
        <>
          <h4>Conectores de Codex</h4>
          {filas(deCodex)}
        </>
      )}
      <p className="nota-capacidades" aria-live="polite">
        Vale para las conversaciones nuevas: las abiertas siguen como estaban hasta Nueva.
        {conectando && ' Inicia sesión en el navegador que se abrió; al terminar, esta lista se pone al día.'}
      </p>
    </div>
  )
}
