// La Tienda (T-182, D-295; `modulos/tienda/ux.md` › La Tienda y La ficha de una app; maquetas `tienda.html`,
// `tienda-vacia.html` y `tienda-app.html`): las apps hechas con Iridium, del catálogo bajado o de lo último visto, y la
// ficha de cada una con sus capturas en la tira (PZ-19) e Instalar (D-312): el botón se vuelve la señal de en qué va,
// con Cancelar mientras baja, y al terminar «Instalada» con Abrir. Lo de afuera se muestra siempre como texto; las imágenes llegan
// como `data:` desde el proceso principal (la ventana no carga nada de internet).
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import {
  type AppAndroidTienda,
  type AppTienda,
  estaInstalando,
  type FichaTiendaVista,
  inicialDe,
  type LecturaTienda,
  lineaDeAndroid,
  lineaDeVersion,
  pieDeLaTienda,
  textoDeInstalando,
} from '../../../compartido/tienda'
import { usarEstado } from '../../estado'
import { BajarLaApp } from '../../marco/ajustes/BajarLaApp'
import { usarDemo } from '../../marco/demo/estadoDemo'
import { Cabecera } from '../../ui/Cabecera'
import { useFocoEnVentana } from '../../ui/focoEnVentana'
import { Icono } from '../../ui/Icono'
import { Menu } from '../../ui/Menu'
import { clicAfueraDeLaCaptura, PasarCaptura } from '../../ui/PasarCaptura'
import { escucharInstalar, instalarApp, usarInstalar } from './instalar'
import { CuadroSacar, ponerAlDia } from './Publicar'

/** Las imágenes ya bajadas en esta ventana, por `id/archivo`. La que no se pudo no queda: se pide de nuevo. */
const imagenes = new Map<string, Promise<string | null>>()

function useImagen(id: string, archivo: string | null): string | null {
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!archivo) return
    let vigente = true
    const clave = `${id}/${archivo}`
    let p = imagenes.get(clave)
    if (!p) {
      p = window.iridium.imagenTienda(id, archivo).catch(() => null)
      imagenes.set(clave, p)
    }
    void p.then((u) => {
      if (u === null && imagenes.get(clave) === p) imagenes.delete(clave)
      if (vigente) setUrl(u)
    })
    return () => {
      vigente = false
    }
  }, [id, archivo])
  return url
}

/** El ícono de una app: su imagen o, mientras llega (o si no tiene), su inicial. */
function IconoApp({
  id,
  icono,
  nombre,
  grande,
}: {
  id: string
  icono: string | null
  nombre: string
  grande?: boolean
}) {
  const url = useImagen(id, icono)
  return (
    <span className={`icono-app${grande ? ' grande' : ''}${url ? '' : ' inicial'}`} aria-hidden="true">
      {url ? <img src={url} alt="" /> : inicialDe(nombre)}
    </span>
  )
}

function SenalApp({
  id,
  estado,
  android,
}: {
  id: string
  estado: AppTienda['estado']
  android?: boolean | undefined
}) {
  const recien = usarInstalar((s) => s.porApp[id]?.estado === 'instalada')
  if (estado === 'en-esta-pc') return <span className="senal">La armas en esta PC</span>
  if (recien) return <span className="senal">Instalada</span>
  if (estado === 'version-nueva') return <span className="senal ambar">Versión nueva</span>
  if (estado === 'instalada') return <span className="senal">Instalada</span>
  if (estado === 'mas-nueva') return <span className="senal ambar">Necesita una Iridium más nueva</span>
  if (android) return <span className="senal">Para el celular</span>
  return null
}

/**
 * Android (T-252): las apps de Android de tus proyectos, archivadas en esta PC. No se instalan acá: el celular las
 * instala desde Apps (D-333). Un clic abre el proyecto que la arma.
 */
