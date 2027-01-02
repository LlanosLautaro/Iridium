// La app del celular (frente Android, AN-I1 y AN-I2): sin emparejar, Emparejar; después, tres pestañas (Proyectos,
// Bandeja e Ideas) y lo que se abre encima de ellas (un proyecto, una pregunta, Anotar), que Atrás cierra. Lo último
// visto se muestra enseguida y se pide lo nuevo a la PC; abierta, escucha lo que cambia. Lo que se manda (respuestas e
// ideas) pasa por la cola En espera y sale cuando la PC responde. Si la PC dice que este celular ya no está emparejado
// (lo quitaron en Ajustes › Celular), vuelve a Emparejar. Cada vez que pide lo nuevo, pregunta también si la PC tiene
// una versión más nueva de la app (AN-I4): entonces Proyectos la ofrece. Lo que falla (que no sea que la PC no está)
// se le cuenta a la PC (T-226, `errores.ts`). Apps (T-236) lista las apps de Android de tus proyectos con Instalar,
// Actualizar o Abrir; se baja e instala como la app misma, y al volver del instalador se mira qué quedó instalado.
// Un proyecto abierto cambia la barra de abajo por la suya (T-274, D-355): Pendientes, Chat, Ideas y Diseño.
// Los avisos (AN-I3, D-360): Proyectos los ofrece hasta activarlos o decir «Ahora no»; activados, la app le dice al
// servicio de Android con quién hablar cada vez que cambia el vínculo, y un aviso tocado abre su pregunta, su proyecto
// o Apps. Lo que comparte otra app (AN-I17) abre Enviar a… con eso, encima de lo que haya.

import { comoIdea, leerAnotado } from '@iridium/src/compartido/anotado'
import type {
  AnteriorCelular,
  AppDeProyecto,
  AppsCelular,
  BandejaCelular,
  BorradorCelular,
  ConversacionCelular,
  DisenoCelular,
  FotoCelular,
  FrenteEnParalelo,
  FrentesCelular,
  IdeaCelular,
  IdeaEntera,
  IdeasCelular,
  LeidaCelular,
  MaquetaCelular,
  PedidoAvance,
  PedidoConversacion,
  PedidoDecidirIdea,
  PreguntaCelular,
  PreguntaEntera,
  ProyectoAbierto,
  ProyectoCelular,
  ProyectosCelular,
} from '@iridium/src/compartido/celular'
import { HITOS } from '@iridium/src/compartido/frentes'
import type { AjusteIa } from '@iridium/src/compartido/puente'
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Actualizar, bajar, hayNueva } from './actualizar'
import { archivoDeApp, caminoDeApp, type Instalada, queHacer } from './apps'
import { type AbreAviso, Avisos, conQuien, type EstadoAvisos } from './avisos'
import {
  enviarAvance,
  enviarConversacion,
  escucharCambios,
  NoEmparejado,
  nuevoIdPedido,
  pedirAnteriores,
  pedirApp,
  pedirApps,
  pedirBandeja,
  pedirConversacion,
  pedirDiseno,
  pedirFrentes,
  pedirIdea,
  pedirIdeas,
  pedirImagenDelChat,
  pedirImagenMaqueta,
  pedirLeida,
  pedirPregunta,
  pedirProyecto,
  pedirProyectos,
  Rechazado,
  SinPc,
  type Vinculo,
} from './cliente'
import {
  agregarACola,
  type DecisionEnEspera,
  descartar,
  type EnEspera,
  enviarCola,
  type IdeaDecidida,
  leerCola,
} from './cola'
import { type Destino, ENLACES, proyectosParaEnviar, SUELTAS } from './compartido'
import { Compartir, type ParaEnviar, paraEnviar } from './compartir'
import { contarError, mandarErrores, usarVersion, usarVinculo } from './errores'
import { unaALaVez } from './escucha'
import type { FotoLista } from './fotos'
import {
  guardarAvisosNo,
  guardarBorrador,
  guardarReciente,
  guardarUltimoLugar,
  guardarVinculo,
  guardarVisto,
  leerAvisosNo,
  leerBorrador,
  leerRecientes,
  leerUltimoLugar,
  leerVinculo,
  leerVisto,
  olvidarVinculo,
} from './guardado'
import { decisionesDe, sumarDecision } from './idea-abierta'
import { Abajo, AbajoProyecto, type Pestana, type SeccionProyecto } from './pantallas/Abajo'
import { Anotar, type BorradorAnotar } from './pantallas/Anotar'
import { Anteriores, Leida } from './pantallas/Anteriores'
import { AppNueva, type EstadoActualizacion } from './pantallas/AppNueva'
import { Apps, type ProgresoApp } from './pantallas/Apps'
import { DiasAnteriores } from './pantallas/AvanceSolo'
import { OfrecerAvisos, PieAvisos } from './pantallas/Avisos'
import { Bandeja } from './pantallas/Bandeja'
import type { HojaChat } from './pantallas/ControlesChat'
import { Conversacion, type ImagenesDelChat } from './pantallas/Conversacion'
import { Diseno, type ImagenMaqueta, Maqueta, Visor } from './pantallas/Diseno'
import { Emparejar } from './pantallas/Emparejar'
import { type BorradorEnviar, Enviado, EnviarA, type Envio, type EstadoEnvio } from './pantallas/EnviarA'
import { olvidarFotos, olvidarMandadas, recordarFotos } from './pantallas/Fotos'
import { CaminoFrente, Frentes, olvidarLugar } from './pantallas/Frentes'
import { type AccionDeIdea, IdeaAbierta } from './pantallas/IdeaAbierta'
import { Ideas, lugares } from './pantallas/Ideas'
import { paraAbrir } from './pantallas/Lugar'
import { Pregunta } from './pantallas/Pregunta'
import { Proyecto, preguntasQueFrenan } from './pantallas/Proyecto'
import { Proyectos } from './pantallas/Proyectos'

type Estado = { tipo: 'arrancando' } | { tipo: 'emparejar' } | { tipo: 'emparejado'; vinculo: Vinculo }

/** Lo que se abre encima de las pestañas; Atrás cierra la de arriba. */
type Capa =
  /**
   * Un proyecto, con su barra de abajo (T-274): la sección que se ve, su conversación (T-267) y sus maquetas; `vieja`,
   * la Iridium de la PC todavía no las ofrece.
   */
  | {
      tipo: 'proyecto'
      fila: ProyectoCelular
      datos: ProyectoAbierto | null
      seccion: SeccionProyecto
      conv: ConversacionCelular | null | 'vieja'
      diseno: DisenoCelular | null | 'vieja'
    }
  /** El chat general (T-320): la conversación que en la PC está al lado de la grilla; `vieja`, la PC ya no lo ofrece. */
  | { tipo: 'general'; fila: ProyectoCelular; conv: ConversacionCelular | null | 'vieja' }
  | { tipo: 'pregunta'; q: PreguntaEntera }
  /** Lo que avanzó solo los días anteriores en el proyecto de abajo (T-320). */
  | { tipo: 'dias' }
  /** Los frentes del proyecto (T-320); `vieja`, la PC ya no los da. */
  | { tipo: 'frentes'; fila: ProyectoCelular; datos: FrentesCelular | null | 'vieja' }
  /** Un frente de la lista de abajo, con su camino. */
  | { tipo: 'camino'; clave: string; nombre: string }
  /** Una maqueta que cita la pregunta de abajo, entera (T-320). */
  | { tipo: 'citada'; archivo: string }
  /** Anotar una idea; `id`, su borrador: otra app puede compartir algo con uno ya abierto (AN-I17). */
  | { tipo: 'anotar'; id: string }
  /** Elegir a dónde va lo que compartió otra app (T-479); `id`, su borrador. */
  | { tipo: 'enviar'; id: string }
  /** A dónde fue, si había algo abierto debajo; sin nada, `enviado` lo muestra sin sumar un Atrás. */
  | { tipo: 'enviado'; envio: Envio }
  /** Las ideas o los enlaces sin proyecto, para ver lo recién enviado. */
  | { tipo: 'generales'; cual: string }
  /** Una idea entera (T-320): su renglón de la lista, para el título mientras llega; `no-esta`, la PC ya no la tiene. */
  | {
      tipo: 'idea'
      lugar: string
      nombre: string
      fila: IdeaCelular
      datos: IdeaEntera | null | 'no-esta'
    }
  /** Una maqueta del proyecto abierta para mirarla (T-274), la de ahora o una versión; la barra sigue en Diseño. */
  | {
      tipo: 'maqueta'
      fila: ProyectoCelular
      maqueta: MaquetaCelular
      seccion: string
      version: string | null
    }
  /** El reloj de la conversación (T-267): las anteriores del proyecto; `vieja`, la PC todavía no las da. */
  | {
      tipo: 'anteriores'
      fila: ProyectoCelular
      lista: AnteriorCelular[] | null | 'vieja'
      /** Los que trabajan en una copia en paralelo (T-320). */
      frentes: FrenteEnParalelo[]
    }
  /** La conversación en vivo de un frente en paralelo (T-320); `vieja`, ya no trabaja aparte. */
  | {
      tipo: 'frente'
      fila: ProyectoCelular
      frente: { clave: string; nombre: string }
      conv: ConversacionCelular | null | 'vieja'
    }
  /** El modelo o el uso, en una hoja sobre el chat de abajo (T-320): se sigue viendo y Atrás la cierra. */
  | { tipo: 'hoja'; cual: HojaChat }
  /** Una imagen o una maqueta que nombra la IA, entera sobre el chat de abajo (T-322); `clave`, su conversación. */
  | { tipo: 'mirar'; clave: string; ruta: string; version: string }
  /** Una de las anteriores, para leerla; `no-esta`, la PC ya no la tiene. */
  | {
      tipo: 'leida'
      fila: ProyectoCelular
      anterior: AnteriorCelular
      datos: LeidaCelular | null | 'no-esta'
    }

/** Una conversación en la app: la del proyecto (su id) o la de un frente en paralelo (`id/clave`, T-320). */
const claveConv = (id: string, frente: string | null) => (frente === null ? id : `${id}/${frente}`)
const deClaveConv = (clave: string) => {
  const i = clave.indexOf('/')
  return i < 0 ? { id: clave, frente: null } : { id: clave.slice(0, i), frente: clave.slice(i + 1) }
}

