// Git (H-16, D-041, Q-75), como la maqueta (docs/diseno/pantallas/git.html, DI-I3 tanda 13): el panel de Control de
// código fuente de VS Code. La rama va en la Cabecera; a la izquierda, dónde está el repositorio (solo en la PC o en
// GitHub) con Publicar, el mensaje y el botón grande, Commit y subir o Sincronizar ↓↑ (D-159, T-152), los cambios con el Árbol (PZ-11) y la letra
// de cada archivo, y el Historial plegado al pie (R-94), donde cada commit se abre con sus archivos (R-95). A la
// derecha, solo el antes y después del archivo elegido; sin archivo elegido, el visor queda cerrado (R-97). Crear el
// repositorio y publicarlo en GitHub (D-081). Se relee sola mientras se mira.
import { Fragment, type ReactNode, useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { fechaExacta, fechaRelativa } from '../../../compartido/fechas'
import type {
  ArchivoGit,
  CambioArchivoGit,
  CommitGit,
  DetalleCommit,
  DiferenciaGit,
  GitProyecto,
  LineaDif,
  RemotoGit,
  ResultadoGit,
} from '../../../compartido/puente'
import { LARGO_MENSAJE, mensajeSugerido, textoDeSincronia } from '../../../compartido/sincronia'
import { usarEstado, vistaDe } from '../../estado'
import { Cabecera } from '../../ui/Cabecera'
import { Icono } from '../../ui/Icono'
import { DescartarArchivo } from './DescartarArchivo'
import { ElegirArchivos } from './ElegirArchivos'
import { useDocsCambian } from './enlaces'
import { ListaGuardado } from './GuardadoAparte'
import { ParaleloEnGit } from './Paralelo'
import { PublicarGithub, SinRepositorio } from './PublicarGithub'
import { QuedarmeConLaNube } from './QuedarmeConLaNube'

const SIN_GUARDAR = 'sin-guardar'
/** Mientras se mira, cada cuánto se relee (la IA puede estar guardando commits). */
const RELEER_MS = 4000

/** Lo ya leído de cada proyecto: se muestra en el acto y se relee al entrar. */
const leidos = new Map<string, GitProyecto>()

export const LETRA: Record<CambioArchivoGit, { letra: string; titulo: string }> = {
  nuevo: { letra: 'A', titulo: 'Nuevo' },
  modificado: { letra: 'M', titulo: 'Modificado' },
  borrado: { letra: 'D', titulo: 'Borrado' },
  otro: { letra: '!', titulo: 'En conflicto u otro cambio' },
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

function autores(c: CommitGit): string {
  return c.coautores.length ? `${c.autor} con ${c.coautores.join(', ')}` : c.autor
}

/**
 * Los proyectos que están hablando con su remoto (traer, subir, Sincronizar; T-152): lo avisa el proceso principal, y
 * la pestaña Git y el botón Sincronizar lo muestran girando.
 */
const hablando = new Set<string>()
const oyentes = new Set<() => void>()
let escuchando = false
function suscribirse(avisar: () => void): () => void {
  if (!escuchando) {
    escuchando = true
    window.iridium.alSincronizar(({ ruta, activo }) => {
      if (activo) hablando.add(ruta)
      else hablando.delete(ruta)
      for (const o of oyentes) o()
    })
  }
  oyentes.add(avisar)
  return () => {
    oyentes.delete(avisar)
  }
}

/** Si el proyecto se está sincronizando con su remoto ahora (también lo que hace Iridium solo). */
export function useSincronizando(ruta: string | null): boolean {
  return useSyncExternalStore(suscribirse, () => (ruta ? hablando.has(ruta) : false))
}

export function useGit(ruta: string, visible: boolean, cadaMs = RELEER_MS): [GitProyecto | null, () => void] {
  // Con la ruta: la barra (T-152) usa el mismo hook y cambia de proyecto sin volver a montarse.
  const [leido, setG] = useState<{ ruta: string; g: GitProyecto } | null>(null)
  const g = leido?.ruta === ruta ? leido.g : (leidos.get(ruta) ?? null)
  const trabaja = usarEstado((s) => s.fichas.find((f) => f.ruta === ruta)?.estado ?? null)
  const sincronizando = useSincronizando(ruta)
  const leer = useCallback(() => {
    void window.iridium.git(ruta).then((r) => {
      leidos.set(ruta, r)
      setG({ ruta, g: r })
    })
  }, [ruta])
  // Al mostrarse, cuando la sesión cambia de estado, al empezar y terminar de sincronizar (pudo traer o subir
  // commits) y, mientras se mira, cada tanto.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `trabaja` y `sincronizando` solo disparan la relectura.
  useEffect(() => {
    if (!visible) return
    leer()
    const t = window.setInterval(() => document.hasFocus() && leer(), cadaMs)
    return () => window.clearInterval(t)
  }, [visible, leer, trabaja, sincronizando, cadaMs])
  useDocsCambian(
    ruta,
    useCallback(() => visible && leer(), [visible, leer]),
  )
  return [g, leer]
}

function Numeros({ a }: { a: ArchivoGit }) {
  if (a.mas === null && a.menos === null)
    return <span className="git-numeros">{a.cambio === 'borrado' ? '' : 'binario'}</span>
  return (
    <span className="git-numeros">
      <span className="mas" title={`${a.mas ?? 0} líneas agregadas`}>
        +{a.mas ?? 0}
      </span>
      <span className="menos" title={`${a.menos ?? 0} líneas quitadas`}>
        −{a.menos ?? 0}
      </span>
    </span>
  )
}

/** La letra de Git (A, M, D) con su color; en el Árbol va como su marca, a la derecha. */
function Letra({ cambio, marca = false }: { cambio: CambioArchivoGit; marca?: boolean }) {
  const l = LETRA[cambio]
  return (
    <span className={`${marca ? 'marca ' : ''}git-letra ${cambio}`} title={l.titulo}>
      {l.letra}
    </span>
  )
}

/** Dónde empieza un tramo: «línea 40» y lo que git encontró arriba (la función o el título). */
function zona(lineas: LineaDif[], i: number): string {
  const sig = lineas.slice(i + 1).find((l) => l.tipo !== 'tramo')
  const n = sig ? (sig.nuevo ?? sig.viejo) : null
  return [n !== null ? `línea ${n}` : '', lineas[i]?.texto ?? ''].filter(Boolean).join(' · ')
}

/** El antes y después de un archivo, como la maqueta: las líneas quitadas y agregadas con su fondo. */
function Diferencia({ ruta, commit, archivo }: { ruta: string; commit: string; archivo: string }) {
  const [d, setD] = useState<DiferenciaGit | null>(null)
  useEffect(() => {
    let vigente = true
    void window.iridium.diferencia(ruta, commit, archivo).then((r) => vigente && setD(r))
    return () => {
      vigente = false
    }
  }, [ruta, commit, archivo])
  if (!d) return <div className="git-nota" aria-busy="true" />
  if (d.tipo === 'binario')
    return <p className="git-nota">No es texto: no se puede mostrar el antes y después.</p>
  if (d.tipo === 'vacia') return <p className="git-nota">Sin líneas cambiadas.</p>
  if (d.tipo === 'error')
    return (
      <p className="git-nota error" role="alert">
        {d.mensaje}
      </p>
    )
  return (
    <div className="git-dif">
      {d.lineas.map((l, i) =>
        l.tipo === 'tramo' ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: las líneas no cambian de lugar.
          <div key={i} className="zona">
            @@ {zona(d.lineas, i)} @@
          </div>
        ) : (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: las líneas no cambian de lugar.
            key={i}
            className={l.tipo}
            title={
              l.nuevo !== null ? `Línea ${l.nuevo}` : l.viejo !== null ? `Era la línea ${l.viejo}` : undefined
            }
          >
            <span className="signo" aria-hidden="true">
              {l.tipo === 'agregada' ? '+' : l.tipo === 'quitada' ? '−' : ' '}
            </span>
            {l.tipo === 'agregada' && <span className="solo-lector">agregada: </span>}
            {l.tipo === 'quitada' && <span className="solo-lector">quitada: </span>}
            {l.texto}
          </div>
        ),
      )}
      {d.cortada && <p className="git-nota">Es muy largo: se muestra solo el comienzo.</p>}
    </div>
  )
}

/** Los commits ya leídos con sus archivos: un commit no cambia, se lee una vez. */
const detalles = new Map<string, DetalleCommit>()

function useDetalleCommit(ruta: string, hash: string | null): DetalleCommit | null {
  const clave = `${ruta}\n${hash}`
  const [leido, setLeido] = useState<{ clave: string; d: DetalleCommit } | null>(null)
  useEffect(() => {
    if (!hash || detalles.has(clave)) return
    let vigente = true
    void window.iridium.commit(ruta, hash).then((r) => {
      if (r.tipo === 'ok') detalles.set(clave, r)
      if (vigente) setLeido({ clave, d: r })
    })
    return () => {
      vigente = false
    }
  }, [ruta, hash, clave])
  if (!hash) return null
  return detalles.get(clave) ?? (leido?.clave === clave ? leido.d : null)
}

/** El archivo elegido, a la derecha: su nombre, de dónde es y su antes y después, como en VS Code (R-95). */
function DetalleArchivo({ ruta, a, c }: { ruta: string; a: ArchivoGit; c: CommitGit | null }) {
  const partes = a.ruta.split('/')
  return (
    <section className="git-detalle">
      <h3 className="git-titulo">{partes.at(-1)}</h3>
      <div className="git-meta">
        {partes.length > 1 && <code>{partes.slice(0, -1).join('/')}/</code>}
        <Letra cambio={a.cambio} />
        {c ? (
          <span className="git-de" title={`${c.mensaje}\n${fechaExacta(c.fecha)} · ${autores(c)}`}>
            <code>{c.corto}</code> {c.mensaje}
          </span>
        ) : (
          <span>{a.preparado ? 'Preparado para el commit' : 'Sin guardar'}</span>
        )}
        <Numeros a={a} />
      </div>
      <Diferencia ruta={ruta} commit={c?.hash ?? SIN_GUARDAR} archivo={a.ruta} />
    </section>
  )
}

/** Los archivos de un commit abierto en el Historial, colgando de su punto en la vía (R-95). */
function ArchivosDeCommit({
  ruta,
  hash,
  elegido,
  elegir,
}: {
  ruta: string
  hash: string
  elegido: string | null
  elegir: (archivo: string) => void
}) {
  const d = useDetalleCommit(ruta, hash)
  return (
    <div className="git-commit-archivos" aria-busy={!d}>
      {d?.tipo === 'no-esta' && <p className="git-nada">Este commit ya no está en el repositorio.</p>}
      {d?.tipo === 'error' && <p className="git-nada">No se pudo leer: {d.mensaje}</p>}
      {d?.tipo === 'ok' && d.archivos.length === 0 && (
        <p className="git-nada">Este commit no cambió archivos.</p>
      )}
      {d?.tipo === 'ok' && d.archivos.length > 0 && (
        <div className="arbol git-arbol">
          {d.archivos.map((a) => (
            <NodoArchivo key={a.ruta} a={a} sel={elegido === a.ruta} elegir={() => elegir(a.ruta)} />
          ))}
        </div>
      )}
    </div>
  )
}

/**
 * La derecha: el antes y después del archivo elegido. Sin archivo, o si el elegido ya no tiene cambios (se guardó en
 * un commit), el visor se cierra solo (R-97).
 */
function Visor({
  ruta,
  g,
  origen,
  archivo,
  cerrar,
}: {
  ruta: string
  g: Extract<GitProyecto, { tipo: 'ok' }>
  origen: string | null
  archivo: string | null
  cerrar: () => void
}) {
  const c = origen && origen !== SIN_GUARDAR ? (g.historial.find((x) => x.hash === origen) ?? null) : null
  const d = useDetalleCommit(ruta, c?.hash ?? null)
  const a = !archivo
    ? null
    : origen === SIN_GUARDAR
      ? (g.cambios.find((x) => x.ruta === archivo) ?? null)
      : d?.tipo === 'ok'
        ? (d.archivos.find((x) => x.ruta === archivo) ?? null)
        : null
  const leyendo = c !== null && d === null
  const vencido = archivo !== null && a === null && !leyendo
  useEffect(() => {
    if (vencido) cerrar()
  }, [vencido, cerrar])
  if (leyendo) return <div className="git-nota" aria-busy="true" />
  if (a) return <DetalleArchivo key={`${origen}\n${a.ruta}`} ruta={ruta} a={a} c={c} />
  if (g.cambios.length === 0 && g.historial.length === 0)
    return (
      <Vacio
        titulo="El repositorio está vacío"
        texto="Todavía no tiene commits ni cambios. Cuando la IA guarde su trabajo, aparece aquí."
      />
    )
  return null
}

/** Un aviso que ocupa la sección: el repositorio vacío (punteado) o git que no se puede leer (error). */
function Vacio({ titulo, texto, error = false }: { titulo: string; texto: string; error?: boolean }) {
  return (
    <div className="git-vacio">
      <div className={error ? 'recuadro error' : 'recuadro punteado'} role={error ? 'alert' : undefined}>
        <div className="cuerpo-recuadro">
          <strong>{titulo}</strong>
          {texto}
        </div>
      </div>
    </div>
  )
}

/** Un grupo del panel que se pliega, como los de VS Code: Preparados, Cambios e Historial. */
function Grupo({
  titulo,
  cuenta,
  plegado,
  alternar,
  alPie = false,
  children,
}: {
  titulo: string
  cuenta: number
  plegado: boolean
  alternar: () => void
  /** Pegado al pie del panel, como la línea de tiempo de VS Code (R-94). */
  alPie?: boolean
  children: ReactNode
}) {
  return (
    <section className={alPie ? 'git-grupo al-pie' : 'git-grupo'} aria-label={titulo}>
      <h3>
        <button type="button" className="git-pliega" aria-expanded={!plegado} onClick={alternar}>
          <Icono nombre="chev" />
          <span className="t">{titulo}</span>
          <span className="cuenta">{cuenta}</span>
        </button>
      </h3>
      {!plegado && children}
    </section>
  )
}

/** Mientras lee (T-103): la forma del panel, la rama, Cambios e Historial, como las siluetas de las demás secciones. */
function CargandoGit() {
  const lineas = (anchos: number[]) =>
    anchos.map((w, i) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: las siluetas no cambian de lugar
      <div key={i} className="git-silueta">
        <span className="linea-silueta" style={{ width: `${w}%` }} />
      </div>
    ))
  return (
    <div className="git-cols">
      <nav className="git-panel" aria-label="Git del proyecto" aria-busy="true">
        <div className="git-remoto">{lineas([45])}</div>
        {[
          { titulo: 'Cambios', anchos: [70, 55, 62] },
          { titulo: 'Historial', anchos: [85, 72, 90, 64, 78, 58] },
        ].map((x) => (
          <section key={x.titulo} className={x.titulo === 'Historial' ? 'git-grupo al-pie' : 'git-grupo'}>
            <h3>
              <span className="git-pliega">
                <Icono nombre="chev" />
                <span className="t">{x.titulo}</span>
              </span>
            </h3>
            {lineas(x.anchos)}
          </section>
        ))}
      </nav>
      <div className="git-visor" />
    </div>
  )
}