function Android({ apps }: { apps: AppAndroidTienda[] }) {
  if (apps.length === 0) return null
  return (
    <section className="bloque ti-android" aria-label="Android">
      <h2 className="bloque-titulo">
        Android <span className="cuenta">{apps.length}</span>
      </h2>
      <div className="filas con-lineas">
        {apps.map((a) => (
          <button
            key={a.id}
            type="button"
            className="fila con-detalle ti-fila"
            data-android={a.id}
            title={`Abrir el proyecto ${a.nombre}`}
            onClick={() => usarEstado.getState().abrirProyecto(a.ruta)}
          >
            <span className={`icono-app${a.icono ? '' : ' inicial'}`} aria-hidden="true">
              {a.icono ? <img src={a.icono} alt="" /> : a.inicial}
            </span>
            <span className="principal-fila">
              <span className="titulo-fila">{a.nombre}</span>
              <span className="detalle">{lineaDeAndroid(a)}</span>
            </span>
            <span className="senal">Archivada</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function Lista({
  lectura,
  android,
  reintentar,
  abrir,
  desde,
}: {
  lectura: LecturaTienda | null
  android: AppAndroidTienda[]
  reintentar: () => void
  abrir: (a: AppTienda) => void
  desde: string | null
}) {
  // «Cargando la Tienda…» recién después de medio segundo: casi siempre llega antes.
  const [tarda, setTarda] = useState(false)
  useEffect(() => {
    if (lectura) return
    const t = setTimeout(() => setTarda(true), 500)
    return () => clearTimeout(t)
  }, [lectura])
  const lista = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (desde && lectura?.tipo === 'ok')
      lista.current?.querySelector<HTMLElement>(`[data-app="${CSS.escape(desde)}"]`)?.focus()
  }, [desde, lectura])

  if (!lectura)
    return (
      <section className="seccion" aria-label="Tienda" data-guia-espera>
        <Cabecera titulo="Tienda" nivel={1} />
        <div className="contenido sin-margen">
          <div className="lista-tienda">{tarda && <p className="ti-nada">Cargando la Tienda…</p>}</div>
        </div>
      </section>
    )
  if (lectura.tipo === 'error')
    return (
      <section className="seccion" aria-label="Tienda">
        <Cabecera titulo="Tienda" nivel={1} />
        <div className="contenido sin-margen">
          <div className="lista-tienda">
            <div className="recuadro aviso" role="alert">
              <Icono nombre="espera" />
              <div className="cuerpo-recuadro">
                <strong>
                  {lectura.motivo.startsWith('No se pudo')
                    ? lectura.motivo
                    : `No se pudo ver la Tienda: ${lectura.motivo}`}
                </strong>
                <div className="acciones-recuadro">
                  <button type="button" className="boton secundario chico" onClick={reintentar}>
                    <Icono nombre="reintentar" />
                    Reintentar
                  </button>
                </div>
              </div>
            </div>
            <Android apps={android} />
          </div>
        </div>
      </section>
    )
  const pie = pieDeLaTienda(lectura, new Date())
  return (
    <section className="seccion" aria-label="Tienda">
      <Cabecera
        titulo="Tienda"
        nivel={1}
        cuenta={lectura.apps.length + android.length}
        vacia={
          lectura.apps.length === 0 && android.length === 0 ? (
            <>
              Acá van las apps hechas con Iridium. Todavía no hay ninguna.
              {lectura.esDueno && (
                <>
                  <br />
                  Publica una desde un proyecto: Ajustes › Este proyecto › En la tienda.
                </>
              )}
            </>
          ) : undefined
        }
      />
      <div className="contenido sin-margen">
        <div className="lista-tienda">
          {lectura.apps.length > 0 && (
            <div className="filas con-lineas" ref={lista}>
              {lectura.apps.map((a, n) => (
                <button
                  key={a.id}
                  type="button"
                  className="fila con-detalle ti-fila"
                  data-app={a.id}
                  data-demo={n === 0 ? 'app-tienda' : undefined}
                  onClick={() => abrir(a)}
                >
                  <IconoApp id={a.id} icono={a.icono} nombre={a.nombre} />
                  <span className="principal-fila">
                    <span className="titulo-fila">{a.nombre}</span>
                    <span className="detalle">{a.descripcion}</span>
                  </span>
                  <SenalApp id={a.id} estado={a.estado} android={a.android} />
                </button>
              ))}
            </div>
          )}
          <Android apps={android} />
          {pie && (
            <p className="pie-tienda" role="status">
              {pie}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

/** Una captura de la tira: su imagen o, mientras llega, el recuadro vacío. */
function Captura({
  id,
  archivo,
  n,
  de,
  nombre,
  ampliar,
}: {
  id: string
  archivo: string
  n: number
  de: number
  nombre: string
  ampliar: () => void
}) {
  const url = useImagen(id, archivo)
  return (
    <button
      type="button"
      className={url ? 'captura' : 'captura cargando'}
      aria-label={`Captura ${n} de ${de} de ${nombre}`}
      onClick={() => url && ampliar()}
    >
      {url && <img src={url} alt="" />}
    </button>
  )
}

/** La captura ampliada sobre la app oscurecida: ← y → pasan, Esc o un clic afuera cierran. */
function CapturaGrande({
  id,
  capturas,
  inicial,
  nombre,
  cerrar,
}: {
  id: string
  capturas: string[]
  inicial: number
  nombre: string
  cerrar: (ultima: number) => void
}) {
  const [i, setI] = useState(inicial)
  const actual = useRef(inicial)
  actual.current = i
  const url = useImagen(id, capturas[i] ?? null)
  const botonCerrar = useRef<HTMLButtonElement>(null)
  const cuadro = useRef<HTMLElement>(null)
  useFocoEnVentana(cuadro)
  useEffect(() => {
    botonCerrar.current?.focus()
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        cerrar(actual.current)
      } else if (e.key === 'ArrowRight') setI((x) => Math.min(capturas.length - 1, x + 1))
      else if (e.key === 'ArrowLeft') setI((x) => Math.max(0, x - 1))
    }
    window.addEventListener('keydown', tecla, true)
    return () => window.removeEventListener('keydown', tecla, true)
  }, [capturas.length, cerrar])
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: el velo cierra con un clic afuera; con el teclado, Esc (arriba).
    <div className="velo" onClick={(e) => clicAfueraDeLaCaptura(e) && cerrar(i)}>
      <figure
        ref={cuadro}
        className="captura-grande"
        role="dialog"
        aria-modal="true"
        aria-label={`Captura ${i + 1} de ${capturas.length} de ${nombre}`}
      >
        <div className="marco-captura">
          <div className="imagen">{url && <img src={url} alt="" />}</div>
          {capturas.length > 1 && <PasarCaptura i={i} total={capturas.length} ir={setI} />}
        </div>
        <figcaption className="pie-captura">
          <span>
            {i + 1} de {capturas.length}
          </span>
          <button type="button" ref={botonCerrar} className="boton sin-fondo chico" onClick={() => cerrar(i)}>
            Cerrar
          </button>
        </figcaption>
      </figure>
    </div>
  )
}

/**
 * La ficha de una app tal como se ve en la Tienda: la cabecera con el ícono, el nombre, la descripción, la línea de la
 * versión y las acciones; lo que haga falta decir (errores), la tira de capturas, «Qué cambió» y el aviso de que no está
 * firmada. La usan la ficha abierta y la vista previa de Publicar (la misma, no una copia).
 */
export function FichaApp({
  icono,
  nombre,
  descripcion,
  version,
  acciones,
  avisos,
  tira,
  cambios,
  avisoFirma = true,
}: {
  avisoFirma?: boolean
  icono: ReactNode
  nombre: string
  descripcion: string
  version: ReactNode
  acciones?: ReactNode
  avisos?: ReactNode
  tira?: ReactNode
  cambios: string
}) {
  return (
    <div className="ficha-app">
      <div className="cab-app">
        {icono}
        <div className="textos">
          <h1>{nombre}</h1>
          <span className="descripcion">{descripcion}</span>
          <span className="version" role="status">
            {version}
          </span>
        </div>
        {acciones}
      </div>
      {avisos}
      {tira}
      {cambios && (
        <div className="cambio">
          <h2>Qué cambió</h2>
          <p>{cambios}</p>
        </div>
      )}
      {avisoFirma && (
        <div className="recuadro aviso" role="note">
          <Icono nombre="info" />
          <div className="cuerpo-recuadro">
            <strong>No está firmada</strong>
            <span>
              Al instalarla, Windows muestra «Windows protegió su PC»: toca «Más información» y «Ejecutar de
              todas formas». Se instala solo para tu usuario; cuando sale una versión nueva, la Tienda te
              ofrece Actualizar.
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

/** El ícono de una app que llega ya como `data:` (la vista previa de Publicar). */
export function IconoDeDatos({ url, nombre }: { url: string | null; nombre: string }) {
  return (
    <span className={`icono-app grande${url ? '' : ' inicial'}`} aria-hidden="true">
      {url ? <img src={url} alt="" /> : inicialDe(nombre)}
    </span>
  )
}

/**
 * Mandar al celular una app de Android de la Tienda (D-338 › Android): la PC la baja, comprueba su huella y el celular
 * la ve en Apps, con Instalar. Mandada, dice qué versión tiene la PC para el celular y Dejar de mandar; sin celular
 * emparejado, dónde se empareja.
 */
function MandarAlCelular({
  id,
  mandada,
  celular,
  principal,
  alCambiar,
  alError,
}: {
  id: string
  mandada: { version: string } | null
  celular: boolean
  principal: boolean
  alCambiar: (m: { version: string } | null) => void
  alError: (motivo: string | null) => void
}) {
  const ahora = mandada
  const setAhora = alCambiar
  const [trabajando, setTrabajando] = useState<'mandando' | 'dejando' | null>(null)
  if (trabajando === 'mandando')
    return (
      <span className="progreso">
        <span role="status">Mandando al celular…</span>
      </span>
    )
  if (ahora)
    return (
      <>
        <span className="senal">En Apps del celular · {ahora.version}</span>
        <button
          type="button"
          className="boton sin-fondo chico"
          disabled={trabajando !== null}
          onClick={() => {
            alError(null)
            setTrabajando('dejando')
            window.iridium
              .dejarDeMandarTienda(id)
              .then(() => setAhora(null))
              .catch(() => alError('No se pudo dejar de mandar.'))
              .finally(() => setTrabajando(null))
          }}
        >
          Dejar de mandar
        </button>
      </>
    )
  if (!celular)
    return (
      <span className="senal">
        {principal ? 'Se instala desde el celular: ' : 'Para el celular: '}empareja el tuyo en Ajustes ›
        Celular
      </span>
    )
  return (
    <button
      type="button"
      className={`boton ${principal ? 'principal' : 'secundario'}`}
      onClick={() => {
        alError(null)
        setTrabajando('mandando')
        window.iridium
          .mandarAlCelularTienda(id)
          .then((r) => {
            if (r.tipo === 'ok') setAhora({ version: r.version })
            else alError(r.motivo)
          })
          .catch(() => alError('No se mandó al celular.'))
          .finally(() => setTrabajando(null))
      }}
    >
      <Icono nombre="celular" />
      Mandar al celular
    </button>
  )
}

/** Si el foco no está en ningún control (el que lo tenía se fue). */
const enElAire = () => !document.activeElement || document.activeElement === document.body

function Ficha({ app, volver, sacada }: { app: AppTienda; volver: () => void; sacada: () => void }) {
  const [ficha, setFicha] = useState<FichaTiendaVista | null>(null)
  const [ampliada, setAmpliada] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sacando, setSacando] = useState(false)
  // Mandada al celular después de abrir la ficha (undefined: lo que dice la ficha).
  const [mandadaAhora, setMandadaAhora] = useState<{ version: string } | null | undefined>(undefined)
  // Si se empareja (o se quita) un celular con la ficha abierta, lo que se ofrece cambia sin salir de ella (T-282).
  const [celularAhora, setCelularAhora] = useState<boolean | undefined>(undefined)
  useEffect(() => window.iridium.alCambiarCelular((e) => setCelularAhora(e.tipo === 'emparejado')), [])
  const atras = useRef<HTMLButtonElement>(null)
  const leer = useCallback(() => {
    setFicha(null)
    setMandadaAhora(undefined)
    window.iridium
      .fichaTienda(app.id)
      .then(setFicha)
      .catch((e: unknown) => setFicha({ tipo: 'error', motivo: e instanceof Error ? e.message : String(e) }))
  }, [app.id])
  useEffect(() => {
    leer()
    atras.current?.focus()
  }, [leer])
  /** Reintentar se va con el foco: pasa a ‹ Tienda. */
  const releer = () => {
    leer()
    atras.current?.focus()
  }
  const tira = useRef<HTMLDivElement>(null)
  // Al cerrar la ampliada, el foco vuelve a la captura que se miraba (así Esc sigue funcionando en la ficha).
  const cerrarAmpliada = useCallback((ultima: number) => {
    setAmpliada(null)
    requestAnimationFrame(() => tira.current?.querySelectorAll<HTMLElement>('.captura')[ultima]?.focus())
  }, [])
  const f = ficha?.tipo === 'ok' ? ficha : null
  const mandada = mandadaAhora === undefined ? (f?.mandada ?? null) : mandadaAhora
  const hayCelular = celularAhora ?? f?.celular ?? false
  const nombre = f?.nombre ?? app.nombre
  // Instalar: en qué va (sigue aunque cambies de sección) y, mientras la ficha está a la vista, sin aviso aparte.
  const paso = usarInstalar((s) => s.porApp[app.id])
  const ponerMirando = usarInstalar((s) => s.ponerMirando)
  useEffect(() => {
    escucharInstalar()
    ponerMirando(app.id)
    return () => ponerMirando(null)
  }, [app.id, ponerMirando])
  const trabajando = estaInstalando(paso)
  const enEstaPC = f?.enEstaPC ?? app.estado === 'en-esta-pc'
  const instalada = !trabajando && !enEstaPC && (paso?.estado === 'instalada' || (f?.instalada ?? false))
  // Solo de Android: no se instala en la PC. Con escritorio, Instalar es la de escritorio (D-338).
  const soloAndroid = !!f?.android && !f.escritorio
  // Instalada con una versión más vieja que la publicada: Actualizar, hasta que termine bien.
  const actualizar = instalada && paso?.estado !== 'instalada' ? (f?.actualizar ?? null) : null
  const [errorAbrir, setErrorAbrir] = useState<string | null>(null)
  // Al terminar, el foco va a lo que queda (Abrir o Instalar de nuevo) para que el teclado no se pierda.
  const acciones = useRef<HTMLDivElement>(null)
  const estabaTrabajando = useRef(false)
  /** El foco está en ‹ Tienda porque se fue el botón que lo tenía, no porque lo pusiste ahí. */
  const focoPrestado = useRef(false)
  const estadoPaso = paso?.estado
  // biome-ignore lint/correctness/useExhaustiveDependencies: también con cada paso (`estadoPaso`): cambia qué botones hay.
  useEffect(() => {
    // Al empezar se va Instalar, y al terminar de bajar, Cancelar: si tenían el foco, pasa a ‹ Tienda.
    if (trabajando && enElAire()) {
      atras.current?.focus()
      focoPrestado.current = true
    }
    // Solo si no lo moviste a otro lado mientras instalaba.
    if (estabaTrabajando.current && !trabajando && (enElAire() || focoPrestado.current))
      acciones.current?.querySelector<HTMLElement>('[data-foco-instalar]')?.focus()
    estabaTrabajando.current = trabajando
  }, [trabajando, estadoPaso])
  // Con el foco en ningún lado (un clic en el título), Esc también vuelve a la lista. En la captura del evento: después,
  // el menú abierto que lo recibió ya se habría cerrado y Esc cerraría las dos cosas.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !enElAire() || document.querySelector('.velo, [role="menu"]')) return
      e.preventDefault()
      volver()
    }
    window.addEventListener('keydown', tecla, true)
    return () => window.removeEventListener('keydown', tecla, true)
  }, [volver])
  const instalarEsta = () => {
    if (!f) return
    setErrorAbrir(null)
    instalarApp(f.id, f.nombre)
  }

  return (
    <section
      className="seccion"
      aria-label={`${nombre} en la Tienda`}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || ampliada !== null || sacando || e.defaultPrevented) return
        e.preventDefault()
        volver()
      }}
    >
      <header className="cabecera">
        <div className="fila-cab">
          <button
            ref={atras}
            type="button"
            className="boton sin-fondo"
            onBlur={() => {
              focoPrestado.current = false
            }}
            onClick={volver}
          >
            <Icono nombre="izquierda" />
            Tienda
          </button>
        </div>
      </header>
      <div className="contenido sin-margen">
        <div className="cuerpo-ficha">
          <FichaApp
            icono={<IconoApp id={app.id} icono={f?.icono ?? app.icono} nombre={nombre} grande />}
            nombre={nombre}
            descripcion={f?.descripcion ?? app.descripcion}
            version={
              <>
                {!ficha && 'Buscando la última versión…'}
                {f && lineaDeVersion(f, new Date())}
              </>
            }
            acciones={
              <div className="acciones-app" ref={acciones}>
                {app.estado === 'mas-nueva' && (
                  <span className="senal ambar">Necesita una Iridium más nueva</span>
                )}
                {enEstaPC && <span className="senal">La armas en esta PC</span>}
                {soloAndroid && !enEstaPC && !mandada && (hayCelular || f.deUnProyecto) && (
                  <span className="senal">Se instala desde el celular</span>
                )}
                {f?.android && !enEstaPC && !f.deUnProyecto && app.estado !== 'mas-nueva' && (
                  <MandarAlCelular
                    id={f.id}
                    mandada={mandada}
                    celular={hayCelular}
                    principal={soloAndroid}
                    alCambiar={setMandadaAhora}
                    alError={setError}
                  />
                )}
                {paso && trabajando && (
                  <span className="progreso">
                    <span role="status">{textoDeInstalando(paso)}</span>
                    {paso.estado === 'bajando' && (
                      <button
                        type="button"
                        className="boton sin-fondo chico"
                        onClick={() => void window.iridium.cancelarInstalarTienda(app.id)}
                      >
                        Cancelar
                      </button>
                    )}
                  </span>
                )}
                {f && actualizar && (
                  <>
                    <span className="senal ambar">Tienes la {actualizar.instalada}</span>
                    <button
                      type="button"
                      className="boton principal"
                      data-foco-instalar
                      onClick={instalarEsta}
                    >
                      <Icono nombre="bajar" />
                      Actualizar
                    </button>
                  </>
                )}
                {f && instalada && (
                  <>
                    {!actualizar && <span className="senal">Instalada</span>}
                    <button
                      type="button"
                      className="boton secundario"
                      {...(actualizar ? {} : { 'data-foco-instalar': true })}
                      onClick={() => {
                        setErrorAbrir(null)
                        window.iridium
                          .abrirAppTienda(f.id)
                          .catch(() => setErrorAbrir(`No se pudo abrir ${f.nombre}.`))
                      }}
                    >
                      Abrir
                    </button>
                  </>
                )}
                {f?.version &&
                  !soloAndroid &&
                  !trabajando &&
                  !instalada &&
                  !enEstaPC &&
                  app.estado !== 'mas-nueva' && (
                    <button
                      type="button"
                      className="boton principal"
                      data-foco-instalar
                      onClick={instalarEsta}
                    >
                      <Icono nombre="bajar" />
                      Instalar
                    </button>
                  )}
                {f && (
                  <Menu
                    boton={<Icono nombre="puntos" />}
                    titulo="Más"
                    clase="mas-app"
                    claseBoton="boton solo-icono"
                  >
                    {(cerrar) => (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            cerrar()
                            setError(null)
                            window.iridium
                              .verDondeSePublica(f.id)
                              .catch(() => setError('No se pudo abrir el navegador.'))
                          }}
                        >
                          <Icono nombre="abrir" />
                          Ver dónde se publica
                        </button>
                        {f.puedeSacar && (
                          <button
                            type="button"
                            onClick={() => {
                              cerrar()
                              setError(null)
                              window.iridium
                                .proyectoDeAppTienda(f.id)
                                .then((ruta) => {
                                  if (ruta) ponerAlDia(ruta)
                                  else setError(`No se encontró en esta PC el proyecto de ${f.nombre}.`)
                                })
                                .catch(() =>
                                  setError(`No se encontró en esta PC el proyecto de ${f.nombre}.`),
                                )
                            }}
                          >
                            <Icono nombre="reintentar" />
                            Poner al día
                          </button>
                        )}
                        {f.puedeSacar && (
                          <button
                            type="button"
                            onClick={() => {
                              cerrar()
                              setSacando(true)
                            }}
                          >
                            <Icono nombre="eliminar" />
                            Sacar de la tienda
                          </button>
                        )}
                      </>
                    )}
                  </Menu>
                )}
              </div>
            }
            avisos={
              <>
                {/* La app de Iridium del celular, sin un celular emparejado: se baja de esta PC con un QR (T-282). */}
                {f?.deIridium && !hayCelular && <BajarLaApp />}
                {(error ?? errorAbrir) && (
                  <p className="senal rojo" role="alert">
                    {error ?? errorAbrir}
                  </p>
                )}
                {paso?.estado === 'error' && (
                  <div className="recuadro error" role="alert">
                    <Icono nombre="error" />
                    <div className="cuerpo-recuadro">
                      <strong>{paso.motivo}</strong>
                      {!actualizar && (
                        <div className="acciones-recuadro">
                          <button type="button" className="boton secundario chico" onClick={instalarEsta}>
                            <Icono nombre="reintentar" />
                            Reintentar
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {ficha?.tipo === 'error' && (
                  <div className="recuadro aviso" role="alert">
                    <Icono nombre="espera" />
                    <div className="cuerpo-recuadro">
                      <strong>No se pudo abrir la ficha de {app.nombre}</strong>
                      <span>{ficha.motivo}</span>
                      <div className="acciones-recuadro">
                        <button type="button" className="boton secundario chico" onClick={releer}>
                          <Icono nombre="reintentar" />
                          Reintentar
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {f && !f.version && (
                  <div className="recuadro aviso" role="note">
                    <Icono nombre="espera" />
                    <div className="cuerpo-recuadro">
                      <strong>No se encontró la última versión de {f.nombre}</strong>
                      {f.motivoVersion && <span>{f.motivoVersion}</span>}
                      <div className="acciones-recuadro">
                        <button type="button" className="boton secundario chico" onClick={releer}>
                          <Icono nombre="reintentar" />
                          Reintentar
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            }
            tira={
              f &&
              f.capturas.length > 0 && (
                <div className="tira-capturas" ref={tira}>
                  {f.capturas.map((c, i) => (
                    <Captura
                      key={c}
                      id={f.id}
                      archivo={c}
                      n={i + 1}
                      de={f.capturas.length}
                      nombre={f.nombre}
                      ampliar={() => setAmpliada(i)}
                    />
                  ))}
                </div>
              )
            }
            cambios={f?.cambios ?? ''}
            avisoFirma={!!f && !soloAndroid}
          />
        </div>
      </div>
      {f && ampliada !== null && (
        <CapturaGrande
          id={f.id}
          capturas={f.capturas}
          inicial={ampliada}
          nombre={f.nombre}
          cerrar={cerrarAmpliada}
        />
      )}
      {f && sacando && (
        <CuadroSacar
          id={f.id}
          nombre={f.nombre}
          cerrar={() => setSacando(false)}
          listo={() => {
            setSacando(false)
            sacada()
          }}
        />
      )}
    </section>
  )
}

export function Tienda() {
  const [lectura, setLectura] = useState<LecturaTienda | null>(null)
  const [android, setAndroid] = useState<AppAndroidTienda[]>([])
  const [abierta, setAbierta] = useState<AppTienda | null>(null)
  // La app que se acaba de cerrar: su fila recibe el foco al volver.
  const [desde, setDesde] = useState<string | null>(null)
  const leer = useCallback(() => {
    setLectura(null)
    window.iridium
      .appsAndroidTienda()
      .then(setAndroid)
      .catch(() => setAndroid([]))
    window.iridium
      .tienda()
      .then((l) => {
        // La lista recién leída ya sabe cuáles están instaladas y cuáles tienen una versión nueva.
        if (l.tipo === 'ok') usarInstalar.getState().olvidarTerminadas()
        // Y las imágenes se piden otra vez: el dueño pudo cambiarlas (el proceso principal sabe cuáles bajar).
        imagenes.clear()
        setLectura(l)
      })
      .catch((e: unknown) =>
        setLectura({ tipo: 'error', motivo: e instanceof Error ? e.message : String(e) }),
      )
  }, [])
  useEffect(leer, [leer])
  // Su guía (T-311) señala la lista: con una ficha abierta, se vuelve a ella.
  const enGuia = usarDemo((s) => s.guia?.id === 'tienda')
  useEffect(() => {
    if (enGuia) setAbierta(null)
  }, [enGuia])
  if (abierta)
    return (
      <Ficha
        app={abierta}
        volver={() => {
          setDesde(abierta.id)
          setAbierta(null)
        }}
        sacada={() => {
          setAbierta(null)
          leer()
        }}
      />
    )
  return <Lista lectura={lectura} android={android} reintentar={leer} abrir={setAbierta} desde={desde} />
}
