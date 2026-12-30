// Cambios de la Biblioteca (PL-I29, D-447; maqueta `biblioteca-cambios.html`): los últimos arriba de la lista y todos,
// por día y por quién. Un renglón dice qué entrada, qué se hizo, desde qué proyecto, cuándo y por qué; se abre para ver
// qué cambió, y el último de cada entrada se puede deshacer.
import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import {
  type CambiosBiblioteca,
  type CambioVisto,
  cuandoCambio,
  deCuando,
  diaDeCambio,
  type EsperaBiblioteca,
  fraseDeCambio,
  QUIENES,
  type RenglonCambios,
  type TrozoCambio,
} from '../../../compartido/biblioteca'
import type { VistaBiblioteca } from '../../estado'
import { Filtros } from '../../ui/Cabecera'
import { Icono } from '../../ui/Icono'
import { type Acciones, seDeshaceBorrando } from './acciones'
import { seguirDespuesDe, useLugar, useTanda } from './lugar'

/** Cuántos se ven arriba de la lista, y de a cuántos en Todos. */
const ARRIBA = 3
const TANDA = 40
/** Trozos y letras que se ven de entrada en «Ver qué cambió». */
const TROZOS = 6
const LETRAS = 700

export type AbrirEntrada = (ruta: string, pestana?: VistaBiblioteca['pestana']) => void

/** Un texto largo empieza cortado, con «Ver entero». */
export function TextoLargo({ texto }: { texto: string }) {
  const [entero, setEntero] = useState(false)
  const lineas = texto.split('\n')
  if (entero || (texto.length <= LETRAS && lineas.length <= 12)) return <>{texto}</>
  const corto = lineas.slice(0, 10).join('\n').slice(0, LETRAS)
  return (
    <>
      {corto.trimEnd()}…{' '}
      <button
        type="button"
        className="bi-enlace"
        onClick={(ev) => {
          seguirDespuesDe(ev.currentTarget)
          setEntero(true)
        }}
      >
        Ver entero
      </button>
    </>
  )
}

/** De dónde salen los trozos, si no son los de un cambio anotado; se vuelven a pedir cuando cambia `clave`. */
export interface PedirTrozos {
  clave: string
  pedir: () => Promise<TrozoCambio[] | null>
}

/** Lo que decía y lo que dice, en su lugar. */
export function QueCambio({ id, trozos: otros }: { id: string; trozos?: PedirTrozos | undefined }) {
  const [trozos, setTrozos] = useState<TrozoCambio[] | 'leyendo' | null>('leyendo')
  const [todos, setTodos] = useState(false)
  const clave = otros?.clave ?? id
  const pedir = useRef<PedirTrozos['pedir']>(() => Promise.resolve(null))
  pedir.current = otros?.pedir ?? (() => window.iridium.queCambioBiblioteca(id))
  useEffect(() => {
    void clave
    let vigente = true
    pedir
      .current()
      .catch(() => null)
      .then((t) => vigente && setTrozos(t))
    return () => {
      vigente = false
    }
  }, [clave])
  if (trozos === 'leyendo') return <p className="bi-nota chica">Leyendo…</p>
  if (!trozos) return <p className="bi-nota chica">No se pudo leer: una de las dos versiones ya no está.</p>
  if (!trozos.length)
    return <p className="bi-nota chica">El texto dice lo mismo: cambiaron espacios o renglones en blanco.</p>
  const visibles = todos ? trozos : trozos.slice(0, TROZOS)
  return (
    <>
      {visibles.map((t, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: un cambio ya hecho no se reordena.
        <div className="bi-trozo" key={i}>
          {t.archivo && <p className="bi-de-archivo">En su archivo {t.archivo}</p>}
          {t.antes !== null && (
            <p className="bi-antes">
              <b>− Antes</b>
              <span>
                <TextoLargo texto={t.antes} />
              </span>
            </p>
          )}
          {t.ahora !== null && (
            <p className="bi-ahora">
              <b>+ Ahora</b>
              <span>
                <TextoLargo texto={t.ahora} />
              </span>
            </p>
          )}
        </div>
      ))}
      {trozos.length > visibles.length && (
        <div className="bi-mas">
          <button
            type="button"
            className="boton secundario chico"
            onClick={(ev) => {
              seguirDespuesDe(ev.currentTarget)
              setTodos(true)
            }}
          >
            Mostrar {trozos.length - visibles.length} más
          </button>
        </div>
      )}
    </>
  )
}

