// Frentes (antes el Mapa; D-141, D-144, D-180, D-181; `modulos/frentes/ux.md` › Parte 2): qué se va a hacer y en qué
// orden, frente por frente. A la izquierda una tarjeta por frente (el nombre, lo que sigue, el robot si la IA avanza sola
// y las preguntas que te esperan), el Núcleo, «Por empezar» y los archivados; al centro, el frente elegido: su
// interruptor, sus preguntas y su camino (la pieza Camino, PZ-15) con el código, el tamaño y «sola» de cada paso. Antes
// del hito 10 o sin frentes, el camino son los hitos (D-142); un juego no los tiene: solo sus frentes (D-406). La tarjeta elegida se recuerda en la vista del proyecto
// (D-145). Se relee solo cuando cambia un documento del proyecto, sin mover la elegida ni lo desplegado. Los frentes en
// uso sin nada por hacer se archivan: no están en la columna salvo con «Archivados» prendido, y ahí van en gris (D-152).
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import type { AhoraEncargos } from '../../../compartido/encargos-vista'
import {
  type AMano,
  abiertasAMano,
  decir,
  delProyecto,
  dicho,
  type EstadoIA,
  esperaAhi,
  estadoDeEncargo,
  type IaEnMarcha,
  repartirAhora,
} from '../../../compartido/estado-ia'
import { diaCorto } from '../../../compartido/fechas'
import {
  archivado,
  avanceDelFrente,
  EMPEZAR,
  estadoDeFrente,
  frentesConAvance,
  frentesSiPrendiera,
  frentesTrabajando,
  HITOS,
  type MapaLeido,
  motivoSinAvance,
  NUCLEO,
  queSigue,
  type Tarjeta,
  TRABAJO,
  tarjetasDeFrentes,
} from '../../../compartido/frentes'
import type {
  Destino,
  FrenteMapa,
  MapaProyecto,
  PasoCamino,
  PreguntaMapa,
  TrabajoDelEspacio,
  TrabajoEspacio,
  TrabajoMapa,
} from '../../../compartido/puente'
import { tarjetaDe, usarEstado, vistaDe } from '../../estado'
import { MarcaIA, useIas, useMinutos } from '../../marco/MarcaIA'
import { Cabecera } from '../../ui/Cabecera'
import { DivisorColumnaFrentes } from '../../ui/Divisor'
import { Icono } from '../../ui/Icono'
import { claveBorrador, comoEstaban } from '../pendientes/cambioAfuera'
import { Pendiente } from '../pendientes/Pendiente'
import { useLeerPendientes } from '../pendientes/Pendientes'
import { AHORA, BotonFrenar, EncargoDelFrente, type Frentes, useAhora, VistaAhora } from './Ahora'
import { nombreDoc, useDocsCambian } from './enlaces'
import { BotonParalelo, mismaCarpeta, useCopias } from './Paralelo'

const numeroQ = (codigo: string) => Number(/\d+/.exec(codigo)?.[0] ?? 0)

/**
 * El último mapa leído de cada proyecto (R-128): al volver a Frentes se ve enseguida el de la vez anterior mientras se
 * relee el disco, en vez de esperar con la sección vacía.
 */
const mapasLeidos = new Map<string, MapaProyecto>()

/** Lee el mapa de un proyecto para tenerlo listo, si todavía no se leyó. */
export function precargarMapa(ruta: string): void {
  if (mapasLeidos.has(ruta)) return
  void window.iridium
    .mapa(ruta)
    .then((m) => {
      if (!mapasLeidos.has(ruta)) mapasLeidos.set(ruta, m)
    })
    .catch(() => {})
}

function useMapa(ruta: string): MapaProyecto | null {
  const [mapa, setMapa] = useState<MapaProyecto | null>(() => mapasLeidos.get(ruta) ?? null)
  const leer = useCallback(() => {
    void window.iridium.mapa(ruta).then((m) => {
      mapasLeidos.set(ruta, m)
      setMapa(m)
    })
  }, [ruta])
  // El tipo vive en la ficha, no en un documento: si cambia con Frentes abierto, también se relee (TP-I5).
  const tipo = usarEstado((s) => tarjetaDe(s.lista, ruta)?.tipo)
  // biome-ignore lint/correctness/useExhaustiveDependencies: el tipo solo dice cuándo releer
  useEffect(leer, [leer, tipo])
  useDocsCambian(ruta, leer)
  // Empezar, juntar o terminar un frente en paralelo cambia lo que dice cada cabecera (PA-6).
  useEffect(
    () =>
      window.iridium.alCambiarParalelo((x) => {
        if (mismaCarpeta(x.ruta, ruta)) leer()
      }),
    [leer, ruta],
  )
  return mapa
}

/** Los proyectos cuyo Frentes ya se abrió en «Ahora» desde que se abrió Iridium: después se recuerda la elegida. */
const yaEnAhora = new Set<string>()

export function Mapa({ ruta }: { ruta: string }) {
  const m = useMapa(ruta)
  const ahora = useAhora(ruta)
  const cambiarVista = usarEstado((s) => s.cambiarVista)
  const hayAhora = ahora !== null
  useEffect(() => {
    if (!hayAhora || yaEnAhora.has(ruta)) return
    yaEnAhora.add(ruta)
    cambiarVista(ruta, { pestanaMapa: AHORA })
  }, [hayAhora, ruta, cambiarVista])
  // Las preguntas de cada frente se responden ahí mismo (R-105): las trae la Bandeja.
  useLeerPendientes(ruta)
  const abrirDoc = usarEstado((s) => s.abrirDoc)
  // Un espacio no tiene hitos: la sección se llama Trabajo (D-395).
  const espacio = usarEstado((s) => tarjetaDe(s.lista, ruta)?.tipo === 'espacio')
  const hito = m?.tipo === 'mapa' ? m.hito : null
  const documento = m?.tipo === 'mapa' ? m.documento : null
  const archivados = m?.tipo === 'mapa' ? m.frentes.filter(archivado).length : 0
  return (
    <>
      <Cabecera
        titulo={espacio ? 'Trabajo' : 'Frentes'}
        sub={hito && `Hito ${hito.numero}${hito.nombre ? ` · ${hito.nombre}` : ''}`}
        acciones={
          <>
            {ahora && <BotonFrenar ruta={ruta} a={ahora} />}
            {archivados > 0 && <InterruptorArchivados ruta={ruta} cuenta={archivados} />}
            {documento && (
              <button
                type="button"
                className="boton sin-fondo"
                onClick={() => abrirDoc(ruta, { documento, ancla: '' })}
              >
                <Icono nombre="docs" />
                Abrir {nombreDoc(documento)}
              </button>
            )}
          </>
        }
      />
      <CuerpoMapa ruta={ruta} m={m} ahora={ahora} />
    </>
  )
}

