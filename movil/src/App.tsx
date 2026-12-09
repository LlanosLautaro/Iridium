// La app del celular (frente Android, AN-I1 y AN-I2): sin emparejar, Emparejar; después, tres pestañas (Proyectos,
// Bandeja e Ideas) y lo que se abre encima de ellas (un proyecto, una pregunta, Anotar), que Atrás cierra. Lo último
// visto se muestra enseguida y se pide lo nuevo a la PC; abierta, escucha lo que cambia. Lo que se manda (respuestas e
// ideas) pasa por la cola En espera y sale cuando la PC responde. Si la PC dice que este celular ya no está emparejado
// (lo quitaron en Ajustes › Celular), vuelve a Emparejar. Cada vez que pide lo nuevo, pregunta también si la PC tiene
// una versión más nueva de la app (AN-I4): entonces Proyectos la ofrece. Lo que falla (que no sea que la PC no está)
// se le cuenta a la PC (T-226, `errores.ts`).
import type {
  BandejaCelular,
  BorradorCelular,
  IdeasCelular,
  PreguntaCelular,
  PreguntaEntera,
  ProyectoAbierto,
  ProyectoCelular,
  ProyectosCelular,
} from '@iridium/src/compartido/celular'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Actualizar, bajar, hayNueva } from './actualizar'
import {
  escucharCambios,
  NoEmparejado,
  nuevoIdPedido,
  pedirApp,
  pedirBandeja,
  pedirIdeas,
  pedirPregunta,
  pedirProyecto,
  pedirProyectos,
  SinPc,
  type Vinculo,
} from './cliente'
import { agregarACola, descartar, type EnEspera, enviarCola, leerCola } from './cola'
import { contarError, mandarErrores, usarVersion, usarVinculo } from './errores'
import { unaALaVez } from './escucha'
import type { FotoLista } from './fotos'
import {
  guardarBorrador,
  guardarUltimoLugar,
  guardarVinculo,
  guardarVisto,
  leerUltimoLugar,
  leerVinculo,
  leerVisto,
  olvidarVinculo,
} from './guardado'
import { Abajo, type Pestana } from './pantallas/Abajo'
import { Anotar } from './pantallas/Anotar'
import { AppNueva, type EstadoActualizacion } from './pantallas/AppNueva'
import { Bandeja } from './pantallas/Bandeja'
import { Emparejar } from './pantallas/Emparejar'
import { Ideas, lugares, SUELTAS } from './pantallas/Ideas'
import { Pregunta } from './pantallas/Pregunta'
import { Proyecto } from './pantallas/Proyecto'
import { Proyectos } from './pantallas/Proyectos'

type Estado = { tipo: 'arrancando' } | { tipo: 'emparejar' } | { tipo: 'emparejado'; vinculo: Vinculo }

/** Lo que se abre encima de las pestañas; Atrás cierra la de arriba. */
type Capa =
  | { tipo: 'proyecto'; fila: ProyectoCelular; datos: ProyectoAbierto | null }
  | { tipo: 'pregunta'; q: PreguntaEntera }
  | { tipo: 'anotar'; lugar: string }

/** El título de una idea, como lo arma la PC: la primera línea escrita. */
const tituloDe = (texto: string) => texto.trim().split('\n')[0]?.trim() || 'Imagen pegada'