/** Un renglón que se abre en su lugar: el título, qué pasó, el porqué, sus botones y lo que cambió. */
export function Renglon({
  id,
  titulo,
  abrir,
  detalle,
  porque,
  senal,
  verCambio = true,
  conFondo = false,
  trozos,
  debajo,
  children,
}: {
  id: string
  titulo: string
  /** Sin él, el título no lleva a ningún lado. */
  abrir?: (() => void) | undefined
  detalle: string
  porque?: string | null
  senal?: ReactNode
  verCambio?: boolean
  /** Sus botones tienen fondo: no se corren para quedar alineados con el texto. */
  conFondo?: boolean
  trozos?: PedirTrozos
  debajo?: ReactNode
  children?: ReactNode
}) {
  const [abierto, setAbierto] = useState(false)
  const suId = useId()
  return (
    <div className="bi-renglon" data-ancla={id}>
      <div className="fila bi-cambio">
        <span className="principal-fila">
          <span className="titulo-fila">
            {abrir ? (
              <button type="button" className="bi-titulo-cambio" onClick={abrir}>
                {titulo}
              </button>
            ) : (
              titulo
            )}
          </span>
          <span className="detalle">{detalle}</span>
          {porque && <span className="bi-porque">{porque}</span>}
          {debajo}
        </span>
        {senal}
        {(verCambio || children) && (
          <span className={conFondo ? 'acciones siempre' : 'acciones siempre bi-botones'}>
            {verCambio && (
              <button
                type="button"
                className="boton sin-fondo chico"
                aria-expanded={abierto}
                aria-controls={suId}
                aria-label={`${abierto ? 'Ocultar' : 'Ver'} qué cambió en ${titulo}`}
                onClick={() => setAbierto(!abierto)}
              >
                {abierto ? 'Ocultar' : 'Ver qué cambió'}
              </button>
            )}
            {children}
          </span>
        )}
      </div>
      <div className={abierto ? 'bi-que-cambio' : undefined} id={suId} hidden={!abierto}>
        {abierto && <QueCambio id={id} trozos={trozos} />}
      </div>
    </div>
  )
}

/** Un cambio de una entrada, con lo que se puede hacer desde ahí. */
function UnCambio({
  c,
  hoy,
  acciones,
  abrir,
}: {
  c: CambioVisto
  hoy: Date
  acciones: Acciones
  abrir: AbrirEntrada
}) {
  const borra = seDeshaceBorrando(c)
  // En uno más viejo se perderían sin aviso los que vinieron después: para eso están sus versiones.
  const queHace = !c.ultimo || (borra && c.fija) ? 'versiones' : borra ? 'borrar' : 'volver'
  const anterior = c.anterior ? `la versión ${deCuando(c.anterior, hoy)}` : 'la que había antes'
  return (
    <Renglon
      id={c.id}
      titulo={c.titulo}
      abrir={() => abrir(c.ruta, c.que === 'borrada' && c.ultimo ? 'versiones' : 'texto')}
      detalle={`${fraseDeCambio(c, hoy)} · ${c.de === 'a-mano' ? 'se vio ' : ''}${cuandoCambio(c.fecha, hoy)}`}
      porque={c.de === 'a-mano' ? 'Iridium no sabe desde qué proyecto ni por qué.' : c.porque}
    >
      {/* Un solo botón: si entra otro cambio mientras tiene el foco, no se pierde. */}
      <button
        type="button"
        className="boton sin-fondo chico"
        title={
          queHace === 'volver'
            ? c.que === 'borrada'
              ? 'Recupera la entrada'
              : `Vuelve a ${anterior}`
            : undefined
        }
        aria-label={
          queHace === 'versiones'
            ? `Ver las versiones de ${c.titulo}`
            : queHace === 'borrar'
              ? `Borrar ${c.titulo}`
              : `Volver a la anterior: ${c.titulo}`
        }
        onClick={() => {
          if (queHace === 'versiones') abrir(c.ruta, 'versiones')
          else if (queHace === 'borrar') void acciones.borrar(c, c.id)
          else void acciones.volver(c, c.id, 'antes', c.id)
        }}
      >
        {queHace === 'versiones'
          ? 'Ver sus versiones'
          : queHace === 'borrar'
            ? 'Borrar'
            : 'Volver a la anterior'}
      </button>
    </Renglon>
  )
}

