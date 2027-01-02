// El puente entre la ventana y el proceso principal (05-arquitectura.md › Componentes): una lista cerrada de
// pedidos y eventos. Los tipos los ven los dos lados; lo que llega desde la ventana se valida en `main/ipc/`.

import type { EntradaVista, EsperaReinicio, VersionQueNoSalio } from './actualizar'
import type { AdjuntoPedido, AdjuntoVista } from './adjuntos'
import type { AgenteTrabajo } from './agentes'
import type { AnchosConversacion } from './ancho-conversacion'
import type { ProgramaEnMarcha } from './avanzando'
import type {
  EntradaAbierta,
  HechoBiblioteca,
  HechoPublicar,
  LecturaBiblioteca,
  PorPublicar,
  RepasoPublicar,
  TrozoCambio,
  VersionesDeEntrada,
  VersionNuevaBiblioteca,
} from './biblioteca'
import type { Navegador, VistaCapacidades } from './capacidades'
import type { EstadoCelular, OfertaAppCelular } from './celular'
import type { CapacidadesMotor, ComandoMotor, ListaComandos } from './comandos'
import type { ConsolaVista, GuardadoConsola, PedidoCierre, SalidaConsola } from './consolas'
import type { EstadoDemo, ModoDemo } from './demo'
import type { CambioDiseno, PedidoDiseno, VistaDiseno } from './diseno'
import type { AhoraEncargos, OrdenDeCola, ResumenEncargos } from './encargos-vista'
import type {
  CambioEnlace,
  ClaseEtiqueta,
  EstadoEnlace,
  ListaEnlaces,
  PorVerDeProyecto,
  ProyectoDeEnlace,
  ResultadoAnotar,
} from './enlaces'
import type { EstadoDesdeIdeas, IdeasDeProyecto, NotaIdea, ResultadoAnotarIdea, ResultadoIdea } from './ideas'
import type { InformeLeido, VistaInforme } from './informe'
import type { ListaMascotas, MascotaElegida } from './mascotas'
import type { ImagenDelPortapapeles, ImagenPegada, VistaDeEnlace } from './notas'
import type { Changelog } from './novedades'
import type { Movimientos } from './pestanas-chat'
import type { AvisoPlugin, ConfirmarPlugin, PanelPluginVista, PluginVista, ResultadoVer } from './plugins'
import type { Borrador } from './respuestas'
import type { ListaSkills, NovedadFramework, ProyectoFramework, SkillProyecto } from './skills'
import type {
  AppAndroidTienda,
  CapturaElegida,
  DatosFichaTienda,
  EnLaTienda,
  FichaTiendaVista,
  InstalandoTienda,
  LecturaTienda,
  LineaDelRepaso,
  MaquetaParaTienda,
  ParteDelRepaso,
  RepasandoTienda,
  ResultadoTienda,
  VistaPublicar,
} from './tienda'
import type { Estado, PlanEliminacion } from './tipos'
import type { TipoProyecto } from './tipos-proyecto'
import type { TrabajoProyecto } from './trabajo'
import type { EstadoTurnoPc } from './turno-pc'
import type { QueHacerConElTurno, TurnoUsuarioVisto } from './turno-usuario'
import type { ContenidoDocumento, OpcionPregunta, ScriptVista } from './visor'

/** Lo que la tarjeta de un proyecto necesita para dibujarse (04-ux.md › W-2). La ventana no decide nada. */
export interface TarjetaProyecto {
  nombre: string
  /** La carpeta de una mascota propia (frente Mascotas, MS-W3): solo su vista previa y sus archivos. */
  mascota?: true
  ruta: string
  /** Letra que se muestra cuando el proyecto no tiene ícono. */
  inicial: string
  /** null = el proyecto no tiene `.proyecto.json` (o está dañado: ver `problema`). */
  estado: Estado | null
  descripcion: string
  archivado: boolean
  /** El día en que se archivó desde Iridium (AAAA-MM-DD); null si no se sabe. */
  archivadoEl?: string | null
  /** Proyecto que lo reemplaza (solo En rescate). */
  reemplazadoPor: string | null
  /** El ícono como dirección `data:` (la ventana no lee el disco); null = sin ícono. */
  icono: string | null
  /** Si el `.proyecto.json` existe pero no se puede usar: por qué. */
  problema: string | null
  /** El tipo de la ficha (D-221); sin ficha o sin el campo, app. */
  tipo?: TipoProyecto
  /** Es el proyecto de la demo (`"demo": true` en su ficha, D-264): la tarjeta lleva la pastilla «demo». */
  demo?: true
  /** null = el proyecto no tiene `docs/estado.md` (o no se reconoce nada). */
  hito: {
    numero: number | null
    nombre: string | null
    proximoPaso: string | null
    /** El frente en curso y su paso: la tarjeta no lo dice (D-408); avisa que cambió lo que el avance puede tomar. */
    frente?: { nombre: string; paso: string | null }
  } | null
  /** Las `Q-n` sin responder del proyecto, cuántas de ellas frenan (D-010, D-019) y las respondidas sin procesar. */
  preguntas: { sinResponder: number; frenan: number; respondidas: number }
  /** Los comentarios de la Revisión abiertos (`docs/revision/`): esperan a la IA, no al usuario. */
  revision: number
  /** Las skills del proyecto (`.claude/skills/`): con alguna, su barra muestra Skills (R-8). */
  skills: number
  /**
   * El framework (frente Orden, W-2): con él, lo que el control encuentra mal escrito ahora, como lo ve la IA
   * (`docs/estado.md:12 — …`) y las novedades del framework que le tocan (T-64, D-118); `'viejo'`, todavía no pasó;
   * null, sin `docs/estado.md`.
   */
  framework: { avisos: string[]; novedades?: NovedadFramework[] } | 'viejo' | null
  /**
   * El último cambio del proyecto (ms), que ordena la grilla (D-136): el último commit o lo último escrito en `docs/`,
   * lo más reciente de los dos; null si no tiene ninguno.
   */
  ultimoCambio: number | null
  /**
   * Lo que abre el proyecto (frente Abrir, AB-1, D-156): el script marcado `ejecutar` en `docs/scripts.md`, su tipo y
   * el detalle del botón «Ejecutar Alfa» (D-155); null sin marca. Opcional: sin decir, no tiene.
   */
  ejecutar?: { como: 'escritorio' | 'pagina' | 'consola'; detalle: string } | null
}

/**
 * La carpeta de Iridium dentro de la carpeta de proyectos (D-087, como el `.obsidian` de un vault): Ideas y Skills.
 * La grilla no la muestra (empieza con punto).
 */
export const CARPETA_IRIDIUM = '.iridium'

/** La carpeta de Iridium (D-083, D-087): Ideas y Skills, aparte de los proyectos. */
export interface CarpetasIridium {
  carpeta: string
  /** La carpeta del chat general (D-060); null si no está. */
  ideas: TarjetaProyecto | null
  /** La carpeta del chat de Skills (D-068); null si no está. */
  skills: TarjetaProyecto | null
  /** La carpeta del tema propio (T-75), para hablar con la IA; null hasta que se hace. */
  tema?: TarjetaProyecto | null
  /** Las carpetas de las mascotas propias (frente Mascotas, MS-9), para hablar con la IA. */
  mascotas?: TarjetaProyecto[]
  /**
   * Las de antes que faltan en `.iridium` (sueltas en la carpeta de proyectos, o en otra carpeta de Iridium): se ofrece
   * mudarlas y, mientras tanto, se usan ellas. null si no hay nada para mudar.
   */
  mudanza: { ideas: string | null; skills: string | null; biblioteca: string | null } | null
}

export type ListaProyectos =
  | { tipo: 'lista'; raiz: string; proyectos: TarjetaProyecto[]; iridium: CarpetasIridium }
  | { tipo: 'error'; raiz: string; mensaje: string; iridium: CarpetasIridium }

/** Cómo terminó Mover (la mudanza). */
export type ResultadoMudanza =
  | { tipo: 'ok'; lista: ListaProyectos; avisos: string[] }
  | { tipo: 'cancelada' }
  | { tipo: 'error'; mensaje: string }

/** Lo que la app recuerda entre una vez y otra (05-arquitectura.md › Modelo de datos, `config.json`). */
export interface Preferencias {
  verArchivados: boolean
  /** Ancho de la conversación de cada vista (D-098), en píxeles. */
  anchoConversacion: AnchosConversacion
  /** Ancho de la lista de la sección Skills (R-6), en píxeles. */
  anchoListaSkills: number
  /** Ancho de la lista de la sección Ideas (modulos/inicio/), aparte del de Skills. */
  anchoListaIdeas: number
  /** Ancho de la columna de los frentes en Frentes (R-162), en píxeles: se arrastra de su borde derecho. */
  anchoColumnaFrentes: number
  /** Alto del panel de las consolas abierto (T-116, I-10), en píxeles: se arrastra de su borde de arriba. */
  altoConsolas: number
  /** Ancho del texto en el lector de Docs (D-035, Q-51). */
  anchoHoja: AnchoHoja
  /** El color de lo activo (frente Pulido, D-197), elegido en Ajustes › Apariencia. */
  acento: Acento
  /** El tema propio prendido (T-75, D-298): apagado, Iridium se ve en el negro y el tema queda guardado. */
  temaPropio: boolean
  /** La mascota del turno (frente Mascotas, D-352): null es Ninguna, como viene. */
  mascota: MascotaElegida
  /** Los proyectos abiertos como pestañas, en orden (D-043): quedan aunque no trabajen. */
  pestanas: string[]
  /**
   * El modelo y el esfuerzo elegidos en el chat de cada proyecto (C-58), por ruta: valen para su conversación; Nueva
   * los saca y la siguiente vuelve al preferido (T-229).
   */
  ajustesIa: Record<string, AjusteIa>
  /** La IA y el modelo preferidos de cada una (T-229), en Ajustes › IA: con ellos arrancan los chats y el avance solo. */
  iaPreferida: IaPreferida
  /** El frente elegido en la Bandeja de entrada de cada proyecto (R-55), por ruta; sin él, Todos. */
  filtrosBandeja: Record<string, string>
  /** Las preguntas que el usuario plegó en la Bandeja de cada proyecto (R-104), por ruta; las demás van abiertas. */
  qPlegadas: Record<string, string[]>
  /** Cuándo se movió, se vio y se cerró cada conversación (PA-23), por carpeta (`claveChat`): sus pestañas en el chat. */
  movimientosChat: Movimientos
  /** El proyecto que estaba abierto al cerrar: al abrir Iridium se vuelve a él (D-060); null = el inicio. */
  abierto: string | null
  /** Los ajustes de la ventana de Ajustes (D-065, modulos/apariencia/): los nombres y el tono. */
  /** Vacío = «Vos». */
  nombreUsuario: string
  /** Vacío = «IA». */
  nombreIa: string
  /** La imagen de perfil de la IA en la conversación (T-72), como `data:` achicada; vacía = un círculo con su inicial. */
  imagenIa: string
  /** El color de la IA en la conversación (T-72, D-223), `#rrggbb`; vacío = el naranja de Claude. */
  colorIa: string
  /** El estilo de respuesta de Claude Code para las sesiones de Iridium (su nombre); vacío = el de Claude Code. */
  tono: string
  /** Abrir el período de Claude mientras no está (frente Arranque, AR-1): apagado al principio. */
  arranque: AjusteArranque
  /** Los proyectos con la actualización automática apagada (frente Abrir, D-154): las demás, prendidas. */
  actualizacionApagada: string[]
  /** Los proyectos con la sincronización sola de Git apagada (Ajustes › Git, D-222): los demás, prendida. */
  sincroniaApagada: string[]
  /** El avance solo (frente Frentes, FS-2): apagado al principio. */
  avanceSolo: AjusteAvance
  /** Los proyectos y los frentes con el avance solo apagado (FS-3). */
  avanceApagado: AvanceApagado
  /** Los proyectos que trabajan por encargos (T-339, D-414). Se cambia con `ponerPorEncargos`. */
  porEncargos: string[]
  /** Los que lo prenden o lo sacan solos cuando termine lo que está en marcha (D-415). */
  encargosEnEspera: { ruta: string; prender: boolean }[]
  /** El sonido al terminar la IA su trabajo (T-52, D-183): prendido al principio. */
  sonido: AjusteSonido
  /** El botón «Apagar al terminar» en la conversación (T-134, D-195): escondido al principio. */
  botonApagar: boolean
  /** Lo que se manda con la IA trabajando (T-198): sale en el momento (se suma a su turno) o queda en cola. */
  conIaTrabajando: ConIaTrabajando
  /** Lo que tiene la IA en las sesiones de Iridium (Capacidades, D-189): todo apagado y ningún conector apagado. */
  capacidades: AjusteCapacidades
}

/** Qué pasa con lo que se manda con la IA trabajando sin tocar «Poner en cola» (T-198): `ahora` al principio. */
export type ConIaTrabajando = 'ahora' | 'cola'

/** Capacidades (T-28, D-189): el navegador, la PC y los conectores apagados, solo para las sesiones de Iridium. */
export interface AjusteCapacidades {
  /** Claude in Chrome (PA-I5). */
  navegador: boolean
  /** Windows-MCP (PA-I6). */
  pc: boolean
  /** Por el nombre con que los nombra Claude Code (`plugin:design:figma`). */
  conectoresApagados: string[]
}

/** Los sonidos para elegir en Ajustes › Notificaciones (T-52); se arman en la ventana, sin archivos. */
export type SonidoFin = 'campana' | 'dos-notas' | 'gota' | 'acorde'

/** El sonido al terminar (T-52, D-183): cuál, y si suena también con lo que toma el avance solo. */
export interface AjusteSonido {
  prendido: boolean
  cual: SonidoFin
  /** También cuando termina un paso del avance solo (apagado al principio: suele ser de noche). */
  conAvance: boolean
}

/** Apagar al terminar (T-134, D-195): si está armado y, con todo quieto, cuándo se apaga la PC. */
export interface EstadoApagar {
  armado: boolean
  /** Cuándo termina la cuenta (ms); null mientras alguna IA trabaja o espera lo de fondo. */
  apagaEn: number | null
  /** Cuántas conversaciones trabajan o esperan lo de fondo: hasta que terminen, no cuenta. */
  esperando: number
  /** No se pudo apagar: queda desarmado. */
  fallo?: string
}

/** Cuánto cuesta un paso de la ruta (Frentes, D-175): una iteración, no el frente entero. */
export type TamanoPaso = 'chico' | 'mediano' | 'grande'

/** El avance solo (Frentes, FS-2, D-178): cuándo toma pasos la IA sin el usuario. */
export interface AjusteAvance {
  prendido: boolean
  /** null = siempre; si no, de `desde` a `hasta` (`HH:MM` local; puede cruzar la medianoche). */
  horario: { desde: string; hasta: string } | null
  /** Cuántos minutos sin usar Iridium antes de tomar un paso. */
  minutosSinUsar: number
  /** El % de cada período de 5 horas que no toca. */
  libre: number
  /** Hasta qué % de la semana. */
  semana: number
  /** Los tamaños que acepta. */
  tamanos: TamanoPaso[]
  /** Cuántos pasos a la vez, cada uno en un proyecto distinto (En paralelo, D-226): de 1 a 4. */
  aLaVez: number
  /** Solo con Iridium sin usar y ninguna sesión del usuario trabajando, como antes de D-226. */
  soloSinUsar: boolean
  /**
   * Frentes en paralelo (T-189, D-274): con un paso del avance trabajando un frente en la carpeta del proyecto, toma otro
   * frente del mismo proyecto en una copia aparte. Apagado, un paso por proyecto, como antes.
   */
  frentesEnParalelo: boolean
  /** Cómo empiezan los proyectos nuevos (D-220): apagados, o prendidos como hasta ahora. */
  nuevosApagados: boolean
  /**
   * Con qué modelo trabaja (frente OpenAI, T-177, D-252): null, el de Claude de cada proyecto (al principio); uno de
   * Claude, ese en todos; uno de Codex, Codex en todos, con su uso. Si el elegido deja de estar, el de Claude.
   */
  modelo: string | null
  /**
   * El tope del enjambre (T-197, D-284): cuántas IA a la vez cuando se lo lanza con **Enjambre**, de 1 a 6 (de
   * entrada 4), contando las copias.
   */
  enjambre: number
}

/**
 * El enjambre (T-197, D-284): el avance solo lanzado a mano, sin esperar «Cuándo», hasta su tope. Termina solo cuando
 * no queda nada que pueda ir solo, o con su ✕.
 */
export interface EstadoEnjambre {
  activo: boolean
  /** Cuándo se lanzó (ms); null si no está activo. */
  desde: number | null
  tope: number
  /** Los pasos del avance que trabajan ahora. */
  trabajando: number
  /** Cuántos pasos tomó desde que se lanzó (o el último, si ya terminó). */
  tomados: number
  /** Está mirando los proyectos para tomar (R-182): el botón lo dice mientras no trabaja ninguna. */
  buscando: boolean
  /** Lo que tiene algo por hacer y no tomó en la última mirada, con por qué (R-182). */
  esperan: EsperaEnjambre[]
  /** Lo que frenó a todos en la última mirada (R-182): sin uso libre, sin la sesión de Claude o por apagarse; null si nada. */
  freno: FrenoEnjambre | null
  /** Cómo terminó el último, para el aviso de Proyectos; null mientras sigue o si nunca se lanzó. */
  /** `cortado`: se terminó deteniendo las conversaciones que abrió (Q-419); `fallo`, con su `detalle` (R-182). */
  fin: {
    cuando: number
    motivo: 'listo' | 'nada' | 'quieto' | 'a-mano' | 'cortado' | 'fallo'
    tomados: number
    esperan?: EsperaEnjambre[]
    freno?: FrenoEnjambre | null
    detalle?: string
  } | null
}

/**
 * Por qué el enjambre no tomó lo de un proyecto (R-182): lo estás usando, ya trabaja una IA ahí, el avance solo está
 * apagado ahí, lo suyo ya se tomó hace poco, no entra en el uso que queda, o lo suyo no puede ir en una copia aparte.
 */
export type MotivoEspera = 'usando' | 'trabajando' | 'apagado' | 'reciente' | 'uso' | 'copia'
export interface EsperaEnjambre {
  nombre: string
  motivo: MotivoEspera
  /** Con `uso` (D-328): cuánto pide libre lo más chico que tiene y cuánto queda, «pide 26 % libre y quedan 13 %». */
  detalle?: string
}
/** Lo que frena a todos: sin uso libre, sin la sesión de Claude o con Cerrar o Apagar al terminar armado. */
/** `actualizar`: le deja lugar a una versión nueva de Iridium que ya esperó su plazo (T-430). */
export type FrenoEnjambre = 'sin-uso' | 'sin-sesion' | 'apagar' | 'actualizar'

/**
 * Por qué el avance solo no toma nada ahora (T-358): apagado; fuera del horario; estás usando Iridium; una IA tuya
 * trabaja (`proyectos`); no queda uso (`hasta`, si se sabe cuándo se libera); espera a que entre una versión nueva de
 * Iridium (`hasta`, lo más que espera); Claude Code sin sesión; Cerrar o Apagar al terminar armado; lo que hay no puede
 * ir ahora (`esperan`); o no hay nada para tomar.
 */
export type MotivoFrenoAvance =
  | 'apagado'
  | 'horario'
  | 'usando'
  | 'tuyas'
  | 'sin-uso'
  | 'actualizar'
  | 'sin-sesion'
  | 'apagar'
  | 'esperan'
  | 'nada'
export interface FrenoAvance {
  motivo: MotivoFrenoAvance
  hasta?: number
  proyectos?: string[]
  esperan?: EsperaEnjambre[]
}

/** Cómo va el avance solo, para Ajustes y el cartel del enjambre (T-358). */
export interface EstadoAvance {
  /** Los pasos suyos que trabajan ahora. */
  trabajando: number
  /** Por qué no toma otro; null si no lo frena nada (o ya trabajan todos los que entran a la vez). */
  freno: FrenoAvance | null
  /**
   * El último rato largo en que no tomó nada mientras no estabas: al mirarlo ya estás usando Iridium, y eso taparía lo
   * que lo frenó de noche. Se olvida al cerrar Iridium.
   */
  antes: { freno: FrenoAvance; desde: number; hasta: number } | null
}