/** Arriba a la derecha: muestra u oculta los frentes archivados; se recuerda en la vista del proyecto. */
function InterruptorArchivados({ ruta, cuenta }: { ruta: string; cuenta: number }) {
  const ver = usarEstado((s) => vistaDe(s.vistas, ruta).mapaArchivados)
  const cambiarVista = usarEstado((s) => s.cambiarVista)
  return (
    <label className="interruptor" title="Los frentes sin nada por hacer">
      <input
        type="checkbox"
        role="switch"
        aria-checked={ver}
        checked={ver}
        onChange={(e) => cambiarVista(ruta, { mapaArchivados: e.target.checked })}
      />
      Archivados <span className="cuenta">{cuenta}</span>
    </label>
  )
}

function CuerpoMapa({
  ruta,
  m,
  ahora,
}: {
  ruta: string
  m: MapaProyecto | null
  ahora: AhoraEncargos | null
}) {
  const abrirDoc = usarEstado((s) => s.abrirDoc)
  if (!m) return <div className="mapa carga" aria-busy="true" />
  if (m.tipo === 'error')
    return (
      <div className="mapa">
        <div className="recuadro error" role="alert">
          <Icono nombre="error" />
          <div className="cuerpo-recuadro">{m.mensaje}</div>
        </div>
      </div>
    )
  if (m.tipo === 'sin-guia')
    return (
      <div className="mapa">
        <div className="recuadro punteado">
          <div className="cuerpo-recuadro">
            <strong>Este proyecto no sigue el framework todavía</strong>
            <p>
              No tiene <code>docs/estado.md</code>, así que no hay hitos para mostrar.
              {m.documentos.length > 0
                ? ' Estos son los documentos que tiene:'
                : ' Tampoco tiene documentos.'}
            </p>
          </div>
        </div>
        {m.documentos.length > 0 && (
          <div className="filas docs-sin-guia">
            {m.documentos.map((d) => (
              <button
                key={d}
                type="button"
                className="fila se-abre"
                onClick={() => abrirDoc(ruta, { documento: d, ancla: '' })}
              >
                <Icono nombre="docs" />
                <span className="principal-fila">
                  <span className="titulo-fila">{nombreDoc(d)}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    )
  return <MapaConCamino ruta={ruta} m={m} ahora={ahora} />
}

/** Si el avance solo va a tomar algo de este frente: prendido en Ajustes, en el proyecto y en el frente, con un paso `sola`
 * de un tamaño que Ajustes deja tomar. */
function useAvance(ruta: string): (f: FrenteMapa) => Pick<Tarjeta, 'avance' | 'motivo'> {
  const ajuste = usarEstado((s) => s.preferencias.avanceSolo)
  const apagados = usarEstado((s) => s.preferencias.avanceApagado)
  return (f) => ({
    avance: avanceDelFrente(f, ruta, ajuste, apagados),
    motivo: motivoSinAvance(f, ruta, ajuste, apagados),
  })
}

/**
 * Cuántos frentes del proyecto abierto tienen algo que el avance solo va a tomar (R-137): el robot de la pestaña Frentes
 * en la barra de secciones. Lee el mismo mapa que la sección, y lo relee cuando cambian los documentos.
 */
export function useFrentesConAvance(ruta: string | null): number {
  const ajuste = usarEstado((s) => s.preferencias.avanceSolo)
  const apagados = usarEstado((s) => s.preferencias.avanceApagado)
  const [mapa, setMapa] = useState<MapaProyecto | null>(null)
  const leer = useCallback(() => {
    if (!ruta || !ajuste.prendido) return setMapa(null)
    void window.iridium
      .mapa(ruta)
      .then((m) => {
        mapasLeidos.set(ruta, m)
        setMapa(m)
      })
      .catch(() => setMapa(null))
  }, [ruta, ajuste.prendido])
  useEffect(leer, [leer])
  useDocsCambian(ruta ?? '', leer)
  if (!ruta || !ajuste.prendido || mapa?.tipo !== 'mapa') return 0
  return frentesConAvance(
    mapa.frentes.filter((f) => !archivado(f)),
    ruta,
    ajuste,
    apagados,
  )
}

function MapaConCamino({ ruta, m, ahora }: { ruta: string; m: MapaLeido; ahora: AhoraEncargos | null }) {
  const guardada = usarEstado((s) => vistaDe(s.vistas, ruta).pestanaMapa)
  const verArchivados = usarEstado((s) => vistaDe(s.vistas, ruta).mapaArchivados)
  const cambiarVista = usarEstado((s) => s.cambiarVista)
  const avance = useAvance(ruta)
  const fichas = usarEstado((s) => s.fichas)
  const copias = useCopias(ruta)
  const ias = useIas()
  const trabajando = frentesTrabajando(ruta, fichas, copias, mismaCarpeta)
  // Los que tienen su IA apagada y algo en marcha: un programa, un lugar en la fila o que le toque seguir (T-440).
  const quietos = new Map<string, EstadoIA>()
  for (const x of delProyecto(ias, ruta)) {
    const f = copias.find((c) => mismaCarpeta(c.carpeta, x.ruta))?.frente ?? x.frente
    if (!f) continue
    if (x.estado.e === 'trabaja') trabajando.add(f)
    else quietos.set(f, x.estado)
  }
  for (const e of ahora ? [...ahora.trabajando, ...ahora.cola] : []) {
    const estado = ahora && estadoDeEncargo(ahora, e, ias)
    // Sin lugar en la papelera no avanza, aunque su IA todavía escriba (T-407).
    if (estado?.e === 'frenado') trabajando.delete(e.frente)
    if (estado?.e === 'frenado' || (estado?.e === 'espera' && !quietos.has(e.frente)))
      quietos.set(e.frente, estado)
  }
  // Hace rato que no se puede juntar por algo que no se resuelve solo (E-185).
  for (const c of copias)
    if (c.frenada && !quietos.has(c.frente)) quietos.set(c.frente, { e: 'frenado', porque: c.frenada })
  const aMano = (ahora ? abiertasAMano(ahora, ias, ruta) : []).map((x) => ({
    ...x,
    frente: copias.find((c) => mismaCarpeta(c.carpeta, x.ruta))?.frente ?? x.frente,
  }))
  const activos = m.frentes.filter((f) => !archivado(f))
  const deFrentes = tarjetasDeFrentes(m, { avance, trabajando })
    .filter(
      (t) => t.grupo !== 'archivados' || verArchivados || trabajando.has(t.clave) || quietos.has(t.clave),
    )
    .map((t) => {
      const estado = quietos.get(t.clave)
      return !t.trabajando && estado ? { ...t, ia: estado } : t
    })
    .map((t) => conEncargo(t, ahora))
    .map((t) =>
      copias.some((c) => c.frente === t.clave && c.frenada && !c.deEncargo)
        ? { ...t, detalle: 'Frenado: no se puede juntar' }
        : t,
    )
  const tarjetas = ahora && m.frentes.length > 0 ? [tarjetaAhora(ahora, ias, aMano), ...deFrentes] : deFrentes
  // La que se dejó; si ya no está, la primera: los hitos antes del 10, si no el frente que cambió último (MA-3).
  const elegida = tarjetas.find((t) => t.clave === guardada)?.clave ?? tarjetas[0]?.clave ?? HITOS
  const elegir = (clave: string) => cambiarVista(ruta, { pestanaMapa: clave })
  const frente = m.frentes.find((f) => f.clave === elegida && tarjetas.some((t) => t.clave === f.clave))
  const empezar = m.porEmpezar.frentes.find((f) => `${EMPEZAR}${f.nombre}` === elegida)
  const todosArchivados = !m.hitos && m.frentes.length > 0 && tarjetas.length === 0
  // Un juego sin frentes todavía (D-406): lo dice y, si hay algo suelto, muestra el Núcleo, sin una columna de uno.
  const juegoVacio = !!m.juego && m.frentes.length + m.porEmpezar.frentes.length === 0
  const soloHitos = juegoVacio || (tarjetas.length <= 1 && (!!m.hitos || !!m.espacio))
  const id = useId()
  const frentes: Frentes = {
    nombre: (carpeta) => m.frentes.find((f) => f.clave === carpeta)?.nombre ?? carpeta,
    elegir: (carpeta) => {
      // Uno archivado no está en la columna hasta que se muestran.
      if (!tarjetas.some((t) => t.clave === carpeta)) cambiarVista(ruta, { mapaArchivados: true })
      elegir(carpeta)
    },
  }
  // El ancho de la columna de los frentes (R-162): se arrastra de su borde y se recuerda.
  const anchoColumna = usarEstado((s) => s.preferencias.anchoColumnaFrentes)
  const centro = todosArchivados ? (
    <p className="gris-mapa">
      Todos los frentes están archivados: ninguno tiene nada por hacer. Activa «Archivados» para verlos.
    </p>
  ) : juegoVacio ? (
    <>
      {tarjetas.length > 0 && <VistaNucleo ruta={ruta} m={m} />}
      <SinFrentes />
    </>
  ) : elegida === AHORA && ahora ? (
    <VistaAhora ruta={ruta} a={ahora} f={frentes} aMano={aMano} />
  ) : elegida === TRABAJO && m.espacio ? (
    <VistaTrabajo ruta={ruta} t={m.espacio} preguntas={m.nucleo} />
  ) : elegida === NUCLEO ? (
    <VistaNucleo ruta={ruta} m={m} />
  ) : empezar ? (
    <PorEmpezar key={empezar.nombre} ruta={ruta} f={empezar} />
  ) : frente ? (
    <VistaFrente key={frente.clave} ruta={ruta} f={frente} juego={!!m.juego} ahora={ahora} />
  ) : (
    <VistaHitos ruta={ruta} m={m} />
  )
  if (soloHitos || todosArchivados)
    return (
      <div className="mapa">
        <div className="mapa-int">{centro}</div>
      </div>
    )
  return (
    <div className="tablero-frentes" style={{ '--ancho-frentes': `${anchoColumna}px` } as CSSProperties}>
      <ColumnaFrentes id={id} tarjetas={tarjetas} elegida={elegida} elegir={elegir} />
      <DivisorColumnaFrentes ancho={anchoColumna} />
      <div
        className="centro-frentes"
        role="tabpanel"
        aria-labelledby={`${id}-${tarjetas.findIndex((t) => t.clave === elegida)}`}
      >
        <div className="mapa-int">
          <AvisoApagado ruta={ruta} frentes={activos} />
          {centro}
        </div>
      </div>
    </div>
  )
}

/** «Ahora», arriba de los frentes (PA-16): lo que trabaja y lo que espera, en una línea. */
function tarjetaAhora(a: AhoraEncargos, ias: readonly IaEnMarcha[], aMano: readonly AMano[]): Tarjeta {
  const r = repartirAhora(a, ias)
  const n = r.trabajan.length + aMano.filter((x) => x.estado.e === 'trabaja').length
  const programas = [...r.programas, ...aMano].flatMap((x) => (x.estado.e === 'programa' ? [x.estado] : []))
  const enFila = r.filas.flatMap(([, xs]) => xs.filter(esperaAhi))
  const frenados = r.frenados.length
  const partes = [
    a.frenada ? 'cola frenada' : !!a.detenida && 'cola detenida',
    n > 0 && (n === 1 ? '1 trabaja' : `${n} trabajan`),
    programas.length > 0 &&
      (programas.length === 1 ? '1 corre un programa' : `${programas.length} corren un programa`),
    enFila.length > 0 && `${enFila.length} en la fila`,
    frenados > 0 && (frenados === 1 ? '1 frenado' : `${frenados} frenados`),
    r.porSeguir.length > 0 && `${r.porSeguir.length} por seguir`,
    r.porEmpezar.length > 0 &&
      (a.frenada ? `${r.porEmpezar.length} en cola` : `${r.porEmpezar.length} por empezar`),
  ].filter((x): x is string => !!x)
  const detalle = partes.join(' · ') || (a.necesita.length ? 'algo te necesita' : 'nada en marcha')
  return {
    clave: AHORA,
    nombre: 'Ahora',
    detalle: detalle.charAt(0).toUpperCase() + detalle.slice(1),
    preguntas: 0,
    frenan: 0,
    necesita: a.necesita.length,
    avance: null,
    motivo: null,
    trabajando: n > 0,
    ...(n === 0 && programas[0] ? { ia: programas[0] } : {}),
    grupo: 'activos',
  }
}

/** Un frente con encargo dice cuál, en vez del próximo paso de su ruta; si quedó frenado, que te necesita. */
function conEncargo(t: Tarjeta, a: AhoraEncargos | null): Tarjeta {
  const tuyos = (a?.necesita ?? []).filter((n) => n.encargo?.frente === t.clave)
  if (tuyos[0]) return { ...t, detalle: tuyos[0].titulo, necesita: tuyos.length }
  const e = [...(a?.trabajando ?? []), ...(a?.cola ?? [])].find((x) => x.frente === t.clave)
  return e ? { ...t, detalle: e.frenado ? `Frenado: ${e.titulo}` : e.titulo } : t
}

/**
 * El aviso de Frentes con el avance solo apagado en Ajustes o en este proyecto (T-179): solo si, prendido, tomaría algo de
 * algún frente; «Prender» lo prende ahí mismo y «Ajustes» lleva a sus condiciones.
 */
function AvisoApagado({ ruta, frentes }: { ruta: string; frentes: FrenteMapa[] }) {
  const ajuste = usarEstado((s) => s.preferencias.avanceSolo)
  const apagados = usarEstado((s) => s.preferencias.avanceApagado)
  const guardar = usarEstado((s) => s.guardarPreferencias)
  const abrirAjustes = usarEstado((s) => s.abrirAjustes)
  const porEncargos = usarEstado((s) => s.preferencias.porEncargos.includes(ruta))
  const enAjustes = !ajuste.prendido
  const enProyecto = apagados.proyectos.includes(ruta)
  // Por encargos (D-414), el avance solo está apagado a propósito: no se ofrece prenderlo.
  if (porEncargos || (!enAjustes && !enProyecto)) return null
  const n = frentesSiPrendiera(frentes, ruta, ajuste, apagados)
  if (n === 0) return null
  const prender = () =>
    guardar(
      enAjustes
        ? { avanceSolo: { ...ajuste, prendido: true } }
        : { avanceApagado: { ...apagados, proyectos: apagados.proyectos.filter((p) => p !== ruta) } },
    )
  return (
    <div className="recuadro aviso-avance">
      <Icono nombre="robot" />
      <div className="cuerpo-recuadro">
        <strong>Avance solo apagado {enAjustes ? 'en Ajustes' : 'en este proyecto'}</strong>
        <span>
          Prendido, la IA seguiría sola en {n === 1 ? 'un frente' : `${n} frentes`} de este proyecto.
        </span>
        <div className="acciones-recuadro">
          <button type="button" className="boton chico" onClick={prender}>
            Prender
          </button>
          <button
            type="button"
            className="boton chico sin-fondo"
            onClick={() => abrirAjustes(enAjustes ? 'capacidades' : 'proyecto')}
          >
            Ajustes
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * La columna de tarjetas (FS-6): una pestaña por frente, con las flechas para pasar de una a otra; debajo, «Por
 * empezar» y los archivados. Con la sección angosta pasa a ser una barra arriba, solo con los nombres.
 */
function ColumnaFrentes({
  id,
  tarjetas,
  elegida,
  elegir,
}: {
  id: string
  tarjetas: Tarjeta[]
  elegida: string
  elegir: (clave: string) => void
}) {
  const col = useRef<HTMLDivElement>(null)
  const hora = useMinutos()
  useEffect(() => {
    col.current
      ?.querySelector<HTMLElement>(`[data-clave="${CSS.escape(elegida)}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [elegida])
  const flechas = (e: KeyboardEvent<HTMLDivElement>) => {
    const paso =
      e.key === 'ArrowDown' || e.key === 'ArrowRight'
        ? 1
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
          ? -1
          : 0
    if (!paso) return
    const i = tarjetas.findIndex((t) => t.clave === elegida)
    const otra = tarjetas[i + paso]
    if (!otra) return
    e.preventDefault()
    elegir(otra.clave)
    requestAnimationFrame(() => col.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus())
  }
  const grupo = (g: Tarjeta['grupo']) => tarjetas.filter((t) => t.grupo === g)
  const lista = (ts: Tarjeta[]) =>
    ts.map((t) => {
      const n = tarjetas.indexOf(t)
      return (
        <button
          key={t.clave}
          id={`${id}-${n}`}
          type="button"
          role="tab"
          data-clave={t.clave}
          // El primero lo señala la guía de cómo se trabaja (T-216).
          data-demo={n === 0 ? 'frente' : undefined}
          aria-label={t.nombre}
          aria-describedby={`${id}-${n}-d`}
          aria-selected={t.clave === elegida}
          tabIndex={t.clave === elegida ? 0 : -1}
          title={t.motivo ? `${t.detalle}\n${t.motivo}` : t.detalle}
          className={`fila con-detalle tarjeta-frente${t.clave === elegida ? ' elegida' : ''}${t.grupo === 'archivados' ? ' archivado' : ''}`}
          onClick={() => elegir(t.clave)}
        >
          <span className="principal-fila">
            <span className="titulo-fila">{t.nombre}</span>
            <span className="detalle">{t.detalle}</span>
            {/* Lo que la tarjeta dice con señales, para el lector de pantalla (el nombre accesible es solo el del frente). */}
            <span id={`${id}-${n}-d`} className="solo-lector">
              {[
                t.detalle,
                t.trabajando && (t.clave === AHORA ? 'algo trabaja' : 'una IA trabaja en él'),
                t.ia && dicho(t.ia, hora),
                !!t.necesita &&
                  (t.necesita === 1 ? 'una cosa te necesita' : `${t.necesita} cosas te necesitan`),
                t.preguntas > 0 &&
                  `${t.preguntas} ${t.preguntas === 1 ? 'pregunta te espera' : 'preguntas te esperan'}`,
                t.avance === 'sola' && 'la IA avanza sola',
                t.avance === 'apagada' && !t.motivo && 'avance solo apagado',
                t.motivo,
              ]
                .filter(Boolean)
                .join('; ')}
            </span>
          </span>
          {(t.trabajando || t.ia || t.avance || t.preguntas > 0 || !!t.necesita) && (
            <span className="marcas-tarjeta">
              {/* La ruedita de Trabajando de las pestañas (T-181, R-147). */}
              {t.trabajando && (
                <MarcaIA
                  estado={{ e: 'trabaja' }}
                  title={t.clave === AHORA ? 'Algo trabaja ahora' : 'La IA está trabajando'}
                />
              )}
              {t.ia && <MarcaIA estado={t.ia} title={decir(t.ia, hora)} />}
              {t.avance === 'sola' && (
                <span className="senal" title="La IA avanza sola en este frente">
                  <Icono nombre="robot" />
                </span>
              )}
              {t.avance === 'apagada' && <span className="senal">apagada</span>}
              {!!t.necesita && (
                <span className="cuenta frena" title="Te necesita">
                  {t.necesita}
                </span>
              )}
              {t.preguntas > 0 && (
                <span
                  className={t.frenan > 0 ? 'cuenta frena' : 'cuenta'}
                  title={`${t.preguntas} ${t.preguntas === 1 ? 'pregunta te espera' : 'preguntas te esperan'}`}
                >
                  {t.preguntas}
                </span>
              )}
            </span>
          )}
        </button>
      )
    })
  const empezar = grupo('empezar')
  const archivados = grupo('archivados')
  return (
    <div
      ref={col}
      className="columna-frentes"
      role="tablist"
      aria-label="Frentes"
      aria-orientation="vertical"
      onKeyDown={flechas}
    >
      <div className="filas lista-frentes">{lista(grupo('activos'))}</div>
      {empezar.length > 0 && (
        <section className="bloque grupo-frentes">
          <h2 className="bloque-titulo">
            Por empezar <span className="cuenta">{empezar.length}</span>
          </h2>
          <div className="filas lista-frentes">{lista(empezar)}</div>
        </section>
      )}
      {archivados.length > 0 && (
        <section className="bloque grupo-frentes">
          <h2 className="bloque-titulo">
            Archivados <span className="cuenta">{archivados.length}</span>
          </h2>
          <div className="filas lista-frentes">{lista(archivados)}</div>
        </section>
      )}
    </div>
  )
}

/**
 * «Te esperan N» (FS-7): las preguntas abiertas del frente, arriba del camino, para responderlas ahí mismo como en la
 * Bandeja (R-105), la más nueva arriba. Mientras la Bandeja no se leyó, una fila por pregunta que lleva a ella.
 */
function PreguntasFrente({
  ruta,
  clave,
  preguntas,
}: {
  ruta: string
  /** La del frente, o `NUCLEO`. */
  clave: string
  preguntas: PreguntaMapa[]
}) {
  const responderEn = usarEstado((s) => s.responderEn)
  const abrirDoc = usarEstado((s) => s.abrirDoc)
  const abrir = useCallback((d: Destino) => abrirDoc(ruta, d), [abrirDoc, ruta])
  const datos = usarEstado((s) => s.pendientes[ruta])
  const cambios = usarEstado((s) => s.cambiosAfuera)
  const borradores = usarEstado((s) => s.borradores)
  const escritoEn = usarEstado((s) => s.escritoEn)
  const leidas = datos?.tipo === 'ok' ? comoEstaban(ruta, datos.pendientes, cambios) : null
  const enLaBandeja = leidas
    // La respondida afuera mientras se respondía acá sigue hasta que el usuario elige (T-332).
    ?.filter(
      (x) =>
        preguntas.some((q) => q.codigo === x.codigo) ||
        (x.estado !== 'respondida' &&
          borradores[claveBorrador(ruta, x.codigo)] !== undefined &&
          escritoEn[claveBorrador(ruta, x.codigo)] === clave),
    )
    .sort((a, b) => numeroQ(b.codigo) - numeroQ(a.codigo))
  if (enLaBandeja && enLaBandeja.length > 0)
    return (
      <section className="bloque preguntas-frente">
        <h3 className="bloque-titulo">
          Te {enLaBandeja.length === 1 ? 'espera' : 'esperan'}{' '}
          <span className={enLaBandeja.some((x) => x.frena) ? 'cuenta frena' : 'cuenta'}>
            {enLaBandeja.length}
          </span>
        </h3>
        <div className="preguntas">
          {enLaBandeja.map((x) => (
            <Pendiente key={x.codigo} ruta={ruta} p={x} abrirDoc={abrir} enFrente={clave} />
          ))}
        </div>
      </section>
    )
  if (preguntas.length === 0) return null
  return (
    <section className="bloque preguntas-frente">
      <h3 className="bloque-titulo">
        Te {preguntas.length === 1 ? 'espera' : 'esperan'}{' '}
        <span className={preguntas.some((q) => q.frena) ? 'cuenta frena' : 'cuenta'}>{preguntas.length}</span>
      </h3>
      <div className="filas">
        {preguntas.map((q) => (
          <button
            key={q.codigo}
            type="button"
            className="fila se-abre"
            title={`Responder ${q.codigo} en la Bandeja`}
            onClick={() => responderEn(ruta)}
          >
            <span className="codigo">{q.codigo}</span>
            <span className="principal-fila">
              <span className="titulo-fila">{q.titulo}</span>
            </span>
            <span className="meta">{q.tipo}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function VistaFrente({
  ruta,
  f,
  juego,
  ahora,
}: {
  ruta: string
  f: FrenteMapa
  juego?: boolean
  ahora: AhoraEncargos | null
}) {
  const abrirDoc = usarEstado((s) => s.abrirDoc)
  const abrirTrabajo = usarEstado((s) => s.abrirTrabajo)
  const todoHecho = f.pasos.length > 0 && !f.pasos.some((p) => p.marca === 'viene' || p.marca === 'otro')
  return (
    <section className="frente-mapa" aria-label={f.nombre}>
      <div className="cab-frente">
        <h2>
          <button
            type="button"
            className="nombre-frente"
            title={`Abrir ${f.documento}`}
            onClick={() => abrirDoc(ruta, { documento: f.documento, ancla: '' })}
          >
            {f.nombre}
          </button>
        </h2>
        <span className={f.estado === 'otro' ? 'estado-frente fuera' : 'estado-frente'}>
          {estadoDeFrente(f, juego)}
        </span>
        <BotonParalelo ruta={ruta} f={f} />
        {(f.estado !== 'en uso' || queSigue(f.pasos)) && <InterruptorAvance ruta={ruta} carpeta={f.clave} />}
      </div>
      <PreguntasFrente ruta={ruta} clave={f.clave} preguntas={f.preguntas} />
      {ahora && <EncargoDelFrente ruta={ruta} a={ahora} carpeta={f.clave} />}
      {f.error && (
        <div className="recuadro error" role="alert">
          <Icono nombre="error" />
          <div className="cuerpo-recuadro">{f.error}</div>
        </div>
      )}
      {f.sinRuta && (
        <p className="gris-mapa">
          Todavía sin ruta: la IA la escribe la próxima vez que trabaje en este frente.
        </p>
      )}
      {!f.error && <Camino ruta={ruta} pasos={f.pasos} pausa={f.estado === 'en pausa'} />}
      {todoHecho && !f.sinRuta && f.sinLugar.length === 0 && (
        <p className="gris-mapa al-pie">Todo hecho por ahora. Lo que venga, la IA lo suma a la ruta.</p>
      )}
      {f.sinLugar.length > 0 && (
        <section className="bloque aparte-mapa">
          <h3 className="bloque-titulo">
            Aprobado, sin lugar en la ruta <span className="cuenta">{f.sinLugar.length}</span>
          </h3>
          <ListaTrabajo ruta={ruta} items={f.sinLugar} abrir={abrirTrabajo} />
        </section>
      )}
    </section>
  )
}

/** Si la IA puede seguir sola los pasos marcados de este frente (Frentes, FS-3); prendido de entrada. */
function InterruptorAvance({ ruta, carpeta }: { ruta: string; carpeta: string }) {
  const apagados = usarEstado((s) => s.preferencias.avanceApagado)
  const guardar = usarEstado((s) => s.guardarPreferencias)
  const prendido = !apagados.frentes.some((x) => x.ruta === ruta && x.carpeta === carpeta)
  return (
    <label
      className="interruptor avance-frente"
      data-demo="avance-frente"
      title="Si la IA puede seguir sola los pasos marcados «sola»"
    >
      <input
        type="checkbox"
        role="switch"
        aria-checked={prendido}
        checked={prendido}
        onChange={(e) => {
          const otros = apagados.frentes.filter((x) => !(x.ruta === ruta && x.carpeta === carpeta))
          guardar({
            avanceApagado: {
              ...apagados,
              frentes: e.target.checked ? otros : [...otros, { ruta, carpeta }],
            },
          })
        }}
      />
      {prendido ? 'Avanza sola' : 'No avanza sola'}
    </label>
  )
}

/** Un juego recién creado (D-406, maqueta `juego-vacio`): todavía no tiene frentes y cómo aparecen. */
function SinFrentes() {
  return (
    <div className="recuadro vacio">
      <div className="cuerpo-recuadro">
        <strong>Todavía no hay frentes</strong>
        <p>
          Cuéntale a la IA qué juego quieres hacer. Abre un frente por cada parte: el mapa, el sonido, la
          historia.
        </p>
      </div>
    </div>
  )
}

function VistaHitos({ ruta, m }: { ruta: string; m: MapaLeido }) {
  const sinFrentes = m.frentes.length === 0 && (m.hito?.numero ?? 0) >= 10
  return (
    <section className="frente-mapa" aria-label="Hitos">
      <Camino ruta={ruta} pasos={m.hitos ?? []} pausa={false} />
      {sinFrentes && (
        <p className="gris-mapa al-pie">
          Todavía no hay frentes: la IA abre uno cuando haya algo grande para hacer.
        </p>
      )}
    </section>
  )
}

/** Una lista de trabajo de `trabajo.md`: el código y el título tal cual, que baja de renglón; un clic lo abre en Docs. */
function ListaTrabajo({
  ruta,
  items,
  abrir,
}: {
  ruta: string
  items: (TrabajoMapa & { enCurso?: boolean })[]
  abrir: (ruta: string, codigo: string) => void
}) {
  return (
    <div className="filas lista-mapa">
      {items.map((t) => (
        <button
          key={t.codigo}
          type="button"
          className="fila se-abre"
          title="Abrir en trabajo.md"
          onClick={() => abrir(ruta, t.codigo)}
        >
          <span className="codigo">{t.codigo}</span>
          <span className="principal-fila">
            <span className="titulo-fila">{t.titulo}</span>
          </span>
          {t.enCurso && <span className="senal blanco">En curso</span>}
        </button>
      ))}
    </div>
  )
}

/** De lo hecho en un espacio, cuántos se ven sin pedir los demás. */
const HECHOS_A_LA_VISTA = 3

/**
 * El trabajo de un espacio (D-395, maqueta `sin-hitos-a`), en lugar de los hitos: lo que te espera, lo de ahora, lo que
 * falta y lo último hecho. Un clic abre el trabajo en `trabajo.md`.
 */
function VistaTrabajo({
  ruta,
  t,
  preguntas,
}: {
  ruta: string
  t: TrabajoDelEspacio
  preguntas: PreguntaMapa[]
}) {
  const [todos, setTodos] = useState(false)
  const trabajando = usarEstado((s) =>
    s.fichas.some((f) => f.estado === 'trabajando' && mismaCarpeta(f.ruta, ruta)),
  )
  const hoy = new Date()
  const hechos = todos ? t.hecho : t.hecho.slice(0, HECHOS_A_LA_VISTA)
  const otros = t.hecho.length - HECHOS_A_LA_VISTA
  const vacio = t.ahora.length + t.porHacer.length + t.hecho.length === 0
  return (
    <section className="frente-mapa" aria-label="Trabajo">
      <PreguntasFrente ruta={ruta} clave={NUCLEO} preguntas={preguntas} />
      {t.ahora.length > 0 && (
        <GrupoTrabajo
          ruta={ruta}
          titulo="Ahora"
          items={t.ahora}
          // Con varios en curso no se sabe en cuál anda la IA: no se dice de ninguno.
          pie={() =>
            trabajando &&
            t.ahora.length === 1 && (
              <span className="senal verde">
                <Icono nombre="sync" gira />
                Trabajando
              </span>
            )
          }
        />
      )}
      {t.porHacer.length > 0 && (
        <GrupoTrabajo
          ruta={ruta}
          titulo="Por hacer"
          cuenta={t.porHacer.length}
          items={t.porHacer}
          pie={(x) => (
            <>
              {x.tamano && <span title="Cuánto cuesta">{x.tamano}</span>}
              {x.sola && (
                <span className="senal" title="La IA lo puede hacer sin preguntarte nada">
                  <Icono nombre="robot" />
                  sola
                </span>
              )}
            </>
          )}
        />
      )}
      {!vacio && t.ahora.length + t.porHacer.length === 0 && (
        <p className="gris-mapa">Nada por hacer por ahora.</p>
      )}
      {t.hecho.length > 0 && (
        <GrupoTrabajo
          ruta={ruta}
          titulo="Hecho"
          cuenta={t.hecho.length}
          items={hechos}
          pie={(x) => x.hechoEl && <span>{diaCorto(x.hechoEl, hoy)}</span>}
        >
          {otros > 0 && (
            <button
              type="button"
              className="boton sin-fondo mas-hechos"
              aria-expanded={todos}
              onClick={() => setTodos(!todos)}
            >
              {todos ? 'Ver solo los últimos' : otros === 1 ? 'Ver el otro' : `Ver los otros ${otros}`}
            </button>
          )}
        </GrupoTrabajo>
      )}
      {vacio && (
        <p className="gris-mapa">
          Todavía no hay trabajos anotados. Cuéntale a la IA qué quieres hacer, o anótalo en Ideas.
        </p>
      )}
    </section>
  )
}

function GrupoTrabajo({
  ruta,
  titulo,
  cuenta,
  items,
  pie,
  children,
}: {
  ruta: string
  titulo: string
  cuenta?: number
  items: TrabajoEspacio[]
  pie: (t: TrabajoEspacio) => ReactNode
  children?: ReactNode
}) {
  const abrirTrabajo = usarEstado((s) => s.abrirTrabajo)
  return (
    <section className="bloque" aria-label={titulo}>
      <h2 className="bloque-titulo">
        {titulo} {cuenta !== undefined && <span className="cuenta">{cuenta}</span>}
      </h2>
      <div className="filas lista-mapa">
        {items.map((t) => (
          <button
            key={t.codigo}
            type="button"
            className="fila se-abre"
            title="Abrir en trabajo.md"
            onClick={() => abrirTrabajo(ruta, t.codigo)}
          >
            <span className="codigo">{t.codigo}</span>
            <span className="principal-fila">
              <span className="titulo-fila">{t.titulo}</span>
            </span>
            <span className="pie-paso">
              {t.frente && <span>{t.frente}</span>}
              {pie(t)}
            </span>
          </button>
        ))}
      </div>
      {children}
    </section>
  )
}

/** El Núcleo (FS-8): lo que no es de ningún frente, con las preguntas sin frente y lo aprobado sin frente. */
function VistaNucleo({ ruta, m }: { ruta: string; m: MapaLeido }) {
  const abrirTrabajo = usarEstado((s) => s.abrirTrabajo)
  const { sinFrente } = m.porEmpezar
  return (
    <section className="frente-mapa" aria-label="Núcleo">
      <div className="cab-frente">
        <h2>Núcleo</h2>
        <span className="estado-frente">Lo que no es de ningún frente</span>
      </div>
      <PreguntasFrente ruta={ruta} clave={NUCLEO} preguntas={m.nucleo} />
      {sinFrente.length > 0 ? (
        <section className="bloque">
          <h3 className="bloque-titulo">
            Aprobado <span className="cuenta">{sinFrente.length}</span>
          </h3>
          <ListaTrabajo ruta={ruta} items={sinFrente} abrir={abrirTrabajo} />
        </section>
      ) : (
        <p className="gris-mapa">Nada aprobado sin frente.</p>
      )}
    </section>
  )
}

/** Un frente por empezar (FS-8): lo aprobado para él y «Empezar este frente»; la ruta la escribe la IA al empezarlo. */
function PorEmpezar({ ruta, f }: { ruta: string; f: MapaLeido['porEmpezar']['frentes'][number] }) {
  const abrirTrabajo = usarEstado((s) => s.abrirTrabajo)
  const citar = usarEstado((s) => s.citar)
  return (
    <section className="frente-mapa" aria-label={f.nombre}>
      <div className="cab-frente">
        <h2>{f.nombre}</h2>
        <span className="estado-frente">Por empezar</span>
        <button
          type="button"
          className="boton sin-fondo chico empezar-frente"
          title="Queda citado en la conversación, sin enviar"
          onClick={() =>
            citar(ruta, {
              clave: `frente:${f.nombre}`,
              tipo: 'Frente',
              nombre: f.nombre,
              texto: `Empieza el frente ${f.nombre}`,
            })
          }
        >
          <Icono nombre="comentar" />
          Empezar este frente
        </button>
      </div>
      <PreguntasFrente ruta={ruta} clave={f.nombre} preguntas={f.preguntas} />
      {f.pasos.length > 0 ? (
        <section className="bloque">
          <h3 className="bloque-titulo">
            Aprobado <span className="cuenta">{f.pasos.length}</span>
          </h3>
          <ListaTrabajo ruta={ruta} items={f.pasos} abrir={abrirTrabajo} />
        </section>
      ) : (
        <p className="gris-mapa">Los pasos se escriben al empezarlo.</p>
      )}
    </section>
  )
}

/**
 * El camino (la pieza Camino, PZ-15): los hechos antes del último, plegados en una línea; el que sigue resaltado (el
 * mismo que dice su tarjeta: el primero que la IA puede hacer, camino o rama; D-181), o con «En pausa» si el frente lo
 * está; el que nombra una pregunta abierta, con «Te espera».
 */
function Camino({ ruta, pasos, pausa }: { ruta: string; pasos: PasoCamino[]; pausa: boolean }) {
  const [abierto, setAbierto] = useState(false)
  if (pasos.length === 0) return <p className="gris-mapa">Sin pasos todavía.</p>
  const ultimoHecho = pasos.map((p) => p.marca).lastIndexOf('hecho')
  const foco = queSigue(pasos)
  const desde = abierto ? 0 : Math.max(0, ultimoHecho)
  const ultimo = pasos.length - 1
  const plegados = pasos.slice(0, desde).filter((p) => p.marca === 'hecho').length
  const conPlegado = desde > 0 || (abierto && ultimoHecho > 0)
  return (
    <div className="camino">
      {conPlegado && (
        <div className="tramo principal hecho plegado">
          <div className="carril abajo">
            <span className="punto-camino" aria-hidden="true">
              {desde > 0 ? '+' : '−'}
            </span>
          </div>
          <div className="texto-tramo">
            <button
              type="button"
              className="nombre-tramo"
              aria-expanded={desde === 0}
              onClick={() => setAbierto(desde > 0)}
            >
              {desde > 0
                ? `${plegados} ${plegados === 1 ? 'hecho' : 'hechos'} antes`
                : 'Plegar los hechos de antes'}
            </button>
          </div>
        </div>
      )}
      {pasos.map((p, i) => {
        if (i < desde) return null
        const lineas = `${i > desde || conPlegado ? 'arriba' : ''} ${i < ultimo || p.ramas.length > 0 ? 'abajo' : ''}`
        return (
          <TramoConRamas
            // biome-ignore lint/suspicious/noArrayIndexKey: dos pasos pueden decir lo mismo; el orden es el de la ruta.
            key={`${i}-${p.texto}`}
            ruta={ruta}
            p={p}
            foco={foco}
            pausa={pausa}
            lineas={lineas}
            sigue={i < ultimo}
          />
        )
      })}
    </div>
  )
}

function TramoConRamas({
  ruta,
  p,
  foco,
  pausa,
  lineas,
  sigue,
}: {
  ruta: string
  p: PasoCamino
  foco: PasoCamino | null
  pausa: boolean
  lineas: string
  sigue: boolean
}) {
  return (
    <>
      <Tramo ruta={ruta} p={p} foco={p === foco} pausa={pausa} carriles={[lineas]} />
      {p.ramas.map((r, j) => (
        <Tramo
          // biome-ignore lint/suspicious/noArrayIndexKey: las ramas no tienen otra clave que su lugar.
          key={j}
          ruta={ruta}
          p={r}
          foco={r === foco}
          pausa={pausa}
          carriles={[
            sigue ? 'sigue' : '',
            `${j === 0 ? 'codo' : 'arriba'} ${j < p.ramas.length - 1 ? 'abajo' : ''}`,
          ]}
        />
      ))}
    </>
  )
}

/** Un paso del camino: uno o dos carriles (la rama lleva el del camino y el suyo), el nombre y su señal. */
function Tramo({
  ruta,
  p,
  foco,
  pausa,
  carriles,
}: {
  ruta: string
  p: PasoCamino
  foco: boolean
  pausa: boolean
  carriles: string[]
}) {
  const abrirDoc = usarEstado((s) => s.abrirDoc)
  const responderEn = usarEstado((s) => s.responderEn)
  const viene = p.marca === 'viene'
  const espera = viene && p.espera !== null
  const enPausa = foco && pausa && !espera
  const clase = !viene ? p.marca : espera ? 'espera' : enPausa ? 'pausa' : foco ? 'foco' : ''
  const rama = carriles.length > 1
  const destino = p.destino
  const titulo =
    p.marca === 'otro' ? 'Iridium no entiende esta línea de la ruta: se muestra tal cual' : undefined
  // Lo que el camino dice con el color, para el lector de pantalla (paso 8 de PA-I12): un texto que no se ve después
  // del nombre (los pasos sin destino no son botones) y, en un botón, su descripción al llegar con Tab.
  const idComoVa = useId()
  const comoVa =
    p.marca === 'hecho'
      ? 'hecho'
      : p.marca === 'descartado'
        ? 'descartado'
        : foco && !espera && !enPausa
          ? 'es el que sigue'
          : undefined
  return (
    <div
      className={`tramo ${rama ? 'rama' : 'principal'} ${clase}`.trim()}
      aria-current={foco ? 'step' : undefined}
    >
      {carriles.map((c, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: el primer carril es el del camino, el segundo el de la rama.
        <div key={i} className={`carril ${c}`.trim()}>
          {i === carriles.length - 1 && <span className="punto-camino" aria-hidden="true" />}
        </div>
      ))}
      <div className="texto-tramo">
        {destino ? (
          <button
            type="button"
            className="nombre-tramo"
            title="Abrir su sección en Docs"
            aria-describedby={comoVa ? idComoVa : undefined}
            onClick={() => abrirDoc(ruta, destino)}
          >
            {p.texto}
          </button>
        ) : (
          <span className="nombre-tramo" title={titulo}>
            {p.texto}
          </span>
        )}
        {comoVa && (
          <span id={idComoVa} className="solo-lector">
            , {comoVa}
          </span>
        )}
        {(p.codigo || (viene && (p.marcas || espera || p.procesar || enPausa))) && (
          <span className="pie-paso">
            {p.codigo && <span className="codigo">{p.codigo}</span>}
            {viene && !espera && p.marcas?.tamano && <span title="Cuánto cuesta">{p.marcas.tamano}</span>}
            {espera ? (
              <button
                type="button"
                className="senal ambar"
                title={`Responder ${p.espera} en la Bandeja`}
                onClick={() => responderEn(ruta)}
              >
                Te espera · {p.espera}
              </button>
            ) : enPausa ? (
              <span className="senal ambar">En pausa</span>
            ) : viene && p.procesar ? (
              <span
                className="senal"
                title={`Ya respondiste ${p.procesar}: el paso sigue cuando la IA procese tu respuesta`}
              >
                Respondida, sin procesar · {p.procesar}
              </span>
            ) : (
              viene &&
              p.marcas?.sola && (
                <span className="senal" title="La IA lo puede hacer sola" data-demo="sola">
                  <Icono nombre="robot" />
                  sola
                </span>
              )
            )}
          </span>
        )}
      </div>
    </div>
  )
}
