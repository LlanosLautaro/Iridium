// Publicar la Biblioteca (PL-I30, D-430, D-447; maqueta `biblioteca-publicar.html`): qué cambió desde la última vez y el
// repaso, antes de subir nada; se sube solo con el clic y solo si nada frena. Está solo en la PC que publica Iridium.
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import {
  cuandoCambio,
  detalleDePublicar,
  type Hallado,
  type HechoPublicar,
  type PorPublicar,
  type RenglonPublicar,
  type RepasoPublicar,
} from '../../../compartido/biblioteca'
import { CLAVE_CORREGIR_BIBLIOTECA, citaCorregir } from '../../../compartido/citas'
import { usarEstado } from '../../estado'
import { Icono, type NombreIcono } from '../../ui/Icono'
import { type AbrirEntrada, Renglon, VolverA } from './Cambios'
import { seguirDespuesDe, useLugar } from './lugar'

/** Cuántas se ven de cada grupo antes de «Mostrar más». */
const TANDA = 10

/** Si esta es la PC que publica: el botón está solo ahí. */
export function usePublica(): boolean {
  const [publica, setPublica] = useState(false)
  useEffect(() => {
    let vigente = true
    window.iridium
      .publicaBiblioteca()
      .then((si) => vigente && setPublica(si))
      .catch(() => {})
    return () => {
      vigente = false
    }
  }, [])
  return publica
}

type Hecho = 'subiendo' | Exclude<HechoPublicar, { tipo: 'cambio' }>
type Abierta = PorPublicar & { tipo: 'ok' }

/** Lo que se mira y su repaso, siempre de la misma foto de la carpeta; cuando algo cambia, se repasa solo. */
function usePublicar(lectura: number) {
  const [por, setPor] = useState<PorPublicar | null>(null)
  const [repaso, setRepaso] = useState<RepasoPublicar | null>(null)
  const [hecho, setHecho] = useState<Hecho | null>(null)
  /** Cambió entre el repaso y el clic: no se subió nada. */
  const [cambio, setCambio] = useState(false)
  const [vuelta, setVuelta] = useState(0)
  const subiendo = useRef(false)
  const leida = useRef(lectura)
  leida.current = lectura
  useEffect(() => {
    void lectura
    void vuelta
    // Mientras se sube no se repasa: el resultado dice qué sigue.
    if (subiendo.current) return
    let vigente = true
    setRepaso(null)
    const mirar = () =>
      window.iridium
        .porPublicarBiblioteca()
        .catch((): PorPublicar => ({ tipo: 'error', motivo: 'No se pudo leer la biblioteca.' }))
    void (async () => {
      const p = await mirar()
      if (!vigente) return
      setPor(p)
      if (p.tipo !== 'ok') return
      const r = await window.iridium
        .repasarBiblioteca()
        .catch((): RepasoPublicar => ({ tipo: 'error', motivo: 'No se pudo terminar el repaso.' }))
      if (!vigente) return
      if (r.tipo === 'ok' && r.foto !== p.foto) {
        // El repaso trajo algo más nuevo de GitHub, o una IA guardó en el medio.
        const otra = await mirar()
        if (!vigente) return
        setPor(otra)
        if (otra.tipo === 'ok' && otra.foto !== r.foto) return setVuelta((v) => v + 1)
      }
      setRepaso(r)
    })()
    return () => {
      vigente = false
    }
  }, [lectura, vuelta])
  const repasar = useCallback(() => {
    setCambio(false)
    setHecho(null)
    setVuelta((v) => v + 1)
  }, [])
  const publicar = useCallback(async (foto: string) => {
    if (subiendo.current) return
    subiendo.current = true
    setCambio(false)
    setHecho('subiendo')
    const antes = leida.current
    const r = await window.iridium.publicarBiblioteca(foto).catch(
      (): HechoPublicar => ({
        tipo: 'error',
        motivo: 'Iridium no pudo terminar de subirla.',
        aMedias: false,
      }),
    )
    subiendo.current = false
    if (r.tipo === 'cambio') {
      setHecho(null)
      setCambio(true)
      setVuelta((v) => v + 1)
      return
    }
    setHecho(r)
    if (r.tipo === 'error' && leida.current !== antes) setVuelta((v) => v + 1)
  }, [])
  return { por, repaso, hecho, cambio, repasar, publicar }
}