/**
 * Por qué el enjambre no tomaría ahora una cosa (la vista previa del cartel): apagado ahí; el proyecto lo estás usando o
 * ya trabaja una IA en su carpeta; su frente ya tiene una copia abierta o choca con una; es del Núcleo y la carpeta
 * está ocupada; su frente no dice qué toca; choca con el frente que trabaja; no puede abrir su copia (con el `detalle`);
 * ya se tomó hace poco; es de un tamaño que Ajustes no deja; o no entra en el uso que queda (con el `detalle`).
 */
export type MotivoCandidato =
  | 'apagado'
  | 'usando'
  | 'trabajando'
  | 'copia-abierta'
  | 'nucleo'
  | 'sin-toca'
  | 'choca'
  | 'copia'
  | 'reciente'
  | 'tamano'
  | 'uso'

/** Una cosa que el enjambre encontró para hacer en un proyecto: la toma (`motivo` null) o por qué no. */
export interface CandidatoEnjambre {
  /** El paso, «Tus respuestas (Q-3)», «Revisar las ideas y los frentes» o «Ponerse al día con el framework». */
  que: string
  /** El frente del paso; «Núcleo» para un trabajo sin frente; null si no es un paso. */
  frente: string | null
  tamano: TamanoPaso
  /** Iría en una copia aparte del proyecto, no en su carpeta. */
  enCopia: boolean
  motivo: MotivoCandidato | null
  detalle?: string
}

/**
 * Lo que el enjambre tomaría si se lanzara ahora, proyecto por proyecto, y lo que no con su porqué: el cartel lo muestra
 * antes de lanzar y mientras corre. No toma ni gasta nada: usa el uso que ya se conoce.
 */
export interface VistaEnjambre {
  /** Lo que frena a todos ahora; null si nada. */
  freno: FrenoEnjambre | null
  /** Cuántos pasos del avance trabajan ya. */
  trabajando: number
  /** Lo que queda del período para tomar, en % (lo libre menos lo que reservan los que trabajan); null si no se sabe. */
  libre: number | null
  proyectos: { nombre: string; candidatos: CandidatoEnjambre[] }[]
  /** Los proyectos que no se miran: su conversación se usó fuera de Iridium hace poco. */
  afuera: string[]
}

/**
 * Lo que el avance solo tiene para tomar en un proyecto (R-196): el robot de su tarjeta. Las mismas cosas que la vista
 * previa del enjambre, sin mirar el uso que queda.
 */
export interface DisponibleAvance {
  ruta: string
  candidatos: CandidatoEnjambre[]
}

/** Lo apagado del avance solo (FS-3): lo que no está, prendido. */
export interface AvanceApagado {
  proyectos: string[]
  frentes: { ruta: string; carpeta: string }[]
}

/** El arranque del período de 5 horas (D-146): si está prendido y la hora del primero, `HH:MM` local. */
export interface AjusteArranque {
  prendido: boolean
  hora: string
}

/** Lo que pasó en un momento del arranque (D-149 › 6). */
export type ResultadoArranque =
  | 'arranco'
  | 'periodo-abierto'
  | 'nada-listo'
  | 'semana'
  | 'sin-uso'
  | 'sin-sesion'
  /** El avance solo no pudo preparar la copia de un frente en paralelo (D-274 › 4): no entra al aviso. */
  | 'fallo'
  /** Iridium se apaga o se cierra al terminar (T-134, T-192, Q-404): no empieza nada nuevo. No entra al aviso. */
  | 'se-cierra'

/** Un momento del arranque para mostrar (AR-2 a AR-4). */
export interface RenglonArranqueVista {
  cuando: number
  resultado: ResultadoArranque
  /** El proyecto que arrancó, con cómo va la conversación que le abrió; null si no arrancó. */
  proyecto: {
    ruta: string
    nombre: string
    estado: 'trabajando' | 'terminada' | 'detenida' | 'error'
    /** Trabaja de nuevo (le escribiste): cómo había terminado su turno anterior. */
    ultimo?: 'terminada' | 'detenida' | 'error'
    /** Las preguntas que dejó y cuántas frenan. */
    preguntas: number
    frenan: number
  } | null
  /** Lo tomó el avance solo (FS-5): el paso, si no fueron las respuestas de la Bandeja. */
  avance?: { frente: string; texto: string } | null
  /** Se quedó sin uso (D-194): se vuelve a tomar cuando se libera. */
  agotado?: boolean
  /** El paso trabajó en una copia aparte (D-274 › 8): el renglón dice «en paralelo». */
  enCopia?: boolean
  /** Su copia no se pudo juntar con el proyecto: el renglón lo dice en ámbar. */
  sinJuntar?: boolean
}

/** Una app que se armó sola mientras no estaba el usuario (frente Abrir, T-86): un renglón más del aviso al volver. */
export interface ArmadoSinUsarVista {
  cuando: number
  ruta: string
  nombre: string
  /** `lista`: se armó con la app abierta y la versión nueva entra al cerrarla (T-193). */
  resultado: 'ok' | 'falla' | 'lista'
  motivo: string | null
}

/** El arranque para la ventana: el detalle del uso y el aviso al volver. */
export interface EstadoArranque {
  prendido: boolean
  /** El próximo momento; null apagado. */
  proximo: number | null
  /** Lo que pasó en los últimos 7 días, el más nuevo primero. */
  semana: RenglonArranqueVista[]
  /** Lo que muestra el aviso al volver (AR-4), del más viejo al más nuevo; vacío, sin aviso. */
  aviso: RenglonArranqueVista[]
  /** Las apps que se armaron solas y el aviso no mostró, del más viejo al más nuevo: la última de cada una. */
  armados: ArmadoSinUsarVista[]
  /** Todas las apps que se armaron solas en los últimos 7 días, del más viejo al más nuevo (Novedades, T-214). */
  armadosSemana?: ArmadoSinUsarVista[]
  /** Lo que gastó de verdad cada tamaño de paso del avance solo, en los últimos 7 días (T-122); falta si no se midió. */
  tamanos?: GastoTamanos
  /** Lo mismo con Codex, en su ventana y con su plan (T-227); falta si no se midió. */
  tamanosCodex?: GastoTamanos
  /** Cómo va el avance solo y por qué no toma nada (T-358). */
  avance?: EstadoAvance
}

/** Lo que gastó un tamaño de paso del avance solo (T-122): `pocos` con menos de 2 pasos que sirven para medir. */
export interface GastoDeUnTamano {
  tamano: TamanoPaso
  pasos: number
  /** La mediana y el máximo de lo gastado, en % del período de 5 horas; null sin pasos. */
  mediana: number | null
  maximo: number | null
  veredicto: 'pocos' | 'acorde' | 'menos' | 'mas'
  /** Lo que el avance solo pide libre del período para empezar uno (D-299); `medida`, si sale de lo gastado. */
  reserva: number
  medida: boolean
}

/** Los tamaños contra lo gastado (T-122), para Ajustes › Capacidades › Avance solo. */
export interface GastoTamanos {
  porTamano: GastoDeUnTamano[]
  /** Los pasos chicos o medianos que gastaron más de lo que permite su tamaño, el más nuevo primero. */
  excedidos: { cuando: number; texto: string; tamano: TamanoPaso; gasto: number }[]
  /** El primer paso medido; null sin ninguno. */
  desde: number | null
  /** La frase del aviso si algún tamaño no coincide; null si coinciden o no hay con qué medir. */
  aviso: string | null
  /** El plan de lo medido («pro», «max»; con Codex, «codex:plus»; T-213, T-227); null si no se sabe. */
  plan: string | null
  /** Lo medido es de Codex, en su ventana (T-227); sin esto, de Claude. */
  ia?: 'codex'
}

/** Lo más largo que puede ser cada texto de Ajustes. */
export const LARGO_AJUSTES = { nombreUsuario: 60, nombreIa: 40, tono: 100 } as const

/** La imagen de perfil de la IA guardada en la configuración: como mucho 1,5 MB de `data:` (T-72). */
export const LARGO_IMAGEN_IA = 1_500_000
/** Un color elegido en Ajustes: `#rrggbb` (T-72). */
export const COLOR_AJUSTE = /^#[0-9a-f]{6}$/i

/** Los proyectos con el filtro de la Bandeja recordado (R-55): los últimos que se cambiaron. */
export const PROYECTOS_CON_FILTRO = 200

/** Las preguntas plegadas que se recuerdan de un proyecto (R-104): solo las que siguen en su Bandeja. */
export const PLEGADAS_POR_PROYECTO = 200

/** Un estilo de respuesta de Claude Code (AJ-3): su nombre para Claude Code y una línea de qué cambia. */
export interface EstiloRespuesta {
  id: string
  /** null = uno propio sin descripción. */
  descripcion: string | null
}

/** Los estilos que ofrece Claude Code; null si no se pudieron leer (sin sesión, motor caído). */
export type EstilosRespuesta = EstiloRespuesta[] | null

/** La carpeta del chat general (D-060), dentro de la carpeta Iridium (D-083): ideas sueltas y lo que toca a varios. */
export const CARPETA_GENERAL = 'Ideas'

/**
 * La carpeta del chat de Skills (D-068), dentro de la carpeta Iridium (D-083): sus skills (`skills\<nombre>`) son las
 * propias, instaladas como enlaces en `%USERPROFILE%\.claude\skills`.
 */
export const CARPETA_SKILLS = 'Skills'
/** La carpeta de la biblioteca, en la carpeta Iridium (D-429). */
export const CARPETA_BIBLIOTECA = 'Biblioteca'

/** La carpeta del tema propio (T-75, D-134), dentro de la carpeta Iridium: `tema.css`, su guía y las reglas para la IA. */
export const CARPETA_TEMA = 'Tema'

/** Un texto del tema que no se lee sobre su fondo (D-134 › 4): se ve como en el negro hasta que se arregle. */
export interface ProblemaContraste {
  texto: string
  fondo: string
  /** Qué es, para el aviso: «El texto de apoyo sobre el fondo». */
  que: string
  /** La razón de contraste, con un decimal (hace falta 4,5). */
  razon: number
}

/** El tema propio como lo ve Ajustes (T-75): lo lee Iridium de `tema.css` cada vez que se guarda. */
export interface EstadoTema {
  /** La carpeta Tema, o null si todavía no se hizo. */
  carpeta: string | null
  /** El `:root { … }` que se aplica, sin los colores que no se leen; vacío si no cambia nada. */
  css: string
  /** Cuántos tokens cambia, y de ellos cuántos colores y si toca la letra. */
  tokens: number
  colores: number
  letra: boolean
  problemas: ProblemaContraste[]
  /** Los tokens del archivo que no se usan y por qué. */
  ignorados: { nombre: string; motivo: string }[]
  /** Las líneas que no se entienden. */
  errores: number
  /** Si el tema elige el acento: entonces el de Ajustes queda apagado. */
  cambiaAcento: boolean
}

export type AnchoHoja = 'angosto' | 'normal' | 'ancho'
export type Acento = 'cian' | 'verde' | 'azul' | 'violeta'

/** La lista de Skills se arrastra de su borde derecho (R-6). */
export const ANCHO_LISTA_SKILLS = { minimo: 200, inicial: 264, maximo: 640 } as const

/** La lista de Ideas, igual que la de Skills. */
export const ANCHO_LISTA_IDEAS = ANCHO_LISTA_SKILLS

/** La columna de los frentes (R-162) se arrastra de su borde derecho; de entrada, la de `--ancho-frentes`. */
export const ANCHO_COLUMNA_FRENTES = { minimo: 200, inicial: 280, maximo: 560 } as const

/** El panel de las consolas se arrastra de su borde de arriba (T-116, I-10); el inicial, el de `--alto-consolas`. */
export const ALTO_CONSOLAS = { minimo: 120, inicial: 300, maximo: 1200 } as const

/** Los niveles de esfuerzo de Claude Code (C-58, D-045), de menos a más. */
export const ESFUERZOS = ['low', 'medium', 'high', 'xhigh', 'max'] as const
export type Esfuerzo = (typeof ESFUERZOS)[number]

/** Un modelo que ofrece la suscripción, con los esfuerzos que acepta (vacío = no se elige). */
export interface ModeloIa {
  /** El que se le pasa a Claude Code (`opus`, `sonnet`, `default`…). */
  id: string
  nombre: string
  descripcion: string
  esfuerzos: Esfuerzo[]
  /** El modelo de verdad (`claude-opus-5-5`): con él se nombra «Predeterminado» (Q-77). */
  modeloReal: string | null
  /** El esfuerzo que usa Claude Code con este modelo si no se elige otro; null si no se sabe. */
  esfuerzoPredeterminado: Esfuerzo | null
  /** `codex`: un modelo de OpenAI, que trabaja con Codex (frente OpenAI, D-241); sin él, uno de Claude. */
  motor?: 'codex'
}

/** Las conversaciones y los modelos de Codex llevan este prefijo en su id (frente OpenAI, D-241). */
export const PREFIJO_CODEX = 'codex:'

/** Si una conversación o un modelo es de Codex (por su id). */
export function esDeCodex(id: string | null | undefined): boolean {
  return id?.startsWith(PREFIJO_CODEX) ?? false
}

/**
 * La versión grabada de la demo (frente Demo, D-264): un tercer motor sin IA ni cuenta. Su modelo y sus conversaciones
 * llevan este prefijo, como las de Codex el suyo; solo lo pone la demo, nunca el selector.
 */
export const PREFIJO_GRABADA = 'grabada:'
export const MODELO_GRABADA = 'grabada:demo'

/** Si una conversación o un modelo es de la versión grabada de la demo. */
export function esDeGrabada(id: string | null | undefined): boolean {
  return id?.startsWith(PREFIJO_GRABADA) ?? false
}

/**
 * El ajuste que vale hoy (OA-I4): un modelo de Codex guardado que Codex ya no ofrece (Codex sin sesión, sin uso de su
 * programa o sin ese modelo) cuenta como sin elegir, igual que lo muestra el selector. `modelos`: los de la
 * verificación lista; null mientras no se sabe, y entonces no se toca.
 */
export function ajusteVigente(ajuste: AjusteIa, modelos: readonly ModeloIa[] | null): AjusteIa {
  if (!modelos || !esDeCodex(ajuste.modelo) || modelos.some((m) => m.id === ajuste.modelo)) return ajuste
  return { modelo: null, esfuerzo: null }
}

/** Lo que se sabe de Codex sin gastar (frente OpenAI): el plan de la cuenta de ChatGPT y su uso. */
export interface CuentaCodexVista {
  plan: string | null
  /** La ventana principal de Codex: la que mira el avance solo. */
  uso: VentanaUso | null
  /**
   * Las ventanas de uso de la cuenta con cuánto dura cada una en minutos (la principal y, si el plan la tiene, la
   * segunda, que suele ser la semana), para la barra de abajo como las de Claude (R-185). Sin datos, no viene.
   */
  ventanas?: VentanaCodex[]
}

/** Una ventana de uso de Codex y cuánto dura (minutos; null si Codex no lo dice). */
export interface VentanaCodex extends VentanaUso {
  minutos: number | null
}

/** Las ventanas de Codex que muestra la barra (R-185): las que trae su cuenta o, si no las dice, la principal sola. */
export function ventanasCodex(c: CuentaCodexVista | undefined): VentanaCodex[] {
  if (!c) return []
  if (c.ventanas?.length) return c.ventanas
  return c.uso ? [{ ...c.uso, minutos: null }] : []
}

/** El nombre corto de una ventana de uso por lo que dura (R-185): «5 h», «Semana», «3 días»; sin duración, «Uso». */
export function nombreDeVentana(minutos: number | null): string {
  if (minutos === null || minutos <= 0) return 'Uso'
  const horas = Math.round(minutos / 60)
  if (horas < 24) return `${Math.max(1, horas)} h`
  const dias = Math.round(horas / 24)
  if (dias === 7) return 'Semana'
  return dias === 1 ? 'Día' : `${dias} días`
}

/** El modelo y el esfuerzo de un proyecto; null = lo que use Claude Code por defecto. */
export interface AjusteIa {
  modelo: string | null
  esfuerzo: Esfuerzo | null
}

/**
 * La IA preferida y el modelo preferido de cada una (T-229, R-184): cada conversación nueva y el avance solo arrancan
 * con el de la preferida; lo que se elige en el chat vale solo para esa conversación.
 */
export interface IaPreferida {
  ia: 'claude' | 'codex'
  claude: AjusteIa
  codex: AjusteIa
}

export const IA_PREFERIDA_INICIAL: IaPreferida = {
  ia: 'claude',
  claude: { modelo: null, esfuerzo: null },
  codex: { modelo: null, esfuerzo: null },
}

/**
 * El ajuste preferido (T-229): el de la IA preferida; con Codex sin un modelo elegido o que hoy no se ofrece
 * (`modelos`, los de la verificación; null mientras no se sabe), el de Claude.
 */
export function ajustePreferido(p: IaPreferida, modelos: readonly ModeloIa[] | null = null): AjusteIa {
  const codex = p.codex.modelo
  if (p.ia === 'codex' && esDeCodex(codex) && (!modelos || modelos.some((m) => m.id === codex)))
    return p.codex
  return p.claude
}

/** El esfuerzo preferido para un modelo (T-229): el que se eligió con él en Ajustes › IA, o null (el de siempre). */
export function esfuerzoPreferido(p: IaPreferida, modelo: string | null): Esfuerzo | null {
  if (p.claude.modelo === modelo) return p.claude.esfuerzo
  if (p.codex.modelo === modelo) return p.codex.esfuerzo
  return null
}

/** Una ventana de uso de la suscripción: cuánto se usó (0 a 100) y cuándo se libera (ms). */
export interface VentanaUso {
  usado: number
  libera: number | null
  /** Se llegó al tope: no se puede usar hasta `libera`. */
  agotada: boolean
}

/** La semana de un modelo con cuota propia (R-242): la cuenta la lleva aparte de la general. */
export interface UsoModelo extends VentanaUso {
  /** Como lo nombra Claude: «Fable». */
  nombre: string
}

/** Si el ritmo de la semana alcanza hasta que se libera (R-1). Porcentajes de la semana. */
export interface RitmoSemana {
  /** Días (con decimales) hasta que se libera. */
  diasQuedan: number
  /** En qué día de la semana va (1 a 7, el de hoy entero): sobre ellos se calcula el promedio (R-134). */
  transcurridos: number
  /** Lo que se usó por día hasta ahora, en promedio. */
  porDia: number
  /** Lo que se puede usar por día de acá al reinicio sin agotarla. */
  alcanzaPorDia: number
  /** El ritmo parejo: 100 / 7. */
  parejo: number
  /** Al ritmo de hasta ahora, cuándo se agotaría (ms); null si llega al reinicio. */
  agotaria: number | null
}

/** El uso de la suscripción (H-12, D-045), en la barra de estado. */
export interface UsoSuscripcion {
  cincoHoras: VentanaUso | null
  semana: VentanaUso | null
  /** Los modelos con cuota propia (R-242); sin ellos, vacío o sin venir. Van solo en el detalle. */
  porModelo?: UsoModelo[]
  ritmo: RitmoSemana | null
  /** Cuándo se leyó (ms). */
  leido: number
}

/** Una fila del desglose del contexto (Q-77): qué ocupa la ventana. */
export interface CategoriaContexto {
  /** El id de Claude Code (`messages`, `system_prompt`…): con él la ventana le pone nombre. */
  id: string
  /** El nombre que da Claude Code, por si el id es nuevo. */
  nombre: string
  tokens: number
  /** `usado` ocupa la ventana; `libre`, lo que queda; `reserva`, lo que Claude Code guarda para resumir. */
  clase: 'usado' | 'libre' | 'reserva'
}

/** Cuánto contexto lleva una conversación (H-12). */
export interface ContextoConversacion {
  porcentaje: number
  usados: number
  maximo: number
  /** El desglose; null si se calculó del historial (llega al terminar el próximo turno). */
  categorias: CategoriaContexto[] | null
  /** Cuánto dura la caché de la conversación (5 min o 1 h); null si no se sabe. */
  cacheMs: number | null
  /** El último pedido al modelo (ms): desde ahí corre la caché; null si no se sabe. */
  ultimoPedido: number | null
  /**
   * Llegó mientras la IA trabaja (T-270): el desglose, si hay, sale del turno anterior con lo nuevo en la conversación
   * (T-280); el exacto llega al terminar. No se guarda.
   */
  enVivo?: true
}