/**
 * Si se ofrece Quedarme con lo de la nube (T-171): la rama está en el remoto y esta PC tiene commits sin subir, algo
 * que choca con lo que baja o un merge a medias (archivos en conflicto).
 */
export function hayQueDescartar(g: Extract<GitProyecto, { tipo: 'ok' }>): boolean {
  const r = g.remoto
  if (r.tipo !== 'remoto' || !r.sigue) return false
  const s = r.sincronia?.resultado
  return r.sinSubir > 0 || s === 'separada' || s === 'choca' || g.cambios.some((a) => a.cambio === 'otro')
}

/**
 * Si se ofrece Elegir archivo por archivo (T-174): además de algo de esta PC, hay algo que baja de la nube (commits
 * nuevos, una sincronización que chocó o un merge a medias). Con solo commits sin subir no hay nada que elegir.
 */
export function hayQueElegir(g: Extract<GitProyecto, { tipo: 'ok' }>): boolean {
  const r = g.remoto
  if (!hayQueDescartar(g) || r.tipo !== 'remoto') return false
  const s = r.sincronia?.resultado
  return r.sinBajar > 0 || s === 'separada' || s === 'choca' || g.cambios.some((a) => a.cambio === 'otro')
}

/** Las flechas de lo que falta bajar y subir, como VS Code: « ↓2 ↑1»; sin nada, vacío. */
export function flechasDe(r: RemotoGit): string {
  if (r.tipo !== 'remoto') return ''
  const subir = r.sinSubir >= 1000 ? '1000+' : String(r.sinSubir)
  return `${r.sinBajar > 0 ? ` ↓${r.sinBajar}` : ''}${r.sinSubir > 0 ? ` ↑${subir}` : ''}`
}