/** Los que llegaron juntos con una biblioteca publicada: un renglón que se abre. */
function Juntos({
  r,
  hoy,
  acciones,
  abrir,
}: {
  r: RenglonCambios
  hoy: Date
  acciones: Acciones
  abrir: AbrirEntrada
}) {
  const [abierto, setAbierto] = useState(false)
  const id = useId()
  const nuevas = r.cambios.filter((c) => c.que === 'sumada').length
  const titulo =
    nuevas === r.cambios.length
      ? `${nuevas} entradas nuevas`
      : r.cambios.every((c) => c.que === 'corregida')
        ? `${r.cambios.length} entradas puestas al día`
        : `${r.cambios.length} entradas con cambios`
  return (
    <div className="bi-renglon" data-ancla={`juntos-${r.id}`}>
      <div className="fila bi-cambio">
        <span className="principal-fila">
          <span className="titulo-fila">{titulo}</span>
          <span className="detalle">
            Llegaron con la biblioteca publicada · {cuandoCambio(r.cambios[0]?.fecha ?? '', hoy)}
          </span>
          <span className="bi-porque">Ninguna la habías cambiado tú.</span>
        </span>
        <span className="acciones siempre bi-botones">
          <button
            type="button"
            className="boton sin-fondo chico"
            aria-expanded={abierto}
            aria-controls={id}
            aria-label={`${abierto ? 'Ocultar' : 'Ver cuáles son'} las ${titulo}`}
            onClick={() => setAbierto(!abierto)}
          >
            {abierto ? 'Ocultar' : 'Ver cuáles'}
          </button>
        </span>
      </div>
      <div id={id} hidden={!abierto} className="bi-juntos">
        {abierto &&
          r.cambios.map((c) => <UnCambio key={c.id} c={c} hoy={hoy} acciones={acciones} abrir={abrir} />)}
      </div>
    </div>
  )
}

function Renglones({
  renglones,
  ...resto
}: {
  renglones: readonly RenglonCambios[]
  hoy: Date
  acciones: Acciones
  abrir: AbrirEntrada
}) {
  return renglones.map((r) => {
    const [c] = r.cambios
    if (!c) return null
    return r.cambios.length > 1 ? (
      <Juntos key={r.id} r={r} {...resto} />
    ) : (
      <UnCambio key={r.id} c={c} {...resto} />
    )
  })
}

/** Las que tocaste y también cambiaron en la publicada. */
function Esperan({
  esperan,
  hoy,
  abrir,
}: {
  esperan: readonly EsperaBiblioteca[]
  hoy: Date
  abrir: AbrirEntrada
}) {
  return esperan.map((e) => (
    <Renglon
      key={`espera-${e.ruta}`}
      id={`espera-${e.ruta}`}
      titulo={e.titulo}
      abrir={() => abrir(e.ruta, 'nueva')}
      detalle={`Cambió en la biblioteca publicada${e.fecha ? ` ${deCuando(e.fecha, hoy)}` : ''}`}
      porque="No entró porque tú también la habías cambiado."
      senal={<span className="senal ambar bi-senal">Hay una versión nueva</span>}
      verCambio={false}
      conFondo
    >
      <button
        type="button"
        className="boton secundario chico"
        aria-label={`Elegir una versión de ${e.titulo}`}
        onClick={() => abrir(e.ruta, 'nueva')}
      >
        Elegir
      </button>
    </Renglon>
  ))
}

/** El bloque de arriba de la lista: las que esperan y lo último. */
export function UltimosCambios({
  cambios,
  acciones,
  abrir,
  verTodos,
}: {
  cambios: CambiosBiblioteca
  acciones: Acciones
  abrir: AbrirEntrada
  verTodos: () => void
}) {
  const hoy = new Date()
  const { renglones, esperan } = cambios
  const { visibles } = useTanda(renglones, ARRIBA)
  const hayMas = renglones.length > visibles.length || esperan.length > ARRIBA
  return (
    <section className="bloque bi-bloque" aria-label="Cambios">
      <h2 className="bloque-titulo">
        Cambios{renglones.length > 0 && <span className="cuenta">{renglones.length}</span>}
        {(hayMas || renglones.length > 0) && (
          <span className="derecha">
            <button
              type="button"
              className="boton sin-fondo chico bi-ver-todos"
              aria-label="Ver todos los cambios"
              onClick={verTodos}
            >
              Ver todos
            </button>
          </span>
        )}
      </h2>
      {renglones.length + esperan.length === 0 ? (
        <p className="bi-nota">
          Nada cambió desde que llegó la biblioteca. Cuando una IA sume o corrija una entrada, o la cambies
          tú, lo vas a ver aquí y lo puedes deshacer.
        </p>
      ) : (
        <div className="filas con-lineas">
          <Esperan esperan={esperan.slice(0, ARRIBA)} hoy={hoy} abrir={abrir} />
          <Renglones renglones={visibles} hoy={hoy} acciones={acciones} abrir={abrir} />
        </div>
      )}
    </section>
  )
}