/** Cuándo se resume sola una conversación (T-448, D-481): a lo normal o recién cerca del máximo del modelo. */
export interface MemoriaConversacion {
  completa: boolean
  normal: number
  maximo: number
}

/** Pasado este porcentaje de contexto se marca y se sugiere Nueva (H-12). */
export const CONTEXTO_ALTO = 80

/** Una versión de Iridium armada que espera al cierre para entrar (CO-I2): `release/nueva/lista.json`. */
export interface VersionNueva {
  /** Cuándo se armó (hora local, `2026-11-01T14:05:00`). */
  fecha: string
  /** El commit armado (corto) y su primera línea. */
  commit: string
  mensaje: string
  /** Se armó con cambios sin commitear. */
  sinGuardar: boolean
  /**
   * El ayudante ya intentó ponerla y no pudo (Defecto 3, `nueva/no-entro.json`): cuándo y por qué. Sigue lista y se
   * reintenta en el próximo cierre. null = todavía no se intentó.
   */
  noEntro: { fecha: string; motivo: string } | null
}

/** Commits de Iridium que la app de uso diario todavía no tiene (CO-I6): se ofrece Armar. */
export interface SinArmar {
  /** La carpeta del código de Iridium (un proyecto más de la grilla: con su IA trabajando no se ofrece). */
  carpeta: string
  /** El último commit (corto) y su primera línea; null si ya está armado (en `main` o en la versión lista). */
  pendiente: { commit: string; mensaje: string } | null
  /** Se está armando, con Actualizar o con el script. */
  armando: boolean
  /** Desde cuándo arma (ms); null si no arma o no se sabe. */
  desde: number | null
  /**
   * El último armado terminó sin versión nueva (`release/armado-fallo.json`, o la marca de `armando.json` quedó con su
   * proceso muerto: se cerró la consola). Se borra al volver a armar.
   */
  fallo: { fecha: string; motivo: string } | null
  /**
   * Sin cambios a medio hacer: ningún archivo seguido por git está modificado sin commitear (los nuevos sin seguir, como
   * las respuestas, no cuentan). Actualizar solo (T-67) arma únicamente así.
   */
  limpio: boolean
  /**
   * El commit que `pnpm volver` dejó afuera porque fallaba (`release/retenido.json`): Actualizar solo (T-67) no lo arma
   * hasta que haya otro commit. null si no hay.
   */
  retenido: string | null
}

/**
 * Actualizar solo (T-67): cuánto espera con los cambios quietos y la IA libre antes de armar, y cuántos segundos sin
 * usar Iridium hacen falta para reiniciar. null: apagado (`IRIDIUM_ACTUALIZAR_SOLO=no`, las pruebas).
 */
export interface ActualizarSolo {
  esperaMs: number
  quietoSeg: number
  plazos: PlazosEntrada
}

/** Los plazos de una versión lista que no encuentra un hueco para entrar (T-430), en ms. */
export interface PlazosEntrada {
  /** Desde que está lista la primera hasta que nada nuevo empieza solo. */
  entra: number
  /** Desde ahí hasta el aviso. */
  avisa: number
  /** Cuánto como mucho queda todo quieto esperándola. */
  suelta: number
  /** Cuánto sigue el trabajo antes de volver a probar. */
  descanso: number
  /** Lo menos que pasa entre dos reinicios solos. */
  separacion: number
}

/**
 * Lo de Codex, que no depende de Claude Code (T-228): va con cualquier estado de Claude, así una PC sin Claude puede
 * iniciar sesión en Codex y trabajar con él.
 */
export interface EstadoCodex {
  /** Hay una cuenta de ChatGPT en Codex (frente OpenAI). */
  codex?: CuentaCodexVista
  /** Codex responde pero sin cuenta de ChatGPT: Ajustes ofrece iniciar sesión (OA-I3). */
  codexSinSesion?: true
  /**
   * Codex no contestó la última vez y por qué (T-341): no se sabe si tiene cuenta. Si antes la tenía, `codex` y sus
   * modelos quedan. Iridium vuelve a probar solo.
   */
  codexFalla?: string
  /** Los modelos de Codex mientras Claude Code no está listo; listo, van en `modelos` con los suyos. */
  modelosCodex?: ModeloIa[]
}

/** Si Claude Code tiene sesión iniciada y usa la suscripción (05-arquitectura.md › La interfaz `Motor`, `verificar`). */
export type EstadoMotor = (
  | { tipo: 'verificando' }
  | { tipo: 'listo'; suscripcion: string | null; modelos: ModeloIa[] }
  | { tipo: 'sin-sesion' }
  /** Hay una clave de API pisando la suscripción: se gastaría por uso, no con el plan. */
  | { tipo: 'clave-api'; origen: string }
  | { tipo: 'falla'; motivo: string }
) &
  EstadoCodex

/** Los modelos que se pueden elegir hoy: con Claude Code listo, los suyos y los de Codex; si no, solo los de Codex. */
export function modelosDelMotor(e: EstadoMotor): ModeloIa[] {
  return e.tipo === 'listo' ? e.modelos : (e.modelosCodex ?? [])
}

/**
 * Los modelos de hoy, o null si todavía no se sabe cuáles hay (verificando, o Codex no contestó, T-341): sin saberlo, un
 * modelo de Codex elegido no se cambia por uno de Claude.
 */
export function modelosSabidos(e: EstadoMotor): ModeloIa[] | null {
  return e.tipo === 'verificando' || e.codexFalla ? null : modelosDelMotor(e)
}

/**
 * Los modelos del selector: los de hoy y, si el elegido es de Codex y Codex no contestó, también ese (T-341), para que
 * no parezca que se va a trabajar con Claude.
 */
export function modelosParaElegir(e: EstadoMotor, elegido: string | null): ModeloIa[] {
  const modelos = modelosDelMotor(e)
  if (!e.codexFalla || !elegido || !esDeCodex(elegido) || modelos.some((m) => m.id === elegido))
    return modelos
  return [
    ...modelos,
    {
      id: elegido,
      nombre: elegido.slice(PREFIJO_CODEX.length),
      descripcion: 'Codex no contesta ahora; Iridium vuelve a probar solo',
      esfuerzos: [],
      modeloReal: elegido.slice(PREFIJO_CODEX.length),
      esfuerzoPredeterminado: null,
      motor: 'codex',
    },
  ]
}

/** Lo que contestó Codex: su cuenta con sus modelos, null sin cuenta de ChatGPT, o por qué no contestó. */
export type LecturaCodex = (CuentaCodexVista & { modelos: ModeloIa[] }) | null | { falla: string }

/** Un estado con lo que contestó Codex (T-341). Si no contestó, queda lo que ya se sabía de él, con el motivo. */
export function conCodex(e: EstadoMotor, lectura: LecturaCodex): EstadoMotor {
  const { codex, codexSinSesion, codexFalla: _, modelosCodex: __, ...resto } = e
  const poner = (lo: EstadoCodex, modelos: ModeloIa[]): EstadoMotor =>
    resto.tipo === 'listo'
      ? { ...resto, modelos: [...resto.modelos.filter((m) => !esDeCodex(m.id)), ...modelos], ...lo }
      : { ...resto, ...lo, ...(modelos.length ? { modelosCodex: modelos } : {}) }
  const antes = modelosDelMotor(e).filter((m) => esDeCodex(m.id))
  if (lectura === null) return poner({ codexSinSesion: true }, [])
  if ('falla' in lectura)
    return poner(
      {
        codexFalla: lectura.falla,
        ...(codex ? { codex } : {}),
        ...(codexSinSesion ? { codexSinSesion } : {}),
      },
      antes,
    )
  const { modelos, ...cuenta } = lectura
  // Con cuenta pero sin la lista de modelos (`model/list` falló): quedan los que se sabían.
  if (modelos.length) return poner({ codex: cuenta }, modelos)
  return poner({ codex: cuenta, codexFalla: 'no dijo sus modelos' }, antes)
}

/** Lo de Codex de un estado, para llevarlo a otro (Claude cambió y Codex no). */
export function codexDe(e: EstadoMotor): EstadoCodex {
  return {
    ...(e.codex ? { codex: e.codex } : {}),
    ...(e.codexSinSesion ? { codexSinSesion: true as const } : {}),
    ...(e.codexFalla ? { codexFalla: e.codexFalla } : {}),
    ...(e.tipo !== 'listo' && e.modelosCodex ? { modelosCodex: e.modelosCodex } : {}),
  }
}

/**
 * El ajuste con que se abre una conversación nueva (T-228): el del proyecto, sin un modelo de Codex que hoy no se
 * ofrece (`ajusteVigente`); y si Claude Code no puede trabajar (sin sesión o no arranca) y Codex sí, el primer modelo
 * de Codex con su esfuerzo de siempre, que es lo que muestra el selector. Verificando, no se toca.
 */
export function ajusteParaAbrir(ajuste: AjusteIa, e: EstadoMotor): AjusteIa {
  // La versión grabada de la demo no necesita a ninguna IA: va tal cual.
  if (e.tipo === 'verificando' || esDeGrabada(ajuste.modelo)) return ajuste
  const vigente = ajusteVigente(ajuste, modelosSabidos(e))
  if ((e.tipo !== 'sin-sesion' && e.tipo !== 'falla') || esDeCodex(vigente.modelo)) return vigente
  const m = e.modelosCodex?.[0]
  if (!m) return vigente
  return { modelo: m.id, esfuerzo: null }
}

/** Una `Q-n` que la IA dejó en su último turno (H-5). */
export interface PreguntaNueva {
  codigo: string
  pregunta: string
  tipo: string
  frena: boolean
  enPausa: boolean
  /** El de su línea `Frente:`; null es del núcleo. */
  frente: string | null
}

/** El estado de la sesión de un proyecto, para su ficha (H-2). Detenida cuenta como terminada (H-14). */
export type EstadoSesion = 'trabajando' | 'terminada' | 'error'

export interface FichaSesion {
  ruta: string
  estado: EstadoSesion
  /** Las preguntas que dejó al terminar (vacío mientras trabaja). */
  preguntas: PreguntaNueva[]
  /** Por qué falló (solo en error). */
  motivo: string | null
  /** Mientras trabaja: Claude Code no llega a Claude y está reintentando (Defecto 10); se va con lo próximo que llega. */
  reintento?: ReintentoSesion | null
  /** Mientras trabaja: está resumiendo la conversación (T-309). */
  resumiendo?: boolean
  /**
   * Lo que la IA dejó corriendo de fondo (T-65), con su descripción. Con el turno terminado, la IA espera eso para
   * seguir sola: la sesión no terminó del todo.
   */
  fondo?: string[]
  /** Desde cuándo hay algo suyo de fondo (T-440). */
  fondoDesde?: number
  /**
   * Mientras trabaja un paso del avance solo (En paralelo, D-229 › 6): el texto del paso («tus respuestas» para la
   * Bandeja). La tarjeta de Inicio dice «▶ Avanzando sola · …» en vez de «Trabajando». Se va con un mensaje del usuario.
   */
  avance?: string | null
  /**
   * Mientras trabaja, el frente donde trabaja (T-181): su carpeta en `docs/modulos/`, la del paso del avance solo o la
   * del último documento de un frente que tocó. Frentes muestra la ruedita de Trabajando en su fila.
   */
  frente?: string | null
  /**
   * La sesión es de una copia en paralelo (D-254 › 2): la carpeta del proyecto. La tarjeta de Inicio la cuenta con las
   * del proyecto («2 trabajando»).
   */
  deProyecto?: string
}

/** Un reintento de Claude Code: `intento` de `maximo`; `causa`, sin conexión o el servidor de Claude con un error. */
export interface ReintentoSesion {
  intento: number
  maximo: number
  /** Cuánto espera hasta el próximo intento. */
  esperaMs: number
  causa: 'conexion' | 'servidor'
}

/** Una línea de la conversación, ya lista para mostrar (04-ux.md › W-3). */
export type Entrada =
  /** Lo que mandó el usuario, con sus adjuntos si llevó (PA-5). */
  | { tipo: 'usuario'; id: string; texto: string; cuando: number | null; adjuntos?: AdjuntoVista[] }
  /**
   * El texto de la IA convertido de Markdown a HTML seguro (sin HTML crudo). `final`: con él terminó de responder,
   * aunque después siguiera por un hook (R-72).
   */
  | { tipo: 'ia'; id: string; html: string; cuando: number | null; final?: boolean }
  /** `agente`: le pasó una tarea a un subagente; se pone al día mientras trabaja (T-156). */
  | {
      tipo: 'herramienta'
      id: string
      accion: string
      objeto: string | null
      /** Lo que dice mientras la usa: «Corriendo las pruebas» (T-141). */
      ahora?: string
      agente?: AgenteTrabajo
    }
  /** `sesion`: falta la sesión de Codex; como el de Claude, vale solo mientras es lo último que pasó (R-223). */
  | {
      tipo: 'aviso'
      id: string
      clase: 'detenida' | 'error' | 'resumida' | 'nueva'
      texto: string
      sesion?: true
    }
  /**
   * Errores del motor con qué hacer (F-5): sin sesión iniciada (con Reintentar: `reintentar` es el texto que no se
   * envió, null = Seguí; `adjuntos`, los que iban con él) o el uso agotado (`libera`: cuándo, ms).
   */
  | {
      tipo: 'sin-sesion'
      id: string
      reintentar: string | null
      adjuntos?: AdjuntoPedido[]
      enviado: boolean
      /** Lo que no se envió era de Iridium, no del usuario (T-360). */
      deIridium?: true
    }
  /** `codex`: el uso que se agotó es el de Codex (OA-I4). */
  | { tipo: 'uso-agotado'; id: string; libera: number | null; codex?: true }
  | { tipo: 'preguntas'; id: string; preguntas: PreguntaNueva[] }
  /**
   * El control de Iridium le devolvió a la IA lo mal escrito (W-12, OR-2). `quedo`: null mientras corrige o si no se
   * sabe (una conversación vieja); si no, lo que siguió mal al terminar la corrección.
   */
  | { tipo: 'control'; id: string; avisos: AvisoControl[]; corrigiendo: boolean }
  /**
   * Iridium le avisó a la IA lo que llegó mientras trabajaba (T-148, D-215): las respuestas y los comentarios que
   * procesa en otro turno; `codigos`, los que nombró.
   */
  | { tipo: 'llego'; id: string; codigos: string[] }
  /**
   * Lo que Iridium le escribió a la IA: al chat del proyecto, porque terminaron o se frenaron sus encargos (D-416); a la
   * de un frente, su encargo y sus avisos (T-360). `texto`, qué le contó; `entero`, el mensaje para leerlo desplegado.
   */
  | {
      tipo: 'desperto'
      id: string
      texto: string
      cuando: number | null
      entero?: { texto: string; html: string }
    }

/** Una cosa mal escrita que encontró el control: dónde (`docs/estado.md:12`) y qué arreglar. */
export interface AvisoControl {
  donde: string
  texto: string
  /** true = siguió mal después de la corrección; false = quedó corregida; null = no se sabe todavía. */
  quedo: boolean | null
}

/** La conversación de un proyecto al abrirlo: la de la sesión en marcha o la última guardada (H-4). */
export interface ConversacionProyecto {
  ruta: string
  /** null = el proyecto todavía no tiene conversaciones. */
  id: string | null
  /** Dónde empezó: en Iridium o afuera (VS Code). */
  origen: 'iridium' | 'vscode' | null
  /** La empezó el arranque del período (frente Arranque, AR-2): cuándo; null si no. */
  arrancada: number | null
  /** La empezó el avance solo (frente Frentes, FS-4): la línea dice «para avanzar sola». */
  avance?: boolean
  /** Con qué trabaja de verdad la conversación del avance solo (T-268); null o sin el campo, la del proyecto. */
  ajusteAvance?: AjusteIa | null
  /** El título que le da Claude Code (el resumen o el primer mensaje); null si todavía no tiene. */
  titulo: string | null
  /** Última vez que se escribió, en milisegundos. */
  modificada: number | null
  /** D-027: se usó fuera de Iridium hace menos de 10 minutos (cuándo); null si no. */
  usadaAfuera: number | null
  /** Las últimas entradas; las anteriores se piden aparte. */
  entradas: Entrada[]
  /** Cuántas entradas más viejas quedan por pedir. */
  anteriores: number
  ficha: FichaSesion | null
  /** Cuánto contexto lleva; null si todavía no se sabe (se lee aparte y llega como cambio). */
  contexto: ContextoConversacion | null
}

/**
 * Una conversación guardada abierta para leer mientras la IA trabaja en otra (T-256, R-200): no cambia la del
 * proyecto ni manda nada; todas sus entradas, de una vez.
 */
export interface ConversacionLeida {
  id: string
  titulo: string | null
  modificada: number | null
  entradas: Entrada[]
  /** Fue de una copia en paralelo ya terminada (PA-9): el nombre de su frente. */
  deCopia?: string
}

/** Lo que cambió en la conversación de un proyecto. */
export interface CambioConversacion {
  ruta: string
  id: string | null
  /** true = la conversación empezó de cero (Nueva): `entradas` reemplaza a las que había. */
  reiniciar: boolean
  /** Con `reiniciar`: si la empezó el arranque del período, cuándo (AR-2). */
  arrancada?: number | null
  /** Con `reiniciar`: la empezó el avance solo (FS-4). */
  avance?: boolean
  /** Con qué trabaja de verdad la conversación del avance solo (T-268); null, la del proyecto. */
  ajusteAvance?: AjusteIa | null
  entradas: Entrada[]
  ficha: FichaSesion | null
  contexto: ContextoConversacion | null
}

/** Una conversación guardada del proyecto, para la lista de anteriores (H-17). */
export interface ConversacionAnterior {
  id: string
  titulo: string
  modificada: number
  origen: 'iridium' | 'vscode'
  /** La empezó Iridium solo (el avance solo o el arranque del período), no el usuario: lleva el robot (Q-354). */
  sola?: boolean
  /** Es de una copia en paralelo ya terminada (PA-9): el nombre de su frente. Se abre para leer. */
  paralelo?: string
  /** La IA trabaja ahora en ella (R-194). */
  trabajando?: boolean
}

export interface PedidoSeguir {
  /** Un mensaje propio; sin texto, «Seguí con el proyecto». */
  texto?: string
  /** Empezar una conversación nueva en vez de retomar la última. */
  nueva?: boolean
  /** Las fotos, los archivos y los textos pegados que van con el mensaje (PA-I2). */
  adjuntos?: AdjuntoPedido[]
}

/** Lo escrito sin mandar en el cuadro de una conversación, con sus adjuntos (D-060, `escritos.json` 2). */
export interface EscritoGuardado {
  texto: string
  adjuntos: AdjuntoPedido[]
}

/** La foto entera para el visor (PA-2): su `data:`, cuánto mide y cuánto pesa. */
export interface FotoGrande {
  src: string
  ancho: number
  alto: number
  bytes: number
}

/**
 * Abrir el archivo de una ficha (PA-5): uno del proyecto se abre en Archivos (`archivo`, relativo); uno de afuera, con
 * Windows (o su carpeta, si es un programa); `no-esta`, si ya no existe.
 */
export type ResultadoAdjunto =
  | { tipo: 'en-proyecto'; archivo: string }
  | { tipo: 'ok' }
  | { tipo: 'no-esta' }
  | { tipo: 'error'; mensaje: string }

/** Lo que cita un pendiente, con su texto ya convertido (D-022, W-5 › Contexto dentro). */
export type CitaVista =
  | {
      tipo: 'seccion'
      /** Como está citada: `D-032`, `04-ux.md › W-14`. */
      etiqueta: string
      /** El título de la sección donde nace. */
      titulo: string
      ruta: string
      ancla: string
      /** El comienzo de la sección, en HTML seguro. */
      html: string
      /** La sección sigue más allá de lo que se muestra. */
      cortada: boolean
    }
  | { tipo: 'documento'; etiqueta: string; ruta: string }
  | { tipo: 'falta'; etiqueta: string }