/**
 * Arriba del panel: si está solo en la PC o también en GitHub y qué falta subir o bajar (D-159). Si esta PC tiene algo
 * que choca o sin subir, Quedarme con lo de la nube (T-171), chico, para cuando la IA no está.
 */
function Remoto({
  r,
  publicar,
  quedarme,
}: {
  r: RemotoGit
  publicar: (() => void) | null
  /** Null si no hay nada de esta PC que choque o esté sin subir; con `porQueNo`, por qué no se puede ahora. */
  quedarme: { hacer: () => void; elegir: (() => void) | null; porQueNo: string | null } | null
}) {
  if (r.tipo === 'local')
    return (
      <div className="git-remoto" title="El repositorio no tiene ningún remoto: no está en GitHub.">
        <div className="git-donde">
          <Icono nombre="pc" />
          <span className="t">Solo en esta PC</span>
          <button
            type="button"
            className="boton sin-fondo chico"
            disabled={!publicar}
            title={publicar ? undefined : 'Todavía no tiene commits: no hay nada para publicar.'}
            onClick={publicar ?? undefined}
          >
            <Icono nombre="nube" />
            Publicar en GitHub
          </button>
        </div>
      </div>
    )
  const donde = r.github ? 'GitHub' : 'el remoto'
  const estado: { texto: string; clase: string }[] = []
  if (!r.sigue) estado.push({ texto: `Esta rama no está en ${donde}`, clase: 'ambar' })
  if (r.sinSubir > 0)
    estado.push({
      texto: `${r.sinSubir >= 1000 ? '1000+' : r.sinSubir} ${r.sinSubir === 1 ? 'commit' : 'commits'} sin subir`,
      clase: 'ambar',
    })
  if (r.sinBajar > 0)
    estado.push({ texto: `${plural(r.sinBajar, 'commit', 'commits')} para bajar`, clase: '' })
  const s = r.sincronia
  const problema =
    s !== null && (s.resultado === 'separada' || s.resultado === 'choca' || s.resultado === 'error')
  return (
    <div
      className="git-remoto"
      title={`Según la última vez que esta PC se sincronizó con ${donde}${r.sigue ? ` (${r.sigue})` : ''}.`}
    >
      <div className="git-donde">
        <Icono nombre="nube" />
        <span className="t">
          {r.github ? 'En GitHub' : 'En otro servidor'}
          {' · '}
          {r.web ? (
            <a href={r.web} target="_blank" rel="noreferrer">
              {r.nombre}
            </a>
          ) : (
            r.nombre
          )}
        </span>
      </div>
      {/* Al día no se dice: alcanza con «Revisado hace…» (R-96). */}
      {estado.length > 0 && (
        <p className="git-estado">
          {estado.map((e, i) => (
            <span key={e.texto} className={e.clase}>
              {i > 0 ? ' · ' : ''}
              {e.texto}
            </span>
          ))}
        </p>
      )}
      {s && (
        <p className={problema ? 'git-estado ambar' : 'git-estado'} title={fechaExacta(s.cuando)}>
          {textoDeSincronia(s, donde, fechaRelativa(s.cuando, Date.now()))}
        </p>
      )}
      {quedarme && (
        <p className="git-estado git-resolver">
          {quedarme.elegir && (
            <button
              type="button"
              className="boton sin-fondo chico git-quedarme"
              disabled={quedarme.porQueNo !== null}
              title={
                quedarme.porQueNo ??
                `Muestra los archivos que cambiaron esta PC y ${donde} a la vez; de cada uno eliges el tuyo o el de la nube, y se junta y se sube.`
              }
              onClick={quedarme.elegir}
            >
              Elegir archivo por archivo
            </button>
          )}
          <button
            type="button"
            className="boton sin-fondo chico git-quedarme"
            disabled={quedarme.porQueNo !== null}
            title={
              quedarme.porQueNo ??
              `Descarta lo de esta PC y deja el proyecto igual que en ${donde}. Para cuando la IA no está y lo tuyo no importa.`
            }
            onClick={quedarme.hacer}
          >
            Quedarme con lo de la nube
          </button>
        </p>
      )}
    </div>
  )
}