export function App() {
  const [estado, setEstado] = useState<Estado>({ tipo: 'arrancando' })
  const [pestana, setPestana] = useState<Pestana>('proyectos')
  const [capas, setCapas] = useState<Capa[]>([])
  const [proyectos, setProyectos] = useState<ProyectoCelular[] | null>(null)
  const [bandeja, setBandeja] = useState<PreguntaEntera[] | null>(null)
  const [cola, setCola] = useState<EnEspera[]>([])
  const [filtroBandeja, setFiltroBandeja] = useState<string | null>(null)
  const [lugarIdeas, setLugarIdeas] = useState<string | null>(null)
  /** El último lugar usado al abrir la app: va primero entre los de Ideas (no se reordenan al tocarlos). */
  const [primero, setPrimero] = useState<string | null>(null)
  const [ideas, setIdeas] = useState<Record<string, IdeasCelular>>({})
  /** La hora de lo que se ve si la PC no responde (0 si no hay nada visto); null si respondió. */
  const [sinPc, setSinPc] = useState<number | null>(null)
  const [cargando, setCargando] = useState(false)
  const [act, setAct] = useState<EstadoActualizacion>({ tipo: 'nada' })
  const actAhora = useRef(act)
  actAhora.current = act
  const vinculo = estado.tipo === 'emparejado' ? estado.vinculo : null
  usarVinculo(vinculo)
  const arriba = capas[capas.length - 1] ?? null
  const ahora = useRef({ capas, pestana, lugarIdeas })
  ahora.current = { capas, pestana, lugarIdeas }

  useEffect(() => {
    void leerVinculo().then((v) => setEstado(v ? { tipo: 'emparejado', vinculo: v } : { tipo: 'emparejar' }))
    void leerCola().then(setCola)
    void Actualizar.version()
      .then((v) => usarVersion(v.version))
      .catch(() => {})
    void leerUltimoLugar().then((l) => {
      setPrimero(l)
      if (l) setLugarIdeas((x) => x ?? l)
    })
  }, [])

  const quitado = useCallback(async () => {
    await olvidarVinculo()
    setProyectos(null)
    setBandeja(null)
    setIdeas({})
    setCola([])
    setCapas([])
    setSinPc(null)
    setEstado({ tipo: 'emparejar' })
  }, [])

  /** Si la PC tiene una versión más nueva de la app (AN-I4). Lo que ya se está bajando o instalando no se pisa. */
  const comprobarApp = useCallback(async (v: Vinculo) => {
    const [{ app }, instalada] = await Promise.all([pedirApp(v), Actualizar.version()])
    if (!hayNueva(instalada.codigo, app)) {
      setAct({ tipo: 'nada' })
      // Ya está al día: lo bajado para la versión anterior sobra.
      void Actualizar.limpiar().catch(() => {})
      return
    }
    setAct((a) =>
      a.tipo !== 'nada' && a.app.sha256 === app.sha256
        ? a
        : { tipo: 'hay', app, instalada: instalada.version },
    )
  }, [])

  /** Las ideas de un lugar: lo último visto enseguida y lo nuevo de la PC. */
  const traerIdeas = useCallback(async (v: Vinculo, lugar: string) => {
    const visto = await leerVisto<IdeasCelular>(`ideas:${lugar}`)
    if (visto) setIdeas((x) => (x[lugar] ? x : { ...x, [lugar]: visto.datos }))
    const r = await pedirIdeas(v, lugar)
    setIdeas((x) => ({ ...x, [lugar]: r.datos }))
    void guardarVisto(`ideas:${lugar}`, r.datos)
  }, [])

  /** Manda lo que espera y pide a la PC lo que se ve: la lista, la Bandeja y lo que está abierto. */
  const actualizarYa = useCallback(
    async (v: Vinculo) => {
      setCargando(true)
      try {
        const enviada = await enviarCola(v)
        setCola(await leerCola())
        if (enviada.tipo === 'sin-pc') throw new SinPc()
        const r = await pedirProyectos(v)
        setProyectos(r.datos.proyectos)
        setSinPc(null)
        void mandarErrores(r.vinculo)
        void guardarVisto<ProyectosCelular>('proyectos', r.datos)
        if (r.vinculo !== v) {
          await guardarVinculo(r.vinculo)
          setEstado({ tipo: 'emparejado', vinculo: r.vinculo })
        }
        await comprobarApp(r.vinculo).catch((e: unknown) => {
          if (!(e instanceof SinPc) && !(e instanceof NoEmparejado))
            void contarError('ver si hay versión nueva', e)
        })
        const b = await pedirBandeja(r.vinculo)
        setBandeja(b.datos.preguntas)
        void guardarVisto<BandejaCelular>('bandeja', b.datos)
        const { capas, pestana, lugarIdeas } = ahora.current
        for (const c of capas)
          if (c.tipo === 'proyecto') {
            const id = c.fila.id
            const p = await pedirProyecto(r.vinculo, id)
            setCapas((cs) =>
              cs.map((x) =>
                x.tipo === 'proyecto' && x.fila.id === id
                  ? { ...x, fila: p.datos.proyecto, datos: p.datos }
                  : x,
              ),
            )
            void guardarVisto(`proyecto:${id}`, p.datos)
          }
        if (pestana === 'ideas' && lugarIdeas) await traerIdeas(r.vinculo, lugarIdeas)
      } catch (e) {
        if (e instanceof NoEmparejado) await quitado()
        else {
          if (!(e instanceof SinPc)) void contarError('traer lo nuevo de la PC', e)
          const visto = await leerVisto<ProyectosCelular>('proyectos')
          setSinPc(visto?.hora ?? 0)
        }
      } finally {
        setCargando(false)
      }
    },
    [quitado, traerIdeas, comprobarApp],
  )
  // De a uno: un aviso que llega mientras se pide todo vuelve a pedir al terminar, y una respuesta vieja no tapa a la
  // nueva (Q-470, el «Trabajando» que se quedaba).
  const actualizar = useMemo(() => unaALaVez(actualizarYa), [actualizarYa])

  // Al emparejar o abrir la app: lo último visto enseguida, lo nuevo de la PC y, mientras esté abierta, sus cambios.
  const ultimoVinculo = useRef(vinculo)
  ultimoVinculo.current = vinculo
  const clave = vinculo?.clave ?? null
  useEffect(() => {
    const vinculo = ultimoVinculo.current
    if (!clave || !vinculo) return
    let vivo = true
    void leerVisto<ProyectosCelular>('proyectos').then((v) => {
      if (vivo && v) setProyectos((p) => p ?? v.datos.proyectos)
    })
    void leerVisto<BandejaCelular>('bandeja').then((v) => {
      if (vivo && v) setBandeja((b) => b ?? v.datos.preguntas)
    })
    void actualizar(vinculo)
    const dejar = escucharCambios(
      vinculo,
      () => void actualizar(vinculo),
      () => void quitado(),
      // Volvió a conectar después de un corte: lo que cambió en el medio se perdió.
      () => void actualizar(vinculo),
    )
    // Al volver a la app (el celular la tenía en segundo plano), se manda lo que espera y se pide lo nuevo.
    const alVolver = () => document.visibilityState === 'visible' && void actualizar(vinculo)
    document.addEventListener('visibilitychange', alVolver)
    return () => {
      vivo = false
      dejar()
      document.removeEventListener('visibilitychange', alVolver)
    }
    // Solo al cambiar la clave: un cambio de dirección no vuelve a abrir la escucha.
  }, [clave, actualizar, quitado])

  // El lugar de Ideas: el último usado o el primer proyecto; sus ideas, al abrir la pestaña o cambiar de lugar.
  const opciones = lugares(proyectos ?? [], primero)
  const lugar = lugarIdeas ?? opciones[0]?.id ?? null
  // biome-ignore lint/correctness/useExhaustiveDependencies: `clave` vuelve a pedirlas al emparejar de nuevo.
  useEffect(() => {
    const v = ultimoVinculo.current
    if (pestana !== 'ideas' || !lugar || !v) return
    traerIdeas(v, lugar).catch((e: unknown) => {
      if (e instanceof NoEmparejado) void quitado()
      else {
        if (!(e instanceof SinPc)) void contarError('traer las ideas', e)
        setSinPc((s) => s ?? 0)
      }
    })
  }, [pestana, lugar, clave, traerIdeas, quitado])

  // El botón Atrás de Android: cada capa suma un paso a la historia, y Atrás cierra la de arriba.
  useEffect(() => {
    const atras = () => setCapas((cs) => cs.slice(0, -1))
    window.addEventListener('popstate', atras)
    return () => window.removeEventListener('popstate', atras)
  }, [])
  const abrirCapa = (c: Capa) => {
    history.pushState({ capa: c.tipo }, '')
    setCapas((cs) => [...cs, c])
  }
  const volver = () => history.back()

  const abrirProyecto = async (fila: ProyectoCelular) => {
    if (!vinculo) return
    const visto = await leerVisto<ProyectoAbierto>(`proyecto:${fila.id}`)
    abrirCapa({ tipo: 'proyecto', fila, datos: visto?.datos ?? null })
    setCargando(true)
    try {
      const p = await pedirProyecto(vinculo, fila.id)
      setCapas((cs) =>
        cs.map((x) =>
          x.tipo === 'proyecto' && x.fila.id === fila.id
            ? { ...x, fila: p.datos.proyecto, datos: p.datos }
            : x,
        ),
      )
      setSinPc(null)
      void guardarVisto(`proyecto:${fila.id}`, p.datos)
    } catch (e) {
      if (e instanceof NoEmparejado) await quitado()
      else {
        if (!(e instanceof SinPc)) void contarError('abrir un proyecto', e)
        setSinPc(visto?.hora ?? 0)
      }
    } finally {
      setCargando(false)
    }
  }

  const abrirPregunta = async (proyectoId: string, q: PreguntaCelular) => {
    const entera = bandeja?.find((x) => x.proyecto.id === proyectoId && x.codigo === q.codigo)
    if (entera) return abrirCapa({ tipo: 'pregunta', q: entera })
    if (!vinculo) return
    try {
      abrirCapa({ tipo: 'pregunta', q: (await pedirPregunta(vinculo, proyectoId, q.codigo)).datos })
    } catch (e) {
      if (e instanceof NoEmparejado) await quitado()
      else {
        if (!(e instanceof SinPc)) void contarError('abrir una pregunta', e)
        setSinPc((s) => s ?? 0)
      }
    }
  }

  const responder = async (q: PreguntaEntera, b: BorradorCelular, provisional: boolean) => {
    const id = nuevoIdPedido()
    await agregarACola({
      id,
      cuando: Date.now(),
      tipo: 'respuesta',
      proyecto: q.proyecto,
      codigo: q.codigo,
      pregunta: q.pregunta,
      tipoPregunta: q.tipo,
      pedido: { pedido: id, huella: q.huella, borrador: b, ...(provisional ? { provisional: true } : {}) },
    })
    await guardarBorrador(`${q.proyecto.id}:${q.codigo}`, null)
    setCola(await leerCola())
    volver()
    if (vinculo) void actualizar(vinculo)
  }

  const anotar = async (donde: string, texto: string, fotos: FotoLista[]) => {
    const id = nuevoIdPedido()
    const p = donde === SUELTAS ? null : (proyectos?.find((x) => x.id === donde) ?? null)
    await agregarACola({
      id,
      cuando: Date.now(),
      tipo: 'idea',
      proyecto: p && { id: p.id, nombre: p.nombre },
      titulo: tituloDe(texto),
      pedido: {
        pedido: id,
        proyecto: p?.id ?? null,
        texto,
        fotos: fotos.map(({ mime, base64 }) => ({ mime, base64 })),
      },
    })
    void guardarUltimoLugar(donde)
    setLugarIdeas(donde)
    setCola(await leerCola())
    volver()
    if (vinculo) void actualizar(vinculo)
  }

  /** Abre el instalador de Android con lo bajado; la primera vez, el permiso de instalar apps. */
  const instalarApp = async () => {
    const a = actAhora.current
    if (a.tipo === 'nada') return
    const datos = { app: a.app, instalada: a.instalada }
    const r = await Actualizar.instalar().catch((e: unknown) => {
      void contarError('instalar la versión', e)
      return { tipo: 'sin-archivo' as const }
    })
    if (r.tipo === 'permiso') setAct({ tipo: 'permiso', ...datos })
    else if (r.tipo === 'sin-archivo') setAct({ tipo: 'hay', ...datos })
    else setAct({ tipo: 'lista', ...datos })
  }

  /** Baja la versión nueva de la PC y, si llegó bien, abre el instalador. */
  const actualizarApp = async () => {
    const a = actAhora.current
    if (a.tipo === 'nada' || a.tipo === 'bajando' || !vinculo) return
    setAct({ tipo: 'bajando', app: a.app, instalada: a.instalada, porcentaje: 0 })
    // Se pregunta de nuevo qué tiene la PC: si la armó otra vez (un reintento), se baja la de ahora.
    const enLaPc = await pedirApp(vinculo).catch(() => ({ app: a.app }))
    const instalada = await Actualizar.version()
    if (!hayNueva(instalada.codigo, enLaPc.app)) return setAct({ tipo: 'nada' })
    const datos = { app: enLaPc.app, instalada: a.instalada }
    setAct({ tipo: 'bajando', ...datos, porcentaje: 0 })
    const fallo = await bajar(vinculo, enLaPc.app, (porcentaje) =>
      setAct((x) => (x.tipo === 'bajando' ? { ...x, porcentaje } : x)),
    )
    if (fallo?.motivo === 'no-emparejado') return void quitado()
    if (fallo) {
      void contarError(
        'bajar la versión',
        `No se pudo bajar la ${enLaPc.app.version} (${fallo.motivo})`,
        fallo.detalle,
      )
      return setAct({ tipo: 'error', ...datos, ...fallo })
    }
    actAhora.current = { tipo: 'lista', ...datos }
    setAct(actAhora.current)
    await instalarApp()
  }

  // Al volver del permiso de Android, la instalación sigue sola.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `instalarApp` lee el estado del momento.
  useEffect(() => {
    const alVolver = () => {
      if (document.visibilityState === 'visible' && actAhora.current.tipo === 'permiso') void instalarApp()
    }
    document.addEventListener('visibilitychange', alVolver)
    return () => document.removeEventListener('visibilitychange', alVolver)
  }, [])

  const sacar = async (id: string) => {
    await descartar(id)
    setCola(await leerCola())
  }

  if (estado.tipo === 'arrancando') return null
  if (estado.tipo === 'emparejar')
    return (
      <Emparejar
        alEmparejar={(v) => {
          void guardarVinculo(v).then(() => setEstado({ tipo: 'emparejado', vinculo: v }))
        }}
      />
    )

  const reintentar = () => vinculo && void actualizar(vinculo)
  const enCola = (proyectoId: string, codigo: string) =>
    cola.some(
      (e) => e.tipo === 'respuesta' && e.proyecto.id === proyectoId && e.codigo === codigo && !e.problema,
    )

  if (arriba?.tipo === 'pregunta')
    return (
      <Pregunta
        q={arriba.q}
        enEspera={enCola(arriba.q.proyecto.id, arriba.q.codigo)}
        sinPc={sinPc}
        cargando={cargando}
        alVolver={volver}
        alReintentar={reintentar}
        alEnviar={(b, provisional) => void responder(arriba.q, b, provisional)}
      />
    )
  if (arriba?.tipo === 'anotar')
    return (
      <Anotar
        opciones={lugares(proyectos ?? [], arriba.lugar)}
        inicial={arriba.lugar}
        alCerrar={volver}
        alGuardar={(l, t, f) => void anotar(l, t, f)}
      />
    )
  if (arriba?.tipo === 'proyecto')
    return (
      <Proyecto
        fila={arriba.fila}
        abierto={arriba.datos}
        sinPc={sinPc}
        cargando={cargando}
        alVolver={volver}
        alReintentar={reintentar}
        alAbrirPregunta={(q) => void abrirPregunta(arriba.fila.id, q)}
        alAnotar={() => abrirCapa({ tipo: 'anotar', lugar: arriba.fila.id })}
        esperando={(codigo) => enCola(arriba.fila.id, codigo)}
      />
    )

  const frenan = (bandeja ?? []).filter(
    (q) => q.frena && q.estado !== 'respondida' && !enCola(q.proyecto.id, q.codigo),
  ).length
  return (
    <div className="con-pestanas">
      {pestana === 'proyectos' && (
        <Proyectos
          proyectos={proyectos}
          sinPc={sinPc}
          cargando={cargando}
          alAbrir={(p) => void abrirProyecto(p)}
          alReintentar={reintentar}
          arriba={
            <AppNueva
              estado={act}
              alActualizar={() => void actualizarApp()}
              alInstalar={() => void instalarApp()}
            />
          }
        />
      )}
      {pestana === 'bandeja' && (
        <Bandeja
          preguntas={bandeja}
          cola={cola}
          filtro={filtroBandeja}
          sinPc={sinPc}
          cargando={cargando}
          alFiltrar={setFiltroBandeja}
          alAbrir={(q) => abrirCapa({ tipo: 'pregunta', q })}
          alReintentar={reintentar}
          alDescartar={(id) => void sacar(id)}
        />
      )}
      {pestana === 'ideas' && (
        <Ideas
          opciones={opciones}
          lugar={lugar}
          ideas={lugar ? (ideas[lugar] ?? null) : null}
          cola={cola}
          sinPc={sinPc}
          cargando={cargando}
          alElegir={(l) => {
            setLugarIdeas(l)
            void guardarUltimoLugar(l)
          }}
          alAnotar={() => lugar && abrirCapa({ tipo: 'anotar', lugar })}
          alReintentar={reintentar}
          alDescartar={(id) => void sacar(id)}
        />
      )}
      <Abajo elegida={pestana} frenan={frenan} alElegir={setPestana} />
    </div>
  )
}