/**
 * Lo que cita una pregunta y se mira, a la vista en su tarjeta (T-222, D-332): las maquetas de Diseño, los diagramas y
 * dibujos en texto de las secciones citadas y los sitios, con topes (`core/citado.ts`).
 */
export interface CitadoAVista {
  /** Relativas a `docs/diseno/` (`pantallas/tienda.html`), con su nombre del índice; `falta` si ya no está. */
  maquetas: { archivo: string; nombre: string; falta: boolean }[]
  /**
   * Las imágenes del proyecto por su ruta (T-352, R-234): la relativa a la carpeta, su dirección (null si no está en esta
   * PC) y cómo se llama. `sinPie`: el nombre va solo en el visor (no le dieron uno, o la pregunta es de antes).
   */
  capturas: { ruta: string; src: string | null; nombre: string; sinPie?: true }[]
  /** Lo que cita de un plugin (T-369): cómo se llama, el plugin (su nombre) y su captura, si la tiene. */
  plugins: {
    carpeta: string
    que: string
    nombre: string
    plugin: string
    captura: { ruta: string; src: string } | null
  }[]
  /** El bloque de la sección citada en HTML seguro (un `mermaid` se dibuja solo, R-191), con la cita para «Ver entero». */
  dibujos: { tipo: 'diagrama' | 'dibujo'; etiqueta: string; ruta: string; ancla: string; html: string }[]
  /** Los enlaces enteros, con su sitio (`tailscale.com`); la vista previa se pide aparte (`vistaDeSitio`). */
  sitios: { url: string; sitio: string; nombre?: string }[]
  /** Los documentos o las secciones que la IA puso a la vista (D-491), enteros y en su forma. */
  secciones?: SeDecideVista[]
  /** Lo que la IA puso y no se encontró, o no se entiende: se dice en su lugar. */
  faltan?: { nombre: string; cita: string }[]
}

/** Lo que la IA puso debajo de una casilla o de una opción (T-401, D-491): lo que se mira y los scripts que se corren ahí. */
export interface LoJunto {
  citado: CitadoAVista
  scripts: ScriptVista[]
}

/**
 * Lo que se decide, a la vista (T-161, R-119): el documento o la sección que cita `Decide:` (lo que se aprueba), entero
 * y en su forma, para decidir sin abrir nada. Un diagrama o un dibujo de adentro se dibujan como en Docs.
 */
export interface SeDecideVista {
  /** La cita como se muestra: `modulos/alfa/definicion.md › Alcance`. */
  etiqueta: string
  /** El título de la sección (o el primero del documento), si tiene. */
  titulo: string
  /** Para «Abrir en Docs»: el documento y, si es una sección, su ancla. */
  ruta: string
  ancla: string | null
  /** El texto en HTML seguro (D-027), hasta el tope de líneas. */
  html: string
  /** Pasó del tope: lo demás se lee en Docs. */
  cortado: boolean
}

/** La vista previa de un sitio citado en una pregunta (T-222): bajada una vez y guardada en los datos de Iridium. */
export type VistaDeSitio =
  | { tipo: 'ok'; titulo: string; descripcion: string | null; sitio: string; imagen: string | null }
  | { tipo: 'nada' }

/** En qué está un pendiente. «A medias»: guardado sin enviar, la IA no lo ve (D-039). */
export type EstadoPendiente = 'sin-responder' | 'a-medias' | 'respondida'

/** Una `Q-n` lista para responder en Pendientes (H-9, H-10, H-11). */
export interface PendienteVista {
  codigo: string
  pregunta: string
  tipo: string
  frena: boolean
  estado: EstadoPendiente
  /** El contexto sin la línea `Tipo:`, `Decide:`, las opciones ni los puntos, en HTML seguro con los códigos como enlaces. */
  contextoHtml: string
  /** Qué se decide (la línea `Decide:`, D-325), en HTML seguro; vacío si la pregunta no la tiene. Va arriba, a la vista. */
  decideHtml: string
  citas: CitaVista[]
  opciones: OpcionPregunta[]
  /** El texto de cada opción en HTML seguro, con sus enlaces; solo en una que dice qué muestra (D-491). */
  opcionesHtml?: { texto: string; cambia: string }[]
  /** Los puntos de una prueba o una tarea (D-019). */
  puntos: string[]
  /** Los mismos puntos en HTML seguro, con los códigos y las citas como enlaces (Q-59). */
  puntosHtml: string[]
  /**
   * Los scripts de `docs/scripts.md` que cita (`scripts.md` › Nombre) en el título o el contexto, en el orden en que
   * aparecen: se corren desde la pregunta (T-169). Los de una casilla o una opción van en `junto`.
   */
  scripts: ScriptVista[]
  /** Dice qué muestra (D-491): `citado`, `scripts` y `junto` son su lista. Una de antes trae todo arriba, lo que cita. */
  aProposito: boolean
  /** Lo que se decide (un documento o una sección), entero y a la vista (T-161); null si no hay. */
  seDecide: SeDecideVista | null
  /** Lo que se mira de toda la pregunta: a la vista entre el contexto y las casillas (T-222, D-491). */
  citado: CitadoAVista
  /** Lo de cada casilla y cada opción, en el orden de `puntos` y `opciones` (T-401); vacío en una de antes. */
  junto: { puntos: LoJunto[]; opciones: LoJunto[] }
  /** Lo que muestra el formulario: la respuesta guardada, lo guardado a medias o vacío. */
  borrador: Borrador
  /** Las imágenes del borrador (R-158) como `data:`, por su ruta (`Q-n/archivo`); la que falta no está. */
  imagenes: Record<string, string>
  /** Huella de la respuesta en el disco cuando se leyó: si cambia afuera, no se pisa sin preguntar. */
  huella: string
  /**
   * El archivo de la respuesta tal cual, si está pero no cuenta como respuesta (T-334): `deOtra` si su título es de otra
   * pregunta; si no, no dice nada o la IA ya lo procesó.
   */
  sinContar?: { texto: string; deOtra: boolean } | undefined
  /**
   * Lo que quedó a medias, si el archivo de la respuesta no es el que se veía al escribirlo (T-335), también con Iridium
   * cerrada: `huella` es la del que se veía y `corrige`, si era la respuesta enviada que se estaba corrigiendo (T-336).
   */
  escritoAntes?: { borrador: Borrador; huella: string; corrige: boolean } | undefined
  /** La corrección sin enviar que quedó guardada, sobre la respuesta que sigue en el archivo (T-336). */
  correccion?: Borrador | undefined
  /** El módulo del que es la pregunta (D-063); null si es del núcleo (`docs/estado.md`). */
  frente: string | null
  /** La respuesta guardada, sin procesar, es «Aprobada provisionalmente» (T-164). */
  provisional: boolean
  /**
   * La IA ya procesó su aprobación provisional y la prueba sigue abierta (D-230): va al final, plegada en «Para probar
   * con el uso», no cuenta ni frena y se contesta como siempre.
   */
  paraProbar: boolean
  /** `en pausa` en su línea `Tipo:` (OR-6): va al final, plegada, y no cuenta. */
  enPausa: boolean
}

export type PendientesProyecto =
  | { tipo: 'ok'; ruta: string; pendientes: PendienteVista[] }
  | { tipo: 'error'; ruta: string; mensaje: string }

export type ResultadoResponder =
  | { tipo: 'guardado'; pendiente: PendienteVista }
  /** La respuesta cambió fuera de Iridium: no se pisó. Trae la del disco. */
  | { tipo: 'cambio'; pendiente: PendienteVista }
  /** La IA ya la procesó: no se cambia. */
  | { tipo: 'procesada' }
  /** La pregunta ya no está en `estado.md`. */
  | { tipo: 'no-esta' }
  | { tipo: 'error'; mensaje: string }

export interface PedidoResponder {
  codigo: string
  borrador: Borrador
  /** La huella sobre la que se escribió. */
  huella: string
  /** Reemplazar aunque haya cambiado afuera («Reemplazar con la mía»). */
  forzar: boolean
  /** Aprobar la prueba provisionalmente (T-164, D-230), con lo marcado. */
  provisional?: boolean | undefined
}

/** Un lugar de un documento del proyecto: `docs/04-ux.md` en la sección `h-3` (vacío = el principio). */
export interface Destino {
  documento: string
  ancla: string
}

/** El estado de un hito con las palabras fijas de la guía (D-019); `otro` se muestra tal cual. */
export type EstadoHito =
  | 'completo'
  | 'en-curso'
  | 'pendiente'
  | 'reabierto'
  | 'saltado'
  | 'bloqueado'
  | 'en-pausa'
  | 'otro'

/** El estado de un paso: un ítem del portón o una iteración. `espera`: espera la prueba del usuario. */
export type EstadoPaso =
  | 'hecho'
  | 'en-curso'
  | 'espera'
  | 'pendiente'
  | 'saltado'
  | 'reabierto'
  | 'en-pausa'
  | 'otro'

/**
 * Un paso del camino del Mapa (D-144, D-145): un paso de la ruta de un frente, un paso del método (un frente sin ruta)
 * o un hito con los pasos del actual. El que sigue no viene marcado: es el primero que `viene` del camino principal.
 */
export interface PasoCamino {
  /** Sin los códigos (D-145). */
  texto: string
  /** `otro`: una línea que Iridium no entiende, que se muestra tal cual, en gris. */
  marca: 'hecho' | 'viene' | 'descartado' | 'otro'
  /** La primera pregunta sin responder que nombra (`Q-202`): el paso lleva «Te espera»; null si ninguna. */
  espera: string | null
  /** La primera pregunta respondida que la IA todavía no procesó (T-249): el paso espera a la IA; falta si ninguna. */
  procesar?: string
  /** Su sección (la de su iteración, su documento); null si no tiene. */
  destino: Destino | null
  /**
   * Las marcas de la ruta (Frentes, FS-1): cuánto cuesta, si la IA lo puede hacer sola y si espera algo que no es del
   * usuario (`depende`: otro frente o algo que tiene que pasar, dicho en el paso). Falta sin marcas.
   */
  marcas?: { tamano: 'chico' | 'mediano' | 'grande' | null; sola: boolean; depende?: boolean }
  /** Su iteración (`FS-I1`) o su primer `T-n`, al pie del paso en Frentes (FS-7); falta si no nombra ninguno. */
  codigo?: string
  ramas: PasoCamino[]
}

/** Una pregunta abierta en el tablero Frentes (FS-7): arriba del camino de su frente, o en el Núcleo. */
export interface PreguntaMapa {
  codigo: string
  titulo: string
  tipo: string
  /** Si frena: solo entonces su cuenta va en ámbar (04-ux.md › Un número que manda, T-125). */
  frena: boolean
}

/** Un ítem de `trabajo.md` en las listas del Mapa. */
export interface TrabajoMapa {
  codigo: string
  titulo: string
}

/** Un trabajo en la sección Trabajo de un espacio (D-395). */
export interface TrabajoEspacio extends TrabajoMapa {
  /** Su frente, si el espacio los usa. */
  frente: string | null
  tamano: TamanoPaso | null
  sola: boolean
  /** Solo en lo hecho: el día de su «Hecho el AAAA-MM-DD»; null si no lo dice. */
  hechoEl: string | null
}

/** Lo que un espacio muestra en lugar de los hitos (D-395); lo hecho, lo último primero. */
export interface TrabajoDelEspacio {
  ahora: TrabajoEspacio[]
  porHacer: TrabajoEspacio[]
  hecho: TrabajoEspacio[]
}

/** Un frente con carpeta (`docs/modulos/<carpeta>/`), con su camino (MA-1 a MA-4, MA-8, MA-9). */
export interface FrenteMapa {
  /** Su carpeta. */
  clave: string
  nombre: string
  /** En palabras (MA-1); `otro`: la palabra de la tabla no es del vocabulario y se muestra tal cual. */
  estado: 'en curso' | 'en uso' | 'en pausa' | 'sin empezar' | 'otro'
  /** La palabra de la tabla «Módulos», tal cual. */
  estadoTexto: string
  /** Su `estado.md`. */
  documento: string
  /** Sin `## Ruta`: el camino son los pasos del método (MA-9). */
  sinRuta: boolean
  pasos: PasoCamino[]
  /** Su trabajo aprobado que la ruta todavía no nombra (MA-8). */
  sinLugar: TrabajoMapa[]
  /** Su `estado.md` falta o no tiene camino: un Recuadro de error en lugar del camino (MA-12); null si se lee. */
  error: string | null
  /** Las preguntas abiertas cuyo `Frente:` es este (FS-6, FS-7). */
  preguntas: PreguntaMapa[]
  /** La fecha de `**Última actualización:**` de su `estado.md` (`2026-11-22`): el que cambió último va arriba (FS-6). */
  actualizado: string | null
  /** Lo que dice su `**Toca:**` (T-158, D-233), sin lo mal escrito; null si no lo tiene. */
  toca: string[] | null
  /** Los otros frentes con los que comparte algo que no se puede mezclar (niveles, modelos, texturas; D-415), y qué. */
  choques: { clave: string; en: string[] }[]
  /** Si puede trabajar en paralelo (PA-6, D-254 › 8); null donde no hay copias (sin datos de Iridium). */
  paralelo?: PuedeParalelo | null
}

/** Si un frente puede empezar a trabajar en paralelo y, si no, por qué (PA-6). `ya`: ya trabaja en paralelo. */
export type PuedeParalelo = { tipo: 'puede' } | { tipo: 'ya' } | { tipo: 'no'; motivo: string }

/** Un frente en paralelo, como lo muestran el selector y Git (PA-7, PA-8). */
export interface CopiaParalelo {
  /** La clave del frente (su carpeta en `docs/modulos/`). */
  frente: string
  /** Su nombre, como lo dice la tabla de Módulos («Galería»); la clave si no se encuentra. */
  nombre: string
  /** La carpeta de la copia: es la ruta de su conversación. */
  carpeta: string
  trabajando: boolean
  /** La carpeta ya no está (borrada a mano). */
  falta: boolean
  /** La rama del proyecto con la que se junta (para «Juntar con la IA»). */
  base: string
  juntado: { cuando: number; commits: number } | null
  /** Con `repetidos`, los códigos que la unión dejaría dos veces (T-385). */
  choca: { cuando: number; archivos: string[]; repetidos?: string[] } | null
  desde: number
  /** Su frente ya no tiene pasos por hacer (PA-9): la conversación ofrece Terminar en paralelo, sin hacerlo sola. */
  hecho: boolean
  /** La abrió el avance solo y se cierra sola al terminar (D-274): el selector la marca con el robot (PA-12). */
  porAvance?: boolean
  /** Por qué no se pudo cerrar sola: la papelera está llena (T-340). */
  noCierra?: string
  /** Falta que la IA pruebe lo suyo con lo nuevo del proyecto antes de juntarla (D-415). */
  probar?: boolean
  /** Hace más de 10 minutos que no se puede juntar por algo que no se resuelve solo, y qué hacer (E-185). */
  frenada?: string
  /** La lleva un encargo (T-339): se cierra sola, así que no ofrece Terminar en paralelo. */
  deEncargo?: boolean
}

/** La conversación de un frente cuya copia ya se cerró: su pestaña queda para leerla (PA-23). */
export interface ChatTerminado {
  frente: string
  nombre: string
  carpeta: string
  /** Cuándo se cerró la copia. */
  cuando: number
}

/** Lo que quedó en la papelera al cerrar una copia en paralelo: lo que git ignora y nadie llevó al proyecto (T-340). */
export interface EnPapelera {
  id: string
  /** La clave del frente de la copia. */
  frente: string
  cuando: number
  /** Cuándo se borra solo. */
  vence: number
  archivos: number
  bytes: number
  /** Los primeros, con su ruta en el proyecto. */
  nombres: string[]
  /** La copia se descartó a propósito. */
  descartada?: boolean
}

export type ResultadoParalelo =
  | { tipo: 'ok'; carpeta: string }
  /** `papeleraLlena`: se arregla abriéndola (T-340). */
  | { tipo: 'error'; mensaje: string; papeleraLlena?: true }

export type MapaProyecto =
  | {
      tipo: 'mapa'
      /** El hito actual, para la cabecera («Hito 10 · Operación»); null si `estado.md` no lo dice. */
      hito: { numero: number; nombre: string } | null
      /** El documento del hito actual (`docs/10-operacion.md`), si existe. */
      documento: string | null
      /** Antes del hito 10 o sin frentes (D-142): los hitos como camino, con los pasos del actual como ramas. */
      hitos: PasoCamino[] | null
      /** Solo en un espacio, que no tiene hitos: su trabajo (D-395). */
      espacio?: TrabajoDelEspacio
      /** Solo en un juego, que tampoco: se ven sus frentes, sin nada en lugar de los hitos (D-406). */
      juego?: true
      /** Los frentes con carpeta: el activo primero, después en el orden de la tabla «Módulos». */
      frentes: FrenteMapa[]
      /** Lo aprobado que todavía no empezó (MA-6, D-143). */
      porEmpezar: {
        frentes: { nombre: string; pasos: TrabajoMapa[]; preguntas: PreguntaMapa[] }[]
        sinFrente: (TrabajoMapa & { enCurso: boolean })[]
      }
      /** Las preguntas abiertas sin frente, o con uno que el proyecto no tiene: van al Núcleo (FS-8). */
      nucleo: PreguntaMapa[]
    }
  /** Sin `docs/estado.md` (W-7: «no sigue la guía todavía»): sus documentos, si tiene. */
  | { tipo: 'sin-guia'; documentos: string[] }
  | { tipo: 'error'; mensaje: string }

/** Un archivo o una carpeta del árbol de Archivos (H-15). */
export interface NodoArchivo {
  nombre: string
  /** Relativa a la carpeta del proyecto, con `/`. */
  ruta: string
  tipo: 'carpeta' | 'archivo'
}

export type CarpetaArchivos = { tipo: 'ok'; hijos: NodoArchivo[] } | { tipo: 'error'; mensaje: string }

/** Todos los archivos del proyecto, para buscarlos por nombre (T-90); `cortada` si eran demasiados. */
export type ListaArchivos =
  | { tipo: 'ok'; rutas: string[]; cortada: boolean }
  | { tipo: 'error'; mensaje: string }

/** Lo que muestra el visor de Archivos: solo lectura (H-15). */
export type ContenidoArchivo =
  /** Cada línea en HTML seguro con sus colores. `documento`: un `.md` que también se abre en Docs. */
  | { tipo: 'texto'; lineas: string[]; lenguaje: string; bytes: number; documento: boolean }
  | { tipo: 'imagen'; url: string; bytes: number }
  | { tipo: 'grande'; bytes: number }
  | { tipo: 'binario'; bytes: number }
  | { tipo: 'no-existe' }
  | { tipo: 'error'; mensaje: string }

/** Qué le pasó a un archivo en un commit o en los cambios sin guardar (H-16). */
export type CambioArchivoGit = 'nuevo' | 'modificado' | 'borrado' | 'otro'

export interface ArchivoGit {
  /** Relativa a la carpeta del proyecto, con `/`. */
  ruta: string
  cambio: CambioArchivoGit
  /** Líneas agregadas y quitadas; null si es binario (o no se pudo contar). */
  mas: number | null
  menos: number | null
  /** Solo en los cambios sin guardar: ya está preparado para el commit (`git add`). */
  preparado?: boolean
}

/** Si el repositorio está solo en la PC o también en un remoto (GitHub u otro), según la última sincronización. */
export type RemotoGit =
  | { tipo: 'local' }
  | {
      tipo: 'remoto'
      github: boolean
      /** `owner/repo` en GitHub; en otro servidor, el servidor y la ruta. Nunca usuario ni clave. */
      nombre: string
      /** La página del repositorio (solo GitHub). */
      web: string | null
      /** La rama remota que sigue la local (`origin/main`); null si la rama no está en el remoto. */
      sigue: string | null
      /** Commits de la rama que no están en el remoto, y del remoto que no se bajaron. */
      sinSubir: number
      sinBajar: number
      /** La última vez que Iridium se puso al día con el remoto (D-159); null si todavía no lo hizo. */
      sincronia: SincroniaGit | null
    }