/** Cada cuánto se pide la conversación abierta: seguido mientras la IA trabaja, menos sin la PC. */
const RITMO_TRABAJANDO_MS = 2000
const RITMO_QUIETA_MS = 6000
const RITMO_SIN_PC_MS = 15_000
/** Cada cuánto se vuelven a pedir los frentes a la vista: la PC no avisa cada cambio de sus documentos. */
const RITMO_FRENTES_MS = 15_000

/** El título de una idea, como lo arma la PC: la primera línea escrita. */
const tituloDe = (texto: string) => texto.trim().split('\n')[0]?.trim() || 'Imagen pegada'

/** Una fila de la última vez, hasta que la PC conteste: no se sabe si algo de eso sigue trabajando (T-351). */
const sinLoQueTrabajaba = ({ espera: _, ...p }: ProyectoCelular): ProyectoCelular => ({
  ...p,
  trabajando: 0,
  avanza: null,
})

export function App() {
  const [estado, setEstado] = useState<Estado>({ tipo: 'arrancando' })
  const [pestana, setPestana] = useState<Pestana>('proyectos')
  const [capas, setCapas] = useState<Capa[]>([])
  const [proyectos, setProyectos] = useState<ProyectoCelular[] | null>(null)
  /** La fila del chat general (T-320); null si la PC no lo ofrece. */
  const [general, setGeneral] = useState<ProyectoCelular | null>(null)
  /** La PC ya contestó: lo último visto no pone una fila que ella no mandó. */
  const contesto = useRef(false)
  const [bandeja, setBandeja] = useState<PreguntaEntera[] | null>(null)
  /** La pregunta abierta, como la mandó la PC la última vez (T-338). */
  const [fresca, setFresca] = useState<PreguntaEntera | null>(null)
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
  /** La conversación abierta (T-267): algo se está mandando y lo que no salió. */
  /** Lo que pasó al tocar una pregunta desde un frente (T-320). */
  const [dichoFrente, setDichoFrente] = useState<string | null>(null)
  const [enviandoConv, setEnviandoConv] = useState(false)
  const [errorConv, setErrorConv] = useState<string | null>(null)
  /** El modelo recién elegido, a la vista mientras la PC lo pone (T-324); si no lo acepta, vuelve el de antes. */
  const [ajustePuesto, setAjustePuesto] = useState<{ id: string; ajuste: AjusteIa } | null>(null)
  /** Sube al empezar y al terminar cada envío: lo pedido antes o durante ya es viejo y no se pone encima. */
  const enviosConv = useRef(0)
  /** Sube con cada envío a la conversación: vuelve a pedirla enseguida, con el ritmo de lo que quedó. */
  const [vueltaConv, setVueltaConv] = useState(0)
  /** Las maquetas dibujadas por la PC (T-274), por `proyecto:tamaño:archivo`; se piden una vez por apertura. */
  const [imagenesMaq, setImagenesMaq] = useState<Record<string, ImagenMaqueta>>({})
  const pedidasMaq = useRef(new Set<string>())
  /** Lo que nombra la IA en el chat y ya se pidió (T-322), y lo que se mira entero. */
  const delChat = useRef(new Map<string, Promise<string | null>>())
  const [mirada, setMirada] = useState<{ k: string; imagen: string | null } | null>(null)
  const actAhora = useRef(act)
  actAhora.current = act
  /** Apps (T-236): las de tus proyectos (`vieja` si la PC no las ofrece), qué hay instalado y lo que se baja. */
  const [apps, setApps] = useState<AppDeProyecto[] | null | 'vieja'>(null)
  const [instaladas, setInstaladas] = useState<Record<string, Instalada>>({})
  const [progresoApps, setProgresoApps] = useState<Record<string, ProgresoApp>>({})
  /** Los avisos (AN-I3): cómo están en Android, si se dijo «Ahora no», si Android negó el permiso, y uno tocado. */
  const [avisos, setAvisos] = useState<EstadoAvisos | null>(null)
  const [avisosNo, setAvisosNo] = useState(false)
  const [avisosNegado, setAvisosNegado] = useState(false)
  const [avisosOcupado, setAvisosOcupado] = useState(false)
  const [tocado, setTocado] = useState<AbreAviso | null>(null)
  /** Lo que compartieron otras apps y todavía no se abrió, en orden (AN-I17). */
  const [compartidos, setCompartidos] = useState<ParaEnviar[]>([])
  /** Lo escrito en cada Anotar abierto. */
  const borradores = useRef(new Map<string, BorradorAnotar>())
  /** Lo de cada Enviar a… abierto, a dónde fue lo último y el código que le dio la PC a cada envío (T-479). */
  const porEnviar = useRef(new Map<string, BorradorEnviar>())
  const [enviado, setEnviado] = useState<Envio | null>(null)
  const [llegadas, setLlegadas] = useState<Record<string, string>>({})
  const appsAhora = useRef({ apps, progresoApps })
  appsAhora.current = { apps, progresoApps }
  const vinculo = estado.tipo === 'emparejado' ? estado.vinculo : null
  usarVinculo(vinculo)
  const encima = capas.at(-1) ?? null
  // Una hoja va sobre el chat de abajo, que se sigue viendo y poniendo al día (T-320).
  const hoja = encima?.tipo === 'hoja' ? encima.cual : null
  const mirando = encima?.tipo === 'mirar' ? encima : null
  const arriba = (hoja || mirando ? capas.at(-2) : encima) ?? null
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
    void leerAvisosNo().then(setAvisosNo)
    const mirarAvisos = () =>
      void Avisos.estado()
        .then(setAvisos)
        .catch(() => setAvisos(null))
    mirarAvisos()
    // Al volver (de Ajustes, o de otra app), el permiso o el servicio pueden haber cambiado.
    const alVolver = () => {
      if (document.visibilityState === 'visible') mirarAvisos()
      // Se fue a otra app: a dónde fue lo enviado ya se vio.
      else setEnviado(null)
    }
    document.addEventListener('visibilitychange', alVolver)
    // Un aviso tocado: lo que abre se atiende cuando haya con quién hablar.
    const escucha = Avisos.addListener('abrir', (a) => setTocado(a))
    const compartir = Compartir.addListener('recibido', (c) => setCompartidos((ya) => [...ya, paraEnviar(c)]))
    return () => {
      document.removeEventListener('visibilitychange', alVolver)
      void escucha.then((h) => h.remove())
      void compartir.then((h) => h.remove())
    }
  }, [])

  const quitado = useCallback(async () => {
    // Sin la PC emparejada, los avisos no tienen a quién escuchar.
    void Avisos.desactivar()
      .then(setAvisos)
      .catch(() => {})
    await olvidarVinculo()
    setProyectos(null)
    setGeneral(null)
    contesto.current = false
    setBandeja(null)
    setIdeas({})
    setCola([])
    setCapas([])
    setEnviado(null)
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

  /** Qué versión de cada app hay en el celular; lo bajado de una que ya quedó al día sobra. */
  const mirarInstaladas = useCallback(async (lista: AppDeProyecto[]) => {
    const leidas = await Promise.all(
      lista.map(async (a) => {
        const i = await Actualizar.instalada({ paquete: a.paquete }).catch(() => null)
        return [a.paquete, i ?? { codigo: null, version: null }] as const
      }),
    )
    const nuevas = Object.fromEntries(leidas)
    setInstaladas(nuevas)
    setProgresoApps((p) => {
      const queda = { ...p }
      for (const a of lista)
        if (queda[a.id]?.tipo === 'lista' && queHacer(a, nuevas[a.paquete]) === 'abrir') {
          delete queda[a.id]
          void Actualizar.limpiar({ archivo: archivoDeApp(a) }).catch(() => {})
        }
      return queda
    })
  }, [])

  /** Las apps de tus proyectos (T-236): lo último visto enseguida, lo de la PC y qué está instalado. */
  const traerApps = useCallback(
    async (v: Vinculo) => {
      const r = await pedirApps(v)
      if (!r) return setApps('vieja')
      setApps(r.apps)
      void guardarVisto<AppsCelular>('apps', r)
      await mirarInstaladas(r.apps)
    },
    [mirarInstaladas],
  )

  /** Las ideas de un lugar: lo último visto enseguida y lo nuevo de la PC. */
  const traerIdeas = useCallback(async (v: Vinculo, lugar: string) => {
    const visto = await leerVisto<IdeasCelular>(`ideas:${lugar}`)
    if (visto) setIdeas((x) => (x[lugar] ? x : { ...x, [lugar]: visto.datos }))
    const r = await pedirIdeas(v, lugar)
    setIdeas((x) => ({ ...x, [lugar]: r.datos }))
    void guardarVisto(`ideas:${lugar}`, r.datos)
  }, [])

  /** Pone una idea en su capa, si está abierta. */
  const ponerIdea = useCallback((lugar: string, codigo: string, datos: IdeaEntera | 'no-esta') => {
    setCapas((cs) =>
      cs.map((x) =>
        x.tipo === 'idea' && x.lugar === lugar && x.fila.codigo === codigo ? { ...x, datos } : x,
      ),
    )
  }, [])

  /** Pide una idea entera (T-320); lo último visto se guarda sin sus fotos, que pesan. */
  const traerIdea = useCallback(
    async (v: Vinculo, lugar: string, codigo: string) => {
      const i = await pedirIdea(v, lugar, codigo)
      ponerIdea(lugar, codigo, i ?? 'no-esta')
      if (i) void guardarVisto<IdeaEntera>(`idea:${lugar}:${codigo}`, { ...i, imagenes: {} })
    },
    [ponerIdea],
  )

  /** Las ideas como quedaron en la PC después de decidirlas: en su capa (con las fotos que ya tenía) y en la lista. */
  const ponerDecididas = useCallback((decididas: IdeaDecidida[]) => {
    for (const { lugar, idea } of decididas) {
      setCapas((cs) =>
        cs.map((x) =>
          x.tipo === 'idea' && x.lugar === lugar && x.fila.codigo === idea.codigo
            ? {
                ...x,
                datos: {
                  ...idea,
                  imagenes: x.datos && x.datos !== 'no-esta' ? x.datos.imagenes : {},
                },
              }
            : x,
        ),
      )
      setIdeas((x) => {
        const l = x[lugar]
        if (!l) return x
        const lista = l.ideas.map((i) => (i.codigo === idea.codigo ? { ...i, estado: idea.estado } : i))
        return { ...x, [lugar]: { ...l, ideas: lista } }
      })
      void guardarVisto<IdeaEntera>(`idea:${lugar}:${idea.codigo}`, idea)
    }
  }, [])

  /** Manda lo que espera y pide a la PC lo que se ve: la lista, la Bandeja y lo que está abierto. */
  const actualizarYa = useCallback(
    async (v: Vinculo) => {
      setCargando(true)
      try {
        const enviada = await enviarCola(v)
        const queda = await leerCola()
        // Juntas: lo decidido no parpadea entre salir de la cola y llegar de la PC.
        setCola(queda)
        setLlegadas((x) => ({ ...x, ...enviada.llegadas }))
        ponerDecididas(enviada.ideas)
        if (enviada.tipo === 'sin-pc') throw new SinPc()
        const r = await pedirProyectos(v)
        setProyectos(r.datos.proyectos)
        contesto.current = true
        setGeneral(r.datos.general ?? null)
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
        await traerApps(r.vinculo).catch((e: unknown) => {
          if (e instanceof NoEmparejado) throw e
          if (!(e instanceof SinPc)) void contarError('traer las apps', e)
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
        const abierto = [...capas].reverse().find((c) => c.tipo === 'proyecto')
        if (abierto?.tipo === 'proyecto' && abierto.seccion === 'ideas')
          await traerIdeas(r.vinculo, abierto.fila.id)
        if (capas.at(-1)?.tipo === 'generales') await traerIdeas(r.vinculo, SUELTAS)
        const idea = capas.at(-1)
        if (idea?.tipo === 'idea') await traerIdea(r.vinculo, idea.lugar, idea.fila.codigo)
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
    [quitado, traerIdeas, traerIdea, ponerDecididas, comprobarApp, traerApps],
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
      if (!vivo || !v) return
      setProyectos((p) => p ?? v.datos.proyectos.map(sinLoQueTrabajaba))
      const antes = v.datos.general
      if (!contesto.current) setGeneral((g) => g ?? (antes ? sinLoQueTrabajaba(antes) : null))
    })
    void leerVisto<AppsCelular>('apps').then((v) => {
      if (v) {
        setApps((x) => x ?? v.datos.apps)
        void mirarInstaladas(v.datos.apps)
      }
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
      // Se cortó: pedir lo nuevo dice enseguida si la PC no responde, aunque la pantalla no le pida nada (AN-I7).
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
  }, [clave, actualizar, quitado, mirarInstaladas])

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

  // Las ideas del proyecto abierto, al entrar en su sección Ideas (T-274), o las que no son de un proyecto (T-479).
  const ideasDeProyecto =
    arriba?.tipo === 'generales'
      ? SUELTAS
      : arriba?.tipo === 'proyecto' && arriba.seccion === 'ideas'
        ? arriba.fila.id
        : null
  // biome-ignore lint/correctness/useExhaustiveDependencies: `clave` vuelve a pedirlas al emparejar de nuevo.
  useEffect(() => {
    const v = ultimoVinculo.current
    if (!ideasDeProyecto || !v) return
    traerIdeas(v, ideasDeProyecto).catch((e: unknown) => {
      if (e instanceof NoEmparejado) void quitado()
      else {
        if (!(e instanceof SinPc)) void contarError('traer las ideas', e)
        setSinPc((s) => s ?? 0)
      }
    })
  }, [ideasDeProyecto, clave, traerIdeas, quitado])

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
  const abrirAnotar = (lugar: string) => {
    const id = nuevoIdPedido()
    borradores.current.set(id, { primero: lugar, lugar, texto: '' })
    abrirCapa({ tipo: 'anotar', id })
  }
  // Lo escrito en un Anotar o un Enviar a… que se cerró (guardado, o con Atrás) no hace falta más.
  useEffect(() => {
    const abiertos = new Set(capas.flatMap((c) => (c.tipo === 'anotar' || c.tipo === 'enviar' ? [c.id] : [])))
    for (const id of borradores.current.keys())
      if (!abiertos.has(id)) {
        borradores.current.delete(id)
        olvidarFotos(`anotar:${id}`)
      }
    for (const id of porEnviar.current.keys())
      if (!abiertos.has(id)) {
        porEnviar.current.delete(id)
        olvidarFotos(`enviar:${id}`)
      }
  }, [capas])

  // Lo compartido desde otra app abre Enviar a… cuando hay con quién hablar y se sabe qué proyectos hay (los últimos
  // vistos alcanzan); sin haber visto ninguno y sin la PC, quedan los destinos sin proyecto.
  const sabeProyectos = proyectos !== null || sinPc !== null
  // biome-ignore lint/correctness/useExhaustiveDependencies: abre con lo que se ve en el momento.
  useEffect(() => {
    const primeroEnLlegar = compartidos[0]
    if (!primeroEnLlegar || !vinculo || !sabeProyectos) return
    setCompartidos((ya) => ya.slice(1))
    void leerRecientes().then((recientes) => {
      const id = nuevoIdPedido()
      porEnviar.current.set(id, {
        texto: primeroEnLlegar.texto,
        nota: '',
        destino: null,
        aviso: primeroEnLlegar.aviso,
        porSumar: primeroEnLlegar.fotos,
        recientes,
      })
      setEnviado(null)
      abrirCapa({ tipo: 'enviar', id })
    })
  }, [compartidos, vinculo, sabeProyectos])
  /** Vuelve varias capas de una: la historia avisa una sola vez, y ese aviso saca la última. */
  const volverDe = (n: number) => {
    setCapas((cs) => cs.slice(0, cs.length - (n - 1)))
    history.go(-n)
  }

  const abrirProyecto = async (fila: ProyectoCelular, seccion: SeccionProyecto = 'pendientes') => {
    if (!vinculo) return
    void guardarReciente(fila.id)
    const visto = await leerVisto<ProyectoAbierto>(`proyecto:${fila.id}`)
    // Abre en Pendientes (D-355): lo que te espera y lo que avanzó.
    abrirCapa({
      tipo: 'proyecto',
      fila,
      datos: visto?.datos ?? null,
      seccion,
      conv: null,
      diseno: null,
    })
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

  /** Pone lo que llegó de la conversación de un proyecto en su capa (y su fila, por si cambió el nombre). */
  const ponerConversacion = useCallback((clave: string, conv: ConversacionCelular | 'vieja') => {
    const { id, frente } = deClaveConv(clave)
    setCapas((cs) =>
      cs.map((x) =>
        (frente === null
          ? x.tipo === 'proyecto' || x.tipo === 'general'
          : x.tipo === 'frente' && x.frente.clave === frente) &&
        (x.tipo === 'proyecto' || x.tipo === 'general' || x.tipo === 'frente') &&
        x.fila.id === id
          ? { ...x, conv, fila: conv === 'vieja' ? x.fila : conv.proyecto }
          : x,
      ),
    )
  }, [])

  /** Pide la conversación y la pone; devuelve cuándo volver a pedirla. */
  const traerConversacion = useCallback(
    async (v: Vinculo, id: string): Promise<number> => {
      const de = deClaveConv(id)
      const envios = enviosConv.current
      try {
        const c = await pedirConversacion(v, de.id, de.frente)
        setSinPc(null)
        if (envios !== enviosConv.current) return RITMO_TRABAJANDO_MS
        ponerConversacion(id, c ?? 'vieja')
        if (c) void guardarVisto(`conversacion:${id}`, c)
        return c?.estado === 'trabajando' ? RITMO_TRABAJANDO_MS : RITMO_QUIETA_MS
      } catch (e) {
        if (e instanceof NoEmparejado) await quitado()
        else {
          if (!(e instanceof SinPc)) void contarError('traer la conversación', e)
          const visto = await leerVisto<ConversacionCelular>(`conversacion:${id}`)
          setSinPc(visto?.hora ?? 0)
        }
        return RITMO_SIN_PC_MS
      }
    },
    [ponerConversacion, quitado],
  )

  /** Las maquetas del proyecto (T-274): lo último visto enseguida y lo de la PC. */
  const traerDiseno = useCallback(
    async (v: Vinculo, id: string) => {
      const poner = (diseno: DisenoCelular | 'vieja') =>
        setCapas((cs) => cs.map((x) => (x.tipo === 'proyecto' && x.fila.id === id ? { ...x, diseno } : x)))
      const visto = await leerVisto<DisenoCelular>(`diseno:${id}`)
      if (visto)
        setCapas((cs) =>
          cs.map((x) =>
            x.tipo === 'proyecto' && x.fila.id === id && x.diseno === null
              ? { ...x, diseno: visto.datos }
              : x,
          ),
        )
      setCargando(true)
      try {
        const d = await pedirDiseno(v, id)
        poner(d ?? 'vieja')
        setSinPc(null)
        if (d) void guardarVisto(`diseno:${id}`, d)
      } catch (e) {
        if (e instanceof NoEmparejado) await quitado()
        else {
          if (!(e instanceof SinPc)) void contarError('traer las maquetas', e)
          setSinPc((s) => s ?? visto?.hora ?? 0)
        }
      } finally {
        setCargando(false)
      }
    },
    [quitado],
  )

  /** Pide una maqueta dibujada a la PC, una vez (T-274). Sin la PC queda sin imagen y se vuelve a pedir al reintentar. */
  const traerImagen = async (id: string, archivo: string, tam: 'mini' | 'entera') => {
    const clave = `${id}:${tam}:${archivo}`
    if (!vinculo || pedidasMaq.current.has(clave)) return
    pedidasMaq.current.add(clave)
    try {
      // Lo que cita una pregunta fuera de Diseño (T-352) viene con su ruta entera, y se pide como lo del chat.
      const imagen = await (archivo.startsWith('docs/') || !/^(pantallas|versiones|app-hoy)\//i.test(archivo)
        ? pedirImagenDelChat(vinculo, id, null, archivo, tam)
        : pedirImagenMaqueta(vinculo, id, archivo, tam))
      setImagenesMaq((x) => ({ ...x, [clave]: imagen }))
    } catch (e) {
      pedidasMaq.current.delete(clave)
      if (e instanceof NoEmparejado) await quitado()
      else if (tam === 'entera') {
        if (!(e instanceof SinPc)) void contarError('ver una maqueta', e)
        setSinPc((s) => s ?? 0)
      }
    }
  }

  /** Pide a la PC lo que nombra la IA en una conversación (T-322), una vez por versión; sin la PC, se puede repetir. */
  const pedirDelChat = (clave: string, ruta: string, version: string, tam: 'mini' | 'entera') => {
    const k = `${clave}|${tam}|${version}|${ruta}`
    const ya = delChat.current.get(k)
    if (ya) return ya
    if (!vinculo) return Promise.reject(new SinPc())
    const { id, frente } = deClaveConv(clave)
    const p = pedirImagenDelChat(vinculo, id, frente, ruta, tam)
    delChat.current.set(k, p)
    p.catch((e) => {
      delChat.current.delete(k)
      if (e instanceof NoEmparejado) void quitado()
      else if (!(e instanceof SinPc)) void contarError('ver una imagen del chat', e)
    })
    return p
  }
  const traerMirada = async (clave: string, ruta: string, version: string) => {
    const k = `${clave}|${version}|${ruta}`
    try {
      const imagen = await pedirDelChat(clave, ruta, version, 'entera')
      setMirada({ k, imagen })
    } catch (e) {
      if (!(e instanceof NoEmparejado)) setSinPc((s) => s ?? 0)
    }
  }
  const imagenesDe = (clave: string): ImagenesDelChat => ({
    hayPc: sinPc === null,
    traer: (ruta, version) => pedirDelChat(clave, ruta, version, 'mini'),
    abrir: (ruta, version) => {
      abrirCapa({ tipo: 'mirar', clave, ruta, version })
      void traerMirada(clave, ruta, version)
    },
  })

  /** Cambia de sección dentro del proyecto de arriba (o del que está debajo de una maqueta abierta). */
  const elegirSeccion = async (seccion: SeccionProyecto) => {
    const top = ahora.current.capas.at(-1)
    if (top?.tipo === 'maqueta') volver()
    const proyecto = [...ahora.current.capas].reverse().find((c) => c.tipo === 'proyecto')
    if (proyecto?.tipo !== 'proyecto') return
    const id = proyecto.fila.id
    setErrorConv(null)
    const conVisto =
      seccion === 'chat' && proyecto.conv === null
        ? ((await leerVisto<ConversacionCelular>(`conversacion:${id}`))?.datos ?? null)
        : null
    setCapas((cs) =>
      cs.map((x) =>
        x.tipo === 'proyecto' && x.fila.id === id
          ? { ...x, seccion, ...(conVisto && x.conv === null ? { conv: conVisto } : {}) }
          : x,
      ),
    )
    if (seccion === 'diseno' && vinculo) {
      // Las miniaturas se vuelven a pedir: pudieron cambiar.
      for (const k of pedidasMaq.current) if (k.startsWith(`${id}:mini:`)) pedidasMaq.current.delete(k)
      await traerDiseno(vinculo, id)
    }
  }

  /** Abre una maqueta para mirarla (T-274), la de ahora. */
  const abrirMaqueta = (fila: ProyectoCelular, maqueta: MaquetaCelular, seccion: string) => {
    pedidasMaq.current.delete(`${fila.id}:entera:${maqueta.archivo}`)
    abrirCapa({ tipo: 'maqueta', fila, maqueta, seccion, version: null })
    void traerImagen(fila.id, maqueta.archivo, 'entera')
  }

  // La conversación abierta se pide seguido mientras se ve: cada 2 s si la IA trabaja (sus pasos, en vivo).
  const convAbierta =
    arriba?.tipo === 'general' || (arriba?.tipo === 'proyecto' && arriba.seccion === 'chat')
      ? arriba.fila.id
      : arriba?.tipo === 'frente'
        ? claveConv(arriba.fila.id, arriba.frente.clave)
        : null
  // biome-ignore lint/correctness/useExhaustiveDependencies: `clave` vuelve a empezar al emparejar de nuevo.
  useEffect(() => {
    const v = ultimoVinculo.current
    if (!convAbierta || !v) return
    let vivo = true
    let reloj: ReturnType<typeof setTimeout> | undefined
    let ritmo = RITMO_QUIETA_MS
    const una = async () => {
      if (document.visibilityState === 'visible') ritmo = await traerConversacion(v, convAbierta)
      if (vivo) reloj = setTimeout(() => void una(), ritmo)
    }
    void una()
    return () => {
      vivo = false
      clearTimeout(reloj)
    }
  }, [convAbierta, clave, traerConversacion, vueltaConv])

  /** El chat general (T-320): lo último visto y, enseguida, lo de la PC. */
  const abrirGeneral = async (fila: ProyectoCelular) => {
    const visto = await leerVisto<ConversacionCelular>(`conversacion:${fila.id}`)
    setErrorConv(null)
    abrirCapa({ tipo: 'general', fila, conv: visto?.datos ?? null })
  }

  /** El reloj (T-267): abre la lista de anteriores con lo último visto y la pide a la PC. */
  const abrirAnteriores = async (fila: ProyectoCelular) => {
    const visto = await leerVisto<AnteriorCelular[]>(`anteriores:${fila.id}`)
    const frentes = await leerVisto<FrenteEnParalelo[]>(`frentes:${fila.id}`)
    abrirCapa({
      tipo: 'anteriores',
      fila,
      lista: visto?.datos ?? null,
      frentes: frentes?.datos ?? [],
    })
    await traerAnteriores(fila, visto?.hora ?? 0)
  }
  /** Pide la lista de anteriores y la pone en su capa; `hora`, la de lo último visto (para «Tu PC no responde»). `sola`,
   * la que se repite con la lista a la vista: ni gira Reintentar ni cuenta el mismo error cada vez. */
  const traerAnteriores = async (fila: ProyectoCelular, hora: number, sola = false) => {
    if (!vinculo) return
    const clave = `anteriores:${fila.id}`
    if (!sola) setCargando(true)
    try {
      const a = await pedirAnteriores(vinculo, fila.id)
      const lista = a?.conversaciones ?? 'vieja'
      const frentes = a?.frentes ?? []
      setCapas((cs) =>
        cs.map((x) => (x.tipo === 'anteriores' && x.fila.id === fila.id ? { ...x, lista, frentes } : x)),
      )
      setSinPc(null)
      if (a) {
        void guardarVisto(clave, a.conversaciones)
        void guardarVisto(`frentes:${fila.id}`, frentes)
      }
    } catch (e) {
      if (e instanceof NoEmparejado) await quitado()
      else {
        if (!(e instanceof SinPc) && !sola) void contarError('traer las conversaciones anteriores', e)
        setSinPc((s) => s ?? hora)
      }
    } finally {
      if (!sola) setCargando(false)
    }
  }
  // Con el reloj a la vista, «Trabajando» sigue a la PC: se vuelve a pedir cada 6 s y al volver de una conversación.
  const traerAnterioresAhora = useRef(traerAnteriores)
  traerAnterioresAhora.current = traerAnteriores
  const relojAbierto = arriba?.tipo === 'anteriores' ? arriba.fila : null
  const relojDe = useRef(relojAbierto)
  relojDe.current = relojAbierto
  // biome-ignore lint/correctness/useExhaustiveDependencies: `clave` vuelve a empezar al emparejar de nuevo.
  useEffect(() => {
    if (!relojAbierto?.id) return
    let vivo = true
    let reloj: ReturnType<typeof setTimeout> | undefined
    const una = async () => {
      const fila = relojDe.current
      if (fila && document.visibilityState === 'visible') await traerAnterioresAhora.current(fila, 0, true)
      if (vivo) reloj = setTimeout(() => void una(), RITMO_QUIETA_MS)
    }
    // Recién abierto ya la pide `abrirAnteriores`; al volver de una conversación, enseguida.
    reloj = setTimeout(() => void una(), 300)
    return () => {
      vivo = false
      clearTimeout(reloj)
    }
  }, [relojAbierto?.id, clave])

  /** Los frentes de un proyecto con su camino (T-320): lo último visto enseguida y lo de la PC. */
  const abrirFrentes = async (fila: ProyectoCelular) => {
    const visto = await leerVisto<FrentesCelular>(`caminos:${fila.id}`)
    olvidarLugar(`frentes:${fila.id}`)
    setDichoFrente(null)
    abrirCapa({ tipo: 'frentes', fila, datos: visto?.datos ?? null })
    await traerFrentes(fila.id)
  }
  /** `sola`, la que se repite con los frentes a la vista: ni gira Reintentar ni cuenta el mismo error cada vez. */
  const traerFrentes = async (id: string, sola = false) => {
    const v = ultimoVinculo.current
    if (!v) return
    if (!sola) setCargando(true)
    try {
      const datos = await pedirFrentes(v, id)
      setCapas((cs) =>
        cs.map((x) => (x.tipo === 'frentes' && x.fila.id === id ? { ...x, datos: datos ?? 'vieja' } : x)),
      )
      setSinPc(null)
      if (datos) void guardarVisto(`caminos:${id}`, datos)
    } catch (e) {
      if (e instanceof NoEmparejado) await quitado()
      else {
        if (!(e instanceof SinPc) && !sola) void contarError('traer los frentes', e)
        const visto = await leerVisto<FrentesCelular>(`caminos:${id}`)
        setSinPc(visto?.hora ?? 0)
      }
    } finally {
      if (!sola) setCargando(false)
    }
  }
  const traerFrentesAhora = useRef(traerFrentes)
  traerFrentesAhora.current = traerFrentes
  const capaFrentes = capas.find((c) => c.tipo === 'frentes')
  const frentesALaVista =
    (arriba?.tipo === 'frentes' || arriba?.tipo === 'camino') && capaFrentes?.tipo === 'frentes'
      ? capaFrentes.fila.id
      : null
  // Se piden seguido mientras se ven, al volver a la app o de una pregunta y al salir una respuesta de la cola.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `clave` vuelve a empezar al emparejar de nuevo.
  useEffect(() => {
    if (!frentesALaVista) return
    const una = () =>
      document.visibilityState === 'visible' && void traerFrentesAhora.current(frentesALaVista, true)
    una()
    const reloj = setInterval(una, RITMO_FRENTES_MS)
    document.addEventListener('visibilitychange', una)
    return () => {
      clearInterval(reloj)
      document.removeEventListener('visibilitychange', una)
    }
  }, [frentesALaVista, clave, cola.length])

  /** La conversación en vivo de un frente en paralelo (T-320): lo último visto y, enseguida, lo de la PC. */
  const abrirFrente = async (fila: ProyectoCelular, f: { clave: string; nombre: string }) => {
    const visto = await leerVisto<ConversacionCelular>(`conversacion:${claveConv(fila.id, f.clave)}`)
    setErrorConv(null)
    abrirCapa({
      tipo: 'frente',
      fila,
      frente: { clave: f.clave, nombre: f.nombre },
      conv: visto?.datos ?? null,
    })
  }

  /** «Seguir esta conversación» (T-320): pasa a ser la del proyecto, también en la PC, y vuelve al chat con ella. */
  const seguirLeida = async (fila: ProyectoCelular, anterior: AnteriorCelular) => {
    if (await conversar(fila.id, { accion: 'elegir', conversacion: anterior.id })) volverDe(2)
  }

  /** Abre una de las anteriores para leerla; la de ahora vuelve a la conversación. */
  const abrirLeida = async (fila: ProyectoCelular, anterior: AnteriorCelular) => {
    if (anterior.actual) return volver()
    setErrorConv(null)
    const visto = await leerVisto<LeidaCelular>(`leida:${fila.id}:${anterior.id}`)
    abrirCapa({ tipo: 'leida', fila, anterior, datos: visto?.datos ?? null })
    await traerLeida(fila, anterior, visto?.hora ?? 0)
  }
  const traerLeida = async (fila: ProyectoCelular, anterior: AnteriorCelular, hora: number) => {
    if (!vinculo) return
    const clave = `leida:${fila.id}:${anterior.id}`
    setCargando(true)
    try {
      const l = await pedirLeida(vinculo, fila.id, anterior.id)
      const datos = l ?? 'no-esta'
      setCapas((cs) =>
        cs.map((x) =>
          x.tipo === 'leida' && x.fila.id === fila.id && x.anterior.id === anterior.id ? { ...x, datos } : x,
        ),
      )
      setSinPc(null)
      if (l) void guardarVisto(clave, l)
    } catch (e) {
      if (e instanceof NoEmparejado) await quitado()
      else {
        if (!(e instanceof SinPc)) void contarError('leer una conversación anterior', e)
        setSinPc((s) => s ?? hora)
      }
    } finally {
      setCargando(false)
    }
  }

  /** Manda algo a la conversación; devuelve si salió. */
  const conversar = async (id: string, p: Omit<PedidoConversacion, 'pedido'>): Promise<boolean> => {
    if (!vinculo) return false
    setEnviandoConv(true)
    setErrorConv(null)
    enviosConv.current += 1
    if (p.accion === 'ajustar' && p.ajuste) setAjustePuesto({ id, ajuste: p.ajuste })
    try {
      const de = deClaveConv(id)
      const r = await enviarConversacion(vinculo, de.id, de.frente, { pedido: nuevoIdPedido(), ...p })
      if (r.tipo === 'no') {
        const que = p.accion === 'ajustar' || p.accion === 'elegir' ? 'No se pudo' : 'No salió'
        setErrorConv(`${que}: ${r.mensaje}.`)
        return false
      }
      ponerConversacion(id, r.conversacion)
      setSinPc(null)
      setVueltaConv((n) => n + 1)
      return true
    } catch (e) {
      if (e instanceof NoEmparejado) await quitado()
      else if (e instanceof SinPc) {
        setErrorConv('Tu PC no responde: no salió. Prueba de nuevo cuando vuelva.')
        setSinPc((s) => s ?? 0)
      } else if (e instanceof Rechazado && e.estado === 404) ponerConversacion(id, 'vieja')
      else {
        void contarError('escribirle a la IA', e)
        setErrorConv('No salió: algo falló. Prueba de nuevo.')
      }
      return false
    } finally {
      enviosConv.current += 1
      setAjustePuesto(null)
      setEnviandoConv(false)
    }
  }

  /** Prende, apaga o frena el avance solo de un proyecto (T-320); cuántos pasos frenó, o por qué no se pudo. */
  const manejarAvance = async (id: string, accion: PedidoAvance['accion']): Promise<number | string> => {
    if (!vinculo) return 'No se pudo.'
    try {
      const r = await enviarAvance(vinculo, id, { pedido: nuevoIdPedido(), accion })
      if (r.tipo === 'no') return `No se pudo: ${r.mensaje}.`
      setCapas((cs) =>
        cs.map((x) =>
          x.tipo === 'proyecto' && x.fila.id === id
            ? { ...x, fila: r.proyecto.proyecto, datos: r.proyecto }
            : x,
        ),
      )
      setSinPc(null)
      void guardarVisto(`proyecto:${id}`, r.proyecto)
      return r.frenados
    } catch (e) {
      if (e instanceof NoEmparejado) await quitado()
      else if (e instanceof SinPc) {
        setSinPc((s) => s ?? 0)
        return 'Tu PC no responde: puede que no haya llegado. Míralo cuando vuelva.'
      } else if (e instanceof Rechazado && e.estado === 404)
        return 'En tu PC, este proyecto ya no avanza solo.'
      else void contarError('manejar el avance solo', e)
      return 'No se pudo: algo falló. Prueba de nuevo.'
    }
  }

  /** Por pregunta, la respuesta de la cola que ya volvió a su formulario y sus fotos (T-338). */
  const devueltas = useRef(new Map<string, { id: string; fotos: FotoCelular[] }>())

  /**
   * Muestra una pregunta. Si su respuesta sigue en la cola, lo escrito y sus fotos vuelven al formulario: mandarla de
   * nuevo reemplaza a la que esperaba. Si la PC no la guardó por un archivo que no cuenta (T-338), además sale de la
   * cola: se elige ahí, con el archivo a la vista.
   */
  const mostrarPregunta = async (q: PreguntaEntera) => {
    const clave = `${q.proyecto.id}:${q.codigo}`
    const suya = cola.find(
      (e) =>
        e.tipo === 'respuesta' &&
        (e.sinContar || !e.problema) &&
        e.proyecto.id === q.proyecto.id &&
        e.codigo === q.codigo,
    )
    const antes = devueltas.current.get(clave)
    if (antes && antes.id !== suya?.id) {
      olvidarMandadas(`pregunta:${clave}`, antes.fotos)
      devueltas.current.delete(clave)
    }
    if (suya?.tipo === 'respuesta') {
      const { borrador, fotos = [] } = suya.pedido
      // Lo que se cambió después de mandarla no se pisa.
      if (antes?.id !== suya.id) {
        if (!(await leerBorrador(clave))) await guardarBorrador(clave, borrador)
        if (fotos.length)
          recordarFotos(
            `pregunta:${clave}`,
            fotos.map((f) => ({ ...f, vista: `data:${f.mime};base64,${f.base64}` })),
          )
      }
      if (suya.sinContar) {
        await sacar(suya.id)
        devueltas.current.delete(clave)
      } else devueltas.current.set(clave, { id: suya.id, fotos })
    }
    abrirCapa({ tipo: 'pregunta', q })
  }

  /** Abre una pregunta; `alNoEstar`, si ya no espera respuesta (la IA la procesó). */
  const abrirPregunta = async (proyectoId: string, q: PreguntaCelular, alNoEstar = () => {}) => {
    const entera = bandeja?.find((x) => x.proyecto.id === proyectoId && x.codigo === q.codigo)
    if (entera) return mostrarPregunta(entera)
    if (!vinculo) return
    try {
      await mostrarPregunta((await pedirPregunta(vinculo, proyectoId, q.codigo)).datos)
    } catch (e) {
      if (e instanceof NoEmparejado) await quitado()
      else if (e instanceof Rechazado && e.estado === 404) alNoEstar()
      else {
        if (!(e instanceof SinPc)) void contarError('abrir una pregunta', e)
        setSinPc((s) => s ?? 0)
      }
    }
  }

  // La pregunta abierta se vuelve a pedir mientras se ve (T-338): la PC no avisa cuando aparece, cambia o se borra un
  // archivo de respuesta que no cuenta.
  const conPregunta = arriba?.tipo === 'pregunta' ? arriba.q : null
  const proyectoDeEsa = conPregunta?.proyecto.id
  const codigoDeEsa = conPregunta?.codigo
  useEffect(() => {
    if (!proyectoDeEsa || !codigoDeEsa) return
    let vivo = true
    let pidiendo = false
    const una = async () => {
      const v = ultimoVinculo.current
      if (!v || pidiendo || document.visibilityState !== 'visible') return
      pidiendo = true
      try {
        const { datos } = await pedirPregunta(v, proyectoDeEsa, codigoDeEsa)
        if (vivo) setFresca(datos)
      } catch (e) {
        // Sin la PC, o si ya no espera respuesta, queda como estaba: lo dice al enviar.
        if (e instanceof NoEmparejado) void quitado()
        else if (!(e instanceof SinPc) && !(e instanceof Rechazado)) void contarError('mirar una pregunta', e)
      } finally {
        pidiendo = false
      }
    }
    void una()
    const reloj = setInterval(() => void una(), RITMO_FRENTES_MS)
    return () => {
      vivo = false
      clearInterval(reloj)
      setFresca(null)
    }
  }, [proyectoDeEsa, codigoDeEsa, quitado])

  /** Abre entera una maqueta que cita la pregunta (T-320), o pasa a otra de las que cita. */
  const verCitada = (q: PreguntaEntera, archivo: string) => {
    const abierta = ahora.current.capas.at(-1)?.tipo === 'citada'
    if (abierta) setCapas((cs) => cs.map((x) => (x.tipo === 'citada' ? { ...x, archivo } : x)))
    else {
      // Se vuelve a pedir: pudo cambiar desde la última vez.
      pedidasMaq.current.delete(`${q.proyecto.id}:entera:${archivo}`)
      abrirCapa({ tipo: 'citada', archivo })
    }
    void traerImagen(q.proyecto.id, archivo, 'entera')
  }

  // Una maqueta abierta sin la PC se pide sola cuando la PC vuelve.
  const hayPc = sinPc === null
  // biome-ignore lint/correctness/useExhaustiveDependencies: solo al volver la PC; pide la que se ve en ese momento.
  useEffect(() => {
    if (!hayPc) return
    const top = ahora.current.capas.at(-1)
    const debajo = ahora.current.capas.at(-2)
    if (top?.tipo === 'maqueta') void traerImagen(top.fila.id, top.version ?? top.maqueta.archivo, 'entera')
    else if (top?.tipo === 'citada' && debajo?.tipo === 'pregunta')
      void traerImagen(debajo.q.proyecto.id, top.archivo, 'entera')
    else if (top?.tipo === 'mirar') void traerMirada(top.clave, top.ruta, top.version)
  }, [hayPc])

  const responder = async (
    q: PreguntaEntera,
    b: BorradorCelular,
    {
      provisional,
      sinLasDeAntes,
      reemplaza,
    }: { provisional: boolean; sinLasDeAntes: boolean; reemplaza: boolean },
    fotos: FotoLista[],
  ) => {
    const id = nuevoIdPedido()
    await agregarACola({
      id,
      cuando: Date.now(),
      tipo: 'respuesta',
      proyecto: q.proyecto,
      codigo: q.codigo,
      pregunta: q.pregunta,
      tipoPregunta: q.tipo,
      pedido: {
        pedido: id,
        huella: q.huella,
        borrador: b,
        ...(provisional ? { provisional: true } : {}),
        ...(fotos.length ? { fotos: fotos.map(({ mime, base64 }) => ({ mime, base64 })) } : {}),
        ...(sinLasDeAntes ? { sinLasDeAntes } : {}),
        ...(reemplaza ? { reemplaza } : {}),
      },
    })
    await guardarBorrador(`${q.proyecto.id}:${q.codigo}`, null)
    setCola(await leerCola())
    volver()
    if (vinculo) void actualizar(vinculo)
  }

  /** Una idea nueva, a la cola: la manda o la deja en espera. Devuelve su identificador. */
  const encolarIdea = async (donde: string, texto: string, fotos: FotoLista[]): Promise<string> => {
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
    return id
  }

  const anotar = async (donde: string, escrito: string, fotos: FotoLista[]) => {
    // La PC no guarda un enlace con fotos: con una, es una idea que lo nombra.
    await encolarIdea(donde, fotos.length ? comoIdea(escrito) : escrito, fotos)
    volver()
    if (vinculo) void actualizar(vinculo)
  }

  /** Envía lo que compartió otra app (T-479) y muestra a dónde fue. */
  const enviarCompartido = async (
    borrador: BorradorEnviar,
    destino: Destino,
    como: 'idea' | 'enlace',
    texto: string,
    fotos: FotoLista[],
  ) => {
    const id = await encolarIdea(destino.proyecto ? destino.id : SUELTAS, texto, fotos)
    const envio: Envio = { id, destino, como, texto, fotos, borrador }
    if (ahora.current.capas.length > 1)
      // Había algo abierto debajo: se vuelve a eso.
      setCapas((cs) => [...cs.slice(0, -1), { tipo: 'enviado', envio }])
    else {
      // Sin nada debajo, no suma un paso: Atrás vuelve a la app desde donde se compartió.
      setEnviado(envio)
      setPestana('ideas')
      volver()
    }
    if (vinculo) void actualizar(vinculo)
  }

  /** La PC no lo aceptó: vuelve a Enviar a… con todo puesto. */
  const elegirOtro = async ({ id: anterior, borrador, fotos }: Envio) => {
    await sacar(anterior)
    const id = nuevoIdPedido()
    porEnviar.current.set(id, { ...borrador, destino: null })
    recordarFotos(`enviar:${id}`, fotos)
    if (ahora.current.capas.at(-1)?.tipo === 'enviado')
      setCapas((cs) => [...cs.slice(0, -1), { tipo: 'enviar', id }])
    else {
      setEnviado(null)
      abrirCapa({ tipo: 'enviar', id })
    }
  }

  /** Abre una idea entera (T-320): lo último visto enseguida y lo de la PC. */
  const abrirIdea = async (lugar: string, fila: IdeaCelular) => {
    if (!vinculo) return
    const nombre = lugar === SUELTAS ? 'Sueltas' : (proyectos?.find((p) => p.id === lugar)?.nombre ?? 'Ideas')
    const visto = await leerVisto<IdeaEntera>(`idea:${lugar}:${fila.codigo}`)
    abrirCapa({ tipo: 'idea', lugar, nombre, fila, datos: visto?.datos ?? null })
    setCargando(true)
    try {
      await traerIdea(vinculo, lugar, fila.codigo)
      setSinPc(null)
    } catch (e) {
      if (e instanceof NoEmparejado) await quitado()
      else {
        if (!(e instanceof SinPc)) void contarError('abrir una idea', e)
        setSinPc((s) => s ?? visto?.hora ?? 0)
      }
    } finally {
      setCargando(false)
    }
  }

  /** Aprobar, rechazar o comentar (T-320): se ve en el momento, entra a la cola y sale si la PC está. */
  const decidirIdea = async (lugar: string, codigo: string, titulo: string, a: AccionDeIdea) => {
    const id = nuevoIdPedido()
    const pedido: PedidoDecidirIdea = { ...a, pedido: id }
    const e: DecisionEnEspera = { id, cuando: Date.now(), tipo: 'decision', lugar, codigo, titulo, pedido }
    setCola((c) => sumarDecision(c, e))
    await agregarACola(e)
    if (vinculo) void actualizar(vinculo)
    else setCola(await leerCola())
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

  /** Abre el instalador de Android con lo bajado de una app; la primera vez, el permiso de instalar apps. */
  const instalarDeProyecto = async (app: AppDeProyecto) => {
    const r = await Actualizar.instalar({ archivo: archivoDeApp(app) }).catch((e: unknown) => {
      void contarError(`instalar ${app.nombre}`, e)
      return { tipo: 'sin-archivo' as const }
    })
    setProgresoApps((p) => {
      const queda = { ...p }
      if (r.tipo === 'sin-archivo') delete queda[app.id]
      else queda[app.id] = { tipo: r.tipo === 'permiso' ? 'permiso' : 'lista' }
      return queda
    })
  }

  /** Baja de la PC el APK de una app y, si llegó bien, abre el instalador. */
  const bajarDeProyecto = async (app: AppDeProyecto) => {
    if (!vinculo || appsAhora.current.progresoApps[app.id]?.tipo === 'bajando') return
    const poner = (x: ProgresoApp) => setProgresoApps((p) => ({ ...p, [app.id]: x }))
    poner({ tipo: 'bajando', porcentaje: 0 })
    const fallo = await bajar(vinculo, app, (porcentaje) => poner({ tipo: 'bajando', porcentaje }), {
      camino: caminoDeApp(app),
      archivo: archivoDeApp(app),
    })
    if (fallo?.motivo === 'no-emparejado') return void quitado()
    if (fallo) {
      void contarError(
        `bajar ${app.nombre}`,
        `No se pudo bajar la ${app.version} (${fallo.motivo})`,
        fallo.detalle,
      )
      return poner({ tipo: 'error', ...fallo })
    }
    poner({ tipo: 'lista' })
    await instalarDeProyecto(app)
  }

  const abrirDeProyecto = async (app: AppDeProyecto) => {
    const r = await Actualizar.abrir({ paquete: app.paquete }).catch(() => ({ abierta: false }))
    // Si ya no está (la desinstalaron), se vuelve a mirar y la fila ofrece Instalar.
    if (!r.abierta && Array.isArray(apps)) void mirarInstaladas(apps)
  }

  // Al volver al celular (del instalador o del permiso de Android): qué quedó instalado y, si faltaba el permiso, la
  // instalación sigue sola.
  // biome-ignore lint/correctness/useExhaustiveDependencies: lee el estado del momento.
  useEffect(() => {
    const alVolver = () => {
      if (document.visibilityState !== 'visible') return
      const { apps: lista, progresoApps: p } = appsAhora.current
      if (!Array.isArray(lista)) return
      void mirarInstaladas(lista)
      for (const a of lista) if (p[a.id]?.tipo === 'permiso') void instalarDeProyecto(a)
    }
    document.addEventListener('visibilitychange', alVolver)
    return () => document.removeEventListener('visibilitychange', alVolver)
  }, [])

  const sacar = async (id: string) => {
    await descartar(id)
    setCola(await leerCola())
  }

  // Los avisos activados siguen al vínculo: si la PC cambió de dirección, el servicio de Android la busca ahí.
  const conQuienAhora = vinculo ? conQuien(vinculo) : null
  const conQuienTexto = conQuienAhora ? JSON.stringify(conQuienAhora) : null
  const activos = avisos?.activos === true
  useEffect(() => {
    if (!activos || !conQuienTexto) return
    void Avisos.configurar(JSON.parse(conQuienTexto)).catch(
      (e: unknown) => void contarError('configurar los avisos', e),
    )
  }, [activos, conQuienTexto])

  const activarAvisos = async () => {
    if (!conQuienAhora) return
    setAvisosOcupado(true)
    try {
      const e = await Avisos.activar(conQuienAhora)
      setAvisos(e)
      setAvisosNegado(!e.activos && !e.permiso)
    } catch (e) {
      void contarError('activar los avisos', e)
    } finally {
      setAvisosOcupado(false)
    }
  }
  const apagarAvisos = async () => {
    setAvisosOcupado(true)
    try {
      setAvisos(await Avisos.desactivar())
      setAvisosNo(true)
      void guardarAvisosNo(true)
    } catch (e) {
      void contarError('apagar los avisos', e)
    } finally {
      setAvisosOcupado(false)
    }
  }
  const ahoraNoAvisos = () => {
    setAvisosNo(true)
    setAvisosNegado(false)
    void guardarAvisosNo(true)
  }

  // Un aviso tocado (AN-I3): su pregunta, su proyecto, Apps o Proyectos, cuando ya hay con quién hablar.
  // biome-ignore lint/correctness/useExhaustiveDependencies: abre con lo que se ve en el momento del toque.
  useEffect(() => {
    if (!tocado || !vinculo) return
    const a = tocado
    setTocado(null)
    if (a.tipo === 'pregunta') {
      void abrirPregunta(a.proyecto, { codigo: a.codigo } as PreguntaCelular)
      return
    }
    if (a.tipo === 'proyecto') {
      void (async () => {
        const fila =
          proyectos?.find((p) => p.id === a.proyecto) ??
          (await leerVisto<ProyectosCelular>('proyectos'))?.datos.proyectos.find((p) => p.id === a.proyecto)
        if (fila) return abrirProyecto(fila)
        setPestana('proyectos')
      })()
      return
    }
    setCapas([])
    setEnviado(null)
    setPestana(a.tipo === 'apps' ? 'apps' : 'proyectos')
  }, [tocado, vinculo])

  if (estado.tipo === 'arrancando') return null
  if (estado.tipo === 'emparejar')
    return (
      <Emparejar
        hayCompartido={compartidos.length > 0}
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

  const debajo = arriba?.tipo === 'citada' ? capas.at(-2) : arriba
  if (debajo?.tipo === 'pregunta') {
    const { q } = debajo
    const id = q.proyecto.id
    const citada = arriba?.tipo === 'citada' ? arriba.archivo : null
    // La que la PC no pudo mandar, o llegó dañada, no se ofrece: ni en la pregunta ni al elegir otra en grande.
    const capturas = (q.citado?.capturas ?? []).filter((a) => imagenesMaq[`${id}:mini:${a}`] !== null)
    const { lugares: suyos } = q
    const maquetas = suyos
      ? paraAbrir([suyos.arriba, ...suyos.puntos, ...suyos.opciones]).filter(
          (x) => imagenesMaq[`${id}:mini:${x.archivo}`] !== null,
        )
      : [
          ...(q.citado?.maquetas ?? []).flatMap(({ archivo, nombre }) =>
            archivo ? [{ archivo, nombre }] : [],
          ),
          ...capturas.map((archivo) => ({ archivo, nombre: archivo.split('/').pop() ?? archivo })),
        ]
    // La pregunta sigue puesta debajo de la maqueta: al volver está en el mismo lugar y con lo escrito.
    return (
      <div className="con-visor">
        <div className="debajo" inert={citada !== null}>
          <Pregunta
            key={`${id}:${q.codigo}`}
            q={q}
            nueva={fresca?.proyecto.id === id && fresca.codigo === q.codigo ? fresca : undefined}
            enEspera={enCola(id, q.codigo)}
            sinPc={sinPc}
            cargando={cargando}
            alVolver={volver}
            alReintentar={reintentar}
            alEnviar={(...envio) => void responder(...envio)}
            imagenes={(archivo) => imagenesMaq[`${id}:mini:${archivo}`]}
            alVerMaqueta={(archivo) => void traerImagen(id, archivo, 'mini')}
            alAbrirMaqueta={(archivo) => verCitada(q, archivo)}
            alFallarImagen={(archivo) => setImagenesMaq((x) => ({ ...x, [`${id}:mini:${archivo}`]: null }))}
          />
        </div>
        {citada !== null && (
          <div className="encima">
            <Visor
              que={(suyos ? !/\.html?$/i.test(citada) : capturas.includes(citada)) ? 'imagen' : 'maqueta'}
              nombre={maquetas.find((m) => m.archivo === citada)?.nombre ?? citada}
              linea={`${q.proyecto.nombre} · ${q.codigo}`}
              volverA="Volver a la pregunta"
              nota={null}
              otras={maquetas}
              elegida={citada}
              imagen={imagenesMaq[`${id}:entera:${citada}`]}
              sinPc={sinPc}
              cargando={cargando}
              conAbajo={false}
              alVolver={volver}
              alReintentar={() => {
                void traerImagen(id, citada, 'entera')
                reintentar()
              }}
              alElegir={(archivo) => verCitada(q, archivo)}
            />
          </div>
        )}
      </div>
    )
  }
  if (arriba?.tipo === 'idea') {
    const { lugar: donde, fila } = arriba
    return (
      <IdeaAbierta
        key={`${donde}:${fila.codigo}`}
        lugar={donde}
        nombre={arriba.nombre}
        fila={fila}
        datos={arriba.datos}
        decisiones={decisionesDe(cola, donde, fila.codigo)}
        sinPc={sinPc}
        cargando={cargando}
        alVolver={volver}
        alReintentar={reintentar}
        alDecidir={(a) => void decidirIdea(donde, fila.codigo, fila.titulo, a)}
        alDescartar={(id) => void sacar(id)}
      />
    )
  }
  const borrador = arriba?.tipo === 'anotar' ? borradores.current.get(arriba.id) : undefined
  if (arriba?.tipo === 'anotar' && borrador)
    return (
      <Anotar
        key={arriba.id}
        opciones={lugares(proyectos ?? [], borrador.primero)}
        claveFotos={`anotar:${arriba.id}`}
        borrador={borrador}
        alCerrar={volver}
        alGuardar={(l, t, f) => void anotar(l, t, f)}
      />
    )
  const compartiendo = arriba?.tipo === 'enviar' ? porEnviar.current.get(arriba.id) : undefined
  if (arriba?.tipo === 'enviar' && compartiendo)
    return (
      <EnviarA
        key={arriba.id}
        proyectos={proyectosParaEnviar(proyectos ?? [], compartiendo.recientes)}
        claveFotos={`enviar:${arriba.id}`}
        borrador={compartiendo}
        alCerrar={volver}
        alEnviar={(d, como, t, f) => void enviarCompartido(compartiendo, d, como, t, f)}
      />
    )
  const envio = arriba?.tipo === 'enviado' ? arriba.envio : capas.length === 0 ? enviado : null
  if (envio) {
    const enLaCola = cola.find((e) => e.id === envio.id)
    const comoVa: EstadoEnvio = !enLaCola
      ? 'llego'
      : enLaCola.problema
        ? { problema: enLaCola.problema }
        : sinPc !== null && !cargando
          ? 'espera'
          : 'enviando'
    return (
      <Enviado
        envio={envio}
        estado={comoVa}
        alVer={() => {
          const { destino } = envio
          if (destino.proyecto) void abrirProyecto(destino.proyecto, 'ideas')
          else abrirCapa({ tipo: 'generales', cual: destino.id })
        }}
        alListo={() => (arriba?.tipo === 'enviado' ? volver() : setEnviado(null))}
        alElegirOtro={() => void elegirOtro(envio)}
      />
    )
  }
  // Lo recién enviado, marcado en el lugar que se abrió desde Enviado.
  const origen = capas.at(-2)
  const desde = origen?.tipo === 'enviado' ? origen.envio : capas.length === 1 ? enviado : null
  const recien = desde ? (llegadas[desde.id] ?? null) : null
  if (arriba?.tipo === 'generales') {
    const esEnlace = arriba.cual === ENLACES
    const todas = ideas[SUELTAS]
    return (
      <Ideas
        opciones={[]}
        lugar={SUELTAS}
        ideas={
          todas ? { ...todas, ideas: todas.ideas.filter((i) => (i.de === 'enlace') === esEnlace) } : null
        }
        cola={cola.filter(
          (e) => e.tipo !== 'idea' || (leerAnotado(e.pedido.texto)?.tipo === 'enlace') === esEnlace,
        )}
        sinPc={sinPc}
        cargando={cargando}
        alElegir={() => {}}
        alReintentar={reintentar}
        alDescartar={(x) => void sacar(x)}
        alAbrir={(i) => void abrirIdea(SUELTAS, i)}
        proyecto={{ nombre: esEnlace ? 'Enlaces por revisar' : 'Ideas sueltas', alVolver: volver }}
        recien={recien}
      />
    )
  }
  /** Lo que se mira entero sobre el chat (T-322): el chat sigue puesto debajo. */
  const visorDelChat = (nombre: string) => {
    if (!mirando) return null
    const { clave: conv, ruta, version } = mirando
    return (
      <div className="visor-del-chat" role="dialog" aria-modal="true" aria-label={ruta}>
        <Visor
          que={/\.html?$/i.test(ruta) ? 'maqueta' : 'imagen'}
          nombre={ruta.split(/[\\/]/).pop() ?? ruta}
          linea={nombre}
          volverA="Volver al chat"
          nota={null}
          otras={[]}
          elegida={ruta}
          imagen={mirada?.k === `${conv}|${version}|${ruta}` ? mirada.imagen : undefined}
          sinPc={sinPc}
          cargando={cargando}
          conAbajo={false}
          alVolver={volver}
          alReintentar={() => {
            void traerMirada(conv, ruta, version)
            reintentar()
          }}
          alElegir={() => {}}
        />
      </div>
    )
  }
  /** El chat de un proyecto o, con `frente`, el de ese frente en paralelo (T-320): la misma pantalla. */
  const chat = (
    fila: ProyectoCelular,
    conv: ConversacionCelular | null | 'vieja',
    frente: { clave: string; nombre: string } | null,
  ) => {
    const id = claveConv(fila.id, frente?.clave ?? null)
    return (
      <>
        <Conversacion
          key={id}
          imagenes={imagenesDe(id)}
          fila={fila}
          frente={frente}
          datos={conv}
          ajustePuesto={ajustePuesto?.id === id ? ajustePuesto.ajuste : null}
          sinPc={sinPc}
          cargando={cargando}
          enviando={enviandoConv}
          error={errorConv}
          hoja={hoja}
          alAbrirHoja={(cual) => abrirCapa({ tipo: 'hoja', cual })}
          alCerrarHoja={volver}
          alAjustar={(ajuste) => void conversar(id, { accion: 'ajustar', ajuste })}
          alOlvidarError={() => setErrorConv(null)}
          alVolver={volver}
          alReintentar={() => vinculo && void traerConversacion(vinculo, id)}
          alEnviar={(texto, fotos, nueva, ajuste) =>
            conversar(id, {
              accion: 'enviar',
              texto,
              ...(nueva ? { nueva } : {}),
              ...(ajuste ? { ajuste } : {}),
              ...(fotos.length ? { fotos: fotos.map(({ mime, base64 }) => ({ mime, base64 })) } : {}),
            })
          }
          alDetener={() => void conversar(id, { accion: 'detener' })}
          alSacar={(cola) => void conversar(id, { accion: 'sacar', cola })}
          alMandarCola={() => void conversar(id, { accion: 'mandar-cola' })}
          {...(frente ? {} : { alAnteriores: () => void abrirAnteriores(fila) })}
          alAbrirPregunta={(codigo) =>
            void abrirPregunta(fila.id, { codigo } as PreguntaCelular, () =>
              setErrorConv(
                frente
                  ? `${codigo} ya no espera tu respuesta, o todavía no llegó del frente al proyecto.`
                  : `${codigo} ya no espera tu respuesta.`,
              ),
            )
          }
        />
        {visorDelChat(fila.nombre)}
      </>
    )
  }
  if (arriba?.tipo === 'anteriores')
    return (
      <Anteriores
        fila={arriba.fila}
        lista={arriba.lista}
        frentes={arriba.frentes}
        sinPc={sinPc}
        cargando={cargando}
        alVolver={volver}
        alReintentar={() => void traerAnteriores(arriba.fila, sinPc ?? 0)}
        alAbrir={(a) => void abrirLeida(arriba.fila, a)}
        alAbrirFrente={(f) => void abrirFrente(arriba.fila, f)}
      />
    )
  if (arriba?.tipo === 'leida')
    return (
      <>
        <Leida
          imagenes={imagenesDe(arriba.fila.id)}
          fila={arriba.fila}
          anterior={arriba.anterior}
          datos={arriba.datos}
          sinPc={sinPc}
          cargando={cargando}
          alVolver={volver}
          alReintentar={() => void traerLeida(arriba.fila, arriba.anterior, sinPc ?? 0)}
          siguiendo={enviandoConv}
          error={errorConv}
          alSeguir={() => void seguirLeida(arriba.fila, arriba.anterior)}
        />
        {visorDelChat(arriba.fila.nombre)}
      </>
    )
  if (arriba?.tipo === 'general') return chat(arriba.fila, arriba.conv, null)
  if (arriba?.tipo === 'frente') return chat(arriba.fila, arriba.conv, arriba.frente)
  if ((arriba?.tipo === 'frentes' || arriba?.tipo === 'camino') && capaFrentes?.tipo === 'frentes') {
    const { fila, datos } = capaFrentes
    const comun = {
      nombre: fila.nombre,
      datos,
      sinPc,
      cargando,
      alVolver: volver,
      alReintentar: () => void traerFrentes(fila.id),
    }
    const frentes = datos === null || datos === 'vieja' ? [] : datos.frentes
    // Sin frentes todavía, solo los hitos: su camino, sin pasar por una lista de uno (como en la PC).
    const unico = arriba.tipo === 'frentes' && frentes.length === 1 ? frentes[0] : undefined
    if (arriba.tipo === 'frentes' && unico?.clave !== HITOS)
      return (
        <Frentes
          {...comun}
          clave={`frentes:${fila.id}`}
          alAbrir={(f) => {
            olvidarLugar(`camino:${fila.id}:${f.clave}`)
            setDichoFrente(null)
            abrirCapa({ tipo: 'camino', clave: f.clave, nombre: f.nombre })
          }}
        />
      )
    const f = arriba.tipo === 'camino' ? frentes.find((x) => x.clave === arriba.clave) : unico
    return (
      <CaminoFrente
        {...comun}
        clave={arriba.tipo === 'camino' ? `camino:${fila.id}:${arriba.clave}` : `frentes:${fila.id}`}
        titulo={f?.nombre ?? (arriba.tipo === 'camino' ? arriba.nombre : 'Frentes')}
        f={f}
        dicho={dichoFrente}
        esperando={(codigo) => enCola(fila.id, codigo)}
        alAbrirPregunta={(codigo) => {
          setDichoFrente(null)
          void abrirPregunta(fila.id, { codigo } as PreguntaCelular, () =>
            setDichoFrente(`${codigo} ya no espera tu respuesta.`),
          )
        }}
      />
    )
  }
  if (arriba?.tipo === 'dias') {
    const de = capas.at(-2)
    if (de?.tipo === 'proyecto')
      return (
        <DiasAnteriores
          nombre={de.fila.nombre}
          pasos={de.datos?.antes ?? []}
          sinPc={sinPc}
          cargando={cargando}
          alVolver={volver}
          alReintentar={reintentar}
        />
      )
  }
  if (arriba?.tipo === 'proyecto' || arriba?.tipo === 'maqueta') {
    const proyecto = [...capas].reverse().find((c) => c.tipo === 'proyecto')
    if (proyecto?.tipo === 'proyecto') {
      const { fila } = proyecto
      const id = fila.id
      const conv = proyecto.conv === 'vieja' ? null : proyecto.conv
      const seccion: SeccionProyecto = arriba.tipo === 'maqueta' ? 'diseno' : proyecto.seccion
      const esperando = (codigo: string) => enCola(id, codigo)
      let pantalla: ReactNode = null
      if (arriba.tipo === 'maqueta') {
        const archivo = arriba.version ?? arriba.maqueta.archivo
        pantalla = (
          <Maqueta
            m={arriba.maqueta}
            seccion={arriba.seccion}
            version={arriba.version}
            imagen={imagenesMaq[`${id}:entera:${archivo}`]}
            sinPc={sinPc}
            cargando={cargando}
            alVolver={volver}
            alReintentar={() => {
              pedidasMaq.current.delete(`${id}:entera:${archivo}`)
              void traerImagen(id, archivo, 'entera')
            }}
            alVersion={(version) => {
              setCapas((cs) => cs.map((x) => (x === arriba ? { ...arriba, version } : x)))
              void traerImagen(id, version ?? arriba.maqueta.archivo, 'entera')
            }}
          />
        )
      } else if (seccion === 'chat') pantalla = chat(fila, proyecto.conv, null)
      else if (seccion === 'ideas')
        pantalla = (
          <Ideas
            opciones={[]}
            lugar={id}
            ideas={ideas[id] ?? null}
            cola={cola}
            sinPc={sinPc}
            cargando={cargando}
            alElegir={() => {}}
            alAnotar={() => abrirAnotar(id)}
            alReintentar={reintentar}
            alDescartar={(x) => void sacar(x)}
            alAbrir={(i) => void abrirIdea(id, i)}
            proyecto={{ nombre: fila.nombre, alVolver: volver }}
            recien={recien}
          />
        )
      else if (seccion === 'diseno')
        pantalla = (
          <Diseno
            fila={fila}
            diseno={proyecto.diseno}
            imagenes={Object.fromEntries(
              Object.entries(imagenesMaq)
                .filter(([k]) => k.startsWith(`${id}:mini:`))
                .map(([k, v]) => [k.slice(`${id}:mini:`.length), v]),
            )}
            sinPc={sinPc}
            cargando={cargando}
            alVolver={volver}
            alReintentar={() => vinculo && void traerDiseno(vinculo, id)}
            alVer={(m) => void traerImagen(id, m.archivo, 'mini')}
            alAbrir={(m, g) => abrirMaqueta(fila, m, g)}
          />
        )
      else
        pantalla = (
          <Proyecto
            fila={fila}
            abierto={proyecto.datos}
            sinPc={sinPc}
            cargando={cargando}
            alVolver={volver}
            alReintentar={reintentar}
            alAbrirPregunta={(q) => void abrirPregunta(id, q)}
            esperando={esperando}
            alManejarAvance={(accion) => manejarAvance(id, accion)}
            alVerDias={() => abrirCapa({ tipo: 'dias' })}
            alVerFrentes={() => void abrirFrentes(fila)}
            alVerChat={() => void elegirSeccion('chat')}
          />
        )
      return (
        <div className="con-pestanas">
          {pantalla}
          <AbajoProyecto
            nombre={fila.nombre}
            elegida={seccion}
            frenan={preguntasQueFrenan(proyecto.datos?.preguntas ?? [], esperando)}
            // Sin la PC, lo que se ve es de antes: nada late.
            trabajando={
              sinPc === null &&
              ((fila.trabajando ?? 0) > 0 || fila.avanza !== null || conv?.estado === 'trabajando')
            }
            alElegir={(x) => void elegirSeccion(x)}
          />
        </div>
      )
    }
  }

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
          general={general}
          alAbrirGeneral={(g) => void abrirGeneral(g)}
          alReintentar={reintentar}
          arriba={
            <>
              <AppNueva
                estado={act}
                alActualizar={() => void actualizarApp()}
                alInstalar={() => void instalarApp()}
              />
              {conQuienAhora && (
                <OfrecerAvisos
                  estado={avisos}
                  descartado={avisosNo}
                  negado={avisosNegado}
                  ocupado={avisosOcupado}
                  alActivar={() => void activarAvisos()}
                  alAhoraNo={ahoraNoAvisos}
                  alAjustes={() => void Avisos.abrirAjustes().catch(() => {})}
                />
              )}
            </>
          }
          abajo={
            conQuienAhora && (
              <PieAvisos
                estado={avisos}
                descartado={avisosNo}
                ocupado={avisosOcupado}
                alActivar={() => void activarAvisos()}
                alApagar={() => void apagarAvisos()}
              />
            )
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
          alAbrir={(q) => void mostrarPregunta(q)}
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
          alAnotar={() => lugar && abrirAnotar(lugar)}
          alAbrir={(i) => lugar && void abrirIdea(lugar, i)}
          alReintentar={reintentar}
          alDescartar={(id) => void sacar(id)}
        />
      )}
      {pestana === 'apps' && (
        <Apps
          apps={apps}
          instaladas={instaladas}
          progreso={progresoApps}
          sinPc={sinPc}
          cargando={cargando}
          alBajar={(a) => void bajarDeProyecto(a)}
          alInstalar={(a) => void instalarDeProyecto(a)}
          alAbrir={(a) => void abrirDeProyecto(a)}
          alReintentar={reintentar}
        />
      )}
      <Abajo
        elegida={pestana}
        frenan={frenan}
        actualizables={
          Array.isArray(apps)
            ? apps.filter((a) => queHacer(a, instaladas[a.paquete]) === 'actualizar').length
            : 0
        }
        alElegir={setPestana}
      />
    </div>
  )
}