/** Sincronizar (D-159): trae lo del remoto, lo junta con lo de esta PC y sube lo que falta. */
interface Sincronizar {
  hacer: () => void
  /** Sincroniza ahora: lo pidió el usuario o lo hace Iridium solo. */
  enCurso: boolean
  /** « ↓2 ↑1», lo que falta bajar y subir. */
  flechas: string
  donde: string
}

/** Sincronizar: grande (en el acento si hay algo para bajar o subir) o chico, al lado de Commit, con sus flechas. */
function BotonSincronizar({
  s,
  porQueNo,
  grande,
}: {
  s: Sincronizar
  porQueNo: string | null
  grande: boolean
}) {
  const titulo =
    porQueNo ?? `Trae lo nuevo de ${s.donde}, lo junta con lo de esta PC y sube los commits que faltan.`
  if (!grande)
    return (
      <button
        type="button"
        className="boton secundario git-boton-lado"
        disabled={s.enCurso || porQueNo !== null}
        aria-busy={s.enCurso}
        aria-label={`Sincronizar${s.flechas}`}
        title={porQueNo ?? `Sincronizar${s.flechas}, sin hacer el commit. ${titulo}`}
        onClick={s.hacer}
      >
        <Icono nombre="sync" gira={s.enCurso} />
        {s.flechas && <span className="git-flechas">{s.flechas.trim()}</span>}
      </button>
    )
  return (
    <button
      type="button"
      className={s.flechas ? 'boton principal git-boton-grande' : 'boton secundario git-boton-grande'}
      disabled={s.enCurso || porQueNo !== null}
      aria-busy={s.enCurso}
      title={titulo}
      onClick={s.hacer}
    >
      <Icono nombre="sync" gira={s.enCurso} />
      {s.enCurso ? 'Sincronizando…' : `Sincronizar${s.flechas}`}
    </button>
  )
}