/**
 * Cómo salió la última vez que Iridium trajo lo del remoto (D-159): `al-dia` (no había nada), `bajado` (trajo
 * `bajados` commits), `subido` (con la sincronización sola, D-222: subió `subidos` commits de esta PC y quizás trajo
 * `bajados`), `separada` (esta PC y el remoto tienen commits distintos: lo junta Sincronizar), `choca` (hay cambios
 * sin guardar en los mismos archivos o, con la sincronización sola, las dos PC cambiaron las mismas líneas),
 * `sin-conexion` o `error`.
 */
export interface SincroniaGit {
  cuando: number
  resultado: 'al-dia' | 'bajado' | 'subido' | 'separada' | 'choca' | 'sin-conexion' | 'error'
  bajados: number
  /** Los commits de esta PC que subió solo (D-222). */
  subidos?: number
  motivo: string | null
}

export interface CommitGit {
  hash: string
  corto: string
  /** La primera línea del mensaje. */
  mensaje: string
  autor: string
  /** Los `Co-Authored-By` (p. ej. Claude), sin el correo. */
  coautores: string[]
  /** En milisegundos. */
  fecha: number
  archivos: number
  /** ¿Está en el remoto? null si el repositorio es solo local. */
  subido: boolean | null
}

/**
 * Algo guardado aparte (un `stash`, T-173): lo que se descartó de un archivo (T-172), lo de esta PC antes de quedarse
 * con lo de la nube (T-171) o lo que guardó la IA. Se recupera como cambios sin commit o se borra.
 */
export interface GuardadoGit {
  /** El commit del stash: lo identifica aunque cambie su lugar en la lista. */
  hash: string
  /** Cuándo se guardó (ms). */
  fecha: number
  /** Qué fue, en palabras: «Descartaste estado.md», «Antes de quedarte con lo de la nube» o el mensaje del stash. */
  titulo: string
  /** Los archivos que tiene. */
  archivos: string[]
}

/** Un lado de un archivo que choca (T-174): esta PC o la nube. */
export interface LadoQueChoca {
  /** ¿Tiene el archivo? Si no, ese lado lo borró. */
  existe: boolean
  /** Solo de esta PC: el cambio todavía no está en un commit. */
  sinCommit: boolean
  /** El último commit de ese lado que lo tocó (la primera línea), o null. */
  mensaje: string | null
  /** Cuándo (ms), o null. */
  fecha: number | null
}

/** Un archivo que cambiaron las dos PC (T-174), para elegir el entero: el de esta PC o el de la nube. */
export interface ArchivoQueChoca {
  ruta: string
  mio: LadoQueChoca
  nube: LadoQueChoca
}

/** Los archivos que chocan con lo de la nube (T-174), o por qué no se pudo mirar. */
export type ChoquesGit =
  | {
      tipo: 'ok'
      archivos: ArchivoQueChoca[]
      /** Los cambios sin commit de esta PC entran en un commit al juntar. */
      sinCommit: number
    }
  | { tipo: 'error'; mensaje: string }

/** Lo que se eligió de cada archivo que choca (T-174). */
export type EleccionArchivo = 'mio' | 'nube'

/** La sección Git de un proyecto (H-16): para mirar; solo crea el repositorio y lo publica (D-081). */
export type GitProyecto =
  | {
      tipo: 'ok'
      /** La rama; si no hay ninguna (HEAD suelto), `sinRama` con el commit. */
      rama: string
      sinRama: boolean
      remoto: RemotoGit
      cambios: ArchivoGit[]
      /** Del más nuevo al más viejo. */
      historial: CommitGit[]
      /** Hay más commits que los que se muestran. */
      hayMas: boolean
      /** Lo guardado aparte (los `stash`), del más nuevo al más viejo (T-173). */
      guardado: GuardadoGit[]
    }
  /** La carpeta no tiene su propio repositorio. */
  | { tipo: 'sin-git' }
  /** No se encontró el programa `git` en la PC. */
  | { tipo: 'sin-programa' }
  | { tipo: 'error'; mensaje: string }

/** La cuenta de GitHub de la PC (la que usa git, D-081): con la que se publica. */
export type CuentaGithub = { tipo: 'ok'; usuario: string } | { tipo: 'error'; mensaje: string }

/** Publicar un proyecto en GitHub (D-081). */
export interface PedidoPublicar {
  nombre: string
  privado: boolean
}

/** Cómo salió crear el repositorio o publicarlo. `aviso`: algo que conviene saber aunque haya salido bien. */
export type ResultadoGit =
  | { tipo: 'ok'; aviso: string | null; web: string | null }
  | { tipo: 'error'; mensaje: string }

/** Lo de un commit elegido: el mensaje entero y sus archivos (el antes y después se pide por archivo, Q-61). */
export type DetalleCommit =
  | { tipo: 'ok'; mensajeCompleto: string; archivos: ArchivoGit[] }
  | { tipo: 'no-esta' }
  | { tipo: 'error'; mensaje: string }

/** Una línea del antes y después: el número de línea antes (quitada o igual) y después (agregada o igual). */
export interface LineaDif {
  tipo: 'tramo' | 'igual' | 'agregada' | 'quitada'
  texto: string
  viejo: number | null
  nuevo: number | null
}

export type DiferenciaGit =
  | { tipo: 'texto'; lineas: LineaDif[]; cortada: boolean }
  | { tipo: 'binario' }
  /** Sin líneas cambiadas (p. ej. solo cambió el permiso, o el archivo está vacío). */
  | { tipo: 'vacia' }
  | { tipo: 'error'; mensaje: string }

/** Los scripts de `docs/scripts.md` como botones (C-11, D-043). */
export interface ScriptsProyecto {
  /** ¿Tiene `docs/scripts.md`? */
  existe: boolean
  scripts: ScriptVista[]
}

export type ResultadoScript = { tipo: 'ok' | 'error'; mensaje: string }

/**
 * Ejecutar Alfa (AB-1, AB-2): lo de Scripts; `sin-armar` si el programa no existe todavía (con `armar` si sabe
 * armarse); `esperando` si se está armando: se abre solo al terminar.
 */
export type ResultadoEjecutar =
  | ResultadoScript
  | { tipo: 'sin-armar'; armar: boolean }
  | { tipo: 'esperando' }

/**
 * La actualización automática de un proyecto que marca `ejecutar · escritorio` y `armar` (frente Abrir, AB-3, AB-4).
 * Los proyectos que no se arman solos no están en la lista.
 */
export interface ActualizacionProyecto {
  /** El interruptor de Ajustes › Este proyecto (D-154: prendida si no se apagó). */
  prendida: boolean
  /** Desde cuándo se está armando (ms), o null. */
  armando: number | null
  /** Cómo terminó el último armado; null si nunca se armó desde Iridium. */
  ultimo: { cuando: number; resultado: 'ok' | 'falla' | 'ocupada' | 'lista'; motivo: string | null } | null
  /** La Señal «No se pudo actualizar» (AB-4): el último falló con el commit de ahora. */
  fallo: boolean
  /** Se arma aunque la app esté abierta: sigue la receta de la actualización sola (`armar · abierta`, T-193). */
  conLaAppAbierta: boolean
  /** La Señal «Versión nueva lista» (T-193): se armó con la app abierta y entra cuando la cierren. */
  lista: boolean
  /** Tiene commits que la app no tiene y el armado espera algo (T-302): qué. null si está al día o se está armando. */
  espera: 'a-medias' | 'ia' | 'abierta' | null
}

/** Un comentario de la Revisión para la sección Revisión (modulos/revision/ux.md › W-R3). */
export interface VistaComentario {
  codigo: string
  numero: number
  /** `anotado` (R-9): quedó en un plan, todavía no está hecho. */
  estado: 'abierto' | 'anotado' | 'cerrado'
  texto: string
  /** El archivo y la línea; `existe` es false si el archivo ya no está en el proyecto. */
  archivo: { ruta: string; linea: number; existe: boolean } | null
  componentes: string[]
  pagina: string | null
  /** Hecho sobre una maqueta de Diseño (relativa al proyecto); `existe` es false si ya no está. */
  maqueta: { ruta: string; existe: boolean } | null
  /** Hecho sobre un plugin del proyecto (D-387); `existe` es false si su carpeta ya no está. */
  plugin: { carpeta: string; existe: boolean } | null
  elemento: string | null
  /** ¿Tiene captura en el disco? Se pide aparte (`capturaComentario`). */
  conCaptura: boolean
  historia: { fecha: string; texto: string }[]
  /** Cuándo se dejó («2026-10-28 14:32»), de la historia. */
  dejado: string | null
  cierre: { fecha: string; que: string } | null
  /** Dónde quedó anotado, de la historia (R-9). */
  anotacion: { fecha: string; que: string } | null
  reabierto: boolean
}

export type ListaComentarios =
  | {
      tipo: 'ok'
      /** Del más nuevo al más viejo. */
      comentarios: VistaComentario[]
      /** Los `R-n.md` que no se pudieron leer. */
      ilegibles: string[]
      /** Última conexión de la extensión (ISO), de cualquier proyecto; null si nunca. */
      extension: string | null
      /** Si el proyecto es Electron y si ya carga la línea de la Revisión (H-R7). */
      electron: { esElectron: boolean; cargaLinea: boolean }
    }
  | { tipo: 'error'; mensaje: string }

/** Qué pasó con Enviar ahora (H-R2). `sin-sesion`: el proyecto no está abierto en Iridium. */
export type ResultadoEnvio = 'enviado' | 'sin-sesion' | 'no-existe'

/** Cómo salió Prender un plugin (PG-I1). */
export type ResultadoPrenderPlugin = { tipo: 'ok' } | { tipo: 'cambio' } | { tipo: 'no-esta' }

export const CANALES = {
  listarProyectos: 'proyectos:listar',
  listaRecordada: 'proyectos:recordada',
  proyectosCambiaron: 'proyectos:cambiaron',
  elegirCarpeta: 'proyectos:elegir-carpeta',
  mudar: 'iridium:mudar',
  leerPreferencias: 'preferencias:leer',
  guardarPreferencias: 'preferencias:guardar',
  ajustesIaCambio: 'preferencias:ajustes-ia',
  avanceApagadoCambio: 'preferencias:avance-apagado',
  porEncargosCambio: 'preferencias:por-encargos',
  programasEncargos: 'encargos:programas',
  programasEncargosCambio: 'encargos:programas-cambio',
  ponerPorEncargos: 'proyectos:por-encargos',
  encargosAhora: 'encargos:ahora',
  resumenEncargos: 'encargos:resumen',
  encargosCambio: 'encargos:cambio',
  frenarEncargos: 'encargos:frenar',
  moverEncargo: 'encargos:mover',
  conducirEncargos: 'encargos:conducir',
  conversacionElegida: 'conversacion:elegida',
  estadoMotor: 'motor:estado',
  motorCambio: 'motor:cambio',
  iniciarSesion: 'motor:iniciar-sesion',
  iniciarSesionCodex: 'motor:iniciar-sesion-codex',
  reintentarCodex: 'motor:reintentar-codex',
  abrirConversacion: 'conversacion:abrir',
  anteriores: 'conversacion:anteriores',
  seguir: 'conversacion:seguir',
  detener: 'conversacion:detener',
  cerrarFicha: 'conversacion:cerrar-ficha',
  conversacionCambio: 'conversacion:cambio',
  paralelo: 'paralelo:copias',
  paraleloCambio: 'paralelo:cambio',
  chatsTerminados: 'paralelo:terminados',
  leerChatTerminado: 'paralelo:leer-terminado',
  paraleloEmpezar: 'paralelo:empezar',
  paraleloTerminar: 'paralelo:terminar',
  paraleloFalta: 'paralelo:falta',
  paraleloPapelera: 'paralelo:papelera',
  paraleloAbrirPapelera: 'paralelo:abrir-papelera',
  comandos: 'conversacion:comandos',
  comandosCambio: 'conversacion:comandos-cambio',
  capacidades: 'motor:capacidades',
  capacidadesSesion: 'capacidades:ver',
  capacidadesGuardadas: 'capacidades:guardadas',
  conectar: 'capacidades:conectar',
  navegadoresConClaude: 'capacidades:navegadores',
  pcInstalada: 'capacidades:pc',
  instalarPc: 'capacidades:instalar-pc',
  pendientes: 'pendientes:proyecto',
  responder: 'pendientes:responder',
  pegarImagenRespuesta: 'pendientes:pegar-imagen',
  aMedias: 'pendientes:a-medias',
  documento: 'pendientes:documento',
  documentos: 'docs:lista',
  docsCambiaron: 'docs:cambiaron',
  mapa: 'proyecto:mapa',
  carpeta: 'archivos:carpeta',
  listaArchivos: 'archivos:lista',
  archivo: 'archivos:archivo',
  conversacionesAnteriores: 'conversacion:lista',
  elegirConversacion: 'conversacion:elegir',
  leerConversacion: 'conversacion:leer',
  recordarModelo: 'conversacion:recordar-modelo',
  memoria: 'conversacion:memoria',
  ponerMemoria: 'conversacion:poner-memoria',
  scripts: 'scripts:lista',
  correrScript: 'scripts:correr',
  plugins: 'plugins:lista',
  prenderPlugin: 'plugins:prender',
  apagarPlugin: 'plugins:apagar',
  botonPlugin: 'plugins:boton',
  abrirCarpetaPlugin: 'plugins:abrir-carpeta',
  pluginsCambiaron: 'plugins:cambiaron',
  avisoPlugin: 'plugins:aviso',
  panelPlugin: 'plugins:panel',
  panelPluginVisible: 'plugins:panel-visible',
  pluginALaVista: 'plugins:a-la-vista',
  accionPlugin: 'plugins:accion',
  verEnPlugin: 'plugins:ver',
  reintentarPlugin: 'plugins:reintentar',
  panelPluginCambio: 'plugins:panel-cambio',
  vistaPlugin: 'plugins:vista',
  vistaPluginCerrada: 'plugins:vista-cerrada',
  comentarPlugin: 'plugins:comentar',
  pluginComentando: 'plugins:comentando',
  confirmarPlugin: 'plugins:confirmar',
  respuestaConfirmarPlugin: 'plugins:confirmar-respuesta',
  abrirArchivoPlugin: 'plugins:abrir-archivo',
  ejecutarProyecto: 'proyecto:ejecutar',
  armarProyecto: 'proyecto:armar-ahora',
  actualizaciones: 'actualizacion:leer',
  actualizacionCambio: 'actualizacion:cambio',
  actualizarAhora: 'actualizacion:ahora',
  consolaArmado: 'actualizacion:consola',
  consolas: 'consolas:lista',
  consolasCambio: 'consolas:cambio',
  consolaAbierta: 'consolas:abierta',
  salidaConsola: 'consolas:salida',
  guardadoConsola: 'consolas:guardado',
  escribirConsola: 'consolas:escribir',
  tamanoConsola: 'consolas:tamano',
  detenerConsola: 'consolas:detener',
  cerrarConsola: 'consolas:cerrar',
  limpiarConsola: 'consolas:limpiar',
  comentarios: 'revision:comentarios',
  capturaComentario: 'revision:captura',
  enviarComentario: 'revision:enviar',
  reabrirComentario: 'revision:reabrir',
  corregirComentario: 'revision:corregir',
  eliminarComentario: 'revision:eliminar',
  git: 'git:proyecto',
  commit: 'git:commit',
  diferencia: 'git:diferencia',
  inicializarGit: 'git:inicializar',
  cuentaGithub: 'git:cuenta-github',
  publicarGithub: 'git:publicar-github',
  guardarGit: 'git:guardar',
  sincronizarGit: 'git:sincronizar',
  quedarmeConElRemoto: 'git:quedarme-con-el-remoto',
  descartarArchivo: 'git:descartar-archivo',
  choquesGit: 'git:choques',
  juntarEligiendo: 'git:juntar-eligiendo',
  recuperarGuardado: 'git:recuperar-guardado',
  borrarGuardado: 'git:borrar-guardado',
  revisarRemoto: 'git:revisar-remoto',
  sincronias: 'git:sincronias',
  ponerseAlDia: 'git:ponerse-al-dia',
  sincronizandoCambio: 'git:sincronizando-cambio',
  uso: 'uso:leer',
  usoCambio: 'uso:cambio',
  pedirCierre: 'app:pedir-cierre',
  cerrarIgual: 'app:cerrar-igual',
  cancelarCierre: 'app:cancelar-cierre',
  versionNueva: 'app:version-nueva',
  versionNuevaCambio: 'app:version-nueva-cambio',
  reiniciarAhora: 'app:reiniciar-ahora',
  esperaReinicio: 'app:espera-reinicio',
  esperarReinicio: 'app:esperar-reinicio',
  esperaReinicioCambio: 'app:espera-reinicio-cambio',
  zoom: 'ventana:zoom',
  noSalio: 'app:no-salio',
  noSalioCambio: 'app:no-salio-cambio',
  noSalioVisto: 'app:no-salio-visto',
  entrada: 'app:entrada',
  entradaCambio: 'app:entrada-cambio',
  entradaVisto: 'app:entrada-visto',
  sinArmar: 'app:sin-armar',
  sinArmarCambio: 'app:sin-armar-cambio',
  turnoPc: 'pc:turno',
  turnoPcCambio: 'pc:turno-cambio',
  turnoUsuario: 'turno-usuario:ver',
  turnoUsuarioCambio: 'turno-usuario:cambio',
  turnoUsuarioHacer: 'turno-usuario:hacer',
  turnoUsuarioAbrir: 'turno-usuario:abrir',
  armar: 'app:armar',
  actualizarSolo: 'app:actualizar-solo',
  segundosSinUso: 'app:segundos-sin-uso',
  arranque: 'arranque:leer',
  arranqueCambio: 'arranque:cambio',
  terminoTrabajo: 'sonido:termino',
  apagar: 'apagar:leer',
  apagarPoner: 'apagar:poner',
  apagarCambio: 'apagar:cambio',
  demoEstado: 'demo:estado',
  demoEmpezar: 'demo:empezar',
  demoAhoraNo: 'demo:ahora-no',
  demoVio: 'demo:vio',
  demoSiguiente: 'demo:siguiente',
  demoTerminar: 'demo:terminar',
  demoAbrirPagina: 'demo:abrir-pagina',
  demoGrabada: 'demo:grabada',
  demoReintentar: 'demo:reintentar',
  demoEsperar: 'demo:esperar',
  demoCambio: 'demo:cambio',
  demoGuiaVista: 'demo:guia-vista',
  celular: 'celular:leer',
  celularEmparejar: 'celular:emparejar',
  celularCancelar: 'celular:cancelar',
  celularQuitar: 'celular:quitar',
  celularOfrecerApp: 'celular:ofrecer-app',
  celularDejarDeOfrecer: 'celular:dejar-de-ofrecer',
  celularCambio: 'celular:cambio',
  cerrarAlTerminar: 'cerrar-al-terminar:leer',
  cerrarAlTerminarPoner: 'cerrar-al-terminar:poner',
  cerrarAlTerminarCambio: 'cerrar-al-terminar:cambio',
  enjambre: 'enjambre:leer',
  enjambrePoner: 'enjambre:poner',
  enjambreCambio: 'enjambre:cambio',
  enjambreVista: 'enjambre:vista',
  avanceDisponible: 'avance:disponible',
  arranqueVisto: 'arranque:visto',
  novedades: 'app:novedades',
  novedadesVistas: 'app:novedades-vistas',
  informe: 'informe:vista',
  leerInforme: 'informe:leer',
  informeCambio: 'informe:cambio',
  novedadesProyectos: 'novedades-proyecto:leer',
  novedadesProyectoVistas: 'novedades-proyecto:vistas',
  cancelarArmado: 'app:cancelar-armado',
  verConsolaArmado: 'app:ver-consola-armado',
  leerEscritos: 'escritos:leer',
  guardarEscrito: 'escritos:guardar',
  elegirAdjuntos: 'adjuntos:elegir',
  guardarPegada: 'adjuntos:guardar-pegada',
  miniatura: 'adjuntos:miniatura',
  fotoGrande: 'adjuntos:foto-grande',
  abrirAdjunto: 'adjuntos:abrir',
  estilos: 'ajustes:estilos',
  elegirImagenIa: 'ajustes:imagen-ia',
  skills: 'skills:lista',
  framework: 'skills:framework',
  abrirCarpetaSkill: 'skills:abrir-carpeta',
  carpetaSkill: 'skills:carpeta',
  archivoSkill: 'skills:archivo',
  skillsCambiaron: 'skills:cambiaron',
  tema: 'tema:leer',
  hacerTema: 'tema:hacer',
  mascotas: 'mascotas:lista',
  crearMascota: 'mascotas:crear',
  borrarMascota: 'mascotas:borrar',
  mascotaCambio: 'mascotas:cambio',
  temaCambio: 'tema:cambio',
  biblioteca: 'biblioteca:lista',
  entradaBiblioteca: 'biblioteca:entrada',
  abrirCarpetaBiblioteca: 'biblioteca:abrir-carpeta',
  bibliotecaCambio: 'biblioteca:cambio',
  versionesBiblioteca: 'biblioteca:versiones',
  queCambioBiblioteca: 'biblioteca:que-cambio',
  nuevaBiblioteca: 'biblioteca:nueva',
  volverBiblioteca: 'biblioteca:volver',
  borrarBiblioteca: 'biblioteca:borrar',
  elegirBiblioteca: 'biblioteca:elegir',
  deshacerEleccionBiblioteca: 'biblioteca:deshacer-eleccion',
  publicaBiblioteca: 'biblioteca:publica',
  porPublicarBiblioteca: 'biblioteca:por-publicar',
  queSePublicaBiblioteca: 'biblioteca:que-se-publica',
  repasarBiblioteca: 'biblioteca:repasar',
  publicarBiblioteca: 'biblioteca:publicar',
  hayTienda: 'tienda:hay',
  tienda: 'tienda:lista',
  fichaTienda: 'tienda:ficha',
  imagenTienda: 'tienda:imagen',
  verDondeSePublica: 'tienda:donde-se-publica',
  instalarTienda: 'tienda:instalar',
  cancelarInstalarTienda: 'tienda:cancelar-instalar',
  mandarAlCelularTienda: 'tienda:mandar-al-celular',
  dejarDeMandarTienda: 'tienda:dejar-de-mandar',
  tiendaInstalando: 'tienda:instalando',
  abrirAppTienda: 'tienda:abrir-app',
  enLaTienda: 'tienda:en-la-tienda',
  prepararPublicacion: 'tienda:preparar-publicacion',
  guardarFichaTienda: 'tienda:guardar-ficha',
  agregarCapturaTienda: 'tienda:agregar-captura',
  ordenarCapturasTienda: 'tienda:ordenar-capturas',
  repasarTienda: 'tienda:repasar',
  tiendaRepasando: 'tienda:repasando',
  publicarTienda: 'tienda:publicar',
  sacarTienda: 'tienda:sacar',
  maquetasParaTienda: 'tienda:maquetas',
  agregarCapturaDeMaqueta: 'tienda:captura-de-maqueta',
  proyectoDeAppTienda: 'tienda:proyecto-de-app',
  appsAndroidTienda: 'tienda:android',
  enlaces: 'enlaces:lista',
  anotarEnlace: 'enlaces:anotar',
  mirarCopiado: 'enlaces:copiado',
  cambiarEnlace: 'enlaces:cambiar',
  estadoEnlace: 'enlaces:estado',
  abrirEnlaceGuardado: 'enlaces:abrir',
  borrarEnlace: 'enlaces:borrar',
  avisoMudanzaVisto: 'enlaces:aviso-visto',
  enlacesPorVer: 'enlaces:por-ver',
  renombrarEtiqueta: 'enlaces:etiqueta',
  enlacesCambio: 'enlaces:cambio',
  estadoProyecto: 'proyectos:estado',
  tipoProyecto: 'proyectos:tipo',
  archivarProyecto: 'proyectos:archivar',
  iconoProyecto: 'proyectos:icono',
  abrirEnVsCode: 'proyectos:vscode',
  abrirCarpetaProyecto: 'proyectos:explorador',
  nuevoProyecto: 'proyectos:nuevo',
  planEliminarProyecto: 'proyectos:plan-eliminar',
  eliminarProyecto: 'proyectos:eliminar',
  trabajoProyecto: 'proyecto:trabajo',
  ideasProyecto: 'proyecto:ideas',
  anotarIdea: 'proyecto:anotar-idea',
  estadoIdea: 'proyecto:estado-idea',
  comentarIdea: 'proyecto:comentar-idea',
  motivoIdea: 'proyecto:motivo-idea',
  notaIdea: 'proyecto:nota-idea',
  guardarIdea: 'proyecto:guardar-idea',
  pegarImagenIdea: 'proyecto:pegar-imagen-idea',
  vistaDeEnlaceIdea: 'proyecto:vista-enlace-idea',
  vistaDeSitio: 'pendientes:vista-de-sitio',
  baseMaquetas: 'pendientes:base-maquetas',
  imagenDelPortapapeles: 'portapapeles:imagen',
  borrarIdea: 'proyecto:borrar-idea',
  moverIdea: 'proyecto:mover-idea',
  skillsProyecto: 'proyecto:skills',
  abrirDiseno: 'diseno:abrir',
  marcarVista: 'diseno:marcar-vista',
  capturaMaqueta: 'diseno:captura',
  citaDiseno: 'diseno:cita',
  quedarmeConVersion: 'diseno:quedarme-version',
  elegirDireccion: 'diseno:elegir-direccion',
  descartarDireccion: 'diseno:descartar-direccion',
  recuperarDePapelera: 'diseno:recuperar-papelera',
  disenoCambio: 'diseno:cambio',
  disenoEscape: 'diseno:escape',
  visorEscape: 'visor:escape',
  disenoFlecha: 'diseno:flecha',
  disenoComentando: 'diseno:comentando',
} as const