const NUMEROS = ['', 'Una', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez']
const enLetras = (n: number) => NUMEROS[n] ?? String(n)
const entradas = (n: number) => (n === 1 ? '1 entrada' : `${n} entradas`)
/** «26 dic», «hoy»: el día, sin la hora. */
const dia = (iso: string, hoy: Date) => cuandoCambio(iso, hoy).split(',')[0] ?? ''
const deDia = (iso: string, hoy: Date) => (/^\d/.test(dia(iso, hoy)) ? 'del ' : 'de ') + dia(iso, hoy)
const conMayuscula = (t: string) => (t[0]?.toUpperCase() ?? '') + t.slice(1)

function LineaRepaso({
  clase,
  icono,
  titulo,
  children,
}: {
  clase?: 'bien'
  icono: NombreIcono
  titulo: string
  children: ReactNode
}) {
  return (
    <div className={clase ? 'fila bi-revisado bi-bien' : 'fila bi-revisado'}>
      <Icono nombre={icono} gira={icono === 'sync'} />
      <span className="principal-fila">
        <span>{titulo}</span>
        <span className="detalle">{children}</span>
      </span>
    </div>
  )
}

/** Lo que encontró el repaso en una entrada, con el renglón a la vista: acá se decide si es un problema. */
function UnHallado({ h, abrir }: { h: Hallado; abrir: AbrirEntrada }) {
  const renglones = h.que.flatMap((q) => q.renglones)
  return (
    <Renglon
      id={`${h.frena ? 'frena' : 'avisa'}-${h.ruta}`}
      titulo={h.titulo}
      detalle={h.que.map((q) => q.texto).join(' · ')}
      senal={
        <span className={h.frena ? 'senal rojo bi-senal' : 'senal ambar bi-senal'}>
          {h.frena ? 'frena' : 'avisa'}
        </span>
      }
      verCambio={false}
      debajo={
        renglones.length > 0 && (
          <span className="bi-lineas">
            {renglones.map((l, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: dos hallazgos pueden estar en el mismo renglón.
              <code key={i}>
                <span className="bi-num">{l.linea}</span>
                {l.texto}
              </code>
            ))}
          </span>
        )
      }
    >
      {h.abre && (
        <button
          type="button"
          className="boton sin-fondo chico"
          aria-label={`Abrir la entrada ${h.titulo}`}
          onClick={() => abrir(h.ruta)}
        >
          Abrir la entrada
        </button>
      )}
    </Renglon>
  )
}

function Bloque({ titulo, n, children }: { titulo: string; n?: number; children: ReactNode }) {
  return (
    <section className="bloque bi-bloque" aria-label={titulo}>
      <h2 className="bloque-titulo">
        {titulo}
        {n !== undefined && <span className="cuenta">{n}</span>}
      </h2>
      {children}
    </section>
  )
}

function Hallados({ titulo, lista, abrir }: { titulo: string; lista: Hallado[]; abrir: AbrirEntrada }) {
  if (!lista.length) return null
  return (
    <Bloque titulo={titulo} n={lista.length}>
      <div className="filas con-lineas">
        {lista.map((h) => (
          <UnHallado key={h.ruta} h={h} abrir={abrir} />
        ))}
      </div>
    </Bloque>
  )
}

function Grupo({
  titulo,
  que,
  lista,
  foto,
  abrir,
}: {
  titulo: string
  que: 'nueva' | 'corregida' | 'borrada'
  lista: RenglonPublicar[]
  foto: string
  abrir: AbrirEntrada
}) {
  const [todas, setTodas] = useState(false)
  if (!lista.length) return null
  const hoy = new Date()
  const visibles = todas ? lista : lista.slice(0, TANDA)
  return (
    <Bloque titulo={titulo} n={lista.length}>
      <div className="filas con-lineas">
        {visibles.map((r) => (
          <Renglon
            key={r.ruta}
            id={r.ruta}
            titulo={r.titulo}
            abrir={() => abrir(r.ruta, que === 'borrada' ? 'versiones' : 'texto')}
            detalle={detalleDePublicar(r, que, hoy)}
            verCambio={que !== 'borrada'}
            trozos={{
              clave: `${foto} ${r.ruta}`,
              pedir: () => window.iridium.queSePublicaBiblioteca(r.ruta),
            }}
          />
        ))}
      </div>
      {lista.length > visibles.length && (
        <div className="bi-mas">
          <button
            type="button"
            className="boton secundario"
            onClick={(ev) => {
              seguirDespuesDe(ev.currentTarget)
              setTodas(true)
            }}
          >
            Mostrar {lista.length - visibles.length} más
          </button>
        </div>
      )}
    </Bloque>
  )
}

/** Lo que cambió, en sus tres grupos; la primera vez sale entera. */
function LoQueSale({ por, abrir }: { por: Abierta; abrir: AbrirEntrada }) {
  if (!por.publicada)
    return (
      <Bloque titulo="Lo que sale" n={por.total}>
        <p className="bi-nota">
          Todavía no la publicaste: sale entera, con{' '}
          {por.total === 1 ? 'su única entrada' : `sus ${por.total} entradas`}.
        </p>
      </Bloque>
    )
  return (
    <>
      <Grupo titulo="Nuevas" que="nueva" lista={por.nuevas} foto={por.foto} abrir={abrir} />
      <Grupo titulo="Corregidas" que="corregida" lista={por.corregidas} foto={por.foto} abrir={abrir} />
      <Grupo titulo="Borradas" que="borrada" lista={por.borradas} foto={por.foto} abrir={abrir} />
    </>
  )
}

function Recuadro({
  clase = '',
  icono,
  titulo,
  children,
  acciones,
  conFoco,
}: {
  clase?: '' | 'aviso' | 'error'
  icono: NombreIcono
  titulo: string
  children: ReactNode
  acciones?: ReactNode
  /** Lo que cuenta es el resultado de lo que se tocó: el foco va acá. */
  conFoco?: boolean
}) {
  return (
    <div
      className={clase ? `recuadro ${clase}` : 'recuadro'}
      role={clase === 'error' ? 'alert' : 'status'}
      tabIndex={conFoco ? -1 : undefined}
      ref={conFoco ? enfocar : undefined}
    >
      <Icono nombre={icono} />
      <div className="cuerpo-recuadro">
        <strong>{titulo}</strong>
        <span>{children}</span>
        {acciones && <div className="acciones-recuadro">{acciones}</div>}
      </div>
    </div>
  )
}
/** Fuera del componente: así corre una sola vez, al aparecer. */
const enfocar = (x: HTMLDivElement | null) => x?.focus()

export function Publicar({
  lectura,
  abrir,
  volver,
  nivel,
  chat,
}: {
  /** Cambia cuando algo cambió en la carpeta. */
  lectura: number
  abrir: AbrirEntrada
  volver: () => void
  nivel: 1 | 2
  /** La conversación de al lado, donde queda el pedido; null si no hay. */
  chat: string | null
}) {
  const { por, repaso, hecho, cambio, repasar, publicar } = usePublicar(lectura)
  const cuerpo = useLugar(por)
  /** El botón tocado se va o se apaga: el foco queda en la pantalla, y Escape sigue andando. */
  const conElFoco = (hacer: () => void) => () => {
    cuerpo.current?.focus({ preventScroll: true })
    hacer()
  }
  const citar = usarEstado((s) => s.citar)
  const quitarCita = usarEstado((s) => s.quitarCita)
  const pedido = usarEstado(
    (s) => chat !== null && (s.citas[chat] ?? []).some((c) => c.clave === CLAVE_CORREGIR_BIBLIOTECA),
  )
  const hoy = new Date()
  const ok = por?.tipo === 'ok' ? por : null
  const cuantas = ok ? ok.nuevas.length + ok.corregidas.length + ok.borradas.length : 0
  const listo = repaso?.tipo === 'ok' ? repaso : null
  const frenan = listo?.hallados.filter((h) => h.frena) ?? []
  const avisan = listo?.hallados.filter((h) => !h.frena) ?? []
  // Igual a lo publicado: no hay qué subir, salvo que la última versión de Iridium no la tenga.
  const nada = ok !== null && ok.publicada !== null && cuantas === 0 && !listo?.falta && hecho === null
  const subiendo = hecho === 'subiendo'
  const fallo = hecho !== null && hecho !== 'subiendo' && hecho.tipo === 'error' ? hecho : null
  const publicada = hecho !== null && hecho !== 'subiendo' && hecho.tipo === 'ok' ? hecho : null
  const frenado = frenan.length > 0
  // Ya corregido: el pedido que quedó en el chat sin enviar no va más.
  const sobra = pedido && listo !== null && !frenado
  useEffect(() => {
    if (sobra && chat !== null) quitarCita(chat, CLAVE_CORREGIR_BIBLIOTECA)
  }, [sobra, chat, quitarCita])

  const razon = !ok
    ? ''
    : subiendo
      ? 'Subiendo la biblioteca…'
      : frenado
        ? frenan.length === 1
          ? 'Corrige la entrada que frena y repasa de nuevo.'
          : `Corrige las ${enLetras(frenan.length).toLowerCase()} entradas que frenan y repasa de nuevo.`
        : !repaso
          ? 'Publicar se prende cuando termine el repaso.'
          : !listo
            ? 'Sin el repaso no se puede publicar.'
            : !ok.publicada
              ? 'Es la primera vez.'
              : cuantas === 0
                ? 'La última versión de Iridium no tiene la biblioteca.'
                : `${cuantas === 1 ? '1 entrada cambió' : `${cuantas} entradas cambiaron`} desde la última vez, ${conArticulo(dia(ok.publicada, hoy))}.`

  const contenido = () => {
    if (publicada)
      return (
        <Recuadro
          icono="check"
          titulo="La biblioteca está publicada"
          conFoco
          acciones={
            <button type="button" className="boton secundario chico" onClick={volver}>
              Volver a la Biblioteca
            </button>
          }
        >
          {conMayuscula(cuandoCambio(publicada.publicada, hoy))}, con {entradas(publicada.entradas)}. Las
          demás copias de Iridium se ponen al día solas en las próximas horas.
        </Recuadro>
      )
    if (!por)
      return (
        <p className="bi-nota" role="status">
          Mirando qué cambió…
        </p>
      )
    if (por.tipo === 'error')
      return (
        <Recuadro
          clase="error"
          icono="error"
          titulo="No se pudo ver qué cambió"
          acciones={
            <button type="button" className="boton secundario chico" onClick={conElFoco(repasar)}>
              <Icono nombre="reintentar" />
              Reintentar
            </button>
          }
        >
          {por.motivo}
        </Recuadro>
      )
    return (
      <>
        {fallo && (
          <Recuadro clase="error" icono="error" titulo="No se pudo subir" conFoco>
            {fallo.motivo}{' '}
            {fallo.aMedias
              ? 'Quedó a medias: las demás copias siguen con la biblioteca que tienen hasta que vuelvas a intentar y termine.'
              : por.publicada
                ? `En internet sigue la versión ${deDia(por.publicada, hoy)} y aquí no se perdió nada.`
                : 'En internet no quedó nada y aquí no se perdió nada.'}
          </Recuadro>
        )}
        {cambio && (
          <Recuadro clase="aviso" icono="espera" titulo="La biblioteca cambió mientras la mirabas" conFoco>
            No se subió nada. Mira lo que cambió y, si todavía quieres, publica de nuevo.
          </Recuadro>
        )}
        {frenado ? (
          <>
            <Recuadro
              clase="error"
              icono="error"
              titulo="No se puede publicar todavía"
              acciones={
                !pedido && (
                  <button
                    type="button"
                    className="boton secundario chico"
                    disabled={chat === null}
                    onClick={() => {
                      if (chat !== null)
                        citar(
                          chat,
                          citaCorregir(
                            frenan.map((h) => ({
                              ruta: h.ruta,
                              titulo: h.titulo,
                              que: h.que.map((q) => q.texto),
                            })),
                          ),
                        )
                    }}
                  >
                    Pedir a la IA que lo corrija
                  </button>
                )
              }
            >
              {frenan.length === 1
                ? 'Una entrada tiene algo que no puede salir de tu PC o está mal escrita.'
                : `${enLetras(frenan.length)} entradas tienen algo que no puede salir de tu PC o están mal escritas.`}{' '}
              No se subió nada.
            </Recuadro>
            {pedido && (
              <Recuadro icono="comentar" titulo="El pedido está en el chat, sin enviar">
                Cuando la IA lo corrija, repasa de nuevo.
              </Recuadro>
            )}
          </>
        ) : (
          !fallo && (
            <p className="bi-nota">
              Sube la biblioteca a internet, junto a la última versión de Iridium. Cualquiera la puede bajar,
              y las demás copias de Iridium se ponen al día solas. Tu lista de cambios no se sube.
            </p>
          )
        )}
        {nada && por.publicada ? (
          <p className="bi-nota">
            No hay nada nuevo para publicar: lo que está en internet es igual a tu biblioteca. Se publicó{' '}
            {conArticulo(cuandoCambio(por.publicada, hoy))}.
          </p>
        ) : (
          !frenado && (
            <Bloque titulo="El repaso">
              <div className="filas">
                {!repaso ? (
                  <LineaRepaso icono="sync" titulo={`Repasando ${entradas(por.total)}…`}>
                    Busca datos privados y entradas mal escritas.
                  </LineaRepaso>
                ) : repaso.tipo === 'error' ? (
                  <LineaRepaso icono="error" titulo="No se pudo repasar">
                    {repaso.motivo}
                  </LineaRepaso>
                ) : (
                  <>
                    <LineaRepaso clase="bien" icono="check" titulo="Nada privado">
                      Sin nombres de tus proyectos, carpetas, correo ni claves.
                    </LineaRepaso>
                    <LineaRepaso clase="bien" icono="check" titulo="Todas bien escritas">
                      Las entradas se pueden leer y sus enlaces llevan a algún lado.
                    </LineaRepaso>
                  </>
                )}
              </div>
            </Bloque>
          )
        )}
        {!nada && (
          <>
            <Hallados titulo="Lo que frena" lista={frenan} abrir={abrir} />
            <Hallados titulo="Para mirar" lista={avisan} abrir={abrir} />
            <LoQueSale por={por} abrir={abrir} />
          </>
        )}
      </>
    )
  }
  const sePuede = listo !== null && !frenado && !subiendo
  return (
    <section
      className="bi-vista"
      aria-label="Publicar la biblioteca"
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || e.defaultPrevented) return
        e.preventDefault()
        volver()
      }}
    >
      <header className="cabecera">
        <div className="fila-cab">
          <VolverA nombre="Biblioteca" volver={volver} conFoco />
          <h1 aria-level={nivel === 1 ? undefined : 2}>Publicar</h1>
        </div>
      </header>
      <div ref={cuerpo} className="bi-cuerpo bi-ancho" tabIndex={-1}>
        {contenido()}
        <div className="bi-relleno" />
      </div>
      {ok && !nada && !publicada && (
        <footer className="bi-pie">
          <span className="bi-razon" role="status">
            {razon}
          </span>
          <span className="bi-botones-pie">
            {(frenado || repaso?.tipo === 'error') && (
              <button type="button" className="boton secundario" onClick={conElFoco(repasar)}>
                Repasar de nuevo
              </button>
            )}
            <button
              type="button"
              className="boton principal"
              disabled={!sePuede}
              onClick={conElFoco(() => listo && void publicar(listo.foto))}
            >
              {fallo ? 'Volver a intentar' : 'Publicar'}
            </button>
          </span>
        </footer>
      )}
    </section>
  )
}
/** «el 26 dic», «hoy». */
const conArticulo = (cuando: string) => (/^\d/.test(cuando) ? `el ${cuando}` : cuando)