/**
 * Arriba de los cambios, como VS Code (T-152): con cambios, el mensaje y un botón grande, **Commit** (y subir, si
 * está en un remoto, D-159), con Sincronizar chico al lado; sin cambios, el botón grande es **Sincronizar ↓2 ↑1**.
 * Solo en la PC y sin cambios no hay nada que hacer, y no se muestra.
 */
function Acciones({
  ruta,
  archivos,
  preparados,
  sincronizar,
  porQueNo,
  terminar,
}: {
  ruta: string
  archivos: ArchivoGit[]
  preparados: boolean
  /** null si el repositorio está solo en la PC. */
  sincronizar: Sincronizar | null
  porQueNo: string | null
  terminar: (r: ResultadoGit) => void
}) {
  const [mensaje, setMensaje] = useState('')
  const [enCurso, setEnCurso] = useState(false)
  // Antes del commit, el proyecto se pone al día con GitHub (D-172); casi siempre ya lo está y no se nota.
  const [alDia, setAlDia] = useState(false)
  const subir = sincronizar !== null
  if (archivos.length === 0)
    return sincronizar ? (
      <div className="git-mensaje">
        <BotonSincronizar s={sincronizar} porQueNo={porQueNo} grande />
      </div>
    ) : null
  const sugerido = mensajeSugerido(archivos)
  const que = preparados
    ? plural(archivos.length, 'archivo preparado', 'archivos preparados')
    : plural(archivos.length, 'cambio', 'cambios')
  const ocupado = enCurso || (sincronizar?.enCurso ?? false)
  const hacer = () => {
    if (ocupado || porQueNo) return
    setEnCurso(true)
    const reloj = setTimeout(() => setAlDia(true), 200)
    void window.iridium
      .ponerseAlDia(ruta)
      .catch(() => null)
      .then(() => {
        clearTimeout(reloj)
        setAlDia(false)
        return window.iridium.guardarGit(ruta, mensaje.trim() || sugerido, subir)
      })
      .then((r) => {
        if (r.tipo === 'ok') setMensaje('')
        terminar(r)
      })
      .finally(() => {
        clearTimeout(reloj)
        setAlDia(false)
        setEnCurso(false)
      })
  }
  return (
    <div className="git-mensaje">
      <textarea
        className="area"
        rows={1}
        maxLength={LARGO_MENSAJE}
        aria-label="Mensaje del commit"
        placeholder={sugerido}
        title="Sin mensaje, va el que se ve en gris. Ctrl+Enter hace el commit."
        value={mensaje}
        onChange={(e) => setMensaje(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && e.ctrlKey) {
            e.preventDefault()
            hacer()
          }
        }}
      />
      <div className="git-botones">
        <button
          type="button"
          className="boton principal git-boton-grande"
          disabled={ocupado || porQueNo !== null}
          aria-busy={enCurso}
          title={
            porQueNo ??
            `Guarda en un commit los ${que}${subir ? ' y lo sube' : ''}. Sin mensaje, va «${sugerido}». (Ctrl+Enter)`
          }
          onClick={hacer}
        >
          <Icono nombre="tilde" />
          {alDia
            ? 'Poniéndose al día con GitHub…'
            : enCurso
              ? subir
                ? 'Subiendo…'
                : 'Guardando…'
              : subir
                ? 'Commit y subir'
                : 'Commit'}
        </button>
        {sincronizar && <BotonSincronizar s={sincronizar} porQueNo={porQueNo} grande={false} />}
      </div>
    </div>
  )
}