/** Lo que vuelve de una acción del menú de la tarjeta (R-7): la lista ya releída, para verla al instante. */
export type ResultadoFicha =
  | { tipo: 'ok'; lista: ListaProyectos }
  | { tipo: 'cancelada' }
  | { tipo: 'error'; mensaje: string }

/** Abrir el proyecto en VS Code o en el explorador (C-12). */
export type ResultadoAbrir = { tipo: 'ok' } | { tipo: 'error'; mensaje: string }

/** Crear un proyecto (C-10, R-14): su ruta, con la lista ya releída. */
export type ResultadoNuevo =
  | { tipo: 'ok'; ruta: string; lista: ListaProyectos }
  | { tipo: 'error'; mensaje: string }

/** Lo que muestra la confirmación de Eliminar (R-10, D-090): qué se borra y qué va a la papelera, ya medido. */
export type ResultadoPlanEliminar = { tipo: 'ok'; plan: PlanEliminacion } | { tipo: 'error'; mensaje: string }

/** Lo que la ventana encuentra en `window.iridium`. */
export interface ApiIridium {
  version: string
  listarProyectos(): Promise<ListaProyectos>
  /** La lista del último uso, para mostrarla al instante al abrir mientras se lee la de verdad (T-196); null sin ella. */
  listaRecordada(): Promise<ListaProyectos | null>
  /** Avisa cuando cambia un `.proyecto.json`, un `estado.md` o una respuesta, con la lista ya releída. */
  alCambiarProyectos(escuchar: (lista: ListaProyectos) => void): () => void
  /** Abre el cuadro para elegir la carpeta de proyectos; null si se cancela. */
  elegirCarpeta(): Promise<ListaProyectos | null>
  /** Mueve las carpetas de antes a la carpeta Iridium, después de confirmarlo (D-083). */
  mudar(): Promise<ResultadoMudanza>
  leerPreferencias(): Promise<Preferencias>
  guardarPreferencias(cambio: Partial<Preferencias>): Promise<Preferencias>
  /** Desde el celular se eligió seguir otra conversación (T-320): la ventana pasa a mostrarla. */
  alElegirConversacion(escuchar: (c: ConversacionProyecto) => void): () => void
  /** Los modelos elegidos por proyecto cambiaron sin la ventana: desde el celular (T-320). */
  alCambiarAjustesIa(escuchar: (a: Preferencias['ajustesIa']) => void): () => void
  /** El avance solo de un proyecto se prendió o apagó sin la ventana: desde el celular (T-320). */
  alCambiarAvanceApagado(escuchar: (a: AvanceApagado) => void): () => void
  /**
   * Prende o apaga Trabaja por encargos en un proyecto (D-414). Con algo en marcha queda `espera`: Iridium lo cambia solo
   * al terminar; pedir de nuevo como está ahora lo cancela.
   */
  ponerPorEncargos(
    ruta: string,
    prender: boolean,
  ): Promise<{ tipo: 'ok' } | { tipo: 'espera'; motivo: string } | { tipo: 'error'; mensaje: string }>
  alCambiarPorEncargos(
    escuchar: (p: Pick<Preferencias, 'porEncargos' | 'encargosEnEspera'>) => void,
  ): () => void
  /** Los programas de los encargos que corren, aunque su IA ya no escriba (T-348). */
  programasEncargos(): Promise<ProgramaEnMarcha[]>
  alCambiarProgramasEncargos(escuchar: (p: ProgramaEnMarcha[]) => void): () => void
  /** Qué trabaja, qué espera y los turnos de un proyecto (T-353); null si no trabaja por encargos. */
  encargosAhora(ruta: string): Promise<AhoraEncargos | null>
  /** Los números de cada proyecto con encargos abiertos, para Inicio. */
  resumenEncargos(): Promise<ResumenEncargos[]>
  /** Cambió algo de los encargos: el resumen nuevo. Quien muestra «Ahora» lo vuelve a pedir. */
  alCambiarEncargos(escuchar: (r: ResumenEncargos[]) => void): () => void
  /** Frenar todo (PA-20) o, con `false`, reanudar la cola de un proyecto. */
  frenarEncargos(ruta: string, frenar: boolean): Promise<void>
  /** Detiene un encargo sin borrarlo, o hace que siga uno detenido. */
  moverEncargo(ruta: string, id: string, que: 'detener' | 'seguir'): Promise<void>
  /** Cambia la cola de un proyecto (E-213); dice por qué no se pudo, o null si quedó. */
  conducirEncargos(ruta: string, orden: OrdenDeCola): Promise<string | null>
  /** Los estilos de respuesta de Claude Code para el tono (AJ-3), sin gastar uso. */
  estilosDeRespuesta(): Promise<EstilosRespuesta>
  /** Elegir con Windows la imagen de perfil de la IA (T-72): las preferencias nuevas, o null si se canceló. */
  elegirImagenIa(): Promise<Preferencias | null>
  estadoMotor(): Promise<EstadoMotor>
  alCambiarMotor(escuchar: (estado: EstadoMotor) => void): () => void
  /**
   * Inicia sesión en Claude Code (CO-I1, D-069): abre el navegador como la extensión de VS Code y espera a que
   * termine; después vuelve a verificar y devuelve el estado nuevo.
   */
  iniciarSesion(): Promise<EstadoMotor>
  /** Inicia sesión en Codex con la cuenta de ChatGPT (OA-I3): abre el navegador, espera y vuelve a verificar. */
  iniciarSesionCodex(): Promise<EstadoMotor>
  /** Vuelve a preguntarle a Codex si contesta (T-341), sin gastar ni esperar al próximo intento solo. */
  reintentarCodex(): Promise<EstadoMotor>
  /** El uso de la suscripción (H-12); null hasta que se lee. */
  uso(): Promise<UsoSuscripcion | null>
  alCambiarUso(escuchar: (uso: UsoSuscripcion) => void): () => void
  /** El arranque del período (frente Arranque): lo último que pasó, la semana y el aviso al volver. */
  arranque(): Promise<EstadoArranque>
  alCambiarArranque(escuchar: (estado: EstadoArranque) => void): () => void
  /** La IA terminó su trabajo y toca sonar (T-52, D-183): con qué sonido. */
  alTerminarTrabajo(escuchar: (sonido: SonidoFin) => void): () => void
  /** Apagar al terminar (T-134, D-195): si está armado y la cuenta antes de apagar. */
  apagar(): Promise<EstadoApagar>
  /** Arma o desarma el apagado al terminar (el botón de la conversación, Cancelar en el aviso). */
  ponerApagar(armado: boolean): Promise<void>
  alCambiarApagar(escuchar: (e: EstadoApagar) => void): () => void
  /** La demo de la primera vez (frente Demo, D-264): si ya se ofreció, la que está a medio hacer y el modelo. */
  demoEstado(): Promise<EstadoDemo>
  /** Ver la demo, con el modelo elegido (null: el recomendado); `grabada`, la versión grabada, sin IA (DE-I2). */
  demoEmpezar(modelo: string | null, modo?: ModoDemo): Promise<EstadoDemo>
  /** Seguir con la versión grabada desde un corte (DE-I2): lo del ejemplo hasta ese paso, sin IA. */
  demoGrabada(): Promise<void>
  /** Reintentar después de un corte de conexión: vuelve a citar la ficha (paso 4) o a esperar Continuar (paso 6). */
  demoReintentar(): Promise<void>
  /** Esperar otros 4 minutos cuando tarda. */
  demoEsperar(): Promise<void>
  /** Ahora no: el cartel no vuelve solo en esta PC (D-261). */
  demoAhoraNo(): Promise<void>
  /** La ventana vio algo que espera la demo: el cuadro de Nuevo proyecto abierto (paso 1). */
  demoVio(marca: 'nuevo-proyecto'): Promise<void>
  /** Continuar del globo en la vuelta por las secciones (pasos 8 a 10). */
  demoSiguiente(): Promise<void>
  /** Terminar o Saltar la demo con Quedármelo: el proyecto queda como uno más. */
  demoTerminar(): Promise<void>
  /** Abrir la página (paso 7): el index.html del proyecto de la demo; el motivo si no se pudo. */
  demoAbrirPagina(): Promise<string | null>
  /** Una guía de cada sección se vio hasta el final (T-216): su fila en Ajustes › Guías dice «vista». */
  demoGuiaVista(id: string): Promise<void>
  alCambiarDemo(escuchar: (e: EstadoDemo) => void): () => void
  /** Ajustes › Celular (frente Android, D-255): la red de la casa, el código a la vista o el celular emparejado. */
  celular(): Promise<EstadoCelular>
  /** Emparejar un celular: abre el servidor, lo publica en tu red y muestra un código por cinco minutos. */
  emparejarCelular(): Promise<EstadoCelular>
  /** Cancelar: borra el código. */
  cancelarEmparejar(): Promise<EstadoCelular>
  /** Quitar el celular: le corta el acceso al instante. */
  quitarCelular(): Promise<EstadoCelular>
  /**
   * Bajar la app de Iridium a un celular que no la tiene (T-282, D-372): muestra un QR por diez minutos que la baja de
   * esta PC por la Wi-Fi de la casa. Si esta PC no la tiene, la baja antes de la Tienda (con su huella).
   */
  ofrecerAppCelular(): Promise<OfertaAppCelular>
  /** Deja de ofrecerla: el QR ya no sirve. */
  dejarDeOfrecerAppCelular(): Promise<void>
  alCambiarCelular(escuchar: (e: EstadoCelular) => void): () => void
  /** Cerrar cuando termine (T-186): si está armado, cuántas faltan y la cuenta antes de cerrar. */
  cerrarAlTerminar(): Promise<EstadoApagar>
  /**
   * Lo arma «Cerrar cuando termine» del cuadro de cerrar, o «Cerrar Iridium» del botón de la conversación
   * (`alTerminar`, T-192: espera a que una IA trabaje y termine, como apagar); lo desarma «No cerrar» del aviso.
   */
  ponerCerrarAlTerminar(armado: boolean, alTerminar?: boolean): Promise<void>
  alCambiarCerrarAlTerminar(escuchar: (e: EstadoApagar) => void): () => void
  /** El enjambre (T-197, D-284): si está lanzado y cuántas trabajan. */
  enjambre(): Promise<EstadoEnjambre>
  /** Lanza o termina el enjambre; `cortar`, al terminarlo, detiene las conversaciones que abrió (Q-419). */
  ponerEnjambre(activo: boolean, cortar?: boolean): Promise<EstadoEnjambre>
  /** Lo que el enjambre tomaría ahora y lo que no, con su porqué: no toma ni gasta nada. */
  vistaEnjambre(): Promise<VistaEnjambre>
  /** Lo que el avance solo tiene para tomar en cada proyecto (R-196): no toma ni gasta nada. */
  avanceDisponible(): Promise<DisponibleAvance[]>
  alCambiarEnjambre(escuchar: (e: EstadoEnjambre) => void): () => void
  /** Listo en el aviso al volver (AR-4): lo mostrado hasta `hasta` no vuelve a aparecer. */
  arranqueVisto(hasta: number): Promise<void>
  /** Las novedades de Iridium (NV-I1): lo que trajo cada versión abierta en esta PC, con lo no visto; null en desarrollo. */
  novedades(): Promise<Changelog | null>
  /** Al salir de Acerca de: lo de ahora queda visto y la próxima vez no se resalta. */
  novedadesVistas(): Promise<void>
  /**
   * Hasta cuándo se vio Novedades en cada proyecto (T-214): la clave es la ruta en minúsculas y con `\`; el valor, el
   * momento del último renglón visto, en ms.
   */
  novedadesProyectos(): Promise<Record<string, number>>
  /** El informe de avance (T-389): cuándo fue el último de ese proyecto y si hay algo nuevo. */
  informe(ruta: string): Promise<VistaInforme>
  /** Uno anterior, para leerlo; null si ya no está. */
  leerInforme(ruta: string, n: number): Promise<InformeLeido | null>
  /** Se anotó un informe en ese proyecto. */
  alCambiarInforme(f: (c: { ruta: string }) => void): () => void
  /** Al abrir la sección Novedades: lo que pasó hasta `hasta` queda visto en ese proyecto. */
  novedadesProyectoVistas(ruta: string, hasta: number): Promise<void>
  /** Se quiso cerrar la ventana con sesiones trabajando o consolas corriendo (F-6, I-10). */
  alPedirCierre(escuchar: (pedido: PedidoCierre) => void): () => void
  /** «Cerrar igual» (F-6): frena las sesiones y cierra; las conversaciones quedan para Seguí. */
  cerrarIgual(): Promise<void>
  /** Cancelar en la confirmación de F-6: si era para reiniciar con Actualizar, cerrar después ya no reinicia. */
  cancelarCierre(): Promise<void>
  /** La versión nueva lista para entrar al cerrar (CO-I2); null si no hay. */
  versionNueva(): Promise<VersionNueva | null>
  alCambiarVersionNueva(escuchar: (v: VersionNueva | null) => void): () => void
  /** Actualizar con una versión lista (CO-I2, R-12): cierra como siempre (con F-6 si hay sesiones trabajando) y abre la versión nueva. */
  reiniciarAhora(): Promise<void>
  /** «Esperar» (T-478): se reinicia solo, sin preguntar, cuando no se corta nada. */
  esperarReinicio(): Promise<void>
  /** Qué falta que termine para eso; null si no se está esperando. */
  esperaReinicio(): Promise<EsperaReinicio | null>
  alCambiarEsperaReinicio(escuchar: (e: EsperaReinicio | null) => void): () => void
  /** Ctrl+= / Ctrl+- / Ctrl+0 (Defecto 17): agranda (1), achica (-1) o vuelve al tamaño normal (0); se recuerda. */
  zoom(paso: 1 | -1 | 0): Promise<void>
  /** La versión que no pudo salir a GitHub y todavía no se vio (T-412); null si no hay nada que avisar. */
  noSalio(): Promise<VersionQueNoSalio | null>
  alCambiarNoSalio(escuchar: (v: VersionQueNoSalio | null) => void): () => void
  /** Se cerró su aviso: no vuelve para esa versión. */
  noSalioVisto(version: string): Promise<void>
  /** Qué espera la versión lista para entrar sola (T-430); null si no hay ninguna o Actualizar solo está apagado. */
  entrada(): Promise<EntradaVista | null>
  alCambiarEntrada(escuchar: (v: EntradaVista | null) => void): () => void
  /** Se cerró el aviso de que no pudo entrar. */
  entradaVisto(): Promise<void>
  /** Los cambios sin armar (CO-I6); null en desarrollo, donde no hay app de uso diario. */
  sinArmar(): Promise<SinArmar | null>
  alCambiarSinArmar(escuchar: (s: SinArmar) => void): () => void
  /** Quién usa la PC y quiénes la esperan (T-166, D-279): una IA por vez. */
  turnoPc(): Promise<EstadoTurnoPc>
  /** El turno del usuario con la PC, «Quiero probar» (T-472); null si esta copia de Iridium no reparte turnos. */
  turnoUsuario(): Promise<TurnoUsuarioVisto | null>
  alCambiarTurnoUsuario(escuchar: (v: TurnoUsuarioVisto) => void): () => void
  hacerTurnoUsuario(que: QueHacerConElTurno): Promise<void>
  /** Se tocó el aviso de Windows: la ventana muestra el panel. */
  alAbrirTurnoUsuario(escuchar: () => void): () => void
  alCambiarTurnoPc(escuchar: (e: EstadoTurnoPc) => void): () => void
  /** Actualizar sin versión lista (R-12): arma la última versión sin consola a la vista; Iridium sigue abierto. */
  armar(): Promise<{ tipo: 'ok'; mensaje: string } | { tipo: 'error'; mensaje: string }>
  /** Cancelar el armado (W-1): lo corta; la app que se usa sigue igual. */
  cancelarArmado(): Promise<void>
  /** Si Actualizar arma y reinicia solo (T-67), y con qué esperas; null, apagado. */
  actualizarSolo(): Promise<ActualizarSolo | null>
  /**
   * Cuántos segundos lleva Iridium sin usarse: sin teclado ni mouse en su ventana (minimizada o detrás de otra, no
   * recibe nada). Usar la PC para otra cosa no cuenta (T-67, Q-167).
   */
  segundosSinUso(): Promise<number>
  /** Ver la consola (W-1): abre lo que escribió el último armado. */
  verConsolaArmado(): Promise<{ tipo: 'ok' } | { tipo: 'error'; mensaje: string }>
  /** La conversación del proyecto; no manda nada al modelo (D-020). */
  abrirConversacion(ruta: string): Promise<ConversacionProyecto>
  /** Las entradas anteriores a las `tengo` últimas. */
  anteriores(ruta: string, tengo: number): Promise<Entrada[]>
  /** Seguí, Nueva o un mensaje propio (H-4). */
  seguir(ruta: string, pedido: PedidoSeguir): Promise<void>
  /** Frena a la IA en el acto (H-14). */
  detener(ruta: string): Promise<void>
  /** Cierra la ficha de una sesión terminada o con error; la conversación queda. */
  cerrarFicha(ruta: string): Promise<void>
  alCambiarConversacion(escuchar: (cambio: CambioConversacion) => void): () => void
  /** Qué sabe hacer el motor (los comandos, las fotos y los comandos escondidos), sin gastar (PA-6). */
  capacidadesMotor(): Promise<CapacidadesMotor>
  /**
   * Ajustes › Capacidades (T-28, D-189): los complementos y los conectores de las sesiones de Iridium con su estado y
   * lo apagado, sin gastar; null si el motor no los dice (la sección no aparece).
   */
  capacidadesSesion(): Promise<VistaCapacidades | null>
  /** La última lista que se supo, para mostrarla mientras llega la nueva (Q-287); null si nunca se supo. */
  capacidadesGuardadas(): Promise<VistaCapacidades | null>
  /** Conectar (PA-8): el inicio de sesión del conector en la consola de adentro; al terminar, la lista de nuevo. */
  conectar(nombre: string): Promise<VistaCapacidades | null>
  /** Los navegadores con la extensión «Claude» en algún perfil (Chrome, Brave, Edge; D-189 › 4), mirando solo carpetas. */
  navegadoresConClaude(): Promise<Navegador[]>
  /** Si Windows-MCP está instalado (usar la PC, D-189 › 5). */
  pcInstalada(): Promise<boolean>
  /** Instalar (D-189 › 6): uv si falta y Windows-MCP, en la consola de abajo; dice si quedó instalado. */
  instalarPc(): Promise<boolean>
  /** La lista de «/» de un proyecto, con los usados hace poco (PA-1), sin gastar. */
  comandos(ruta: string): Promise<ListaComandos>
  /** La lista de un proyecto cambió mientras la IA trabajaba (una skill nueva). */
  alCambiarComandos(escuchar: (cambio: { ruta: string; comandos: ComandoMotor[] }) => void): () => void
  /** Los pendientes de un proyecto con su contexto (H-9). */
  pendientes(ruta: string): Promise<PendientesProyecto>
  /** Escribe `docs/respuestas/Q-n.md` (H-10, H-11). */
  responder(ruta: string, pedido: PedidoResponder): Promise<ResultadoResponder>
  /** Guarda una imagen pegada en la respuesta de una pregunta (R-158), en `docs/respuestas/Q-n/`. */
  pegarImagenRespuesta(ruta: string, codigo: string, mime: string, base64: string): Promise<ImagenPegada>
  /** Lo escrito en el cuadro de cada conversación y no enviado, por ruta (D-060): sobrevive a cerrar Iridium. */
  leerEscritos(): Promise<Record<string, EscritoGuardado>>
  /** Guarda lo escrito en el cuadro de la conversación, con sus adjuntos; vacío, lo borra. */
  guardarEscrito(ruta: string, escrito: EscritoGuardado): Promise<void>
  /** El selector de Windows para sumar archivos y fotos (PA-2): las rutas elegidas, vacío si se canceló. */
  elegirAdjuntos(): Promise<string[]>
  /** La ruta de un archivo arrastrado sobre la conversación (PA-2); vacía si no tiene (no es del disco). */
  rutaDeArchivo(archivo: File): string
  /** Guarda una foto pegada en los datos de Iridium y da su ruta (PA-3); null si no es una imagen. */
  guardarPegada(bytes: Uint8Array): Promise<string | null>
  /** La miniatura de una foto, como `data:`; null si no es una imagen o ya no está. */
  miniatura(ruta: string): Promise<string | null>
  /** La foto entera para el visor; null si no es una imagen o ya no está. */
  fotoGrande(ruta: string): Promise<FotoGrande | null>
  /** Abre el archivo de una ficha (PA-5): del proyecto, en Archivos; de afuera, con Windows. */
  abrirAdjunto(ruta: string, archivo: string): Promise<ResultadoAdjunto>
  /** Guarda el borrador sin enviarlo: la IA no lo ve (D-039). `huella`: la de la respuesta que se veía al escribirlo; `corrige`: si es la corrección de una ya enviada (T-336). */
  aMedias(
    ruta: string,
    codigo: string,
    borrador: Borrador,
    huella: string,
    corrige: boolean,
  ): Promise<PendienteVista | null>
  /** Un documento del proyecto entero: «Ver entero» (W-5 › Panel derecho) y Docs (W-8). */
  documento(ruta: string, documento: string): Promise<ContenidoDocumento>
  /** Los documentos del proyecto en el orden del menú de Docs. */
  documentos(ruta: string): Promise<string[]>
  /** Avisa cuando cambia un `.md` de un proyecto (para releer Docs y el Mapa sin perder la posición). */
  alCambiarDocs(escuchar: (ruta: string) => void): () => void
  mapa(ruta: string): Promise<MapaProyecto>
  /** Lo que hay en una carpeta del proyecto (`''` = la raíz), sin `node_modules` ni `.git`. */
  carpeta(ruta: string, carpeta: string): Promise<CarpetaArchivos>
  /** Todos los archivos del proyecto, sin `node_modules` ni `.git`, para buscar uno por su nombre (T-90). */
  listaArchivos(ruta: string): Promise<ListaArchivos>
  archivo(ruta: string, archivo: string): Promise<ContenidoArchivo>
  /** Las conversaciones guardadas del proyecto, la más nueva primero (H-17). */
  conversacionesAnteriores(ruta: string): Promise<ConversacionAnterior[]>
  /** Los frentes en paralelo del proyecto (PA-7). */
  paralelo(ruta: string): Promise<CopiaParalelo[]>
  /** Las conversaciones de los frentes cuya copia ya se cerró, una por frente (PA-23). */
  chatsTerminados(ruta: string): Promise<ChatTerminado[]>
  leerChatTerminado(ruta: string, carpeta: string): Promise<ConversacionLeida | null>
  /** Trabajar en paralelo (PA-6): prepara la copia y la IA del frente empieza sola. */
  empezarParalelo(ruta: string, frente: string): Promise<ResultadoParalelo>
  /** Terminar en paralelo o, con `descartar`, Descartar la copia (PA-9). */
  terminarParalelo(ruta: string, carpeta: string, descartar: boolean): Promise<ResultadoParalelo>
  /** Lo que falta para terminar una copia; null si se puede (PA-9). */
  faltaParaTerminar(carpeta: string): Promise<string | null>
  /** Lo que hay en la papelera de las copias de un proyecto, lo más nuevo primero (T-340). */
  papeleraParalelo(ruta: string): Promise<(EnPapelera & { nombre: string })[]>
  /** Abre en el Explorador lo de una copia (`id`), la papelera del proyecto (`null`) o la de todos (`entera`). */
  abrirPapeleraParalelo(ruta: string, id: string | null | { entera: true }): Promise<ResultadoAbrir>
  /** Cambió algo de las copias de un proyecto: se juntó, chocó, empezó o terminó. */
  alCambiarParalelo(f: (c: { ruta: string }) => void): () => void
  /** Muestra esa conversación: lo que se escriba la continúa (H-17). */
  elegirConversacion(ruta: string, id: string): Promise<ConversacionProyecto>
  /** El modelo elegido en esa conversación: vuelve con ella al retomarla (T-321). */
  recordarModelo(ruta: string, id: string, ajuste: AjusteIa): Promise<void>
  /** La memoria de esa conversación con ese modelo (T-448); null si no se puede elegir. */
  memoria(ruta: string, id: string, modelo: string | null): Promise<MemoriaConversacion | null>
  /** Prende o apaga su memoria completa, desde el próximo mensaje. */
  ponerMemoria(
    ruta: string,
    id: string,
    modelo: string | null,
    completa: boolean,
  ): Promise<MemoriaConversacion | null>
  /** La lee sin cambiar la del proyecto: para leer otra mientras la IA trabaja (T-256); null si no está. */
  leerConversacion(ruta: string, id: string): Promise<ConversacionLeida | null>
  scripts(ruta: string): Promise<ScriptsProyecto>
  /** Ejecuta el script `id` (lo busca de nuevo en `docs/scripts.md`: no confía en lo que mande la ventana). */
  correrScript(ruta: string, id: string): Promise<ResultadoScript>
  /** Los plugins del proyecto (frente Plugins, PG-I1), leídos de nuevo: las fichas, lo prendido en esta PC y de dónde vino cada uno. */
  plugins(ruta: string): Promise<PluginVista[]>
  /** Prender con la huella que se mostró: si lo que pide cambió en el medio, `cambio` y no prende (D-262). */
  prenderPlugin(ruta: string, carpeta: string, huella: string): Promise<ResultadoPrenderPlugin>
  apagarPlugin(ruta: string, carpeta: string): Promise<void>
  /** Corre un botón de la ficha aprobada (lo busca de nuevo: no confía en lo que mande la ventana). */
  botonPlugin(ruta: string, carpeta: string, id: string): Promise<ResultadoScript>
  abrirCarpetaPlugin(ruta: string, carpeta: string): Promise<void>
  /** Cambió la lista de plugins de un proyecto (la barra y Ajustes se releen). */
  alCambiarPlugins(f: (ruta: string) => void): () => void
  /** Un plugin sumado en esta PC, llegado por git, que pide más, que avisa o que se apagó solo (W-4). */
  alAvisoPlugin(f: (a: AvisoPlugin) => void): () => void
  /** El panel de un plugin con código (PG-I2): lo último que mostró, al instante. */
  panelPlugin(ruta: string, carpeta: string): Promise<PanelPluginVista>
  /** Su panel se ve (lo despierta para ponerse al día) o dejó de verse (se duerme al minuto). */
  panelPluginVisible(ruta: string, carpeta: string, visible: boolean): void
  /** Su sección está en pantalla (no solo montada y escondida): solo así lee el portapapeles (T-283). */
  pluginALaVista(ruta: string, carpeta: string, aLaVista: boolean): void
  /** La acción de una fila de su panel (solo una que el plugin mostró; las peligrosas, después de confirmar). */
  accionPlugin(ruta: string, carpeta: string, accion: string, fila: string): Promise<ResultadoScript>
  reintentarPlugin(ruta: string, carpeta: string): Promise<void>
  /** Le pide a un plugin que muestre lo que nombró la IA, con su sección ya abierta (T-369). */
  verEnPlugin(ruta: string, carpeta: string, que: string): Promise<ResultadoVer>
  alCambiarPanelPlugin(f: (c: { ruta: string; carpeta: string; panel: PanelPluginVista }) => void): () => void
  /** La vista propia de un plugin (D-268): la partición y la dirección de su `webview`; null si no la tiene. */
  vistaPlugin(ruta: string, carpeta: string): Promise<{ particion: string; src: string } | null>
  /** El anfitrión cerró la página de una vista propia con el `webview` montado: se vuelve a montar. */
  alCerrarVistaPlugin(f: (c: { ruta: string; carpeta: string }) => void): () => void
  /** Prende o apaga el modo comentar (F8) sobre un plugin, en su vista propia o en su panel (D-387). */
  comentarPlugin(ruta: string, carpeta: string): void
  /** Si se está comentando en la vista propia de un plugin, para su botón. */
  alComentarPlugin(f: (c: { ruta: string; carpeta: string; comentando: boolean }) => void): () => void
  /** `$.confirmar` de un plugin: el cuadro de Iridium; la respuesta, con `responderConfirmarPlugin`. */
  alConfirmarPlugin(f: (c: ConfirmarPlugin) => void): () => void
  responderConfirmarPlugin(id: number, si: boolean): void
  /** `$.abrir` de un plugin: un archivo del proyecto en Archivos. */
  alAbrirArchivoPlugin(f: (c: { ruta: string; archivo: string }) => void): () => void