/** Los renglones, por día. */
function porDia(renglones: readonly RenglonCambios[], hoy: Date): [string, RenglonCambios[]][] {
  const r: [string, RenglonCambios[]][] = []
  for (const x of renglones) {
    const dia = diaDeCambio(x.cambios[0]?.fecha ?? '', hoy)
    const ultimo = r.at(-1)
    if (ultimo?.[0] === dia) ultimo[1].push(x)
    else r.push([dia, [x]])
  }
  return r
}

/** Todos los cambios: por día, con su filtro de quién los hizo, de a tandas. */
export function TodosLosCambios({
  cambios,
  quien,
  cambiarQuien,
  acciones,
  abrir,
  volver,
  nivel,
  aviso,
}: {
  cambios: CambiosBiblioteca
  quien: string
  cambiarQuien: (quien: string) => void
  acciones: Acciones
  abrir: AbrirEntrada
  volver: () => void
  nivel: 1 | 2
  aviso: ReactNode
}) {
  const { renglones } = cambios
  const deQuien = (q: string) => renglones.filter((r) => !q || r.cambios[0]?.de === q)
  return (
    <section
      className="bi-vista"
      aria-label="Cambios de la biblioteca"
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || e.defaultPrevented) return
        e.preventDefault()
        volver()
      }}
    >
      <header className="cabecera">
        <div className="fila-cab">
          <VolverA nombre="Biblioteca" volver={volver} conFoco />
          <h1 aria-level={nivel === 1 ? undefined : 2}>
            Cambios <span className="cuenta">{renglones.length}</span>
          </h1>
        </div>
        <div className="filtros">
          <Filtros
            filtros={QUIENES.map((q) => ({ clave: q.clave, nombre: q.nombre, n: deQuien(q.clave).length }))}
            elegido={quien}
            elegir={cambiarQuien}
            etiqueta="Filtrar por quién lo hizo"
            enLinea
          />
        </div>
      </header>
      {aviso}
      <Lista
        key={quien}
        cambios={cambios}
        renglones={deQuien(quien)}
        // Las que esperan llegaron con la publicada.
        conEsperan={quien === '' || quien === 'publicada'}
        acciones={acciones}
        abrir={abrir}
      />
    </section>
  )
}

function Lista({
  cambios,
  renglones,
  conEsperan,
  acciones,
  abrir,
}: {
  cambios: CambiosBiblioteca
  renglones: readonly RenglonCambios[]
  conEsperan: boolean
  acciones: Acciones
  abrir: AbrirEntrada
}) {
  const hoy = new Date()
  const cuerpo = useLugar(cambios)
  const { visibles, quedan, mas } = useTanda(renglones, TANDA)
  const esperan = conEsperan ? cambios.esperan : []
  return (
    <div ref={cuerpo} className="bi-cuerpo bi-ancho" tabIndex={-1}>
      {esperan.length > 0 && (
        <section className="bloque bi-bloque">
          <h2 className="bloque-titulo">Esperan que elijas</h2>
          <div className="filas con-lineas">
            <Esperan esperan={esperan} hoy={hoy} abrir={abrir} />
          </div>
        </section>
      )}
      {renglones.length + esperan.length === 0 && <p className="bi-nota">Todavía no hay ninguno.</p>}
      {porDia(visibles, hoy).map(([dia, suyos]) => (
        <section className="bloque bi-bloque" key={dia}>
          <h2 className="bloque-titulo">{dia}</h2>
          <div className="filas con-lineas">
            <Renglones renglones={suyos} hoy={hoy} acciones={acciones} abrir={abrir} />
          </div>
        </section>
      ))}
      {quedan > 0 && (
        <div className="bi-mas">
          <button
            type="button"
            className="boton secundario"
            onClick={(ev) => {
              seguirDespuesDe(ev.currentTarget)
              mas(TANDA)
            }}
          >
            {quedan > TANDA
              ? `Mostrar ${TANDA} más, de ${quedan} más viejos`
              : `Mostrar ${quedan} más viejos`}
          </button>
        </div>
      )}
      <div className="bi-relleno" />
    </div>
  )
}

/** ‹ Biblioteca. */
export function VolverA({
  nombre,
  volver,
  conFoco,
}: {
  nombre: string
  volver: () => void
  /** El foco llega acá al abrir la pantalla: la fila tocada ya no está. */
  conFoco: boolean
}) {
  return (
    <button
      ref={conFoco ? enfocarAlLlegar : undefined}
      type="button"
      className="boton sin-fondo bi-volver"
      onClick={volver}
    >
      <Icono nombre="atras" />
      {nombre}
    </button>
  )
}
/** Fuera del componente: así corre una sola vez, al aparecer. */
const enfocarAlLlegar = (b: HTMLButtonElement | null) => b?.focus()