/**
 * Un archivo sin guardar en el panel: un nodo del Árbol con el nombre, su carpeta tenue y la letra, como VS Code. Con
 * `descartar` (los cambios sin commit, T-172), al pasar el mouse o con el foco aparece al lado el botón Descartar.
 */
function NodoArchivo({
  a,
  sel,
  elegir,
  descartar,
}: {
  a: ArchivoGit
  sel: boolean
  elegir: () => void
  descartar?: { hacer: () => void; porQueNo: string | null } | undefined
}) {
  const nodo = <BotonNodo a={a} sel={sel} elegir={elegir} />
  if (!descartar) return nodo
  return (
    <div className="git-fila">
      {nodo}
      <button
        type="button"
        className="boton solo-icono chico git-descartar"
        aria-label={`Descartar los cambios de ${a.ruta}`}
        title={descartar.porQueNo ?? 'Descartar los cambios: vuelve a como está en el último commit'}
        disabled={descartar.porQueNo !== null}
        onClick={descartar.hacer}
      >
        <Icono nombre="reabrir" />
      </button>
    </div>
  )
}

function BotonNodo({ a, sel, elegir }: { a: ArchivoGit; sel: boolean; elegir: () => void }) {
  const partes = a.ruta.split('/')
  return (
    <button
      type="button"
      className={sel ? 'nodo git-nodo elegido' : 'nodo git-nodo'}
      aria-current={sel}
      title={`${a.ruta} · ${LETRA[a.cambio].titulo}`}
      onClick={elegir}
    >
      <Icono nombre="archivo" />
      <span className="git-nombre">{partes.at(-1)}</span>
      {partes.length > 1 && <span className="git-carpeta">{partes.slice(0, -1).join('/')}</span>}
      <Letra cambio={a.cambio} marca />
    </button>
  )
}

/** La rama, en la Cabecera y en gris como la ruta de Archivos; en ámbar si se mira un commit suelto. */
function Rama({ g }: { g: GitProyecto | null }) {
  if (g?.tipo !== 'ok') return null
  return (
    <span
      className={g.sinRama ? 'git-rama ambar' : 'git-rama'}
      title={g.sinRama ? 'No hay una rama elegida: se mira un commit suelto' : 'La rama'}
    >
      {g.sinRama ? 'sin rama' : g.rama || 'sin commits'}
    </span>
  )
}

export function Git({ ruta }: { ruta: string }) {
  const visible = usarEstado((s) => s.proyectoAbierto === ruta && vistaDe(s.vistas, ruta).seccion === 'git')
  const [g, leer] = useGit(ruta, visible)
  return (
    <>
      <Cabecera titulo="Git" sub={g?.tipo === 'ok' ? <Rama g={g} /> : undefined} />
      <CuerpoGit ruta={ruta} g={g} leer={leer} />
    </>
  )
}