  /** Ejecutar Alfa (frente Abrir, AB-1): el script marcado `ejecutar`, buscado de nuevo en `docs/scripts.md`. */
  ejecutarProyecto(ruta: string): Promise<ResultadoEjecutar>
  /** Armar ahora (AB-2): arma escondido, como la actualización automática, y la abre al terminar. */
  armarProyecto(ruta: string): Promise<ResultadoScript>
  /** La actualización automática de los proyectos que se arman solos (AB-3, AB-4), por ruta. */
  actualizaciones(): Promise<Record<string, ActualizacionProyecto>>
  alCambiarActualizaciones(escuchar: (a: Record<string, ActualizacionProyecto>) => void): () => void
  /** Actualizar ahora (AB-4): arma aunque esté apagada o al día; termina cuando terminó de armar. */
  actualizarAhora(ruta: string): Promise<'ok' | 'falla' | 'ocupada' | 'lista'>
  /**
   * Ver la consola (AB-4, R-190): el armado del proyecto en la consola de abajo, en vivo si se está armando.
   * `alArmar`: recién pedido; espera a que empiece para no mostrar el de la vez anterior.
   */
  consolaArmado(ruta: string, alArmar?: boolean): Promise<void>
  /**
   * Las consolas adentro (T-116, D-184): la lista, lo guardado de una para dibujarla y lo que se les hace. Se abren solo
   * desde Scripts, Ejecutar y el inicio de sesión: la ventana no puede correr un comando propio.
   */
  consolas(): Promise<ConsolaVista[]>
  alCambiarConsolas(escuchar: (lista: ConsolaVista[]) => void): () => void
  /** Se abrió una consola: el panel se abre en su pestaña. */
  alAbrirConsola(escuchar: (c: ConsolaVista) => void): () => void
  alSalirConsola(escuchar: (s: SalidaConsola) => void): () => void
  guardadoConsola(id: string): Promise<GuardadoConsola | null>
  escribirConsola(id: string, datos: string): Promise<void>
  tamanoConsola(id: string, columnas: number, filas: number): Promise<void>
  detenerConsola(id: string): Promise<void>
  cerrarConsola(id: string): Promise<void>
  limpiarConsola(id: string): Promise<void>
  /** Los comentarios de la Revisión del proyecto (H-R5); se releen con `alCambiarDocs`. */
  comentarios(ruta: string): Promise<ListaComentarios>
  /** La captura de un comentario como dirección `data:`; null si no tiene. */
  capturaComentario(ruta: string, codigo: string): Promise<string | null>
  /** Enviar ahora desde Revisión (H-R2): el comentario entra a la sesión del proyecto. */
  enviarComentario(ruta: string, codigo: string): Promise<ResultadoEnvio>
  /** Reabrir un cerrado, con una nota opcional de qué falta (H-R5). */
  reabrirComentario(ruta: string, codigo: string, nota: string): Promise<void>
  /** Corregir la nota de un comentario (T-195). */
  corregirComentario(ruta: string, codigo: string, texto: string): Promise<void>
  /** Eliminar un comentario: el archivo y su captura van a la papelera (T-195). */
  eliminarComentario(ruta: string, codigo: string): Promise<void>
  /** La rama, los cambios sin guardar y el historial (H-16). */
  git(ruta: string): Promise<GitProyecto>
  /** El mensaje entero y los archivos de un commit. */
  commit(ruta: string, hash: string): Promise<DetalleCommit>
  /** El antes y después de un archivo de un commit, o de los cambios sin guardar (`commit` = `sin-guardar`). */
  diferencia(ruta: string, commit: string, archivo: string): Promise<DiferenciaGit>
  /** Crea el repositorio del proyecto con un primer commit; deja afuera dependencias y claves (D-081). */
  inicializarGit(ruta: string): Promise<ResultadoGit>
  /** La cuenta de GitHub con la que se publica; si no hay sesión, git abre la ventana para iniciarla. */
  cuentaGithub(): Promise<CuentaGithub>
  /** Crea el repositorio en GitHub (privado o público), lo pone como `origin` y sube la rama (D-081). */
  publicarGithub(ruta: string, pedido: PedidoPublicar): Promise<ResultadoGit>
  /** Commit y subir (D-159): guarda los cambios en un commit (los preparados, o todos) y, si hay remoto, lo sube. */
  guardarGit(ruta: string, mensaje: string, subir: boolean): Promise<ResultadoGit>
  /** Sincronizar (D-159): trae lo del remoto, lo junta con lo de esta PC y sube lo que falta. */
  sincronizarGit(ruta: string): Promise<ResultadoGit>
  /**
   * Quedarme con lo de la nube (T-171): descarta lo de esta PC (guardado aparte, en una rama y un stash) y deja el
   * proyecto igual que el remoto.
   */
  quedarmeConElRemoto(ruta: string): Promise<ResultadoGit>
  /** Los archivos que cambiaron esta PC y la nube a la vez (T-174): trae lo de la nube, sin tocar la carpeta. */
  choquesGit(ruta: string): Promise<ChoquesGit>
  /**
   * Juntar eligiendo archivo por archivo (T-174): de cada archivo que choca queda el entero de esta PC o el de la nube;
   * lo demás se junta solo, se hace el commit y se sube.
   */
  juntarEligiendo(ruta: string, elecciones: Record<string, EleccionArchivo>): Promise<ResultadoGit>
  /** Descartar los cambios de un archivo sin commit (T-172): vuelve al último commit; lo de antes queda en un stash. */
  descartarArchivo(ruta: string, archivo: string): Promise<ResultadoGit>
  /** Recuperar algo guardado aparte (T-173): lo vuelve a poner como cambios sin commit y lo saca de la lista. */
  recuperarGuardado(ruta: string, hash: string): Promise<ResultadoGit>
  /** Borrar algo guardado aparte (T-173), para siempre. */
  borrarGuardado(ruta: string, hash: string): Promise<ResultadoGit>
  /** Los proyectos con su rama en un remoto y cómo salió la última sincronización de cada uno (Ajustes › Git, D-222). */
  sincronias(): Promise<{ ruta: string; sincronia: SincroniaGit }[]>
  /** Al entrar a un proyecto: si hace más de un minuto que no se miró su remoto, lo trae ya (D-159). */
  revisarRemoto(ruta: string): Promise<void>
  /**
   * Antes de mandarle algo a la IA (D-172): si el proyecto todavía no se miró desde que abrió Iridium, lo trae ya, hasta
   * unos 15 s. `aviso`, si sigue sin estar al día (sin conexión, sin sesión, commits distintos o tardó demasiado).
   */
  ponerseAlDia(ruta: string): Promise<{ espero: boolean; aviso: string | null }>
  /** Un proyecto empezó o terminó de hablar con su remoto (traer, subir, Sincronizar; T-152): la pestaña Git lo muestra. */
  alSincronizar(escuchar: (cambio: { ruta: string; activo: boolean }) => void): () => void
  /** Las skills de la PC por origen, con las copias dobles (SK-1, SK-2). */
  skills(): Promise<ListaSkills>
  /** Cómo está cada proyecto con el framework (Skills › Framework, W-13): los de afuera primero. */
  framework(): Promise<ProyectoFramework[]>
  /** Abre en el explorador la carpeta de una skill de la lista (su `id`). */
  abrirCarpetaSkill(id: string): Promise<void>
  /** Lo que hay en una carpeta de una skill de la lista (`''` = la de la skill), como Archivos. */
  carpetaSkill(id: string, carpeta: string): Promise<CarpetaArchivos>
  /** Un archivo de una skill de la lista, solo lectura. */
  archivoSkill(id: string, archivo: string): Promise<ContenidoArchivo>
  /** Avisa cuando cambia una skill propia o el formato de un proyecto (`docs/README.md`, `AGENTS.md`). */
  alCambiarSkills(escuchar: () => void): () => void
  /** El tema propio (T-75): lo que dice `tema.css` y lo que se aplica. */
  tema(): Promise<EstadoTema>
  /** Crea la carpeta Tema si falta, con su guía al día; devuelve la carpeta para abrir su conversación. */
  hacerTema(): Promise<string | null>
  /** Las mascotas que se pueden elegir (frente Mascotas): las de Iridium y las propias, con su repaso. */
  mascotas(): Promise<ListaMascotas>
  /** Crea la carpeta de una mascota propia con su guía (MS-9); devuelve la carpeta para abrir su conversación. */
  crearMascota(): Promise<string>
  /** Manda a la papelera la carpeta de una propia y olvida sus conversaciones (MS-5). */
  borrarMascota(id: string): Promise<ListaMascotas>
  /** Cambió una mascota propia (la IA guardó su dibujo, se creó o se borró una): la lista nueva. */
  alCambiarMascotas(escuchar: (m: ListaMascotas) => void): () => void
  /** Se guardó `tema.css` (o cambió la carpeta): el estado nuevo. */
  alCambiarTema(escuchar: (t: EstadoTema) => void): () => void
  /** La biblioteca de Iridium (PL-I4, BI-1): sus entradas con sus datos y lo que el control marca en cada una. */
  biblioteca(): Promise<LecturaBiblioteca>
  /** Una entrada de la biblioteca como documento (BI-2); `ruta`, una de la última lectura. */
  entradaBiblioteca(ruta: string): Promise<EntradaAbierta>
  /** Las versiones de una entrada, también de una borrada (PL-I29). */
  versionesBiblioteca(ruta: string): Promise<VersionesDeEntrada>
  /** Lo que decía y lo que dice una entrada en un cambio; null si esa versión ya no está guardada. */
  queCambioBiblioteca(id: string): Promise<TrozoCambio[] | null>
  /** En qué se distinguen la tuya y la publicada que espera. */
  nuevaBiblioteca(ruta: string): Promise<VersionNuevaBiblioteca>
  /**
   * Deja la entrada como estaba antes o después de un cambio. `ultimo`: el último cambio de la entrada que se veía; si
   * hubo otro después, no se toca nada.
   */
  volverBiblioteca(id: string, a: 'antes' | 'despues', ultimo: string): Promise<HechoBiblioteca>
  /** Borra una entrada. `aunque`: las que la nombran y ya se avisaron; si hay otra, vuelve a preguntar. */
  borrarBiblioteca(ruta: string, ultimo: string | null, aunque: string[]): Promise<HechoBiblioteca>
  /** Ante una versión nueva: quedarse con la tuya o usar la nueva (`huella`: la que se miró). */
  elegirBiblioteca(
    ruta: string,
    cual: 'mia' | 'nueva',
    ultimo: string | null,
    huella: string,
  ): Promise<HechoBiblioteca>
  deshacerEleccionBiblioteca(ruta: string, ultimo: string | null): Promise<HechoBiblioteca>
  /** Si esta es la PC que publica Iridium: solo ahí la sección tiene Publicar (PL-I30). */
  publicaBiblioteca(): Promise<boolean>
  /** Qué cambió en la biblioteca desde la última vez que se publicó. */
  porPublicarBiblioteca(): Promise<PorPublicar>
  /** Lo que decía lo publicado de una entrada y lo que va a decir. */
  queSePublicaBiblioteca(ruta: string): Promise<TrozoCambio[] | null>
  /** El repaso de antes de publicar: lo privado y lo mal escrito. */
  repasarBiblioteca(): Promise<RepasoPublicar>
  /** Sube la biblioteca que se repasó (`foto`) a la última versión de Iridium en GitHub. */
  publicarBiblioteca(foto: string): Promise<HechoPublicar>
  /** Abre en el explorador la carpeta de la biblioteca, o la del área de una entrada de la lista. */
  abrirCarpetaBiblioteca(ruta?: string): Promise<void>
  /** Avisa cuando algo sumó, corrigió o borró una entrada (una IA, otro Iridium o a mano): la sección se relee sola. */
  alCambiarBiblioteca(escuchar: () => void): () => void
  /** Si esta Iridium tiene Tienda (`package.json` › `iridium.tienda`): sin catálogo, la sección no aparece (T-182). */
  hayTienda(): Promise<boolean>
  /** La Tienda (T-182, TI-H1): las apps del catálogo, bajado o lo último visto. */
  tienda(): Promise<LecturaTienda>
  /** La ficha entera de una app de la última lista, con su última versión. */
  fichaTienda(id: string): Promise<FichaTiendaVista>
  /** El ícono o una captura de una app de la última lista, como `data:`; null si no se pudo bajar. */
  imagenTienda(id: string, archivo: string): Promise<string | null>
  /** Abre en el navegador el repo de versiones de una app de la última ficha abierta. */
  verDondeSePublica(id: string): Promise<void>
  /** Instala una app de la última lista (D-295, D-312); en qué va llega por `alInstalarTienda`. Termina al terminar. */
  instalarTienda(id: string): Promise<void>
  /** Cancela Instalar mientras baja: borra lo bajado. */
  cancelarInstalarTienda(id: string): Promise<void>
  /**
   * Manda al celular una app de Android de la última lista (D-338): la baja, comprueba su huella y el celular la ve
   * en Apps. Termina al terminar, con la versión mandada o el motivo.
   */
  mandarAlCelularTienda(
    id: string,
  ): Promise<{ tipo: 'ok'; version: string } | { tipo: 'error'; motivo: string }>
  /** Deja de mandarla: sale de Apps del celular y se borra su APK de la PC. */
  dejarDeMandarTienda(id: string): Promise<void>
  /** En qué va Instalar: Bajando N %, Comprobando, Instalando, Instalada, cancelada o el error. */
  alInstalarTienda(f: (e: InstalandoTienda) => void): () => void
  /** Abre una app instalada desde la Tienda. */
  abrirAppTienda(id: string): Promise<void>
  /** El bloque «En la tienda» de Ajustes › Este proyecto (T-182, TI-H3 y TI-H5). */
  enLaTienda(ruta: string): Promise<EnLaTienda>
  /** Abre la vista previa de Publicar: lo editado y guardado, las capturas, el ícono y la versión que se ofrece. */
  prepararPublicacion(ruta: string): Promise<VistaPublicar>
  /** Guarda lo que se escribió en la vista previa (para la próxima vez en esta PC). */
  guardarFichaTienda(ruta: string, datos: DatosFichaTienda): Promise<void>
  /** Suma una captura desde un archivo (abre el cuadro de Windows); null si no se eligió ninguna. */
  agregarCapturaTienda(ruta: string): Promise<CapturaElegida[] | null>
  /** Las maquetas del diseño del proyecto que se pueden capturar para la ficha (vacío si no tiene diseño). */
  maquetasParaTienda(ruta: string): Promise<MaquetaParaTienda[]>
  /** Suma una captura dibujando una maqueta del diseño del proyecto (`archivo`, relativo a `docs/diseno/`). */
  agregarCapturaDeMaqueta(ruta: string, archivo: string): Promise<CapturaElegida[]>
  /** Las apps de Android de tus proyectos, archivadas en esta PC (T-252): la sección Android de la Tienda. */
  appsAndroidTienda(): Promise<AppAndroidTienda[]>
  /** Enlaces (frente Enlaces, EN-I1): la lista entera de la carpeta Ideas, con los proyectos y el aviso de la mudanza. */
  enlaces(): Promise<ListaEnlaces>
  /** Anota una dirección (pegada en el campo, o en Ideas de un proyecto con `proyecto`). */
  anotarEnlace(url: string, proyecto?: ProyectoDeEnlace): Promise<ResultadoAnotar>
  /** Lo copiado, solo con la sección a la vista (D-365): `primera` al prender o al volver, que no anota lo que ya estaba. */
  mirarCopiado(primera: boolean): Promise<ResultadoAnotar[]>
  /** Lo que se cambia a mano en la ficha (EN-4): la IA ya no lo pisa. */
  cambiarEnlace(id: string, cambio: CambioEnlace): Promise<void>
  /** Pasa un enlace a otro estado (EN-5); absorbido y descartado llevan a dónde fue o por qué. */
  estadoEnlace(id: string, estado: EstadoEnlace, texto?: string | null): Promise<void>
  /** Lo abre en el navegador y, si estaba por ver, lo marca visto (EN-5). */
  abrirEnlaceGuardado(id: string): Promise<void>
  /** Borrar del todo (con confirmación en la ventana). */
  borrarEnlace(id: string): Promise<void>
  /** El aviso de la mudanza ya se vio (EN-13): no vuelve a salir. */
  avisoMudanzaVisto(): Promise<void>
  /** Los proyectos con enlaces por ver y cuántos, para sus tarjetas (EN-16). */
  enlacesPorVer(): Promise<PorVerDeProyecto[]>
  /**
   * Renombra una etiqueta en todos los enlaces o, si ya hay otra con ese nombre, las junta (EN-15): cómo quedó y en
   * cuántos enlaces; null si no cambió nada.
   */
  renombrarEtiqueta(
    clase: ClaseEtiqueta,
    vieja: string,
    escrito: string,
  ): Promise<{ nombre: string; junta: boolean; enlaces: number } | null>
  /** La lista de enlaces cambió (la captura, la IA, otra PC, el título del sitio). */
  alCambiarEnlaces(escuchar: () => void): () => void
  /** El proyecto de esta PC que publica esa app de la Tienda (Poner al día desde su ficha); null si ninguno. */
  proyectoDeAppTienda(id: string): Promise<string | null>
  /** El orden nuevo de las capturas; las que no están se sacan. */
  ordenarCapturasTienda(ruta: string, claves: string[]): Promise<CapturaElegida[]>
  /** Una parte del repaso de privacidad; `deNuevo` vuelve a bajar y repasar el instalador. */
  repasarTienda(
    ruta: string,
    parte: ParteDelRepaso,
    datos: DatosFichaTienda,
    deNuevo?: boolean,
  ): Promise<LineaDelRepaso[]>
  /** En qué va el repaso del instalador («Bajando el instalador 1.3.0…»); vacío al terminar. */
  alRepasarTienda(f: (e: RepasandoTienda) => void): () => void
  /** Publica (o pone al día) la app del proyecto: solo si nada frena (lo comprueba el proceso principal). */
  publicarTienda(ruta: string, datos: DatosFichaTienda): Promise<ResultadoTienda>
  /** Saca una app de la tienda (con la confirmación ya dada). */
  sacarTienda(id: string): Promise<ResultadoTienda>
  /** El menú de la tarjeta (R-7, D-089): cambia el estado de la ficha (sin ficha, la crea). */
  estadoProyecto(ruta: string, estado: Estado): Promise<ResultadoFicha>
  /** El tipo del proyecto (TP-F2, D-221): app, herramienta o juego; una app no escribe el campo. */
  tipoProyecto(ruta: string, tipo: TipoProyecto): Promise<ResultadoFicha>
  /** Archivar (true) o desarchivar (false): la carpeta no se mueve. */
  archivarProyecto(ruta: string, archivado: boolean): Promise<ResultadoFicha>
  /** Abre el cuadro para elegir una imagen del proyecto como ícono. */
  iconoProyecto(ruta: string): Promise<ResultadoFicha>
  /** El proyecto; con `archivo` (relativo, con `/`), ese archivo en su línea (Archivos). */
  abrirEnVsCode(ruta: string, archivo?: string, linea?: number | null): Promise<ResultadoAbrir>
  abrirCarpetaProyecto(ruta: string): Promise<ResultadoAbrir>
  /** Crea la carpeta con la plantilla básica del framework (C-10, R-14); la IA no interviene. */
  nuevoProyecto(nombre: string, tipo?: TipoProyecto): Promise<ResultadoNuevo>
  /** Mira la carpeta antes de eliminarla (R-10): qué se borra definitivamente y qué va a la papelera. No toca nada. */
  planEliminarProyecto(ruta: string): Promise<ResultadoPlanEliminar>
  /**
   * Ya confirmado: borra lo regenerable y manda el resto a la papelera de Windows (D-006, D-090). Usa el plan que
   * armó `planEliminarProyecto` del lado principal: la ventana no dice qué borrar.
   */
  eliminarProyecto(ruta: string): Promise<ResultadoFicha>
  /** El trabajo del proyecto (W-11): los `T-n` de `docs/trabajo.md` o, con framework viejo, sus ideas (R-8). */
  trabajoProyecto(ruta: string): Promise<TrabajoProyecto>
  /**
   * La sección Ideas del proyecto (D-130): los `T-n` con `Idea:` y los `nueva` sin él; se relee con `alCambiarDocs`.
   * Con la carpeta Ideas (`rutaGeneral`), las ideas sueltas del inicio: `sueltas.md` y sus notas en `sueltas/` (ID-I4).
   * Lo mismo vale para los canales de Ideas que siguen.
   */
  ideasProyecto(ruta: string): Promise<IdeasDeProyecto>
  /** Anota lo escrito en el campo de arriba (ID-1, ID-4): una idea con su nota, o un enlace, que va a Enlaces (EN-8). */
  /** Con las imágenes pegadas en el campo (R-87), que van al final de la nota. */
  anotarIdea(
    ruta: string,
    escrito: string,
    imagenes?: { mime: string; base64: string }[],
  ): Promise<ResultadoAnotarIdea>
  /** Aprobar (`pendiente`), rechazar (`descartado`) o volver a sin evaluar (`nueva`). */
  estadoIdea(ruta: string, codigo: string, estado: EstadoDesdeIdeas): Promise<ResultadoIdea>
  /** Comenta una idea sin abrir una conversación (R-218): queda en la idea y la IA la responde ahí. */
  comentarIdea(ruta: string, codigo: string, escrito: string): Promise<ResultadoIdea>
  /** Por qué se rechazó una idea (T-248); vacío lo saca. */
  motivoIdea(ruta: string, codigo: string, escrito: string): Promise<ResultadoIdea>
  /** La nota de una idea del usuario, sin el título (`docs/ideas/T-n.md`). */
  notaIdea(ruta: string, codigo: string): Promise<NotaIdea>
  /** Guarda una idea abierta: la primera línea es el título y el resto, la nota (ID-2). */
  guardarIdea(ruta: string, codigo: string, escrito: string): Promise<ResultadoIdea>
  /** Una imagen pegada en una idea abierta: `docs/ideas/T-n/AAAA-MM-DD-n.<ext>` (ID-2). */
  pegarImagenIdea(ruta: string, codigo: string, mime: string, base64: string): Promise<ImagenPegada>
  /**
   * La vista previa de un enlace pegado en una idea abierta (T-76): baja la página, lee su título, su descripción y su
   * imagen, y guarda la imagen en `docs/ideas/T-n/`. Sin vista previa, `nada` (no escribe nada).
   */
  vistaDeEnlaceIdea(ruta: string, codigo: string, url: string): Promise<VistaDeEnlace>
  /** La vista previa de un sitio citado en una pregunta (T-222): bajada una vez y guardada en los datos de Iridium. */
  vistaDeSitio(url: string): Promise<VistaDeSitio>
  /** La base `maqueta://<id>/` de las maquetas de un proyecto, para mostrar las que cita una pregunta (T-222). */
  baseMaquetas(ruta: string): Promise<string>
  /** La imagen del portapapeles de Windows, para cuando el pegado no la trae a la ventana (Q-189). Solo lee. */
  imagenDelPortapapeles(): Promise<ImagenDelPortapapeles>
  /** Borra una idea del usuario o un pedido, con su nota y sus imágenes (ID-8). */
  borrarIdea(ruta: string, codigo: string): Promise<ResultadoIdea>
  /**
   * Mover a un proyecto (ID-7): la idea pasa de `desde` (las sueltas) a `hacia`, un proyecto con framework, sin
   * evaluar, con su nota y sus imágenes; devuelve su código allá.
   */
  moverIdea(desde: string, codigo: string, hacia: string): Promise<ResultadoIdea>
  /** Las skills de `.claude/skills/` del proyecto (R-8). */
  skillsProyecto(ruta: string): Promise<SkillProyecto[]>
  /** La sección Diseño (DS-11 a DS-13): los grupos de maquetas, el sistema y la base `maqueta://` de las miniaturas. */
  abrirDiseno(ruta: string): Promise<VistaDiseno>
  /** Agrandar una maqueta la marca vista (DS-3: se va el punto). */
  marcarVista(ruta: string, archivo: string): Promise<void>
  /**
   * La captura de una miniatura (T-170) como `data:`: la guardada si ya está con esa huella; si no, la saca (null si no
   * pudo). Con `soloGuardada`, no la saca.
   */
  capturaMaqueta(url: string, huella: string, soloGuardada?: boolean): Promise<string | null>
  /**
   * El texto de un pedido de Diseño, para citarlo en la conversación sin mandarlo (D-196). De las opciones, también los
   * archivos que va a escribir la IA (`versiones/bandeja/b.html`…), para mostrar su lugar mientras tanto (DI-I5).
   */
  citaDiseno(ruta: string, pedido: PedidoDiseno): Promise<{ texto: string; archivos: string[] }>
  /**
   * Quedarme con esta (DS-5): la versión (o null, la de hoy) queda como la maqueta y la carpeta de sus versiones va a
   * la papelera.
   */
  quedarmeConVersion(ruta: string, maqueta: string, version: string | null): Promise<void>
  /**
   * Elegir una dirección (DS-5): pasa a ser `tokens.css` y los tokens de hoy quedan como otra dirección; devuelve
   * dónde (`direcciones/anterior-AAAA-MM-DD.css`).
   */
  elegirDireccion(ruta: string, archivo: string): Promise<string>
  /** Descartar una dirección: su archivo va a la papelera. */
  descartarDireccion(ruta: string, archivo: string): Promise<void>
  /** Vuelve a poner en `docs/diseno/` algo de la papelera de Diseño (T-260); devuelve dónde quedó. */
  recuperarDePapelera(ruta: string, id: string): Promise<string>
  /** Avisa qué archivos de `docs/diseno/` cambiaron en un proyecto. */
  alCambiarDiseno(escuchar: (cambio: CambioDiseno) => void): () => void
  /** Esc dentro de la maqueta grande, fuera del modo comentar: la sección vuelve al lienzo (DS-4). */
  alEscapeDiseno(escuchar: () => void): () => void
  /** Esc con el foco adentro de una maqueta viva del visor: su página se queda con la tecla (T-402). */
  alEscapeVisor(escuchar: () => void): () => void
  /** ← o → dentro de la maqueta grande, sin estar escribiendo: la anterior (-1) o la siguiente (1) (R-24). */
  alFlechaDiseno(escuchar: (paso: 1 | -1) => void): () => void
  /** El modo comentar de la maqueta grande se prendió o se apagó (F8, Esc o el botón Comentar). */
  alComentarDiseno(escuchar: (comentando: boolean) => void): () => void
}