function CuerpoGit({ ruta, g, leer }: { ruta: string; g: GitProyecto | null; leer: () => void }) {
  const origen = usarEstado((s) => vistaDe(s.vistas, ruta).commit)
  const archivoGit = usarEstado((s) => vistaDe(s.vistas, ruta).archivoGit)
  const abiertos = usarEstado((s) => vistaDe(s.vistas, ruta).gitAbiertos)
  const plegadas = usarEstado((s) => vistaDe(s.vistas, ruta).gitPlegadas)
  const cambiarVista = usarEstado((s) => s.cambiarVista)
  const [publicando, setPublicando] = useState(false)
  const [quedandome, setQuedandome] = useState(false)
  const [eligiendo, setEligiendo] = useState(false)
  const [descartando, setDescartando] = useState<ArchivoGit | null>(null)
  const [sincronizando, setSincronizando] = useState(false)
  const sincronizandoSolo = useSincronizando(ruta)
  const [aviso, setAviso] = useState<{ texto: string; error: boolean } | null>(null)
  const trabaja = usarEstado((s) => s.fichas.find((f) => f.ruta === ruta)?.estado === 'trabajando')
  const ahora = Date.now()
  const listo = (r: ResultadoGit) => {
    if (r.tipo === 'ok') setAviso(r.aviso ? { texto: r.aviso, error: false } : null)
    leer()
  }
  const terminar = (r: ResultadoGit) => {
    if (r.tipo === 'ok') setAviso(r.aviso ? { texto: r.aviso, error: false } : null)
    else setAviso({ texto: r.mensaje, error: true })
    leer()
  }
  const cerrar = useCallback(
    () => cambiarVista(ruta, { commit: null, archivoGit: null }),
    [cambiarVista, ruta],
  )
  const sincronizar = () => {
    setSincronizando(true)
    void window.iridium
      .sincronizarGit(ruta)
      .then(terminar)
      .finally(() => setSincronizando(false))
  }

  if (!g) return <CargandoGit />
  if (g.tipo === 'sin-git') return <SinRepositorio ruta={ruta} listo={listo} />
  if (g.tipo === 'sin-programa')
    return (
      <Vacio
        error
        titulo="No se encontró git en la PC"
        texto="Iridium usa el git instalado en Windows para leer el historial. Instálalo (git-scm.com) y vuelve a abrir esta sección."
      />
    )
  if (g.tipo === 'error')
    return <Vacio error titulo="No se pudo leer el git del proyecto" texto={g.mensaje} />

  const elegir = (x: string, a: string) => cambiarVista(ruta, { commit: x, archivoGit: a })
  const abrirCommit = (h: string) =>
    cambiarVista(ruta, {
      gitAbiertos: abiertos.includes(h) ? abiertos.filter((x) => x !== h) : [...abiertos, h],
    })
  const alternar = (id: string) =>
    cambiarVista(ruta, {
      gitPlegadas: plegadas.includes(id) ? plegadas.filter((x) => x !== id) : [...plegadas, id],
    })
  const preparados = g.cambios.filter((a) => a.preparado)
  const cambios = g.cambios.filter((a) => !a.preparado)
  const nodo = (a: ArchivoGit) => (
    <NodoArchivo
      key={a.ruta}
      a={a}
      sel={origen === SIN_GUARDAR && archivoGit === a.ruta}
      elegir={() => elegir(SIN_GUARDAR, a.ruta)}
      descartar={
        a.cambio === 'otro'
          ? undefined
          : {
              hacer: () => setDescartando(a),
              porQueNo: trabaja ? 'La IA está trabajando en este proyecto: espera a que termine.' : null,
            }
      }
    />
  )
  const donde = g.remoto.tipo === 'remoto' && g.remoto.github ? 'GitHub' : 'el remoto'
  // Commit y subir y Sincronizar esperan a la IA (guardarían su trabajo a medias) y necesitan una rama.
  const porQueNo = trabaja
    ? 'La IA está trabajando en este proyecto: espera a que termine.'
    : g.sinRama
      ? 'No hay una rama elegida: se está mirando un commit suelto.'
      : null

  return (
    <div className="git-cols">
      <nav className="git-panel" aria-label="Git del proyecto">
        <Remoto
          r={g.remoto}
          publicar={g.historial.length > 0 ? () => setPublicando(true) : null}
          quedarme={
            hayQueDescartar(g)
              ? {
                  hacer: () => setQuedandome(true),
                  elegir: hayQueElegir(g) ? () => setEligiendo(true) : null,
                  porQueNo:
                    porQueNo ??
                    (sincronizando || sincronizandoSolo ? 'Está sincronizando: espera a que termine.' : null),
                }
              : null
          }
        />
        <ParaleloEnGit ruta={ruta} />
        {aviso && (
          <div className="git-aviso">
            <div
              className={aviso.error ? 'recuadro error' : 'recuadro'}
              role={aviso.error ? 'alert' : 'status'}
            >
              <div className="cuerpo-recuadro">{aviso.texto}</div>
            </div>
          </div>
        )}
        <Acciones
          ruta={ruta}
          archivos={preparados.length > 0 ? preparados : g.cambios}
          preparados={preparados.length > 0}
          sincronizar={
            g.remoto.tipo === 'remoto'
              ? {
                  hacer: sincronizar,
                  enCurso: sincronizando || sincronizandoSolo,
                  flechas: flechasDe(g.remoto),
                  donde,
                }
              : null
          }
          porQueNo={porQueNo}
          terminar={terminar}
        />
        {preparados.length > 0 && (
          <Grupo
            titulo="Preparados"
            cuenta={preparados.length}
            plegado={plegadas.includes('preparados')}
            alternar={() => alternar('preparados')}
          >
            <div className="arbol git-arbol">{preparados.map(nodo)}</div>
          </Grupo>
        )}
        <Grupo
          titulo="Cambios"
          cuenta={cambios.length}
          plegado={plegadas.includes('cambios')}
          alternar={() => alternar('cambios')}
        >
          {g.cambios.length === 0 ? (
            <p className="git-nada">Nada sin guardar: todo está en commits.</p>
          ) : cambios.length === 0 ? (
            <p className="git-nada">Todo lo cambiado está preparado.</p>
          ) : (
            <div className="arbol git-arbol">{cambios.map(nodo)}</div>
          )}
        </Grupo>
        {g.guardado.length > 0 && (
          <Grupo
            titulo="Guardado aparte"
            cuenta={g.guardado.length}
            plegado={plegadas.includes('guardado')}
            alternar={() => alternar('guardado')}
          >
            <ListaGuardado
              ruta={ruta}
              guardado={g.guardado}
              porQueNo={trabaja ? 'La IA está trabajando en este proyecto: espera a que termine.' : null}
              terminar={terminar}
            />
          </Grupo>
        )}
        <Grupo
          titulo="Historial"
          cuenta={g.historial.length}
          plegado={plegadas.includes('historial')}
          alternar={() => alternar('historial')}
          alPie
        >
          {g.historial.length === 0 && <p className="git-nada">Todavía no hay commits.</p>}
          <div className="git-historial">
            {g.historial.map((c) => {
              const abierto = abiertos.includes(c.hash)
              return (
                <Fragment key={c.hash}>
                  <button
                    type="button"
                    className="git-commit"
                    aria-expanded={abierto}
                    title={`${c.mensaje}\n${c.corto} · ${fechaExacta(c.fecha)} · ${autores(c)} · ${plural(c.archivos, 'archivo', 'archivos')}${c.subido === false ? `\nTodavía no está en ${donde}` : ''}`}
                    onClick={() => abrirCommit(c.hash)}
                  >
                    <span className="via" aria-hidden="true" />
                    <span className="msj">{c.mensaje}</span>
                    {c.subido === false && <span className="sin-subir">sin subir</span>}
                    <span className="cuando">{fechaRelativa(c.fecha, ahora)}</span>
                  </button>
                  {abierto && (
                    <ArchivosDeCommit
                      ruta={ruta}
                      hash={c.hash}
                      elegido={origen === c.hash ? archivoGit : null}
                      elegir={(a) => elegir(c.hash, a)}
                    />
                  )}
                </Fragment>
              )
            })}
          </div>
          {g.hayMas && <p className="git-nada">Se muestran los últimos {g.historial.length}.</p>}
        </Grupo>
      </nav>
      <div className="git-visor">
        <Visor ruta={ruta} g={g} origen={origen} archivo={archivoGit} cerrar={cerrar} />
      </div>
      {publicando && <PublicarGithub ruta={ruta} cerrar={() => setPublicando(false)} listo={listo} />}
      {descartando && (
        <DescartarArchivo
          ruta={ruta}
          archivo={descartando}
          cerrar={() => setDescartando(null)}
          listo={(r) => {
            setDescartando(null)
            terminar(r)
          }}
        />
      )}
      {eligiendo && (
        <ElegirArchivos
          ruta={ruta}
          donde={donde}
          cerrar={() => setEligiendo(false)}
          listo={(r) => {
            setEligiendo(false)
            terminar(r)
          }}
        />
      )}
      {quedandome && g.remoto.tipo === 'remoto' && (
        <QuedarmeConLaNube
          ruta={ruta}
          donde={donde}
          sinSubir={g.remoto.sinSubir}
          sinGuardar={g.cambios.length}
          sinBajar={g.remoto.sinBajar}
          cerrar={() => setQuedandome(false)}
          listo={(r) => {
            setQuedandome(false)
            terminar(r)
          }}
        />
      )}
    </div>
  )
}
