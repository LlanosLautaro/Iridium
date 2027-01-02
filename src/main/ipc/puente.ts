// El lado principal del puente: atiende los pedidos de la ventana y le manda los eventos. Valida todo lo que llega.

import { mkdir, readdir, readFile, rename, stat } from 'node:fs/promises'
import { basename, dirname, isAbsolute, join, normalize, relative } from 'node:path'
import { app, type BrowserWindow, dialog, ipcMain, Notification, protocol, shell } from 'electron'
import { z } from 'zod'
import tokensCss from '../../../docs/diseno/tokens.css?raw'
import {
  actualizarSolo,
  avanceEsperaActualizar,
  type FaltaParaEntrar,
  type VersionQueNoSalio,
} from '../../compartido/actualizar'
import { MAX_ADJUNTOS } from '../../compartido/adjuntos'
import { avanceDe } from '../../compartido/avanzando'
import type { EstadoCelular } from '../../compartido/celular'
import { sumarReciente } from '../../compartido/comandos'
import type { PedidoCierre } from '../../compartido/consolas'
import {
  CambioEnlace,
  CLASES_ETIQUETA,
  ESTADOS_ENLACE,
  ProyectoDeEnlace as EsquemaProyectoDeEnlace,
} from '../../compartido/enlaces'
import { avanceDelFrente, frentesTrabajando, motivoSinAvance } from '../../compartido/frentes'
import { esIdGuia } from '../../compartido/guias'
import { ARCHIVO_LIMPIA, CARPETA_MASCOTAS } from '../../compartido/mascotas'
import { elegidoDe } from '../../compartido/modelos-ia'
import type { Changelog } from '../../compartido/novedades'
import { LINEAS_BOTON, ultimasLineas } from '../../compartido/plugins'
import {
  type AjusteIa,
  type AjusteSonido,
  ajusteParaAbrir,
  ajustePreferido,
  CANALES,
  CARPETA_BIBLIOTECA,
  CARPETA_IRIDIUM,
  CARPETA_TEMA,
  type CuentaCodexVista,
  codexDe,
  conCodex,
  type EstadoMotor,
  type EstilosRespuesta,
  esDeCodex,
  esDeGrabada,
  type GitProyecto,
  LARGO_IMAGEN_IA,
  type LecturaCodex,
  type ListaProyectos,
  type MapaProyecto,
  type ModeloIa,
  modelosDelMotor,
  modelosSabidos,
  type PedidoSeguir,
  type Preferencias,
  type ResultadoAbrir,
  type ResultadoAdjunto,
  type ResultadoEjecutar,
  type ResultadoFicha,
  type ResultadoGit,
  type ResultadoMudanza,
  type ResultadoNuevo,
  type ResultadoParalelo,
  type ResultadoPlanEliminar,
  type ResultadoScript,
  type SinArmar,
  type TarjetaProyecto,
  type VersionNueva,
  ventanasCodex,
} from '../../compartido/puente'
import type { PlanEliminacion } from '../../compartido/tipos'
import { leerTipo, TIPOS_PROYECTO } from '../../compartido/tipos-proyecto'
import { TURNO_PC_LIBRE } from '../../compartido/turno-pc'
import { COSAS_DEL_TURNO } from '../../compartido/turno-usuario'
import { planDeArmado, VigiaArmados } from '../app/abrir'
import { ApagarAlTerminar } from '../app/apagar'
import { Arranque, candidatosDe } from '../app/arranque'
import { AvanceSolo } from '../app/avance'
import { abrirEntradaBiblioteca, guardarDesdeIa, leerBibliotecaVista } from '../app/biblioteca'
import {
  borrarEntrada,
  deshacerEleccion,
  elegirVersion,
  leerQueCambio,
  leerVersiones,
  leerVersionNueva,
  type ParaCambios,
  volverA,
} from '../app/biblioteca-cambios'
import {
  leerPorPublicar,
  leerQueSePublica,
  type ParaPublicar as ParaPublicarBiblioteca,
  Publicador,
} from '../app/biblioteca-publicar'
import { Capacidades } from '../app/capacidades'
import { enMarchaParaCelular, frentesCelular, iconoAchicado } from '../app/celular'
import { Comandos } from '../app/comandos'
import { controlarProyecto } from '../app/control'
import { Conversaciones } from '../app/conversacion'
import { crearProyecto } from '../app/creacion'
import { Demo } from '../app/demo'
import {
  descartarDireccion,
  elegirDireccion,
  juntarOlvidadas,
  maquetaParaDibujar,
  maquetasDelProyecto,
  marcarVista,
  quedarmeConVersion,
  vistaDiseno,
} from '../app/diseno'
import { Documentos, ordenDeDocumentos } from '../app/documentos'
import {
  archivarProyecto,
  cambiarEstadoProyecto,
  cambiarIconoProyecto,
  cambiarTipoProyecto,
} from '../app/edicion'
import { ejecutarEliminacion, medirRegenerables, prepararEliminacion } from '../app/eliminacion'
import { Encargos } from '../app/encargos'
import { Enlaces, fuentesDelPlugin, type HerramientaEnlaces } from '../app/enlaces'
import { cerrarMudados, enlacesDeAntes } from '../app/enlaces-de-ideas'
import { EntradaVersion } from '../app/entrada-version'
import { GuardadoDeIdeas, type RegistroDeEscrituras } from '../app/guardar-ideas'
import {
  anotarIdea,
  borrarIdea,
  cambiarEstadoIdea,
  comentarIdea,
  guardarIdea,
  type ImagenAlAnotar,
  ideasDeProyecto,
  type LugarIdeas,
  leerNotaIdea,
  lugarDeProyecto,
  lugarDeSueltas,
  motivoDeRechazo,
  moverIdea,
  type NombresDePedidos,
  pegarImagenIdea,
} from '../app/ideas'
import { Informes } from '../app/informe'
import { leerLoQueEspera } from '../app/lo-que-espera'
import { mapaDe, pasosSolos, revisionDe } from '../app/mapa'
import { nombreDeProyecto, privadoDeEstaPc } from '../app/mcp-iridium'
import { Paralelo } from '../app/paralelo'
import { Pendientes } from '../app/pendientes'
import { Plugins } from '../app/plugins'
import { leerPreguntasAbiertas, listarProyectos } from '../app/proyectos'
import {
  agregarCaptura,
  cuentaDuena,
  enLaTienda,
  guardarDatos,
  ordenarCapturas,
  type ParaPublicar,
  prepararPublicacion,
  proyectoDeLaApp,
  publicar as publicarEnTienda,
  repasarParte,
  sacar as sacarDeTienda,
  subirVersionNueva,
} from '../app/publicar-tienda'
import { ReinicioEsperado } from '../app/reinicio-esperado'
import { leerParaRepartir } from '../app/repartir'
import { Comentarios } from '../app/revision/comentarios'
import { VigiaSincronia } from '../app/sincronia'
import { leerSeccionSkills, proyectosConFramework, skillsDelProyecto } from '../app/skills'
import { SubidaDeRespuestas } from '../app/subida'
import {
  appsAndroid,
  dejarDeMandar,
  instalar,
  leerFichaVista,
  leerTiendaVista,
  mandarAlCelular,
  type ParaInstalar,
  type ParaMandar,
  paquetesPublicos,
  ponerAlDiaMandadas,
} from '../app/tienda'
import { trabajoDelProyecto } from '../app/trabajo'
import type { TurnoPc } from '../app/turno-pc'
import { type Armado, TurnoDelUsuario } from '../app/turno-usuario'
import { UsoDeLaSuscripcion } from '../app/uso'
import { motivo } from '../app/visor'
import type { VistasDeSitios } from '../app/vista-de-sitio'
import { internetParaLaVista, paraLaVista, vistaDeEnlaceIdea } from '../app/vista-previa'
import { armadoParaElAviso } from '../core/arranque'
import { type AlDiaSolo, alCrearProyecto, apagado as apagadoElAvance, conProyecto } from '../core/avance'
import { rutaDeBiblioteca } from '../core/biblioteca-cambios'
import { CUALES, type Cual, rutasIridium } from '../core/carpeta-iridium'
import { PAQUETE_IRIDIUM } from '../core/celular'
import { maquetaEn } from '../core/citado'
import { direccionesDe, nombreDireccion } from '../core/diseno/direcciones'
import { apuestaDe, descripcionDe } from '../core/diseno/maquetas'
import {
  type OpcionVista,
  pedidoDireccion,
  pedidoEmpezar,
  pedidoMasComoEsta,
  pedidoMezclar,
  pedidoTresOpciones,
  tieneCodigo,
} from '../core/diseno/pedidos'
import { leerTokens } from '../core/diseno/tokens'
import { carpetaVersiones, letraDe, proximasLetras, versionesDe } from '../core/diseno/versiones'
import { MODELO_INVESTIGACION, mismoProyecto } from '../core/encargos'
import type { HerramientaEncargos, RolEncargos } from '../core/encargos-textos'
import { temaParaMascota } from '../core/mascota'
import { leerMetadatos } from '../core/metadatos'
import { frenteHecho, lugarDeCopia } from '../core/paralelo'
import { plazosRapidos } from '../core/programas'
import { RecuerdoTarjetas } from '../core/recuerdo-tarjetas'
import type { ListaPorRepartir } from '../core/repartir'
import { sinApilar } from '../core/salud'
import {
  INSTRUCCION_CARPETA_SIMPLE,
  INSTRUCCION_CENTRO,
  INSTRUCCION_MASCOTA,
  INSTRUCCION_SKILLS,
  INSTRUCCION_TEMA,
  instruccionGeneral,
} from '../core/sesiones'
import { sonidoAlTerminar } from '../core/sonido'
import { planDeClaude, planDeCodex } from '../core/tamanos'
import { ARCHIVO_TEMA, cssDelTema } from '../core/tema'
import { instaladaDeLaFicha, paqueteDe, partesDeLaInstalada } from '../core/tienda'
import { plazosDelTurnoRapidos } from '../core/turno-usuario'
import { leerScripts, RUTA_SCRIPTS } from '../core/visor/scripts'
import { leerVistaPrevia } from '../core/vista-previa'
import { lectorApks } from '../infra/apk-proyectos'
import { archivoAppCelular } from '../infra/app-celular'
import { enElProyecto, leerArchivo, leerCarpeta, listarArchivos } from '../infra/archivos'
import {
  type ArchivoArmados,
  abiertaAhora,
  COPIA_ARMADO,
  carpetaDeArmado,
  comandoSeguirArmado,
  cortarArmado,
  FIN_ARMADO,
  fechaDe,
  finDeArmado,
  gitDeArmado,
  inicioDeProceso,
  LOG_ARMADO,
  lanzarArmado,
  prepararCopia,
  procesoVivo,
  soloCambianDocs,
} from '../infra/armados'
import type { ArchivoArranques } from '../infra/arranques'
import { avisarEnWindows } from '../infra/aviso-windows'
import { CarpetaBiblioteca, leerPublicada, VARIABLE_BIBLIOTECA } from '../infra/biblioteca'
import { entradasDelFramework } from '../infra/biblioteca-guardada'
import type { BibliotecaPublicada } from '../infra/biblioteca-publicada'
import type { ArchivoBorradores } from '../infra/borradores'
import { archivoCapacidades, navegadoresConClaude, type PcEnLaPc } from '../infra/capacidades'
import {
  type CarpetasEnDisco,
  moverCarpeta,
  prepararCarpetaIridium,
  reenlazarSkills,
} from '../infra/carpeta-iridium'
import { archivoCelular } from '../infra/celular'
import { certificadoDeLaPc } from '../infra/certificado-celular'
import { AjusteIa as AjusteIaValido, type ArchivoConfig, type Config, preferenciasDe } from '../infra/config'
import type { Consolas } from '../infra/consolas'
import { instruccionControl } from '../infra/control-comando'
import { mismaRuta } from '../infra/copias'
import { ArchivoDemo } from '../infra/demo'
import type { ArchivoAbiertos } from '../infra/diseno/abiertos'
import { carpetaDiseno, listarDiseno } from '../infra/diseno/archivos'
import type { CapturasMaquetas, Fotografo } from '../infra/diseno/capturas'
import type { PapeleraDiseno } from '../infra/diseno/papelera'
import { ESQUEMA_MAQUETA, type MaquetasAbiertas } from '../infra/diseno/protocolo'
import type { ArchivoVistos } from '../infra/diseno/vistos'
import { type EnConsola, ejecutarPlan } from '../infra/ejecutar'
import { ARCHIVO_ENCARGOS } from '../infra/encargos'
import type { ArchivoEscritos } from '../infra/escritos'
import { leerTextoMetadatos } from '../infra/escritura'
import { type Fotos, leerFoto } from '../infra/fotos'
import { leerCommit, leerDiferencia, leerGit } from '../infra/git'
import { githubFalso, githubReal, inicializarRepo, publicarRepo } from '../infra/github'
import { ESQUEMA_IMAGEN_DOC, ImagenesDeDocs } from '../infra/imagenes-docs'
import { ArchivoInformes } from '../infra/informes'
import type { ArchivoListaRecordada } from '../infra/lista-recordada'
import type { MandadasTienda } from '../infra/mandadas-tienda'
import { ESQUEMA_MASCOTA, responderMascota } from '../infra/mascota-protocolo'
import { carpetasDeMascotas, crearMascota, listaMascotas, ponerGuiaMascota } from '../infra/mascotas'
import { abrirEnNavegador } from '../infra/navegador'
import { archivoNovedadesProyectos } from '../infra/novedades-proyectos'
import { darNumero, instruccionNumeros } from '../infra/numeros'
import { PapeleraLlena } from '../infra/papelera'
import {
  ArchivoDePlugins,
  correrEscondido,
  DatosDePlugins,
  gitDePlugin,
  leerFichas,
  nombreDePlugin,
} from '../infra/plugins'
import { leerImagenDelPortapapeles, leerTextoCopiado } from '../infra/portapapeles'
import { existeCarpeta } from '../infra/raiz'
import type { RedLocal } from '../infra/red-local'
import type { Registro } from '../infra/registro'
import type { ArchivoSesiones } from '../infra/sesiones'
import {
  borrarGuardado,
  choquesConLaNube,
  descartarArchivo,
  guardarYSubir,
  juntarEligiendo,
  quedarmeConElRemoto,
  recuperarGuardado,
  sincronizar,
  sincronizarSolo,
  subirRespuestas,
  traerDelRemoto,
} from '../infra/sincronia'
import { leerEstadoTema, ponerGuia, prepararTema } from '../infra/tema'
import type { LectorTienda } from '../infra/tienda'
import { choquesQueFrenan } from '../infra/toca'
import { type Vigilancia, vigilar } from '../infra/vigilancia'
import { nadieContesto } from '../infra/vista-previa'
import { abrirEnVsCode } from '../infra/vscode'
import type { Motor } from '../motor/motor'
import { Anfitrion } from '../plugins/anfitrion'
import { ComentarPlugins } from '../plugins/comentar'
import { abrirFondoElectron } from '../plugins/fondo'
import { abrirPaginaElectron, vistasDePlugins } from '../plugins/pagina'
import { Celular } from '../puente/celular'
import {
  ArchivoMaqueta,
  CambioPreferencias,
  CarpetaPlugin,
  ClaveFrente,
  Codigo,
  CodigoComentario,
  CodigoIdea,
  CommitPedido,
  DireccionWeb,
  Documento,
  Escrito,
  EscritoConAdjuntos,
  EscritoConsola,
  EsquemaBorrador,
  EstadoFicha,
  EstadoIdeaEsquema,
  HashCommit,
  HuellaPlugin,
  IdConsola,
  IdConversacion,
  IdPieza,
  IdScript,
  ImagenBase64,
  ImagenesAlAnotar,
  MedidaConsola,
  MensajeCommit,
  Mime,
  NombreConector,
  NombreProyecto,
  NotaReabrir,
  Pedido,
  PedidoDisenoEsquema,
  PedidoPublicar,
  PedidoResponder,
  QueVer,
  Ruta,
  RutaAbsoluta,
  RutaArchivo,
  Tengo,
  TextoComentario,
  TextoNotas,
} from './esquemas'

/** Lo que se ejecuta al abrirlo: un clic en una ficha lo muestra en su carpeta, nunca lo ejecuta. */
const SE_EJECUTA = /\.(exe|bat|cmd|ps1|msi|lnk|vbs|js|com|scr)$/i
/** El lado más largo de la miniatura de una maqueta en el celular (T-274): se ve a 72 px, nítida en pantallas densas. */
const LADO_MINI_CELULAR = 240
/** Lo que nombra la IA en el chat del celular (T-322): el lado más largo en chico y entera, y lo más que pesa sin achicar. */
const LADO_MINI_CHAT_CELULAR = 600
const LADO_ENTERA_CHAT_CELULAR = 2000
const MAX_CHAT_CELULAR = 3 * 2 ** 20
/** El lado más largo de la foto de una idea en el celular (T-320): nítida a lo ancho de la pantalla. */
const LADO_FOTO_IDEA_CELULAR = 1200
/** Lo más que pesa una foto pegada (`diseno-tecnico.md` › Seguridad). */
const MAX_PEGADA = 20 * 2 ** 20

/**
 * El modelo con que trabaja el avance solo (D-252): el de «Trabaja con» o, con «el preferido» (null, T-229), el de la IA
 * preferida en Ajustes › IA.
 */
function modeloElegidoDelAvance(c: Config): string | null {
  return c.avanceSolo.modelo ?? ajustePreferido(c.iaPreferida).modelo
}

async function existe(ruta: string): Promise<boolean> {
  return stat(ruta).then(
    () => true,
    () => false,
  )
}

export interface Servicios {
  config: ArchivoConfig
  sesiones: ArchivoSesiones
  borradores: ArchivoBorradores
  escritos: ArchivoEscritos
  /** La última lista de proyectos, para mostrarla al instante al abrir (T-196). Sin esto, la ventana espera la lista. */
  listaRecordada?: ArchivoListaRecordada
  /** Las fotos del chat: leerlas, achicarlas, sus miniaturas y las pegadas (frente Paridad, PA-I2). */
  fotos: Fotos
  /** Una IA por vez usa la PC (T-166, D-279): el mismo turno que tienen las conversaciones. */
  turnoPc?: TurnoPc
  motor: Motor
  /** La cuenta de Codex sin gastar (frente OpenAI, D-244): el avance solo mira su uso. Sin Codex, no está. */
  cuentaCodex?: () => Promise<CuentaCodexVista | null>
  /** Lo que contesta Codex, con sus modelos o por qué no contestó (T-341). Sin Codex, no está. */
  leerCodex?: () => Promise<LecturaCodex>
  /** Iniciar sesión en Codex con la cuenta de ChatGPT (OA-I3): abre el navegador; true si quedó con sesión. */
  iniciarSesionCodex?: () => Promise<boolean>
  /** La carpeta de proyectos si `config.json` todavía no tiene una. */
  raizInicial: () => Promise<string>
  /** La carpeta Iridium si `config.json` todavía no tiene una (D-083). */
  carpetaIridiumInicial: () => string
  ventana: () => BrowserWindow | null
  /** Última conexión de la extensión de la Revisión (ISO); null si nunca. */
  ultimaConexionExtension: () => Promise<string | null>
  registro: Registro
  /** Cierra la ventana sin volver a preguntar (después de «Cerrar igual», F-6). */
  cerrarVentana: () => void
  /** La carpeta de Claude, donde están las skills (`%USERPROFILE%\.claude`; en las pruebas, `IRIDIUM_CLAUDE`). */
  carpetaClaude: string
  /** Las plantillas del framework (`plantillas/` de la skill `iridium`), para Nuevo proyecto (R-14). */
  plantillas: string
  /**
   * La biblioteca (D-429): `semilla`, la que trae esta versión, con la que se crea y se pone al día la carpeta
   * Biblioteca; `fija`, solo en las pruebas (`IRIDIUM_BIBLIOTECA`), una carpeta que se lee tal cual y no se toca.
   */
  biblioteca: {
    semilla: string
    fija: string | null
    /** ¿Es la PC que publica la Biblioteca? Ahí la carpeta es la oficial: nada la cambia ni espera (D-470). */
    oficial: () => Promise<boolean>
    /**
     * La publicada en GitHub (PL-I30): de ahí se pone al día la carpeta, y ahí la sube Publicar, solo donde `publica`
     * dice que sí. Null si esta Iridium no se actualiza de GitHub. `primeraMs`: cuándo se mira la primera vez.
     */
    nube: { publicada: BibliotecaPublicada; publica: () => Promise<boolean>; primeraMs: number } | null
  }
  /**
   * La Tienda (T-182): el lector del catálogo, `%LOCALAPPDATA%` y lo que usa Instalar (dónde baja, la marca de
   * internet, correr el instalador y abrir la app instalada); null si esta Iridium no tiene catálogo.
   */
  tienda:
    | (Omit<ParaInstalar, 'avisar' | 'senal'> & {
        lector: LectorTienda
        localAppData: string
        abrir: (exe: string) => Promise<void>
        /** Las apps de Android mandadas al celular (D-338), en `tienda/apk/`. */
        mandadas: MandadasTienda
        /** Publicar y Sacar (solo el dueño del catálogo los ve). */
        publicar: ParaPublicar
      })
    | null
  /** La versión nueva lista (CO-I2); null en desarrollo, donde no hay app de uso diario. */
  versionNueva: {
    ultima(): VersionNueva | null
    vigilar(alCambiar: (v: VersionNueva | null) => void): void
  } | null
  /** Si la última versión no pudo salir a GitHub (T-412); null donde no se publica. */
  publicar: {
    ultima(): Promise<VersionQueNoSalio | null>
    vigilar(alCambiar: (v: VersionQueNoSalio | null) => void): void
    visto(version: string): Promise<void>
    /** Desde cuándo la arma; null si no está armando ninguna. */
    readonly armando: number | null
  } | null
  /** Los cambios sin armar (CO-I6); null en desarrollo. */
  sinArmar: {
    ultimo(): SinArmar
    vigilar(alCambiar: (s: SinArmar) => void): void
    armar(): Promise<{ tipo: 'ok'; mensaje: string } | { tipo: 'error'; mensaje: string }>
    cancelar(): Promise<void>
    consola(): string
  } | null
  /** Actualizar con una versión lista: cierra la ventana como siempre (F-6 pregunta si hay sesiones) y al salir abre la versión nueva. */
  reiniciarAhora: () => void
  /**
   * Actualizar solo (T-430): lo mismo sin preguntar nada; false si justo empezó algo y no se cerró. `enjambre`: había uno
   * lanzado, que sigue al volver a abrir.
   */
  reiniciarSolo?: (enjambre: boolean) => Promise<boolean>
  /** Después de «Esperar» (T-478): reinicia sin preguntar; false si se cortaría algo y no se cerró. */
  reiniciarEsperado: () => Promise<boolean>
  /** Cuántos segundos lleva Iridium sin que se toque el teclado ni el mouse en su ventana (T-67). */
  segundosSinUso: () => number
  /** Lo mismo de toda la PC, en cualquier programa (T-472). */
  segundosSinTocarLaPc?: () => number
  /** Cuándo arrancó la PC. */
  arrancoLaPc?: () => number
  /** Trae la ventana adelante, si se tocó un aviso de Windows. */
  mostrarVentana?: () => void
  /** Cambió el proyecto abierto en pantalla (las preferencias): para «el proyecto que usás» (D-229 › 4). */
  proyectoAbierto?: (ruta: string | null) => void
  /** Si el usuario tocó ese proyecto en Iridium en los últimos 10 minutos: el avance solo no lo toma. */
  usadoEnIridium?: (ruta: string, desde?: number | null) => boolean
  /** Se canceló la confirmación de F-6: si era para reiniciar, ya no. */
  cancelarCierre: () => void
  /** Ctrl+= / Ctrl+- / Ctrl+0 (Defecto 17): la ventana agranda, achica o vuelve al tamaño normal. */
  zoom?: (paso: 1 | -1 | 0) => void
  /** Los proyectos abiertos en Diseño, que sirve el protocolo `maqueta:` (frente Diseño). */
  maquetas: MaquetasAbiertas
  /** Las miniaturas de Diseño como capturas (T-170). */
  capturas: CapturasMaquetas
  /** Las maquetas enteras, para mirarlas en el celular (T-274); sin él, el celular no las abre. */
  capturasEnteras?: CapturasMaquetas
  /** Las vistas previas de los sitios citados en las preguntas (T-222); sin él, la tarjeta muestra la dirección. */
  sitios?: VistasDeSitios
  /** Dibuja una maqueta a tamaño de ficha, para una captura de la Tienda (T-182); sin él, no se ofrece. */
  fotografoTienda?: Fotografo
  /** Lo que ya se miró de cada maqueta (`diseno.json`). */
  vistos: ArchivoVistos
  /** La papelera de Diseño (T-260): lo que la sección saca de `docs/diseno/`, un mes antes de borrarse. */
  papeleraDiseno: PapeleraDiseno
  /** Cuándo se abrió cada versión y dirección (D-353); sin él, nada va solo a la papelera. */
  abiertosDiseno?: ArchivoAbiertos
  /** La carpeta de los datos de Iridium, donde van los informes de avance (T-389). */
  datosInformes: string
  /** Lo que pasó en cada momento del arranque (`arranques.json`, frente Arranque). */
  arranques: ArchivoArranques
  /**
   * El plan de Claude según la cuenta (D-366: `infra/plan-cuenta`), que no queda viejo como el que guarda Claude Code;
   * null si no se pudo saber. Sin esto (las pruebas), el de Claude Code.
   */
  planDeLaCuenta?: () => Promise<string | null>
  /** La última lista de Ajustes › Capacidades (`capacidades.json`, Q-287); sin ella, no se recuerda entre aperturas. */
  archivoCapacidades?: string
  /** La demo de la primera vez (`demo.json`, frente Demo). */
  archivoDemo: string
  /** Lo prendido de cada plugin en esta PC (`plugins.json`, frente Plugins); sin él, en `plugins.json` de la carpeta de datos de la prueba. */
  archivoPlugins?: string
  /** La carpeta de la extensión de la Revisión ya copiada: con ella, F8 comenta en un plugin (D-387). */
  carpetaExtension?: string
  /** Las novedades de Iridium en Acerca de (NV-I1); sin él (en desarrollo y en las pruebas), no hay lista. */
  novedades?: { leer(): Promise<Changelog | null>; vistas(): Promise<void> }
  /** `novedades-proyectos.json` (NV-I3): hasta cuándo se vio Novedades en cada proyecto; sin él, no se guarda. */
  archivoNovedadesProyectos?: string
  /** La PC (PA-I6, D-189 › 5 y 6): buscar Windows-MCP y uv, y correr su instalación en la consola de abajo. */
  pc?: {
    buscar(): Promise<PcEnLaPc>
    consola(nombre: string, comando: string): Promise<void>
  }
  /** Donde se buscan los perfiles de los navegadores (`%LOCALAPPDATA%`; en las pruebas, `IRIDIUM_NAVEGADORES`). */
  carpetaLocal?: string
  /** Solo pruebas (`IRIDIUM_ARRANQUE_EN`): el primer momento del arranque, a tantos segundos de abrir. */
  arranqueEnSegundos?: number
  /** Solo pruebas (`IRIDIUM_AVANCE_SIN_USAR`): los segundos sin usar del avance solo, que mira cada segundo. */
  avanceSinUsarS?: number
  /**
   * La actualización automática (frente Abrir, AB-I2): `armados.json` y la carpeta de datos (los logs van en
   * `armados/`); `excluida`, la carpeta del código de Iridium, que se arma con D-122.
   */
  armados?: { archivo: ArchivoArmados; carpetaDatos: string; excluida: string | null }
  /** Las consolas adentro (T-116, D-184); sin ellas, Scripts abre una ventana de consola como antes. */
  consolas?: Consolas
  /** Apaga la PC (T-134, D-195); en las pruebas, `IRIDIUM_APAGAR` lo anota en vez de apagar. */
  apagarPc: () => Promise<void>
  /**
   * Los números los da Iridium (D-254 › 4): `numeros/` (la cuenta de cada proyecto) y `herramientas/` (el comando
   * `iridium-numero`, ya en el PATH) de sus datos. Sin ellos, cada IA y las ideas toman el más alto + 1.
   */
  numeros?: { carpeta: string; herramientas: string }
  /** Quién pidió cada pedido que llegó al proyecto de Iridium (D-378), para «Pedido de …» en sus Ideas. */
  nombresPedidos?: NombresDePedidos
  /** Lo que Iridium escribió en las ideas y falta guardar en git (T-435). Sin esto, no se guarda solo. */
  archivoIdeasPorGuardar?: string
  /** En paralelo (D-254 › 1): la carpeta de datos donde van `copias.json` y `copias/`. Sin esto, no hay copias. */
  copias?: string
  /** Solo pruebas (`IRIDIUM_APAGAR_SEG`): la cuenta antes de apagar (y de cerrar, T-186), en vez de un minuto. */
  apagarCuentaMs?: number
  /**
   * El celular (frente Android, D-255 y D-297): `celular.json`, la red de la casa y el puerto del servidor (`PUERTO_CELULAR`; en las
   * pruebas, `IRIDIUM_CELULAR_PUERTO`). Sin esto, Ajustes › Celular dice que no está.
   */
  /**
   * `app`: la carpeta donde `movil/armar-apk.mjs` deja el APK para el celular (AN-I4); `certificado`: el archivo con el
   * certificado propio de la PC (T-208).
   */
  celular?: {
    archivo: string
    app: string
    certificado: string
    red: RedLocal
    puerto: number
    version: string
  }
}

/** Cerrar cuando termine (T-186): la cuenta antes de cerrar, para ver el aviso y poder frenarlo. */
const CUENTA_CERRAR_MS = 10_000

/** Una lectura de la lista de proyectos que tarda esto o más se anota en el registro (T-184). */
const LISTA_LENTA_MS = 5000
/** Entre una lectura de la lista y la siguiente que pidió el disco (T-187). */
const PAUSA_LISTA_MS = 1000

/** Cuánto se espera al salir a que termine lo que un encargo tiene a mitad: después, se cierra igual. */
const ESPERA_A_MITAD_MS = 60_000
/** Al abrir, cuánto se le da a la vigía para ver si la versión pedida quedó sin entrar (T-441). */
const MIRAR_VERSION_MS = 3_000
/** Un uso leído hace menos vale para la condición de un encargo; si no, se lee de nuevo. */
const USO_FRESCO_MS = 5 * 60_000

export interface Puente {
  cerrar(): void
  /** Espera a que terminen de guardarse lo escrito y los borradores que mandó la ventana al cerrarse (D-060). */
  terminarDeGuardar(): Promise<void>
  /**
   * Los proyectos con la IA trabajando o un programa de un encargo: al cerrar la ventana se pregunta (F-6). Con
   * `reinicia`, sin los programas: siguen solos y se retoman al volver a abrir (T-430).
   */
  enMarcha(reinicia?: boolean): string[]
  /** Pide a la ventana la confirmación de F-6 (con las consolas corriendo, I-10). */
  pedirCierre(pedido: PedidoCierre): void
  /** La ventana volvió a tener el foco: si el uso quedó viejo, se relee (Defecto 16). */
  alVolver(): void
  /** Los comentarios de la Revisión: el receptor los usa para Enviar ahora desde la extensión. */
  comentarios: Comentarios
  /** Windows avisó que la PC se suspende o que volvió (`powerMonitor`): el arranque no ve el tiempo dormido. */
  alSuspender(): void
  alDespertar(): void
  /** Windows se apaga o cierra la sesión. */
  alApagarse(): void
  /** Se cumple cuando el usuario no está probando (T-472): para armar algo por fuera de los encargos. */
  sinElUsuario(): Promise<void>
  /** Duerme a todos los plugins: sus ventanas escondidas no dejan que la app se cierre con la suya (PG-I2). */
  cerrarPlugins(): void
  /** La vista propia de un plugin (D-268): qué `webview` se acepta y adoptarlo al adjuntarse. */
  vistasPlugins: ReturnType<typeof vistasDePlugins> | null
  /** F8 en la vista propia de un plugin (D-387): empieza a andar cuando la Revisión arranca (`usar`). */
  comentarPlugins: ComentarPlugins | null
  /** La carpeta Ideas, adonde el conector deja los pedidos a Iridium (D-374); null si no se conoce todavía. */
  carpetaIdeas(): Promise<string | null>
  /** Lo que anota y guarda solo en git lo que se escribe en las ideas de un proyecto (T-435). */
  registroDeIdeas(this: void, carpeta: string): RegistroDeEscrituras
  /** De dónde se lee la biblioteca (D-429): la carpeta Biblioteca o, si no la hay, la que trae la app. */
  carpetaBiblioteca(): Promise<string>
  /** Lo que suma o corrige una IA en la Biblioteca, desde la conversación de cualquier carpeta (E-83, D-435). */
  guardarEnBiblioteca(carpeta: string, args: Record<string, unknown>): Promise<{ ok: boolean; texto: string }>
  /** Los enlaces para la IA de una conversación (EN-I2): la de Ideas ve todos; la de un proyecto, los suyos. */
  enlacesParaIa(
    carpeta: string,
    herramienta: HerramientaEnlaces,
    args: Record<string, unknown>,
  ): Promise<{ ok: boolean; texto: string }>
  /** El informe de avance para la IA del chat de un proyecto (T-389). */
  informeParaIa(carpeta: string, args: Record<string, unknown>): Promise<{ ok: boolean; texto: string }>
  /** Las herramientas de los encargos (D-414): qué es la IA de esa carpeta (null: su proyecto no los usa) y lo que hacen. */
  encargosParaIa: {
    rol(carpeta: string): Promise<RolEncargos | null>
    usar(
      carpeta: string,
      herramienta: HerramientaEncargos,
      args: Record<string, unknown>,
    ): Promise<{ ok: boolean; texto: string }>
  }
}

/** Cada cuánto se mira si hay una biblioteca publicada más nueva: lo mismo que las versiones de Iridium. */
const CADA_CUANTO_MS = 6 * 60 * 60_000

export function registrarPuente(s: Servicios): Puente {
  let vigilancia: Vigilancia | null = null
  let raizVigilada: string | null = null
  let vigilanciaIridium: Vigilancia | null = null
  let iridiumVigilada: string | null = null
  /** Las carpetas de Ideas y de Skills de la última lectura (D-083). */
  let enDisco: CarpetasEnDisco = { rutas: { ideas: null, skills: null, biblioteca: null }, mudanza: null }
  /** El único que escribe en la carpeta Biblioteca (D-429). */
  const biblioteca = new CarpetaBiblioteca({
    semilla: s.biblioteca.semilla,
    publicada: async () => (await s.biblioteca.nube?.publicada.guardada()) ?? null,
    oficial: s.biblioteca.oficial,
    registrar: (t) => s.registro.escribir(t),
  })
  /** Baja la publicada si hay una más nueva y pone al día la carpeta (D-430). Si algo falla, queda como estaba. */
  const ponerAlDiaBiblioteca = async () => {
    const nube = s.biblioteca.nube
    const ruta = bibliotecaAbierta?.ruta
    if (!nube || !ruta) return
    await bibliotecaAbierta?.lista
    const m = await nube.publicada.mirar()
    if (m.tipo === 'error') s.registro.escribir(`Biblioteca publicada: no se puso al día — ${m.motivo}`)
    if (m.tipo === 'nueva' && (await biblioteca.traer(ruta, m.publicada)))
      enviar(CANALES.bibliotecaCambio, null)
  }
  const mirarPublicada = () =>
    void ponerAlDiaBiblioteca().catch((e: unknown) =>
      s.registro.escribir(`Biblioteca publicada: no se puso al día — ${motivo(e)}`),
    )
  if (s.biblioteca.nube) setInterval(mirarPublicada, CADA_CUANTO_MS).unref()
  /** La carpeta Biblioteca que ya se abrió en esta corrida, y cuándo queda lista. */
  let bibliotecaAbierta: { ruta: string; lista: Promise<void> } | null = null
  /**
   * Deja lista la carpeta Biblioteca la primera vez que se conoce, y cada vez que cambia de lugar: la crea o la pone al
   * día sin que la lista de proyectos la espere. Las conversaciones que se abran la encuentran por su variable.
   */
  const abrirBiblioteca = (ruta: string | null) => {
    if (s.biblioteca.fija || !ruta || bibliotecaAbierta?.ruta === ruta) return
    process.env[VARIABLE_BIBLIOTECA] = ruta
    const lista = biblioteca
      .abrir(ruta)
      .catch((e: unknown) => s.registro.escribir(`Biblioteca: no se pudo preparar — ${motivo(e)}`))
    bibliotecaAbierta = { ruta, lista }
    if (s.biblioteca.nube) setTimeout(mirarPublicada, s.biblioteca.nube.primeraMs).unref()
  }
  /** De dónde se lee la biblioteca; si no hay carpeta (falta la de proyectos, no se pudo crear), la que trae la app. */
  const carpetaBiblioteca = async (): Promise<string> => {
    if (s.biblioteca.fija) return s.biblioteca.fija
    await Promise.race([discoPreparado, new Promise((r) => setTimeout(r, 5000))])
    await bibliotecaAbierta?.lista
    const ruta = enDisco.rutas.biblioteca
    return ruta && (await existeCarpeta(ruta)) ? ruta : s.biblioteca.semilla
  }
  /** La carpeta de una mascota propia (frente Mascotas, MS-9): una conversación como la del tema. */
  const deMascota = (ruta: string): boolean => (enDisco.mascotas ?? []).includes(ruta)
  /** Las carpetas de Iridium que no son proyectos: Ideas, Skills, Tema y las mascotas propias. */
  const deIridiumAparte = (ruta: string): boolean =>
    ruta === enDisco.rutas.ideas || ruta === enDisco.rutas.skills || ruta === enDisco.tema || deMascota(ruta)
  let raizActual = ''
  /** Mientras se muda, listar no crea carpetas: la mudanza las encontraría ocupadas. */
  let mudando = false
  let estadoMotor: EstadoMotor = { tipo: 'verificando' }

  /** El plan que guarda Claude Code (T-213); null mientras no lo dice. Puede haber quedado viejo (D-366). */
  const planDeClaudeCode = () => (estadoMotor.tipo === 'listo' ? planDeClaude(estadoMotor.suscripcion) : null)
  /** El plan de la cuenta (D-366), la última vez que se leyó; cuándo se leyó, y la lectura en marcha. */
  let planCuenta: string | null = null
  let planCuentaLeido = 0
  let leyendoPlan: Promise<void> | null = null
  /**
   * Lee el plan de la cuenta, como mucho cada media hora: al cambiar de plan, el avance mide con el nuevo en esa media
   * hora. La primera vez que se conoce, lo anotado con el plan viejo de Claude Code pasa al de la cuenta.
   */
  const leerPlanCuenta = (): void => {
    if (!s.planDeLaCuenta || leyendoPlan || Date.now() - planCuentaLeido < 30 * 60_000) return
    const leer = s.planDeLaCuenta
    leyendoPlan = (async () => {
      const p = await leer().catch(() => null)
      planCuentaLeido = Date.now()
      if (!p) return
      if (p !== planCuenta)
        s.registro.escribir(
          `Plan de Claude de la cuenta: ${p} (Claude Code dice ${planDeClaudeCode() ?? 'nada'})`,
        )
      planCuenta = p
      const cambiados = await s.arranques.alPlanDeLaCuenta(p, planDeClaudeCode()).catch(() => 0)
      if (cambiados > 0)
        s.registro.escribir(`Avance solo: ${cambiados} pasos medidos pasan al plan ${p} (D-366)`)
    })().finally(() => {
      leyendoPlan = null
    })
  }
  /** El plan de Claude con que mide el avance solo (T-213): el de la cuenta (D-366) y, sin él, el de Claude Code. */
  const planDelMotor = () => {
    leerPlanCuenta()
    return planCuenta ?? planDeClaudeCode()
  }

  const enviar = (canal: string, dato: unknown) => {
    const v = s.ventana()
    if (v && !v.isDestroyed()) v.webContents.send(canal, dato)
  }

  // Los plugins de los proyectos (frente Plugins, PG-I1): lo prendido en esta PC y los avisos de lo que aparece. Con
  // código (PG-I2): el anfitrión abre la página encerrada de cada uno cuando hace falta; lo que pide lo atiende `Plugins`.
  const anfitrion: Anfitrion | null = s.archivoPlugins
    ? new Anfitrion({
        abrir: abrirPaginaElectron(join(import.meta.dirname, '../preload/plugin.cjs')),
        atender: (p, pedido): Promise<unknown> => {
          if (!plugins) throw new Error('Los plugins no están disponibles.')
          return plugins.atender(p.ruta, p.carpeta, pedido)
        },
        alFallaSuelta: (p, motivo) => plugins?.falloSuelto(p.ruta, p.carpeta, motivo),
        registrar: (t) => s.registro.escribir(t),
        // La parte de fondo con Node de los plugins con acceso completo (D-373).
        // En la app armada va fuera del comprimido (`electron-builder.yml` › asarUnpack).
        abrirFondo: abrirFondoElectron(
          join(import.meta.dirname, 'fondo-arranque.js').replace(/app\.asar([\\/])/, 'app.asar.unpacked$1'),
          (t) => s.registro.escribir(t),
        ),
        alFondo: (p, dato) => void plugins?.delFondo(p.ruta, p.carpeta, dato),
      })
    : null
  // `$.confirmar` (D-268): el cuadro va a la ventana y vuelve con la respuesta (sin ventana, no se confirma).
  const confirmaciones = new Map<number, (si: boolean) => void>()
  let siguienteConfirmar = 1
  const plugins: Plugins | null = s.archivoPlugins
    ? new Plugins({
        confirmar: (c) =>
          new Promise<boolean>((resolver) => {
            const v = s.ventana()
            if (!v || v.isDestroyed()) return resolver(false)
            const id = siguienteConfirmar++
            confirmaciones.set(id, resolver)
            v.webContents.send(CANALES.confirmarPlugin, { ...c, id })
          }),
        abrirArchivo: (ruta, archivo) => enviar(CANALES.abrirArchivoPlugin, { ruta, archivo }),
        abrirEnlace: (url) => void abrirEnNavegador(url).catch(() => {}),
        // Con IRIDIUM_PORTAPAPELES=falso (las pruebas), lo «copiado» es `globalThis.portapapeles`: no toca el de la PC.
        portapapeles: leerTextoCopiado,
        archivo: new ArchivoDePlugins(s.archivoPlugins),
        leerFichas,
        gitDe: gitDePlugin,
        alCambiar: (ruta) => enviar(CANALES.pluginsCambiaron, ruta),
        alAviso: (a) => enviar(CANALES.avisoPlugin, a),
        registrar: (t) => s.registro.escribir(t),
        ...(anfitrion ? { anfitrion } : {}),
        // Lo guardado de cada plugin, con un respaldo por día en una carpeta aparte (T-283).
        datos: new DatosDePlugins(
          join(dirname(s.archivoPlugins), 'plugins-datos'),
          join(dirname(s.archivoPlugins), 'respaldos-plugins'),
        ),
        correr: correrEscondido,
        alPanel: (ruta, carpeta, panel) => enviar(CANALES.panelPluginCambio, { ruta, carpeta, panel }),
      })
    : null

  const comentarPlugins =
    anfitrion && plugins && s.carpetaExtension
      ? new ComentarPlugins({
          extension: s.carpetaExtension,
          alCambiar: (p, comentando) =>
            enviar(CANALES.pluginComentando, { ruta: p.ruta, carpeta: p.carpeta, comentando }),
          registrar: (t) => s.registro.escribir(t),
        })
      : null

  const vistasPlugins =
    anfitrion && plugins
      ? vistasDePlugins(
          join(import.meta.dirname, '../preload/plugin.cjs'),
          (p, abrir) => void plugins.adoptar(p.ruta, p.carpeta, abrir),
          (p) => enviar(CANALES.vistaPluginCerrada, { ruta: p.ruta, carpeta: p.carpeta }),
          (wc, p) => comentarPlugins?.conectar(wc, p),
        )
      : null

  const raiz = async (): Promise<string> => normalize((await s.config.leer()).raiz ?? (await s.raizInicial()))
  /** La carpeta de Iridium: `.iridium` dentro de la carpeta de proyectos (D-087). */
  const carpetaIridium = async (): Promise<string> => join(await raiz(), CARPETA_IRIDIUM)
  /** La carpeta del tema propio (T-75), o null si todavía no se hizo. */
  const rutaTema = async (): Promise<string | null> => {
    const carpeta = join(await carpetaIridium(), CARPETA_TEMA)
    return (await existeCarpeta(carpeta)) ? carpeta : null
  }
  /** El tema cambió (se guardó `tema.css` o se hizo la carpeta): la ventana lo aplica en el momento. */
  const avisarTema = async () => {
    try {
      enviar(CANALES.temaCambio, await leerEstadoTema(await rutaTema(), tokensCss))
    } catch (e) {
      s.registro.escribir(`Tema: no se pudo leer — ${motivo(e)}`)
    }
  }
  /**
   * Cambió algo en `Mascotas` (MS-9): se repasa el dibujo (y se guarda la versión limpia), la ventana recibe la lista
   * nueva y, si cambió una carpeta o un nombre, se releen sus pestañas. Lo que Iridium escribe (`limpia.svg`, la guía)
   * vuelve a despertar a la vigilancia, pero la segunda vez no cambia nada.
   */
  const avisarMascotas = (iridium: string, archivos: ReadonlySet<string>) => {
    const queCambia = [...archivos].some((a) => !a.endsWith(`/${ARCHIVO_LIMPIA}`))
    if (!queCambia) return
    void (async () => {
      try {
        enviar(CANALES.mascotaCambio, await listaMascotas(iridium))
      } catch (e) {
        s.registro.escribir(`Mascotas: no se pudo leer — ${motivo(e)}`)
      }
      const carpetas = new Set([...archivos].map((a) => a.split('/')[0] ?? '').filter(Boolean))
      olvidarYListar(join(iridium, CARPETA_MASCOTAS), carpetas)
    })()
  }
  /**
   * Donde pudieron quedar Ideas y Skills antes: la carpeta Iridium aparte de D-083 (la elegida o la de Documentos) o
   * el `.iridium` de la carpeta de proyectos anterior. Si están ahí y no en `.iridium`, se ofrece Mover.
   */
  const anteriores = async (): Promise<string[]> => {
    const c = await s.config.leer()
    return [...(c.carpetaIridium ? [normalize(c.carpetaIridium)] : []), s.carpetaIridiumInicial()]
  }

  // El uso de la suscripción (H-12): al verificar, con cada turno de cualquier sesión, al volver a la ventana y cada tanto.
  const uso = new UsoDeLaSuscripcion({
    motor: s.motor,
    alCambio: (u) => {
      enviar(CANALES.usoCambio, u)
      // Cambia cuándo vence el período: cambia el próximo momento del arranque.
      void arranque.recalcular()
    },
  })

  /** El selector muestra el esfuerzo de verdad de cada modelo aunque nadie lo haya elegido (R-217). */
  let completando = false
  const completarEsfuerzos = (modelos: readonly ModeloIa[]) => {
    if (completando || !s.motor.completarEsfuerzos) return
    completando = true
    s.motor
      .completarEsfuerzos(modelos, (id, esfuerzo) => {
        if (estadoMotor.tipo !== 'listo') return
        estadoMotor = {
          ...estadoMotor,
          modelos: estadoMotor.modelos.map((m) =>
            m.id === id && !m.esfuerzoPredeterminado ? { ...m, esfuerzoPredeterminado: esfuerzo } : m,
          ),
        }
        enviar(CANALES.motorCambio, estadoMotor)
      })
      .catch((e) => s.registro.escribir(`Esfuerzos: no se pudieron leer — ${motivo(e)}`))
      .finally(() => {
        completando = false
      })
  }

  /** Verifica Claude Code sin mandar mensajes; de paso trae los modelos y el uso. */
  let verificando: Promise<EstadoMotor> | null = null
  let motorVerificado: () => void = () => {}
  const motorProbado = new Promise<void>((listo) => {
    motorVerificado = listo
  })
  const verificarMotor = (): Promise<EstadoMotor> => {
    verificando ??= (async () => {
      const desde = Date.now()
      const v = await s.motor.verificar()
      if (v.estado.tipo !== estadoMotor.tipo || v.estado.tipo !== 'listo')
        s.registro.escribir(
          `Claude Code: ${v.estado.tipo}${v.estado.tipo === 'falla' ? ` — ${v.estado.motivo}` : ''} (${((Date.now() - desde) / 1000).toFixed(1)} s)`,
        )
      // Codex no contestó esta vez: queda lo que ya se sabía de él, y se vuelve a probar solo (T-341).
      const antes = estadoMotor
      estadoMotor =
        v.estado.codexFalla && antes.codex
          ? conCodex(
              conCodex(v.estado, {
                ...antes.codex,
                modelos: modelosDelMotor(antes).filter((m) => esDeCodex(m.id)),
              }),
              { falla: v.estado.codexFalla },
            )
          : v.estado
      seguirCodex()
      enviar(CANALES.motorCambio, estadoMotor)
      if (v.estado.tipo === 'listo') completarEsfuerzos(v.estado.modelos)
      if (v.estado.tipo === 'listo') leerPlanCuenta()
      if (v.uso) uso.poner(v.uso)
      else if (v.estado.tipo === 'listo') void uso.leer()
      return estadoMotor
    })().finally(() => {
      verificando = null
    })
    return verificando
  }
  /**
   * El uso de Codex al día (OA-I3): al terminar cada turno de Codex se lee de nuevo, sin gastar, y el selector de modelo
   * se entera. Vale con cualquier estado de Claude Code (T-228).
   */
  const refrescarCodex = async () => {
    const lectura = await s.leerCodex?.()
    if (lectura === undefined || estadoMotor.tipo === 'verificando') return
    estadoMotor = conCodex(estadoMotor, lectura)
    seguirCodex()
    enviar(CANALES.motorCambio, estadoMotor)
  }
  /**
   * Si Codex no contestó, se anota por qué y se vuelve a probar solo, cada vez más espaciado (T-341): antes sus modelos
   * desaparecían sin decir nada y todo iba con Claude hasta reabrir Iridium.
   */
  const ESPERAS_CODEX_MS = [5_000, 30_000, 120_000, 300_000]
  let intentosCodex = 0
  let relojCodex: NodeJS.Timeout | null = null
  let codexAnotado: string | null = null
  const seguirCodex = () => {
    if (relojCodex) clearTimeout(relojCodex)
    relojCodex = null
    const falla = estadoMotor.codexFalla ?? null
    if (falla !== codexAnotado)
      s.registro.escribir(falla ? `Codex: no contesta — ${falla}` : 'Codex: volvió a contestar')
    codexAnotado = falla
    if (!falla) {
      intentosCodex = 0
      return
    }
    const espera = ESPERAS_CODEX_MS[Math.min(intentosCodex, ESPERAS_CODEX_MS.length - 1)]
    intentosCodex++
    relojCodex = setTimeout(() => void refrescarCodex(), espera)
    relojCodex.unref()
  }

  /** Antes de abrir una sesión: si Claude Code no estaba listo, se vuelve a verificar (F-5). */
  const motorListo = async (): Promise<EstadoMotor> => {
    if (estadoMotor.tipo === 'listo' || estadoMotor.tipo === 'clave-api') return estadoMotor
    return verificando ?? verificarMotor()
  }

  /**
   * Las tarjetas ya leídas (T-187): lo que cambia en el disco olvida solo las de esos proyectos, y la lista relee
   * esas. `*` (la vigilancia no supo qué cambió, o se cortó) las olvida todas.
   */
  const recuerdo = new RecuerdoTarjetas<TarjetaProyecto>()
  const olvidarYListar = (carpeta: string, nombres: Iterable<string>) => {
    for (const nombre of nombres)
      if (nombre === '*') recuerdo.olvidarTodo()
      else recuerdo.olvidar(join(carpeta, nombre))
    void listarYAvisar()
  }

  /**
   * Lista los proyectos y deja vigilando esa carpeta (si cambió, se vigila la nueva). `deAviso`: la pide la vigilancia
   * del disco; las demás pueden llegarle a la ventana por otro lado, así que la próxima del disco se manda igual.
   */
  let ultimaLista: ListaProyectos | null = null
  let ultimaEnviada = ''
  /**
   * Las carpetas de Ideas, Skills y Tema se conocen con la primera lectura (`enDisco`). Al abrir, la ventana vuelve al
   * proyecto de antes sin esperar la lista (T-187) y puede nombrar una de ellas antes: ese pedido la espera.
   */
  let listando = false
  let discoListo: () => void = () => {}
  const discoPreparado = new Promise<void>((listo) => {
    discoListo = listo
  })
  const listar = async (deAviso = false): Promise<ListaProyectos> => {
    if (!deAviso) ultimaEnviada = ''
    listando = true
    const [actual, iridium, antes] = await Promise.all([raiz(), carpetaIridium(), anteriores()])
    // Sin la carpeta de proyectos no se crea `.iridium`: crearla de rebote escondería que falta (CO-4).
    enDisco = await prepararCarpetaIridium(iridium, !mudando && (await existeCarpeta(actual)), antes)
    abrirBiblioteca(enDisco.rutas.biblioteca)
    discoListo()
    if (raizActual !== actual) recuerdo.olvidarTodo()
    raizActual = actual
    // Solo para las pruebas (T-196): la lista tarda esos ms de más, como con muchos proyectos al abrir.
    const demora = Number(process.env.IRIDIUM_LISTA_MS ?? 0)
    if (demora > 0) await new Promise((r) => setTimeout(r, demora))
    const lista = await listarProyectos(actual, iridium, enDisco, recuerdo)
    void s.listaRecordada?.guardar(lista)
    // Cambiaron los proyectos (o es la primera lista): la actualización automática los mira ya, no al minuto.
    const rutas = (l: ListaProyectos | null) =>
      l?.tipo === 'lista' ? l.proyectos.map((p) => p.ruta).join('|') : ''
    const otros = rutas(lista) !== rutas(ultimaLista)
    ultimaLista = lista
    if (otros) void armados?.mirar()
    // Los plugins de cada proyecto se miran al empezar y cuando cambian los proyectos: así avisa lo que llegó por git.
    if (otros && lista.tipo === 'lista' && plugins) {
      const rutas = lista.proyectos.map((p) => p.ruta)
      void (async () => {
        for (const r of rutas) await plugins.lista(r).catch(() => {})
      })()
    }
    if (lista.tipo === 'error')
      s.registro.escribir(`No se pudo leer la carpeta de proyectos: ${lista.mensaje}`)
    if (raizVigilada !== actual) {
      vigilancia?.cerrar()
      raizVigilada = actual
      vigilancia = vigilar(
        actual,
        (proyectos) => olvidarYListar(actual, proyectos),
        250,
        // Un documento, una maqueta o un plugin que cambian pueden cambiar los avisos del control de la tarjeta.
        (proyectos) => {
          for (const nombre of proyectos) {
            enviar(CANALES.docsCambiaron, join(actual, nombre))
            // La demo mira las preguntas de su proyecto (D-264): la IA las dejó o se contestaron.
            void demo.revisar(join(actual, nombre)).catch(() => {})
          }
          olvidarYListar(actual, proyectos)
        },
        () => enviar(CANALES.skillsCambiaron, null),
        (cambios) => {
          for (const [nombre, archivos] of cambios)
            enviar(CANALES.disenoCambio, { ruta: join(actual, nombre), archivos: [...archivos] })
          olvidarYListar(actual, cambios.keys())
        },
        (proyectos) => {
          for (const nombre of proyectos) void plugins?.lista(join(actual, nombre)).catch(() => {})
          olvidarYListar(actual, proyectos)
        },
        // Los plugins que miran archivos (`mira`) se despiertan cuando cambian (PG-I2).
        plugins
          ? (cambios) => {
              for (const [nombre, archivos] of cambios)
                plugins.archivosCambiaron(join(actual, nombre), [...archivos])
            }
          : undefined,
      )
    }
    if (iridiumVigilada !== iridium) {
      vigilanciaIridium?.cerrar()
      iridiumVigilada = iridium
      vigilanciaIridium = vigilar(
        iridium,
        (carpetas) => olvidarYListar(iridium, carpetas),
        250,
        (carpetas) => {
          for (const nombre of carpetas) enviar(CANALES.docsCambiaron, join(iridium, nombre))
          olvidarYListar(iridium, carpetas)
        },
        () => enviar(CANALES.skillsCambiaron, null),
        undefined,
        undefined,
        // Se guardó el tema (T-75): se aplica en el momento, sin reiniciar.
        (cambios) => {
          if (cambios.get(CARPETA_TEMA)?.has(ARCHIVO_TEMA)) void avisarTema()
          // Cambió una mascota propia (MS-9): la IA guardó su dibujo, o se creó o se borró una.
          const deMascotas = cambios.get(CARPETA_MASCOTAS)
          if (deMascotas) avisarMascotas(iridium, deMascotas)
          // Se editó una entrada por fuera: se guarda esa versión. Lo que escribe Iridium vuelve a pasar por acá, sin
          // nada que anotar.
          const deBiblioteca = cambios.get(CARPETA_BIBLIOTECA)
          if ([...(deBiblioteca ?? [])].some((a) => !a.startsWith('.'))) {
            void biblioteca
              .notar(join(iridium, CARPETA_BIBLIOTECA))
              .catch((e: unknown) =>
                s.registro.escribir(`Biblioteca: no se pudo anotar un cambio — ${motivo(e)}`),
              )
              // Después de anotarlo: la sección lee la entrada y su cambio juntos.
              .then(() => enviar(CANALES.bibliotecaCambio, null))
          }
        },
      )
    }
    return lista
  }

  /**
   * Lo que cambió en el disco relee la lista y la manda a la ventana (H-1). Con varias IA escribiendo, los avisos llegan
   * cada 250 ms y leer todos los proyectos tarda más: sin esto se apilaban lecturas enteras (git y el control de cada
   * proyecto) y el procesador quedaba arriba del 80 % (T-184). Ahora corre una a la vez, y una más al terminar, un
   * segundo después; relee solo los proyectos que cambiaron y la ventana recibe la lista solo si cambió algo (T-187).
   */
  const listarYAvisar = sinApilar(async () => {
    const desde = Date.now()
    const l = await listar(true)
    const ms = Date.now() - desde
    if (ms >= LISTA_LENTA_MS)
      s.registro.escribir(`Proyectos: leer la lista tardó ${(ms / 1000).toFixed(1)} s`)
    const texto = JSON.stringify(l)
    if (texto !== ultimaEnviada) {
      ultimaEnviada = texto
      enviar(CANALES.proyectosCambiaron, l)
      celular?.avisar({ que: 'proyectos' })
    }
    return l
  }, PAUSA_LISTA_MS)

  /** El modelo y el esfuerzo de una conversación, elegidos en el celular (T-320); null, el preferido. */
  const ponerAjuste = async (ruta: string, ajuste: AjusteIa | null): Promise<void> => {
    const { [ruta]: _, ...otros } = (await s.config.leer()).ajustesIa
    const ajustesIa = ajuste ? { ...otros, [ruta]: ajuste } : otros
    await s.config.guardar({ ajustesIa })
    enviar(CANALES.ajustesIaCambio, ajustesIa)
  }
  /** Prende o apaga el avance solo de un proyecto desde el celular (T-320); la ventana se entera. */
  const prenderAvance = async (ruta: string, prendido: boolean): Promise<void> => {
    if (prendido && (await conEncargos()).includes(ruta))
      throw new Error('este proyecto trabaja por encargos: el avance solo no lo toma')
    const avanceApagado = conProyecto((await s.config.leer()).avanceApagado, ruta, prendido)
    await s.config.guardar({ avanceApagado })
    enviar(CANALES.avanceApagadoCambio, avanceApagado)
  }
  /** Lo que pide el celular, solo si la PC lo ofrece hoy: su lista puede ser de hace un rato. */
  const ajusteQueSeOfrece = (a: AjusteIa): AjusteIa => {
    const m = modelosDelMotor(estadoMotor).find((x) => x.id === (a.modelo ?? 'default'))
    if (!m && a.modelo !== null) throw new Error('ese modelo ya no se ofrece en la PC')
    return { modelo: a.modelo, esfuerzo: a.esfuerzo && m?.esfuerzos.includes(a.esfuerzo) ? a.esfuerzo : null }
  }

  /** Dónde anota el celular: un proyecto (como Ideas), o las ideas sueltas del inicio (null); null sin carpeta Ideas. */
  const lugarDelCelular = async (ruta: string | null): Promise<string | LugarIdeas | null> => {
    if (ruta !== null) return lugar(ruta)
    const ideas = enDisco.rutas.ideas
    return ideas ? lugarDeSueltas(ideas) : null
  }
  const conLugar = async <T>(ruta: string | null, hacer: (l: string | LugarIdeas) => Promise<T>) => {
    const l = await lugarDelCelular(ruta)
    return l ? hacer(l) : { tipo: 'error' as const, mensaje: 'no está la carpeta de las ideas sueltas' }
  }
  // El último APK de cada proyecto (T-236), con su memoria de huellas: lo leen el celular y la Tienda (T-252).
  const apks = lectorApks()
  // El celular (frente Android, D-255): el servidor arranca recién al emparejar, o al abrir si ya hay un celular.
  const certificadoCelular = s.celular?.certificado ?? ''
  const celular = s.celular
    ? new Celular({
        archivo: archivoCelular(s.celular.archivo),
        app: archivoAppCelular(s.celular.app),
        // Bajar la app con un QR (T-282, D-372): la que arma esta PC o, si no la arma, la de la Tienda, bajada y
        // comprobada con su huella como al mandar una al celular (queda guardada para la próxima).
        apkParaBajar: async () => {
          const local = await archivoAppCelular(s.celular?.app ?? '').leer()
          if (local) return local
          const t = s.tienda
          if (!t) return null
          const c = await t.lector.catalogo()
          const a = c.apps.find((x) => x.tipo === 'app' && paqueteDe(x.app) === PAQUETE_IRIDIUM)
          if (a?.tipo !== 'app') return null
          const r = await mandarAlCelular(paraMandar(t), a.app.id)
          if (r.tipo !== 'ok') throw new Error(r.motivo)
          const m = await t.mandadas.una(a.app.id)
          if (!m) return null
          const { version, codigo, bytes, sha256 } = m.mandada
          return { app: { version, codigo, bytes, sha256 }, ruta: m.ruta }
        },
        // El último APK de cada proyecto, para Apps en el celular (T-236); el mismo que lee la Tienda (T-252).
        apks,
        // Las apps de Android que mandaste desde la Tienda (D-338): Apps las muestra con las de tus proyectos.
        ...(s.tienda
          ? {
              mandadas: async () =>
                ((await s.tienda?.mandadas.lista()) ?? []).map((x) => ({ ...x.mandada, ruta: x.ruta })),
            }
          : {}),
        certificado: () => certificadoDeLaPc(certificadoCelular, (t) => s.registro.escribir(t)),
        red: s.celular.red,
        puerto: s.celular.puerto,
        version: s.celular.version,
        proyectos: async () => ultimaLista ?? (await listar()),
        preguntas: (ruta) => pendientes.proyecto(ruta),
        // Contestar y anotar desde el celular es lo mismo que desde la Bandeja y desde Ideas (AN-I2).
        responder: (ruta, p) => pendientes.responder(ruta, p),
        // Una foto en una respuesta queda como una imagen pegada en la Bandeja (T-320).
        pegar: (ruta, codigo, f) => pendientes.pegarImagen(ruta, codigo, f.mime, f.base64),
        ideas: async (ruta) => {
          const l = await lugarDelCelular(ruta)
          return l ? ideasConEnlaces(l, s.nombresPedidos) : { tipo: 'ok', ideas: [] }
        },
        anotar: async (ruta, escrito, imagenes) => {
          const l = await lugarDelCelular(ruta)
          if (!l) return { tipo: 'error', mensaje: 'no está la carpeta de las ideas sueltas' }
          return anotarEnIdeas(l, escrito, imagenes)
        },
        // Una idea abierta en el celular (T-320): los mismos casos de uso que en Ideas.
        idea: {
          nota: async (ruta, codigo) => conLugar(ruta, (l) => leerNotaIdea(l, codigo)),
          estado: async (ruta, codigo, estado) => conLugar(ruta, (l) => cambiarEstadoIdea(l, codigo, estado)),
          motivo: async (ruta, codigo, t) => conLugar(ruta, (l) => motivoDeRechazo(l, codigo, t)),
          comentar: async (ruta, codigo, t) => conLugar(ruta, (l) => comentarIdea(l, codigo, t)),
          achicar: (url) => {
            const chica = s.fotos.imagenes.achicar(
              Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'),
              LADO_FOTO_IDEA_CELULAR,
              'jpeg',
            )
            return chica ? `data:image/jpeg;base64,${chica.toString('base64')}` : null
          },
        },
        // Lo que avanza solo ahora y lo que tomó hoy (la marca de cada fila y «Avanzó solo»).
        papelera: () => encargos?.avisosPapelera() ?? [],
        avance: async () => ({
          ...enMarchaCelular(),
          renglones: (await arranque.estado()).semana,
          ahora: Date.now(),
        }),
        // Prenderlo, apagarlo o frenar lo que trabaja (T-320), como Ajustes › Este proyecto y el menú de la tarjeta.
        manejarAvance: {
          estado: async (ruta) => {
            const c = await s.config.leer()
            return { prendido: !apagadoElAvance(c.avanceApagado, ruta), enLaPc: c.avanceSolo.prendido }
          },
          prender: prenderAvance,
          frenar: (ruta) => conversaciones.frenarAvance(ruta),
        },
        // El ícono de cada proyecto, achicado: la PC lo tiene hasta en 512 KB (T-241).
        achicarIcono: (icono) =>
          iconoAchicado(icono, (bytes, lado) => s.fotos.imagenes.achicar(bytes, lado, 'png')),
        // Los sitios que cita una pregunta, con la misma vista previa guardada que la Bandeja (T-250).
        ...(s.sitios
          ? { sitio: (url: string) => s.sitios?.de(url) ?? Promise.resolve({ tipo: 'nada' as const }) }
          : {}),
        // La conversación de cada proyecto, la misma de la ventana (T-267): las fotos van como pegadas.
        conversacion: {
          abrir: (ruta) => conversaciones.abrir(ruta),
          seguir: async (ruta, p, ajuste) => {
            // Una nueva vuelve al modelo preferido, como Nueva en la ventana (T-229, T-320), que se entera; o va con el
            // que se eligió para ella en el celular.
            if (p.nueva) {
              const actual = (await s.config.leer()).ajustesIa[ruta]
              if (!esDeGrabada(actual?.modelo) && (actual || ajuste))
                await ponerAjuste(ruta, ajuste ? ajusteQueSeOfrece(ajuste) : null)
            }
            await seguirConversacion(ruta, p)
          },
          detener: (ruta) => detenerElUsuario(ruta),
          // El reloj (T-267): la lista de anteriores y leer una sin tocar la del proyecto, como en la ventana.
          lista: (ruta) => conversaciones.lista(ruta),
          leer: (ruta, id) => conversaciones.leer(ruta, id),
          elegir: async (ruta, id) => {
            // Una que ya no está dejaría la última: se mira antes de tocar la de ahora.
            const l = await conversaciones.leer(ruta, id)
            if (!l || l.deCopia) return false
            const entera = await conversaciones.elegir(ruta, id)
            if (entera.id !== id) return false
            enviar(CANALES.conversacionElegida, entera)
            return true
          },
          // El modelo y el esfuerzo (T-320), con las mismas cuentas que el selector de la ventana.
          ia: async (ruta, c) => {
            const cf = await s.config.leer()
            const modelos = modelosDelMotor(estadoMotor)
            const nueva = ajusteParaAbrir(
              ajustePreferido(cf.iaPreferida, modelosSabidos(estadoMotor)),
              estadoMotor,
            )
            const ajuste = c.ajusteAvance ?? cf.ajustesIa[ruta] ?? nueva
            // La versión grabada de la demo no tiene modelo que elegir.
            return esDeGrabada(ajuste.modelo) ? null : { modelos, conversacion: c.id, ajuste, nueva }
          },
          ajustar: async (ruta, ajuste) => {
            const valido = ajusteQueSeOfrece(ajuste)
            await ponerAjuste(ruta, valido)
            conversaciones.ajustar(ruta, valido)
            const { id } = await conversaciones.abrir(ruta)
            if (id) await conversaciones.recordar(ruta, id, valido)
          },
          uso: () => {
            // Lo gastado afuera aparece sin esperar a la próxima lectura, como al volver a la ventana.
            if (estadoMotor.tipo === 'listo') void uso.alVolver()
            return {
              claude: uso.get(),
              codex: ventanasCodex(estadoMotor.codex),
              planCodex: estadoMotor.codex?.plan ?? null,
            }
          },
          frentes: async (ruta) =>
            (await copiasDe(ruta))
              .filter((c) => !c.falta)
              .map((c) => ({
                clave: c.frente,
                nombre: c.nombre,
                trabajando: c.trabajando,
                sola: c.porAvance === true,
                carpeta: normalize(c.carpeta),
              })),
          foto: (f) => s.fotos.guardarPegada(Buffer.from(f.base64, 'base64')),
          imagen: async (ruta, cual, tam) => {
            const mirar = imagenesDocs.mirar(ruta)
            const p = mirar(cual) ?? mirar(`docs/${cual}`)
            const maqueta = p?.maqueta ? maquetaEn(p.ruta) : null
            if (!p || (p.maqueta && !maqueta)) return null
            if (maqueta && tam === 'entera') return dibujarMaqueta(ruta, maqueta, 'entera')
            const r = await imagenesDocs.responder(p.src)
            if (!r.ok) return null
            const bytes = Buffer.from(await r.arrayBuffer())
            const tipo = r.headers.get('content-type') ?? ''
            const chica = /png|jpeg/.test(tipo)
              ? s.fotos.imagenes.achicar(
                  bytes,
                  tam === 'mini' ? LADO_MINI_CHAT_CELULAR : LADO_ENTERA_CHAT_CELULAR,
                  'jpeg',
                )
              : null
            if (chica) return `data:image/jpeg;base64,${chica.toString('base64')}`
            // Una SVG, una GIF o una WebP no se achica: va como está, si no pesa mucho.
            return bytes.length <= MAX_CHAT_CELULAR ? `data:${tipo};base64,${bytes.toString('base64')}` : null
          },
        },
        // Los frentes con su camino (T-320): el mismo mapa y las mismas cuentas que la sección Frentes.
        frentes: async (ruta) => {
          const [m, c, copias] = await Promise.all([leerMapa(ruta), s.config.leer(), copiasDe(ruta)])
          if (m.tipo !== 'mapa') return null
          const misma = (a: string, b: string) => normalize(a).toLowerCase() === normalize(b).toLowerCase()
          return frentesCelular(m, {
            avance: (f) => ({
              avance: avanceDelFrente(f, ruta, c.avanceSolo, c.avanceApagado),
              motivo: motivoSinAvance(f, ruta, c.avanceSolo, c.avanceApagado),
            }),
            trabajando: frentesTrabajando(
              ruta,
              // Solo las encendidas: un programa que corre no es una IA que trabaja (T-440).
              conversaciones.fichas(),
              copias,
              misma,
            ),
          })
        },
        // Diseño en el celular (T-274): las maquetas de la tabla de Pantallas, dibujadas por las ventanas escondidas de
        // las miniaturas (la chica, achicada para la lista) y de las enteras.
        diseno: {
          vista: (ruta) => vistaDiseno(ruta, `${ESQUEMA_MAQUETA}://${s.maquetas.abrir(ruta)}/`, s.vistos),
          imagen: async (ruta, archivo, huella, tam) => {
            const url = `${ESQUEMA_MAQUETA}://${s.maquetas.abrir(ruta)}/${archivo}`
            if (tam === 'entera') return (await s.capturasEnteras?.pedir(url, huella)) ?? null
            const datos = await s.capturas.pedir(url, huella)
            if (!datos) return null
            const chica = s.fotos.imagenes.achicar(
              Buffer.from(datos.slice(datos.indexOf(',') + 1), 'base64'),
              LADO_MINI_CELULAR,
              'jpeg',
            )
            return chica ? `data:image/jpeg;base64,${chica.toString('base64')}` : datos
          },
        },
        alCambio: (e) => enviar(CANALES.celularCambio, e),
        registrar: (t) => s.registro.escribir(t),
      })
    : null
  void celular
    ?.arrancar()
    .catch((e) => s.registro.escribir(`Celular: no arrancó: ${e instanceof Error ? e.message : String(e)}`))
  const sinCelular = (): EstadoCelular => ({ tipo: 'sin-red' })
  ipcMain.handle(CANALES.celular, () => celular?.estado() ?? sinCelular())
  ipcMain.handle(CANALES.celularEmparejar, () => celular?.emparejar() ?? sinCelular())
  ipcMain.handle(CANALES.celularCancelar, () => celular?.cancelar() ?? sinCelular())
  ipcMain.handle(CANALES.celularQuitar, () => celular?.quitar() ?? sinCelular())
  ipcMain.handle(
    CANALES.celularOfrecerApp,
    async () =>
      (await celular?.ofrecerApp()) ?? { tipo: 'no', motivo: 'Esta Iridium no habla con el celular.' },
  )
  ipcMain.handle(CANALES.celularDejarDeOfrecer, () => celular?.dejarDeOfrecer())

  /**
   * La ventana solo puede nombrar un proyecto de la carpeta de proyectos (una carpeta hija que exista) o una de las
   * carpetas de Ideas y Skills de la última lectura (D-083).
   */
  const proyecto = async (dato: unknown): Promise<string> => {
    const ruta = normalize(Ruta.parse(dato))
    const deIridium = () => deIridiumAparte(ruta)
    if (!deIridium() && dirname(ruta) !== (await raiz())) {
      // Puede ser Ideas, Skills o Tema antes de la primera lectura: se la espera (como mucho, 10 s).
      if (!listando) void listar().catch(() => {})
      await Promise.race([discoPreparado, new Promise((r) => setTimeout(r, 10_000))])
      if (!deIridium()) throw new Error('Ese proyecto no está en la carpeta de proyectos')
    }
    if (!(await existeCarpeta(ruta))) throw new Error('Ese proyecto no está en la carpeta de proyectos')
    return ruta
  }
  /**
   * Lo que puede nombrar la conversación: un proyecto, o la copia de un frente en paralelo anotada en `copias.json`
   * (D-254 › 2; la carpeta de la copia la eligió Iridium, en sus datos). Una copia cuya carpeta ya no está contesta
   * enseguida (T-225): se lee su conversación; seguirla dice que la copia ya no está.
   */
  const conversacionDe = async (dato: unknown, paraSeguir = false): Promise<string> => {
    const ruta = normalize(Ruta.parse(dato))
    const copia = paralelo?.deQuien(ruta)
    if (!copia) return proyecto(ruta)
    const lugar = lugarDeCopia(normalize(copia.carpeta), await existeCarpeta(copia.carpeta), paraSeguir)
    if (lugar.tipo === 'ya-no-esta')
      throw new Error(`La copia de ${copia.frente} ya no está: quitala de En paralelo`)
    return lugar.carpeta
  }

  /** La papelera de Windows; en las pruebas, la carpeta `IRIDIUM_PAPELERA` (Eliminar y Quedarme con esta). */
  const aLaPapelera = async (p: string): Promise<void> => {
    const prueba = process.env.IRIDIUM_PAPELERA
    if (!prueba) return shell.trashItem(p)
    await mkdir(prueba, { recursive: true })
    await rename(p, join(prueba, `${Date.now()}-${basename(p)}`))
  }

  /** Una maqueta dibujada, como `data:` (JPEG): de una miniatura o, `entera`, con todo su alto. */
  const dibujarMaqueta = async (
    carpeta: string,
    archivo: string,
    tam: 'mini' | 'entera',
  ): Promise<string | null> => {
    const m = await maquetaParaDibujar(carpeta, archivo)
    if (!m) return null
    const url = `${ESQUEMA_MAQUETA}://${s.maquetas.abrir(carpeta)}/${m.archivo}`
    return (await (tam === 'entera' ? s.capturasEnteras : s.capturas)?.pedir(url, m.huella)) ?? null
  }
  const bytesDe = (datos: string) => Buffer.from(datos.slice(datos.indexOf(',') + 1), 'base64')
  const imagenesDocs = new ImagenesDeDocs({
    viva: (carpeta, archivo) =>
      `${ESQUEMA_MAQUETA}://${s.maquetas.abrir(carpeta)}/${archivo.split('/').map(encodeURIComponent).join('/')}`,
    dibujar: async (carpeta, archivo) => {
      const datos = await dibujarMaqueta(carpeta, archivo, 'mini')
      return datos ? bytesDe(datos) : null
    },
  })
  protocol.handle(ESQUEMA_IMAGEN_DOC, (pedido) => imagenesDocs.responder(pedido.url))
  const docs = new Documentos(
    (carpeta) => imagenesDocs.de(carpeta),
    (carpeta) => imagenesDocs.mirar(carpeta),
    (carpeta) => (plugin) => nombreDePlugin(carpeta, plugin),
  )

  // Hasta dónde se miró Novedades en cada proyecto (T-214); lo que muestra sale del arranque.
  const novedadesProyectos = s.archivoNovedadesProyectos
    ? archivoNovedadesProyectos(s.archivoNovedadesProyectos)
    : null

  /** Los scripts de un proyecto, leídos del disco (sin cargar sus documentos). */
  const scriptsDe = async (ruta: string) => {
    const texto = await readFile(join(ruta, ...RUTA_SCRIPTS.split('/')), 'utf8').catch(() => null)
    return texto === null ? null : leerScripts(texto)
  }
  const planDe = async (ruta: string) => {
    const scripts = await scriptsDe(ruta)
    return scripts ? planDeArmado(ruta, scripts) : null
  }
  // Las versiones nuevas de una app pública suben solas (D-339), después de un armado que terminó bien y de cada turno
  // de la IA (el APK lo arma su script). Si el repaso frena, no sube: lo dice un aviso de Windows y Ajustes › Este
  // proyecto.
  const subirSola = (ruta: string) => {
    const tienda = s.tienda
    if (!tienda) return
    void subirVersionNueva(tienda.publicar, ruta)
      .then((r) => {
        if (r.tipo === 'nada') return
        if (r.tipo === 'subida') {
          s.registro.escribir(`Tienda: subió sola la ${r.version} de ${r.nombre}`)
          return
        }
        s.registro.escribir(`Tienda: la ${r.version} de ${r.nombre} no subió sola: ${r.motivo}`)
        if (r.tipo === 'frena' && Notification.isSupported())
          new Notification({
            title: `${r.nombre} ${r.version} no subió a la Tienda`,
            body: 'El repaso encontró algo privado. En Ajustes › Este proyecto, Poner al día te muestra qué.',
          }).show()
      })
      .catch((e: unknown) => s.registro.escribir(`Tienda: no se pudo mirar la versión nueva: ${motivo(e)}`))
  }
  // La actualización automática (frente Abrir, AB-I2): arma solas, sin IA, las apps de escritorio de los proyectos.
  const datosArmados = s.armados
  const armados = datosArmados
    ? new VigiaArmados({
        proyectos: async () =>
          ultimaLista?.tipo === 'lista'
            ? ultimaLista.proyectos.filter((p) => !p.archivado).map((p) => p.ruta)
            : [],
        scripts: scriptsDe,
        git: gitDeArmado,
        soloDocs: soloCambianDocs,
        iaTrabajando: async (ruta) => iaEnMarcha(ruta) || (await conversaciones.usadaAfuera(ruta)),
        apagados: async () => (await s.config.leer()).actualizacionApagada,
        archivo: datosArmados.archivo,
        carpeta: (ruta) => carpetaDeArmado(datosArmados.carpetaDatos, ruta),
        lanzar: lanzarArmado,
        // La copia aparte del último commit (T-238), en la carpeta del armado.
        copia: (ruta, commit, cwd, necesita) =>
          prepararCopia(
            ruta,
            join(carpetaDeArmado(datosArmados.carpetaDatos, ruta), COPIA_ARMADO),
            commit,
            cwd,
            necesita,
          ),
        fin: finDeArmado,
        vivo: procesoVivo,
        inicio: inicioDeProceso,
        cortar: cortarArmado,
        abierta: abiertaAhora,
        fechaExe: fechaDe,
        ahora: Date.now,
        excluida: datosArmados.excluida,
        alCambio: (e) => enviar(CANALES.actualizacionCambio, e),
        // Lo que se armó con Iridium sin usar va al aviso al volver (T-86).
        alTerminar: (ruta, u) => {
          if (u.resultado === 'ok' || u.resultado === 'lista') subirSola(ruta)
          if (
            u.resultado === 'ocupada' ||
            u.reintentar ||
            // Falló en la copia aparte: se intenta en el proyecto, y el aviso dice cómo termina ese (T-238).
            (u.resultado === 'falla' && u.enCopia) ||
            !armadoParaElAviso(u.resultado, s.segundosSinUso())
          )
            return
          const t =
            ultimaLista?.tipo === 'lista' ? ultimaLista.proyectos.find((p) => p.ruta === ruta) : undefined
          void s.arranques
            .anotarArmado({
              cuando: u.cuando,
              ruta,
              nombre: t?.nombre ?? basename(ruta),
              resultado: u.resultado,
              ...(u.motivo ? { motivo: u.motivo } : {}),
            })
            .then(
              () => avisarArranque(),
              () => {},
            )
        },
        registrar: (t) => s.registro.escribir(t),
        usuarioPrueba: () => turno?.activo === true,
      })
    : null

  // La sincronización con GitHub (D-159): trae sola lo que se hizo en otra PC, sin tocar donde trabaja la IA. Lo que
  // cambia archivos (mandarle algo a la IA, Arranque, Commit) espera a que su proyecto esté al día (D-172).
  /** Los encargos (T-339, D-414): los proyectos que trabajan por encargos. Se arma más abajo, con En paralelo. */
  let encargos: Encargos | null = null
  /** «Quiero probar» (T-472): mientras el usuario tiene o espera la PC, nada pesado empieza. */
  let turno: TurnoDelUsuario | null = null
  // La carpeta también está en uso si la tiene un encargo, aunque su IA no esté respondiendo en este momento.
  const iaEnMarcha = (ruta: string) =>
    conversaciones.enMarcha().includes(ruta) || encargos?.tomada(ruta) === true
  /** Lo que se corta al cerrar Iridium o apagar la PC: las IA y los programas de un encargo. */
  const programasDeEncargos = () => {
    const ya = conversaciones.enMarcha()
    return (encargos?.conPrograma() ?? []).map((c) => normalize(c)).filter((c) => !ya.includes(c))
  }
  // Mientras un proyecto habla con su remoto (traer, subir, Sincronizar), la pestaña Git lo muestra (T-152).
  const hablando = new Map<string, number>()
  /** Lo de git de un proyecto, de a uno: juntar, sincronizar y guardar lo que escribió Iridium (T-435). */
  const enSuFila = <T>(ruta: string, f: () => Promise<T>): Promise<T> =>
    paralelo ? paralelo.sinCruzarse(ruta, f) : f()
  const conRemoto = async <T>(ruta: string, f: () => Promise<T>): Promise<T> => {
    const n = hablando.get(ruta) ?? 0
    hablando.set(ruta, n + 1)
    if (n === 0) enviar(CANALES.sincronizandoCambio, { ruta, activo: true })
    try {
      return await enSuFila(ruta, f)
    } finally {
      const m = (hablando.get(ruta) ?? 1) - 1
      if (m > 0) hablando.set(ruta, m)
      else {
        hablando.delete(ruta)
        enviar(CANALES.sincronizandoCambio, { ruta, activo: false })
      }
    }
  }
  const sincronia = new VigiaSincronia({
    proyectos: async () => {
      const lista = ultimaLista ?? (await listar())
      return lista.tipo === 'lista' ? lista.proyectos.filter((p) => !p.archivado).map((p) => p.ruta) : []
    },
    traer: async (ruta) => {
      // Para probar la espera (D-172): cada traer tarda esto de más.
      const demora = Number(process.env.IRIDIUM_TRAER_MS) || 0
      // Con la sincronización sola (D-222, prendida salvo que se apague en Ajustes › Git) también junta y sube.
      const sola = !(await s.config.leer()).sincroniaApagada.includes(ruta)
      return conRemoto(ruta, async () => {
        if (demora > 0) await new Promise((c) => setTimeout(c, demora))
        return sola ? sincronizarSolo(ruta) : traerDelRemoto(ruta)
      })
    },
    ocupado: async (ruta) =>
      iaEnMarcha(ruta) || !!armados?.armando(ruta) || (await conversaciones.usadaAfuera(ruta)),
    ahora: Date.now,
    registrar: (t) => s.registro.escribir(t),
    alTraer: (ruta) => armados?.alTerminarTurno(ruta),
  })

  // Las respuestas a las preguntas se suben solas (T-89, D-202): un commit con solo esas respuestas, unos segundos
  // después de guardarlas, si el proyecto está en GitHub y la IA no trabaja en él.
  const subidas = new SubidaDeRespuestas({
    subir: (ruta, codigos) => conRemoto(ruta, () => subirRespuestas(ruta, codigos)),
    ocupado: async (ruta) =>
      iaEnMarcha(ruta) || !!armados?.armando(ruta) || (await conversaciones.usadaAfuera(ruta)),
    registrar: (t) => s.registro.escribir(t),
    alSubir: (ruta, subio) => {
      if (subio) sincronia.anotar(ruta, { cuando: Date.now(), resultado: 'al-dia', bajados: 0, motivo: null })
      armados?.alTerminarTurno(ruta)
    },
  })

  // Lo que Iridium escribe en las ideas de un proyecto (un pedido, una idea, aprobar, comentar) queda solo en git (T-435).
  const ideasPorGuardar = s.archivoIdeasPorGuardar
    ? new GuardadoDeIdeas({
        archivo: s.archivoIdeasPorGuardar,
        ocupado: async (ruta) =>
          enMarchaEn(ruta) ||
          encargos?.tomada(ruta) === true ||
          !!armados?.armando(ruta) ||
          (await conversaciones.usadaAfuera(ruta)),
        enFila: enSuFila,
        ramas: async (ruta) => (await paralelo?.bases(ruta)) ?? [],
        numerar: async (ruta) => {
          if (!s.numeros) throw new Error('no hay de dónde sacar un número')
          return darNumero(s.numeros.carpeta, ruta, 'T')
        },
        registrar: (t) => s.registro.escribir(t),
        alGuardar: (ruta) => {
          armados?.alTerminarTurno(ruta)
          void encargos?.seGuardo(ruta).catch(() => {})
          void s.config.leer().then((cf) => {
            if (!cf.sincroniaApagada.some((r) => mismaRuta(r, ruta))) void sincronia.mirarYa(ruta)
          })
        },
      })
    : null
  /** Con la ruta como la nombra la lista: un pedido llega con la de la carpeta del código. */
  const registroDeIdeas = (carpeta: string): RegistroDeEscrituras => {
    const lista = ultimaLista?.tipo === 'lista' ? ultimaLista.proyectos : []
    const ruta = lista.find((p) => mismaRuta(p.ruta, carpeta))?.ruta ?? normalize(carpeta)
    return (
      ideasPorGuardar?.registro(ruta) ?? {
        empezar: () => () => {},
        antes: async () => async () => {},
        notas: async () => {},
      }
    )
  }

  /** Lo que la ventana mandó a guardar y todavía se está escribiendo: al cerrar se espera (D-060). */
  const enCurso = new Set<Promise<unknown>>()
  const guardando = <T>(f: () => Promise<T>): Promise<T> => {
    const p = f()
    const seguir = p.catch(() => {})
    enCurso.add(seguir)
    void seguir.finally(() => enCurso.delete(seguir))
    return p
  }

  // Revisión (H-R5, H-R2): Enviar ahora va a la sesión del proyecto solo si tiene su pestaña en Iridium.
  const comentarios: Comentarios = new Comentarios({
    sesionAbierta: async (ruta) => (await s.config.leer()).pestanas.includes(ruta),
    enviarALaSesion: async (ruta, texto) => {
      await sincronia.alDia(ruta)
      await conversaciones.seguir(ruta, { texto })
    },
    ultimaConexion: s.ultimaConexionExtension,
    papelera: (archivo) => aLaPapelera(archivo),
  })

  // La lista de «/» de cada carpeta (PA-1): se recuerda 10 minutos y una sesión la pone al día.
  const comandos = new Comandos({
    motor: s.motor,
    recientes: async () => (await s.config.leer()).comandosRecientes,
    alCambio: (ruta, lista) => enviar(CANALES.comandosCambio, { ruta, comandos: lista }),
  })

  // Ajustes › Capacidades (T-28, D-189): lo que tiene la IA y lo apagado en Iridium.
  const capacidades = new Capacidades({
    motor: s.motor,
    apagados: async () => (await s.config.leer()).capacidades.conectoresApagados,
    anotar: (t) => s.registro.escribir(t),
    ...(s.archivoCapacidades ? { guardada: archivoCapacidades(s.archivoCapacidades) } : {}),
    ...(s.pc ? { pc: s.pc } : {}),
  })

  // Apagar al terminar (T-134, D-195): mira las conversaciones de todos los proyectos, no solo la del botón.
  const apagado = new ApagarAlTerminar({
    ocupadas: () => conversaciones.ocupadas() + programasDeEncargos().length,
    apagar: () => s.apagarPc(),
    alCambio: (e) => enviar(CANALES.apagarCambio, e),
    registrar: (t) => s.registro.escribir(t),
    ...(s.apagarCuentaMs !== undefined ? { cuentaMs: s.apagarCuentaMs } : {}),
  })
  ipcMain.handle(CANALES.apagar, () => apagado.estado())
  ipcMain.handle(CANALES.apagarPoner, (_, armado: unknown) => {
    if (typeof armado !== 'boolean') throw new Error('ponerApagar: armado no es sí o no')
    apagado.poner(armado)
  })
  // Cerrar cuando termine (T-186): lo mismo, pero cierra Iridium; con todo quieto cuenta enseguida.
  const cerrado = new ApagarAlTerminar({
    ocupadas: () => conversaciones.ocupadas() + programasDeEncargos().length,
    apagar: async () => s.cerrarVentana(),
    alCambio: (e) => enviar(CANALES.cerrarAlTerminarCambio, e),
    registrar: (t) => s.registro.escribir(t),
    nombre: 'Cerrar cuando termine',
    contarQuieto: true,
    cuentaMs: s.apagarCuentaMs ?? CUENTA_CERRAR_MS,
  })
  ipcMain.handle(CANALES.cerrarAlTerminar, () => cerrado.estado())
  ipcMain.handle(CANALES.cerrarAlTerminarPoner, (_, armado: unknown, alTerminar: unknown) => {
    if (typeof armado !== 'boolean') throw new Error('ponerCerrarAlTerminar: armado no es sí o no')
    // Desde el botón de la conversación (T-192) espera a que la IA trabaje y termine, como apagar.
    cerrado.poner(armado, alTerminar !== true)
    // Cerrar cuando termine es lo último que se eligió: no se reinicia antes.
    if (armado) esperado?.dejar()
  })

  /** Lo que trabajaba la última vez que se le avisó al celular (T-240, T-351). */
  let trabajandoEnCelular = '{"vivos":[],"esperan":[],"tuyas":[],"tuyasEnCopias":[]}'
  /** Todo lo que trabaja ahora: tus IA, lo que avanza solo, los programas de los encargos y las que esperan algo de fondo. */
  const enMarchaCelular = () => {
    const fichas = conversaciones.fichas()
    return {
      ...enMarchaParaCelular(conversaciones.avanzando(), fichas, encargos?.programasEnMarcha() ?? []),
      tuyas: conversaciones.trabajandoTuyas(),
      tuyasEnCopias: fichas.flatMap((f) =>
        f.estado === 'trabajando' && !avanceDe(f) && f.deProyecto ? [f.deProyecto] : [],
      ),
    }
  }
  /** El celular abierto vuelve a pedir los proyectos si algo empezó o terminó de trabajar. */
  const avisarSiCambioLoQueTrabaja = () => {
    const ahora = JSON.stringify(enMarchaCelular())
    if (ahora === trabajandoEnCelular) return
    trabajandoEnCelular = ahora
    celular?.avisar({ que: 'proyectos' })
  }
  /** Cómo estaba la IA de cada copia la última vez que se le avisó a la ventana. */
  const comoEstaba = new Map<string, string>()
  const conversaciones = new Conversaciones({
    motor: s.motor,
    registro: s.sesiones,
    // Las copias en paralelo terminadas, con el nombre de su frente como lo dice la tabla de Módulos (PA-9).
    terminadas: async (ruta) => {
      // Con la carpeta de una copia abierta, las de antes de su mismo frente: son del mismo hilo (R-238).
      const copia = paralelo?.deQuien(ruta)
      const proyecto = copia?.proyecto ?? ruta
      const t = (paralelo ? await paralelo.terminadas(proyecto) : []).filter(
        (c) => !copia || c.frente === copia.frente,
      )
      if (t.length === 0) return []
      const frentes = await frentesDelMapa(proyecto).catch(() => [])
      return t.map((c) => ({
        carpeta: c.carpeta,
        nombre: frentes.find((f) => f.clave === c.frente)?.nombre ?? c.frente,
      }))
    },
    alComandos: (ruta, lista) => comandos.poner(ruta, lista),
    alComando: (nombre) =>
      void guardando(async () =>
        s.config.guardar({
          comandosRecientes: sumarReciente((await s.config.leer()).comandosRecientes, nombre),
        }),
      ).catch(() => {}),
    leerFoto: (ruta, limites) => leerFoto(ruta, limites, s.fotos.imagenes),
    esPegada: (ruta) => s.fotos.esPegada(ruta),
    preguntas: leerPreguntasAbiertas,
    alCambio: (c) => {
      enviar(CANALES.conversacionCambio, c)
      // Lo que el celular dejó en cola sale cuando termina el turno (T-267).
      celular?.alCambioConversacion(c)
      if (c.ficha?.estado === 'trabajando') void demo.turno(c.ruta).catch(() => {})
      // La conversación de un arranque terminó o dejó preguntas: cambia lo que dicen el detalle del uso y el aviso.
      if (c.ficha && c.ficha.estado !== 'trabajando') {
        void arranque.arrancoEn(c.ruta).then((si) => si && avisarArranque())
        // Si era lo que tomó el avance solo, se anota lo gastado y mira si sigue con otro.
        void avance.alTerminarUna()
        armados?.alTerminarTurno(c.ruta)
        subidas.reintentar(c.ruta)
        ideasPorGuardar?.reintentar(c.ruta)
        subirSola(c.ruta)
        // Los commits que hizo la IA suben solos (D-222): se mira ya, sin esperar la vuelta de cinco minutos.
        void s.config.leer().then((cf) => {
          if (!cf.sincroniaApagada.includes(c.ruta)) void sincronia.mirarYa(c.ruta)
        })
        // En paralelo (D-254 › 5): lo de una copia se junta con su proyecto; si era el chat del proyecto, lo que esperaba.
        void Promise.resolve(paralelo?.alTerminarTurno(c.ruta))
          .catch((e: unknown) => s.registro.escribir(`En paralelo: ${motivo(e)}`))
          .then(() => mirarEnEspera())
      }
      // El selector muestra si la IA de cada copia trabaja (PA-7): se avisa si eso cambió, no con cada renglón (T-457).
      const copia = paralelo?.deQuien(c.ruta)
      if (copia) {
        const como = `${c.ficha?.estado}|${c.ficha?.fondo?.length ?? 0}|${conversaciones.ocupadaEn(c.ruta)}`
        if (comoEstaba.get(c.ruta) !== como) {
          comoEstaba.set(c.ruta, como)
          enviar(CANALES.paraleloCambio, { ruta: copia.proyecto })
        }
      }
      if (copia?.encargo) encargos?.tieneChat(copia.carpeta, conversaciones.idDe(c.ruta))
      apagado.revisar()
      cerrado.revisar()
      avisarSiCambioLoQueTrabaja()
    },
    // La IA de una copia sabe que trabaja en una copia y para qué frente (D-254 › 3).
    // Y el chat del proyecto, que se ponga al día con lo que juntaron sus copias (D-254 › 7).
    // En una carpeta simple, dónde está la guía de los plugins (D-262).
    instruccion: async (ruta) => {
      const deCopia = paralelo ? await paralelo.instruccion(ruta) : null
      const simple =
        !deIridiumAparte(ruta) &&
        !(await stat(join(ruta, 'docs', 'estado.md')).then(
          () => true,
          () => false,
        ))

      const reparte = (await encargos?.instruccion(ruta)) ?? null
      return [deCopia, simple ? INSTRUCCION_CARPETA_SIMPLE : null, reparte].filter(Boolean).join(' ') || null
    },
    proyectoDeCopia: (ruta) => paralelo?.deQuien(ruta)?.proyecto ?? null,
    novedades: async (ruta) => (await encargos?.novedades(ruta)) ?? null,
    enMarcha: async (ruta) => (await encargos?.enMarcha(ruta)) ?? null,
    informe: (ruta, repetir) => informes.pedir(ruta, repetir),
    nombreDelModelo: (ajuste) => elegidoDe(modelosSabidos(estadoMotor) ?? [], ajuste, null)?.nombre ?? null,
    conContinuar: (ruta) => !deIridiumAparte(ruta),
    instruccionBase: (ruta) =>
      ruta === enDisco.rutas.ideas
        ? instruccionGeneral(raizActual)
        : ruta === enDisco.rutas.skills
          ? INSTRUCCION_SKILLS
          : ruta === enDisco.tema
            ? INSTRUCCION_TEMA
            : deMascota(ruta)
              ? INSTRUCCION_MASCOTA
              : s.numeros
                ? `${INSTRUCCION_CENTRO} ${instruccionNumeros(s.numeros.herramientas)} ${instruccionControl()}`
                : INSTRUCCION_CENTRO,
    // Lo que espera a la IA (T-148, D-215): solo en los chats de proyecto, con los lectores de la Bandeja y la Revisión.
    loQueEspera: async (ruta) =>
      // El proyecto de la demo empieza sin «lo que te espera» (D-258 › 1): la ficha Demo dice todo lo que tiene que hacer.
      deIridiumAparte(ruta) || (await demo.ruta()) === ruta
        ? null
        : leerLoQueEspera(ruta, {
            // En una copia en paralelo, las respuestas y los comentarios son de la carpeta (Q-465).
            enCopia: paralelo?.deQuien(ruta) != null,
            respuestas: async (r) => {
              const lista = await pendientes.proyecto(r)
              return lista.tipo === 'ok'
                ? lista.pendientes.filter((q) => q.estado === 'respondida').map((q) => q.codigo)
                : []
            },
            comentarios: (r) => comentarios.codigosAbiertos(r),
          }),
    // Un modelo de Codex que hoy no se ofrece cuenta como sin elegir, como en el selector (OA-I4). Sin nada elegido en
    // el chat del proyecto, el preferido (T-229).
    ajuste: async (ruta) => {
      const c = await s.config.leer()
      return ajusteParaAbrir(
        c.ajustesIa[ruta] ?? ajustePreferido(c.iaPreferida, modelosSabidos(estadoMotor)),
        estadoMotor,
      )
    },
    // El modelo de la conversación a la que se vuelve (T-321); la demo grabada queda con el suyo.
    alVolver: async (ruta, ajuste) => {
      const actual = (await s.config.leer()).ajustesIa[ruta]
      if (esDeGrabada(actual?.modelo)) return
      if (actual?.modelo === ajuste?.modelo && actual?.esfuerzo === ajuste?.esfuerzo) return
      await ponerAjuste(ruta, ajuste)
    },
    preferida: async () => (await s.config.leer()).iaPreferida,
    tono: async () => (await s.config.leer()).tono || null,
    apagados: async () => (await s.config.leer()).capacidades.conectoresApagados,
    navegador: async () => (await s.config.leer()).capacidades.navegador,
    pc: async () => {
      if (!(await s.config.leer()).capacidades.pc) return null
      const ejecutable = (await s.pc?.buscar())?.ejecutable
      return ejecutable ? { ejecutable } : null
    },
    pcPrendida: async () => (await s.config.leer()).capacidades.pc,
    motorListo,
    alPerderSesion: () => {
      if (estadoMotor.tipo === 'sin-sesion') return
      s.registro.escribir('Claude Code: sin-sesion (lo dijo un turno)')
      // Lo de Codex queda: Claude perdió la sesión, Codex no. Sus modelos, que iban con los de Claude, aparte.
      const deCodex = modelosDelMotor(estadoMotor).filter((m) => esDeCodex(m.id))
      estadoMotor = {
        tipo: 'sin-sesion',
        ...codexDe(estadoMotor),
        ...(deCodex.length > 0 ? { modelosCodex: deCodex } : {}),
      }
      enviar(CANALES.motorCambio, estadoMotor)
    },
    alUso: (u) => uso.poner(u),
    // El control corre en las sesiones de proyecto con framework (OR-2), no en el chat general ni en el de Skills.
    control: (ruta) =>
      deIridiumAparte(ruta)
        ? Promise.resolve(null)
        : (async () => controlarProyecto(ruta, (await paralelo?.loDeLaCopia(ruta)) ?? null))(),
    registrar: (texto) => s.registro.escribir(texto),
    // El sonido al terminar (T-52, D-183): la ventana lo toca; acá se decide si toca.
    alTerminar: (ruta, fin) => {
      // En el proyecto de la demo, un turno con error es un corte (DE-I2).
      void demo.terminoTurno(ruta, fin).catch(() => {})
      // Sin uso, el avance solo espera a que se libere en vez de seguir abriendo sesiones que fallan (D-194).
      if (fin.agotado) avance.sinUso(ruta, fin.agotado.libera, fin.agotado.codex ? 'codex' : 'claude')
      if (fin.agotado) {
        const ia = fin.agotado.codex ? 'codex' : 'claude'
        sinUsoHasta[ia] = Math.max(sinUsoHasta[ia], fin.agotado.libera ?? Date.now() + 30 * 60_000)
      }
      if (fin.codex) void refrescarCodex()
      void encargos
        ?.terminoDeResponder(ruta, fin)
        .catch((e: unknown) => s.registro.escribir(`Encargos: ${motivo(e)}`))
      apagado.revisar()
      cerrado.revisar()
      void s.config.leer().then((c) => {
        const sonido = sonidoAlTerminar(c.sonido as AjusteSonido, fin)
        if (sonido) enviar(CANALES.terminoTrabajo, sonido)
      })
    },
    // Los mensajes de la IA con los códigos y las citas del proyecto como enlaces (F-4).
    html: async (ruta) => {
      const d = await docs.de(ruta)
      return (texto) => d.htmlDelChat(texto)
    },
  })

  /** Hasta cuándo no hay uso, si a una conversación se le acabó: los encargos esperan. */
  const sinUsoHasta = { claude: 0, codex: 0 }

  const pendientes = new Pendientes(s.borradores, Date.now, docs)

  // El informe de avance (T-389): qué pasó en un proyecto desde el último que recibió el usuario.
  const informes = new Informes({
    archivo: new ArchivoInformes(join(s.datosInformes, 'informes.json')),
    encargos: async () => (await encargos?.datos()) ?? null,
    pasos: async () => {
      const [{ semana }, { momentos }] = await Promise.all([arranque.estado(), s.arranques.leer()])
      const termino = new Map(momentos.map((m) => [m.cuando, m.termino]))
      return { semana, termino: (cuando) => termino.get(cuando) }
    },
    preguntas: leerPreguntasAbiertas,
    trabajando: (proyecto) =>
      conversaciones.fichas().flatMap((f) => {
        const copia = paralelo?.deQuien(f.ruta)
        return f.estado === 'trabajando' &&
          copia &&
          !copia.encargo &&
          !avanceDe(f) &&
          mismoProyecto(copia.proyecto, proyecto)
          ? [`La copia del frente ${copia.frente}, donde trabaja una IA que abrió el usuario`]
          : []
      }),
    mismoProyecto,
    archivos: {
      encargos: join(s.datosInformes, ARCHIVO_ENCARGOS),
      pasos: join(s.datosInformes, 'arranques.json'),
    },
    html: async (ruta) => {
      const d = await docs.de(ruta)
      return (texto) => d.htmlDelChat(texto)
    },
    alCambio: (ruta) => enviar(CANALES.informeCambio, { ruta }),
  })

  // La demo de la primera vez (frente Demo, D-264): mira lo que pasa en Iridium y mueve el globo de la ventana.
  const demo = new Demo({
    archivo: new ArchivoDemo(s.archivoDemo),
    motor: () => estadoMotor,
    ajustar: async (ruta, ajuste) => {
      const c = await s.config.leer()
      await s.config.guardar({ ajustesIa: { ...c.ajustesIa, [ruta]: ajuste } })
    },
    pendientes: (r) => pendientes.proyecto(r),
    abrir: (archivo) => shell.openPath(archivo),
    existe: (archivo) =>
      stat(archivo).then(
        (x) => x.isFile(),
        () => false,
      ),
    alCambio: (e) => enviar(CANALES.demoCambio, e),
    registrar: (t) => s.registro.escribir(t),
    detener: (ruta) => conversaciones.detener(ruta),
    ...(s.numeros ? { numerar: (ruta: string) => darNumero(s.numeros?.carpeta ?? '', ruta, 'Q') } : {}),
    // En las pruebas, «tardando» llega antes (IRIDIUM_DEMO_TARDA_MS).
    ...(Number(process.env.IRIDIUM_DEMO_TARDA_MS) > 0
      ? { tardaMs: Number(process.env.IRIDIUM_DEMO_TARDA_MS) }
      : {}),
  })
  ipcMain.handle(CANALES.demoEstado, () => demo.estado())
  ipcMain.handle(CANALES.demoEmpezar, async (_, modelo: unknown, modo: unknown) => {
    const elegido = z.enum(['vivo', 'grabada']).parse(modo ?? 'vivo')
    // La grabada no espera a la IA: anda sin sesión.
    if (elegido === 'vivo') await motorListo()
    return demo.empezar(
      z
        .string()
        .nullable()
        .parse(modelo ?? null),
      elegido,
    )
  })
  ipcMain.handle(CANALES.demoGrabada, () => demo.grabada())
  ipcMain.handle(CANALES.demoReintentar, () => demo.reintentar())
  ipcMain.handle(CANALES.demoEsperar, () => demo.esperar())
  ipcMain.handle(CANALES.demoAhoraNo, () => demo.ahoraNo())
  ipcMain.handle(CANALES.demoVio, (_, marca: unknown) => demo.vio(z.literal('nuevo-proyecto').parse(marca)))
  ipcMain.handle(CANALES.demoSiguiente, () => demo.siguiente())
  ipcMain.handle(CANALES.demoTerminar, () => demo.terminar())
  ipcMain.handle(CANALES.demoAbrirPagina, () => demo.abrirPagina())
  ipcMain.handle(CANALES.demoGuiaVista, (_, id: unknown) =>
    demo.guiaVista(z.string().refine(esIdGuia).parse(id)),
  )

  // Mientras dura un enjambre (T-197, D-284), las copias usan su tope en vez de «A la vez»; lo sabe el avance, más abajo.
  let enjambreActivo = (): boolean => false
  // En paralelo (T-157, D-254): los frentes que trabajan en una copia del proyecto mientras el usuario usa su chat.
  const enMarchaEn = (r: string) => conversaciones.enMarcha().some((x) => mismaRuta(x, r))
  const paralelo: Paralelo | null = s.copias
    ? new Paralelo({
        datos: s.copias,
        trabajando: enMarchaEn,
        tomada: (ruta) => encargos?.tomada(ruta) === true,
        ...(ideasPorGuardar
          ? {
              guardarLoEscrito: (ruta: string) => ideasPorGuardar.guardar(ruta),
              sinLoEscrito: (ruta: string, xs: string[]) => ideasPorGuardar.sinLosDeIridium(ruta, xs),
            }
          : {}),
        ...(process.env.IRIDIUM_TOPE_PAPELERA
          ? { topePapelera: Number(process.env.IRIDIUM_TOPE_PAPELERA) }
          : {}),
        mandar: async (ruta, texto, nueva) => {
          await conversaciones.seguir(ruta, nueva ? { nueva: true, texto } : { texto })
        },
        aLaVez: async () => {
          const a = (await s.config.leer()).avanceSolo
          return enjambreActivo() ? Math.max(a.aLaVez, a.enjambre) : a.aLaVez
        },
        alCambio: (ruta) => enviar(CANALES.paraleloCambio, { ruta }),
        alJuntar: (ruta) =>
          void s.config.leer().then((cf) => {
            if (!cf.sincroniaApagada.includes(ruta)) void sincronia.mirarYa(ruta)
          }),
        registrar: (t) => s.registro.escribir(t),
        // La conversación de una copia borrada (a mano o sola, D-274 › 6) se olvida.
        alTerminar: (carpeta) => void conversaciones.olvidar(normalize(carpeta)),
      })
    : null
  const paraleloListo = Promise.resolve(paralelo?.iniciar().then(() => paralelo.vigilar()))

  // Los encargos (En paralelo, parte 7; T-339, D-414): en los proyectos que lo tienen prendido, los frentes preparan a la
  // vez y entran de a uno a la carpeta y al motor. Sin ninguno prendido, no hace nada.
  /** Actualizar solo, con su plazo (T-430): se arma más abajo, con lo que mira. */
  let entrada: EntradaVersion | null = null
  /** «Esperar» en el cartel de reiniciar (T-478): también se arma más abajo. */
  let esperado: ReinicioEsperado | null = null
  /** Lo último que se le avisó a la ventana de los encargos: los números de Inicio y lo que muestra «Ahora». */
  const avisado: { resumen: string | null; ahora: string | null } = { resumen: null, ahora: null }
  /**
   * Los encargos se guardan y se repasan seguido sin que cambie nada a la vista: a la ventana se le avisa solo si cambió
   * (T-457). Si cambiaron los números sale ya; lo que solo se ve en «Ahora» hay que armarlo para saberlo.
   */
  const avisarEncargos = sinApilar(async () => {
    if (!encargos) return
    const r = await encargos.resumen()
    const resumen = JSON.stringify(r)
    if (resumen !== avisado.resumen) {
      avisado.resumen = resumen
      avisado.ahora = null
      enviar(CANALES.encargosCambio, r)
      return
    }
    const vistos: unknown[] = []
    for (const p of await conEncargos()) vistos.push(await encargos.verAhora(p))
    const ahora = JSON.stringify(vistos)
    if (ahora === avisado.ahora) return
    avisado.ahora = ahora
    enviar(CANALES.encargosCambio, r)
  })
  const conEncargos = async () => (await s.config.leer()).porEncargos.map((x) => x.ruta)
  let paraRepartir: (ruta: string) => Promise<ListaPorRepartir | null> = async () => null
  encargos =
    paralelo && s.copias
      ? new Encargos({
          paraRepartir: (ruta) => paraRepartir(ruta),
          datos: s.copias,
          proyectos: conEncargos,
          paralelo,
          ocupada: (carpeta) => conversaciones.ocupadaEn(normalize(carpeta)),
          chatDe: (carpeta) => conversaciones.idDe(normalize(carpeta)),
          // Como un paso del avance solo: con su modelo y sin contar como una conversación tuya.
          mandar: async (
            carpeta,
            texto,
            { nueva, titulo, frente, investiga, chat, encargo, entrePartes },
          ) => {
            const ruta = normalize(carpeta)
            if (!nueva && chat && conversaciones.idDe(ruta) !== chat) {
              await conversaciones.elegir(ruta, chat)
              if (conversaciones.idDe(ruta) !== chat) return 'sin-chat'
            }
            const delAvance = await modeloDelAvance()
            // Codex no tiene uno equivalente fijo: ahí investiga el mismo que trabaja (D-436).
            // Si la cuenta no ofrece Sonnet, tampoco: el chat diría un modelo que no es.
            const seOfrece =
              estadoMotor.tipo !== 'listo' ||
              modelosDelMotor(estadoMotor).some((x) => x.id === MODELO_INVESTIGACION)
            const modelo = investiga && !esDeCodex(delAvance) && seOfrece ? MODELO_INVESTIGACION : delAvance
            return conversaciones.seguir(ruta, nueva ? { nueva: true, texto } : { texto }, {
              motivo: 'avance',
              paso: titulo,
              frente,
              modelo,
              ia: esDeCodex(modelo) ? 'codex' : 'claude',
              ...(nueva ? { arranque: Date.now() } : {}),
              ...(encargo ? { encargo, entrePartes } : {}),
            })
          },
          detener: (carpeta) => conversaciones.detener(normalize(carpeta)),
          // El chat del proyecto sigue en su conversación y con su modelo, como si le escribieras tú (D-416).
          despertar: async (proyecto, texto) => {
            const ruta = normalize(proyecto)
            await sincronia.alDia(ruta)
            return conversaciones.seguir(ruta, { texto }, { despierta: true })
          },
          puedeDespertar: async (proyecto) => {
            const ruta = normalize(proyecto)
            const id = conversaciones.idDe(ruta)
            const c = await s.config.leer()
            const modelo =
              c.ajustesIa[ruta]?.modelo ?? ajustePreferido(c.iaPreferida, modelosSabidos(estadoMotor)).modelo
            return Date.now() >= sinUsoHasta[(id ? esDeCodex(id) : esDeCodex(modelo)) ? 'codex' : 'claude']
          },
          aLaVez: async () =>
            apagado.estaArmado || cerrado.estaArmado ? 0 : (await s.config.leer()).avanceSolo.aLaVez,
          porEntrar: () => entrada?.pausa === true || esperado?.cerrando === true,
          version: {
            pedir: () =>
              entrada
                ? entrada.pedir()
                : 'esta copia de Iridium no se reinicia sola, lo hace el usuario con Actualizar',
            soltar: () => entrada?.soltar() === true,
            frena: () => entrada?.frena ?? null,
            commit: () => s.versionNueva?.ultima()?.commit ?? '',
          },
          usoLibre: async () => {
            const ahora = Date.now()
            const ventanas = esDeCodex(await modeloDelAvance())
              ? ventanasCodex((await s.cuentaCodex?.().catch(() => null)) ?? undefined)
              : await (async () => {
                  const visto = uso.get()
                  const u = visto && ahora - visto.leido < USO_FRESCO_MS ? visto : await leerUsoDeNuevo()
                  return [u?.cincoHoras, u?.semana]
                })()
            const usados = ventanas.flatMap((v) =>
              v ? [v.libera !== null && v.libera <= ahora ? 0 : v.usado] : [],
            )
            return usados.length ? 100 - Math.max(...usados) : null
          },
          otrosTrabajando: (rutas) =>
            conversaciones.avanzando().filter((x) => !rutas.some((r) => mismaRuta(r, x.proyecto))).length,
          hayUso: async () =>
            Date.now() >= sinUsoHasta[esDeCodex(await modeloDelAvance()) ? 'codex' : 'claude'],
          sacandose: async (ruta) =>
            (await s.config.leer()).encargosEnEspera.some((x) => !x.prender && mismaRuta(x.ruta, ruta)),
          ocupadas: () =>
            [...hablando.keys()].map((ruta) => ({ proyecto: ruta, por: 'se está sincronizando con GitHub' })),
          alDia: (ruta) => sincronia.alDia(ruta),
          // Los tiempos para dar por colgado un programa, divididos por eso: 600 hace de 20 minutos, dos segundos.
          ...(process.env.IRIDIUM_COLGADO_RAPIDO
            ? { plazos: plazosRapidos(Number(process.env.IRIDIUM_COLGADO_RAPIDO)) }
            : {}),
          ...(process.env.IRIDIUM_TOPE_PAPELERA
            ? { topePapelera: Number(process.env.IRIDIUM_TOPE_PAPELERA) }
            : {}),
          armados: () => turno?.armados() ?? [],
          avisar: (titulo, texto) => {
            avisarEnWindows(titulo, texto, (t) => s.registro.escribir(t))
            // El celular pide sus avisos cuando algo cambia.
            celular?.avisar({ que: 'proyectos' })
          },
          alSoltar: (ruta) => {
            armados?.alTerminarTurno(ruta)
            subidas.reintentar(ruta)
            ideasPorGuardar?.reintentar(ruta)
            void s.config.leer().then((cf) => {
              if (!cf.sincroniaApagada.includes(ruta)) void sincronia.mirarYa(ruta)
            })
          },
          alCambiarProgramas: (p) => {
            enviar(CANALES.programasEncargosCambio, p)
            // Si lo último en terminar es un programa, ninguna conversación cambia: se mira acá (T-134, T-186).
            apagado.revisar()
            cerrado.revisar()
            avisarSiCambioLoQueTrabaja()
          },
          alCambiar: () => {
            void avisarEncargos().catch((e: unknown) => s.registro.escribir(`Encargos: ${motivo(e)}`))
            void turno?.mirar()
          },
          registrar: (t) => s.registro.escribir(t),
        })
      : null
  /** Lo que arma Iridium por fuera de los encargos: las apps de los proyectos, su propia versión y la que publica. */
  const loQueArma = (): Armado[] => {
    const suya = s.sinArmar?.ultimo()
    const publica = s.publicar?.armando ?? null
    return [
      ...(armados?.enMarcha() ?? []).map(({ ruta, desde }) => ({
        clave: ruta.toLowerCase(),
        que: 'Armar la app',
        de: basename(ruta),
        desde,
      })),
      ...(suya?.armando
        ? [
            {
              clave: 'iridium',
              que: 'Armar la versión nueva',
              de: 'Iridium',
              desde: suya.desde ?? Date.now(),
            },
          ]
        : []),
      ...(publica === null
        ? []
        : [
            {
              clave: 'publicar',
              que: 'Preparar la versión para tus otras PC',
              de: 'Iridium',
              desde: publica,
            },
          ]),
    ]
  }
  const conEncargosAndando = encargos
  if (conEncargosAndando && s.copias) {
    // Los tiempos de «Quiero probar», divididos por eso: 60 hace de 10 minutos, diez segundos. Solo pruebas.
    const rapido = Number(process.env.IRIDIUM_TURNO_RAPIDO) || 1
    turno = new TurnoDelUsuario({
      datos: s.copias,
      ...conEncargosAndando.datosDelTurno,
      lanzando: () => conEncargosAndando.lanzandoAlgo,
      armados: loQueArma,
      sinTocar: () => (s.segundosSinTocarLaPc?.() ?? 0) * 1000,
      ...(s.arrancoLaPc ? { arranco: s.arrancoLaPc } : {}),
      avisar: (titulo, texto, botones) =>
        avisarEnWindows(titulo, texto, (t) => s.registro.escribir(t), {
          botones,
          alTocar: () => {
            s.mostrarVentana?.()
            enviar(CANALES.turnoUsuarioAbrir, null)
          },
        }),
      alCambiar: (v) => enviar(CANALES.turnoUsuarioCambio, v),
      alPedir: () => conEncargosAndando.seguir(),
      alSoltar: () => {
        conEncargosAndando.seguir()
        void armados?.mirar()
        void entrada?.mirar()
        void avance.mirar()
      },
      registrar: (t) => s.registro.escribir(t),
      plazos: plazosDelTurnoRapidos(rapido),
      cadaMs: Math.max(500, 10_000 / rapido),
    })
    void turno.iniciar()
  }
  ipcMain.handle(CANALES.turnoUsuario, () => turno?.ver() ?? null)
  ipcMain.handle(CANALES.turnoUsuarioHacer, (_, que: unknown) =>
    turno?.[z.enum(COSAS_DEL_TURNO).parse(que)](),
  )
  void paraleloListo.then(async () => {
    await encargos?.iniciar()
    await contarVersionPedida()
  })
  /** El Director había pedido poner la versión nueva (T-441): al volver a abrir se le cuenta si entró. */
  const contarVersionPedida = async () => {
    const pedida = await encargos?.versionPedida()
    if (!pedida) return
    // La que no entró sigue ahí, lista; la vigía la ve en la primera mirada.
    await new Promise((r) => setTimeout(r, MIRAR_VERSION_MS))
    const queda = s.versionNueva?.ultima() ?? null
    if (queda && (queda.noEntro || queda.commit === pedida.commit))
      await encargos?.versionNoEntro(queda.noEntro?.motivo ?? 'Iridium se cerró antes de ponerla')
    else await encargos?.versionEntro()
  }
  ipcMain.handle(CANALES.programasEncargos, () => encargos?.programasEnMarcha() ?? [])
  ipcMain.handle(CANALES.encargosAhora, async (_, ruta: unknown) =>
    encargos ? encargos.verAhora(await proyecto(ruta)) : null,
  )
  ipcMain.handle(CANALES.resumenEncargos, () => encargos?.resumen() ?? [])
  ipcMain.handle(CANALES.frenarEncargos, async (_, ruta: unknown, frenar: unknown) => {
    const r = await proyecto(ruta)
    await (z.boolean().parse(frenar) ? encargos?.frenarTodo(r) : encargos?.reanudar(r))
  })
  ipcMain.handle(CANALES.moverEncargo, async (_, ruta: unknown, id: unknown, que: unknown) => {
    const r = await proyecto(ruta)
    const cual = z.string().max(40).parse(id)
    await (z.enum(['detener', 'seguir']).parse(que) === 'detener'
      ? encargos?.detenerUno(r, cual)
      : encargos?.queSiga(r, cual))
  })
  const unEncargo = z.string().max(40)
  const ordenDeCola = z.discriminatedUnion('que', [
    z.object({
      que: z.literal('mover'),
      id: unEncargo,
      donde: z.enum(['antes', 'despues']),
      de: unEncargo,
    }),
    z.object({ que: z.literal('empezar'), id: unEncargo, como: z.enum(['ya', 'cola']) }),
    z.object({ que: z.literal('soltar'), ids: z.array(unEncargo).max(200) }),
  ])
  ipcMain.handle(
    CANALES.conducirEncargos,
    async (_, ruta: unknown, orden: unknown) =>
      (await encargos?.conducir(await proyecto(ruta), ordenDeCola.parse(orden))) ?? null,
  )
  /** Prende o apaga Trabaja por encargos en un proyecto. El avance solo se apaga al prenderlo y vuelve como estaba. */
  const avisarPorEncargos = (cf: Config) => {
    const { porEncargos, encargosEnEspera } = preferenciasDe(cf)
    enviar(CANALES.porEncargosCambio, { porEncargos, encargosEnEspera })
  }
  /** Deja anotado que cambie de modo al terminar lo que está en marcha (D-415); `null`, que ya no espera. */
  const esperarPorEncargos = async (ruta: string, prender: boolean | null) => {
    const antes = (await s.config.leer()).encargosEnEspera
    if (prender === null && !antes.some((x) => x.ruta === ruta)) return
    const encargosEnEspera = [
      ...antes.filter((x) => x.ruta !== ruta),
      ...(prender === null ? [] : [{ ruta, prender }]),
    ]
    avisarPorEncargos(await s.config.guardar({ encargosEnEspera }))
    s.registro.escribir(
      `Encargos: ${basename(ruta)} ${prender === null ? 'ya no espera' : `espera para ${prender ? 'prenderse' : 'apagarse'}`}`,
    )
  }
  const ponerPorEncargos = async (
    ruta: string,
    prender: boolean,
  ): Promise<ResultadoAbrir | { tipo: 'espera'; motivo: string }> => {
    if (!encargos) return { tipo: 'error', mensaje: 'En paralelo no está disponible.' }
    await paraleloListo
    if ((await conEncargos()).includes(ruta) === prender) {
      await esperarPorEncargos(ruta, null)
      return { tipo: 'ok' }
    }
    const traba = await encargos.trabaParaPrender(ruta, prender)
    if (traba && !traba.esperar) return { tipo: 'error', mensaje: traba.motivo }
    if (traba) {
      if (!(await s.config.leer()).encargosEnEspera.some((x) => x.ruta === ruta && x.prender === prender))
        await esperarPorEncargos(ruta, prender)
      return { tipo: 'espera', motivo: traba.motivo }
    }
    const c = await s.config.leer()
    const antes = c.porEncargos.find((x) => x.ruta === ruta)
    const porEncargos = prender
      ? [...c.porEncargos, { ruta, avance: !apagadoElAvance(c.avanceApagado, ruta) }]
      : c.porEncargos.filter((x) => x.ruta !== ruta)
    const avanceApagado = conProyecto(c.avanceApagado, ruta, prender ? false : antes?.avance !== false)
    const encargosEnEspera = c.encargosEnEspera.filter((x) => x.ruta !== ruta)
    const cf = await s.config.guardar({ porEncargos, avanceApagado, encargosEnEspera })
    enviar(CANALES.avanceApagadoCambio, cf.avanceApagado)
    avisarPorEncargos(cf)
    celular?.avisar({ que: 'proyectos' })
    // Las herramientas que tiene una conversación se leen al abrirla: la del proyecto se vuelve a abrir.
    conversaciones.reabrir(ruta)
    s.registro.escribir(`Encargos: ${prender ? 'prendido' : 'apagado'} en ${basename(ruta)}`)
    return { tipo: 'ok' }
  }
  /** Los que esperaban para cambiar de modo: se prueba al terminar una IA y cada medio minuto. */
  let revisandoEspera = false
  const revisarEnEspera = async (): Promise<void> => {
    if (revisandoEspera || apagado.estaArmado || cerrado.estaArmado) return
    revisandoEspera = true
    try {
      for (const x of (await s.config.leer()).encargosEnEspera) {
        const r = await ponerPorEncargos(x.ruta, x.prender)
        // Ya no se puede (le sacaron el git): no queda esperando algo que no llega.
        if (r.tipo === 'error') {
          s.registro.escribir(`Encargos: ${basename(x.ruta)}: ${r.mensaje}`)
          await esperarPorEncargos(x.ruta, null)
        }
        // Cambió solo, quizás mucho después de pedirlo. Las pruebas corren con datos aparte: no le avisan al usuario.
        if (r.tipo === 'ok' && process.env.IRIDIUM_DATOS === undefined && Notification.isSupported())
          new Notification({
            title: `${basename(x.ruta)} ${x.prender ? 'ya' : 'ya no'} trabaja por encargos`,
            body: x.prender
              ? 'Pídele varias cosas a su IA en un solo mensaje: ella las reparte entre los frentes.'
              : 'Su avance solo quedó como estaba.',
          }).show()
      }
    } finally {
      revisandoEspera = false
    }
  }
  const mirarEnEspera = () =>
    void revisarEnEspera().catch((e: unknown) => s.registro.escribir(`Encargos: ${motivo(e)}`))
  setInterval(mirarEnEspera, 30_000).unref?.()
  ipcMain.handle(CANALES.ponerPorEncargos, async (_, ruta: unknown, prender: unknown) =>
    ponerPorEncargos(await proyecto(ruta), z.boolean().parse(prender)),
  )

  /** El mapa de un proyecto, para Frentes en la ventana y en el celular. */
  const leerMapa = async (r: string): Promise<MapaProyecto> => {
    const [d, preguntas, ficha] = await Promise.all([
      docs.de(r),
      leerPreguntasAbiertas(r),
      leerTextoMetadatos(r).catch(() => null),
    ])
    // El tipo de la ficha nombra el hito 9 (TP-H4); una ficha rota o sin tipo es una app.
    const lectura = ficha === null ? null : leerMetadatos(ficha)
    const m = mapaDe(d, preguntas, lectura?.tipo === 'ok' ? leerTipo(lectura.metadatos.otros.tipo) : 'app')
    return m.tipo === 'mapa' ? { ...m, frentes: await choquesQueFrenan(r, m.frentes) } : m
  }
  /** Los frentes como los dicen los documentos, sin mirar en el disco qué frena: alcanza para nombrarlos (R-232). */
  const frentesEscritos = async (ruta: string) => {
    const [d, preguntas] = await Promise.all([docs.de(ruta), leerPreguntasAbiertas(ruta)])
    const m = mapaDe(d, preguntas, 'app')
    return m.tipo === 'mapa' ? m.frentes : []
  }
  /** Los frentes del mapa, como los mira `puedeIrEnParalelo`: solo frena compartir lo que no se mezcla (D-415). */
  const frentesDelMapa = async (ruta: string) => choquesQueFrenan(ruta, await frentesEscritos(ruta))
  /** Las copias en paralelo de un proyecto, para la ventana y el celular. */
  const copiasDe = async (r: string) => {
    const v = paralelo ? await paralelo.vista(r) : []
    if (v.length === 0) return v
    // El nombre de cada frente, como lo dice la tabla de Módulos (el selector y Git lo muestran así), y si ya está
    // hecho (PA-9: su conversación ofrece Terminar en paralelo).
    const frentes = await frentesEscritos(r).catch(() => [])
    return v.map((c) => {
      const f = frentes.find((x) => x.clave === c.frente)
      return { ...c, nombre: f?.nombre ?? c.frente, hecho: f ? frenteHecho(f.pasos) : false }
    })
  }
  ipcMain.handle(CANALES.paralelo, async (_, ruta: unknown) => copiasDe(await proyecto(ruta)))
  const chatsTerminados = async (r: string) => {
    const t = paralelo ? await paralelo.ultimasTerminadas(r) : []
    if (t.length === 0) return []
    const frentes = await frentesEscritos(r).catch(() => [])
    return t.map((c) => ({ ...c, nombre: frentes.find((f) => f.clave === c.frente)?.nombre ?? c.frente }))
  }
  ipcMain.handle(CANALES.chatsTerminados, async (_, ruta: unknown) => chatsTerminados(await proyecto(ruta)))
  ipcMain.handle(CANALES.leerChatTerminado, async (_, ruta: unknown, carpeta: unknown) => {
    const r = await proyecto(ruta)
    const pedida = Ruta.parse(carpeta)
    const t = (await chatsTerminados(r)).find((c) => mismaRuta(c.carpeta, pedida))
    return t ? conversaciones.leerDeCopia(r, t) : null
  })
  ipcMain.handle(
    CANALES.paraleloEmpezar,
    async (_, ruta: unknown, frente: unknown): Promise<ResultadoParalelo> => {
      const r = await proyecto(ruta)
      if (!paralelo) return { tipo: 'error', mensaje: 'En paralelo no está disponible.' }
      try {
        await sincronia.alDia(r)
        const c = await paralelo.empezar(r, ClaveFrente.parse(frente), await frentesDelMapa(r))
        return { tipo: 'ok', carpeta: c.carpeta }
      } catch (e) {
        return { tipo: 'error', mensaje: motivo(e) }
      }
    },
  )
  ipcMain.handle(
    CANALES.paraleloTerminar,
    async (_, ruta: unknown, carpeta: unknown, descartar: unknown): Promise<ResultadoParalelo> => {
      const r = await proyecto(ruta)
      const c = paralelo?.deQuien(Ruta.parse(carpeta))
      if (!paralelo || !c || !mismaRuta(c.proyecto, r))
        return { tipo: 'error', mensaje: 'Esa copia no existe.' }
      try {
        await paralelo.terminar(c.carpeta, descartar === true)
        conversaciones.olvidar(normalize(c.carpeta))
        return { tipo: 'ok', carpeta: c.carpeta }
      } catch (e) {
        return {
          tipo: 'error',
          mensaje: motivo(e),
          ...(e instanceof PapeleraLlena ? { papeleraLlena: true as const } : {}),
        }
      }
    },
  )
  ipcMain.handle(CANALES.paraleloFalta, async (_, carpeta: unknown) =>
    paralelo ? paralelo.faltaParaTerminar(Ruta.parse(carpeta)) : 'En paralelo no está disponible.',
  )
  // La papelera de las copias (T-340): lo que git ignora y quedó al cerrarlas.
  ipcMain.handle(CANALES.paraleloPapelera, async (_, ruta: unknown) => {
    const r = await proyecto(ruta)
    const fichas = paralelo ? await paralelo.papelera(r) : []
    if (fichas.length === 0) return []
    const frentes = await frentesDelMapa(r).catch(() => [])
    return fichas.map(({ proyecto: _p, carpeta: _c, ...f }) => ({
      ...f,
      nombre: frentes.find((x) => x.clave === f.frente)?.nombre ?? f.frente,
    }))
  })
  ipcMain.handle(
    CANALES.paraleloAbrirPapelera,
    async (_, ruta: unknown, id: unknown): Promise<ResultadoAbrir> => {
      const r = await proyecto(ruta)
      if (!paralelo) return { tipo: 'error', mensaje: 'En paralelo no está disponible.' }
      const elegida = z.union([z.string(), z.null(), z.object({ entera: z.literal(true) })]).parse(id)
      // Solo se abre algo de su lista: el nombre que llega nunca arma una ruta.
      const carpeta =
        elegida === null
          ? paralelo.carpetaPapelera(r)
          : typeof elegida === 'object'
            ? paralelo.carpetaPapeleraEntera()
            : (await paralelo.papelera(r)).find((f) => f.id === elegida)?.carpeta
      if (!carpeta) return { tipo: 'error', mensaje: 'Eso ya no está en la papelera.' }
      if (process.env.IRIDIUM_VSCODE === 'falso') return { tipo: 'ok' }
      const error = await shell.openPath(carpeta)
      return error ? { tipo: 'error', mensaje: `Windows no la pudo abrir: ${error}` } : { tipo: 'ok' }
    },
  )

  /** El uso leído de nuevo, sin gastar (el arranque y el avance solo); null si no se pudo leer. */
  const leerUsoDeNuevo = async () => {
    const leido = await s.motor.uso().catch(() => null)
    if (!leido) return null
    uso.poner(leido)
    return uso.get()
  }

  /**
   * La lista para el avance solo y el arranque (T-254): la última leída, que la vigilancia del disco pone al día con
   * cada cambio. Releerla entera tardaba de 5 a 20 s, y el enjambre la pedía dos veces por cada paso que tomaba.
   */
  const listaDelAvance = async (): Promise<ListaProyectos> =>
    ultimaLista?.tipo === 'lista' && raizActual === (await raiz()) ? ultimaLista : listar()

  /** Los proyectos con respuestas del usuario sin procesar: los toman el arranque y el avance solo. */
  const candidatosListos = async () => {
    const lista = await listaDelAvance()
    if (lista.tipo !== 'lista') return []
    // Con la carpeta en manos de un frente (D-414), las respuestas esperan a que la suelte.
    const libres = lista.proyectos.filter((p) => !encargos?.tomada(p.ruta))
    return candidatosDe(libres, {
      enMarcha: () => conversaciones.enMarcha(),
      usadaAfuera: (ruta) => conversaciones.usadaAfuera(ruta),
      ...susRespuestas,
    })
  }
  const susRespuestas = {
    pendientes: async (ruta: string) => {
      const p = await pendientes.proyecto(ruta)
      return p.tipo === 'ok' ? p.pendientes : null
    },
    fechaRespuesta: (ruta: string, codigo: string) =>
      stat(join(ruta, 'docs', 'respuestas', `${codigo}.md`)).then(
        (e) => e.mtimeMs,
        () => null,
      ),
  }

  // El arranque del período de 5 horas (frente Arranque, D-149): espera el próximo momento y arranca como Nueva.
  const arranque = new Arranque({
    ajuste: async () => (await s.config.leer()).arranque,
    usoActual: () => uso.get(),
    leerUso: () => leerUsoDeNuevo(),
    candidatos: () => candidatosListos(),
    sesionLista: async () => {
      const e = await motorListo()
      return e.tipo === 'listo' || e.tipo === 'clave-api'
    },
    arrancar: async (ruta, marca) => {
      await sincronia.alDia(ruta)
      await conversaciones.seguir(ruta, { nueva: true }, { arranque: marca })
    },
    plan: () => planDelMotor(),
    planCodex: () => planDeCodex(estadoMotor.codex?.plan),
    archivo: s.arranques,
    segundosSinUsar: () => s.segundosSinUso(),
    registrar: (t) => s.registro.escribir(t),
    ...(s.arranqueEnSegundos !== undefined ? { primeroEnSegundos: s.arranqueEnSegundos } : {}),
    alCambio: () => avisarArranque(),
    conversacion: async (ruta, cuando) => {
      const r = await s.sesiones.deArranque(ruta, cuando)
      const preguntas = r?.preguntas ?? []
      let frenan = 0
      if (preguntas.length > 0) {
        const p = await pendientes.proyecto(ruta)
        if (p.tipo === 'ok')
          frenan = p.pendientes.filter((q) => q.frena && preguntas.includes(q.codigo)).length
      }
      return {
        estado: r?.ultimoEstado ?? null,
        preguntas,
        frenan,
        trabajando: conversaciones.trabajaArranque(ruta, cuando),
        guardada: r !== null,
      }
    },
    copiaSinJuntar: (carpeta) => !!paralelo?.deQuien(carpeta)?.choca,
    quieto: () => apagado.estaArmado || cerrado.estaArmado,
  })
  // Lo que cada proyecto que se puede tocar le da al avance solo: sus pasos `sola` y lo que tiene para revisar (D-193).
  const leerParaElAvance = async () => {
    const lista = await listaDelAvance()
    if (lista.tipo !== 'lista') return []
    const trabajando = new Set(conversaciones.enMarcha())
    type Leido = {
      pasos: ReturnType<typeof pasosSolos>
      revision: ReturnType<typeof revisionDe>
      alDia: AlDiaSolo | null
      /** No se leyó: su conversación se usó fuera de Iridium hace poco (la vista previa del enjambre lo dice). */
      afuera?: string
    }
    // Todos los proyectos a la vez (T-254): de a uno, mirar si se usó afuera (la lista de conversaciones, más de medio
    // segundo con Codex) y leer sus documentos sumaba segundos por proyecto.
    const leidos = await Promise.all(
      lista.proyectos.map(async (t): Promise<Leido | null> => {
        // Con tu chat trabajando, sus pasos se leen igual: el avance no toca la carpeta, pero el enjambre puede llevar
        // sus frentes a copias aparte (D-287).
        if (t.archivado || t.framework === null || t.framework === 'viejo') return null
        if (trabajando.has(t.ruta) && !enjambreActivo()) return null
        const proyecto = { ruta: t.ruta, nombre: t.nombre }
        try {
          if (await conversaciones.usadaAfuera(t.ruta))
            return {
              pasos: [],
              revision: { ...proyecto, ideas: [], pasos: [], nucleo: [], sinPasos: [], sinLugar: [] },
              alDia: null,
              afuera: t.nombre,
            }
          const [d, preguntas] = await Promise.all([docs.de(t.ruta), leerPreguntasAbiertas(t.ruta)])
          // Las novedades del framework sin aplicar, las mismas de la tarjeta (T-188).
          const novedades =
            t.framework && typeof t.framework === 'object' ? (t.framework.novedades ?? []) : []
          return {
            pasos: pasosSolos(d, preguntas, proyecto, t.tipo),
            revision: revisionDe(d, proyecto, preguntas, Date.now(), t.tipo),
            alDia: novedades.length > 0 ? { ...proyecto, novedades } : null,
          }
        } catch {
          // Un proyecto que no se puede leer no frena a los demás.
          return null
        }
      }),
    )
    return leidos.filter((l): l is Leido => l !== null)
  }
  // La fila pide los pasos, las revisiones y ponerse al día a la vez: una sola lectura de los proyectos para las tres.
  // Con el enjambre (o su vista previa) se leen más proyectos: una lectura de sin él no sirve.
  let lecturaAvance: { cuando: number; enjambre: boolean; r: ReturnType<typeof leerParaElAvance> } | null =
    null
  const paraElAvance = () => {
    const enjambre = enjambreActivo()
    if (!lecturaAvance || lecturaAvance.enjambre !== enjambre || Date.now() - lecturaAvance.cuando > 2000)
      lecturaAvance = { cuando: Date.now(), enjambre, r: leerParaElAvance() }
    return lecturaAvance.r
  }
  /**
   * El modelo elegido para el avance solo (T-177, D-252), si hoy se ofrece: uno que ya no está (Codex sin sesión, un
   * modelo retirado) cuenta como sin elegir, el de Claude de cada proyecto (como D-246). Mientras no se sabe, vale.
   */
  const modeloDelAvance = async (): Promise<string | null> => {
    const m = modeloElegidoDelAvance(await s.config.leer())
    if (m === null || estadoMotor.tipo === 'verificando') return m
    // Con Claude Code sin sesión, un modelo suyo guardado se deja: el avance dice que falta la sesión.
    if (estadoMotor.tipo !== 'listo' && !esDeCodex(m)) return m
    // Codex no contestó: el avance espera a que vuelva, no sigue con Claude (T-341).
    if (estadoMotor.codexFalla && esDeCodex(m)) return m
    return modelosDelMotor(estadoMotor).some((x) => x.id === m) ? m : null
  }
  // El avance solo (frente Frentes, D-178): con Iridium sin usar, toma de a un paso marcado `sola`.
  // Con una actualización en camino, no toma nada nuevo (T-178): lo que está en marcha termina, Actualizar solo reinicia
  // y el avance sigue con la versión nueva. Si Actualizar solo está apagado (las pruebas), no frena.
  const actualizarSoloPrendido = actualizarSolo(process.env.IRIDIUM_ACTUALIZAR_SOLO) !== null
  // La espera tiene un límite, que lleva el avance (T-358).
  const esperaActualizar = (): boolean =>
    actualizarSoloPrendido &&
    // Si ni así pudo entrar, Actualizar soltó el trabajo por un rato (T-430).
    !entrada?.suelta &&
    // Mientras el usuario prueba no se arma ni entra: esperarla dejaría quietas a las IA que solo escriben (T-472).
    !turno?.activo &&
    avanceEsperaActualizar({
      separada: entrada?.separada === true,
      sinArmar: s.sinArmar?.ultimo() ?? null,
      version: s.versionNueva?.ultima() ?? null,
    })
  const sinLosQueEsperan = async <T extends { ruta: string }>(cosas: T[]): Promise<T[]> => {
    const esperan = (await s.config.leer()).encargosEnEspera
    return esperan.length ? cosas.filter((x) => !esperan.some((e) => mismaRuta(e.ruta, x.ruta))) : cosas
  }
  const avance = new AvanceSolo({
    // «Trabaja con: el preferido» (T-229) es el modelo de la IA preferida en Ajustes › IA.
    ajuste: async () => {
      const c = await s.config.leer()
      return { ...c.avanceSolo, modelo: modeloElegidoDelAvance(c) }
    },
    // Un proyecto que trabaja por encargos no lo toma el avance solo, diga lo que diga su interruptor (D-414).
    apagados: async () => {
      const c = await s.config.leer()
      return c.porEncargos.reduce((a, x) => conProyecto(a, x.ruta, false), c.avanceApagado)
    },
    usoActual: () => uso.get(),
    leerUso: () => leerUsoDeNuevo(),
    // Uno que espera para trabajar por encargos no toma nada nuevo (D-415): encadenando pasos no quedaría quieto nunca.
    // Las copias que faltan juntar sí se terminan.
    bandeja: async () => sinLosQueEsperan(await candidatosListos()),
    pasos: async () => sinLosQueEsperan((await paraElAvance()).flatMap((p) => p.pasos)),
    revisiones: async () => sinLosQueEsperan((await paraElAvance()).map((p) => p.revision)),
    alDia: async () => sinLosQueEsperan((await paraElAvance()).flatMap((p) => (p.alDia ? [p.alDia] : []))),
    afuera: async () => (await paraElAvance()).flatMap((p) => (p.afuera ? [p.afuera] : [])),
    enMarcha: () => conversaciones.enMarcha(),
    // Las copias de los encargos y el chat de un proyecto que trabaja así no cuentan como una IA del usuario (T-358).
    porEncargos: async () => {
      const { porEncargos } = await s.config.leer()
      return (lugar: string) => {
        const copia = paralelo?.deQuien(lugar)
        const suyo = copia?.proyecto ?? lugar
        return copia?.encargo !== undefined || porEncargos.some((e) => mismaRuta(e.ruta, suyo))
      }
    },
    // Las copias de En paralelo (D-254 › 10): el proyecto con la IA de una copia trabajando no se toma, ni los frentes
    // con copia o que chocan con una.
    ...(paralelo ? { paralelo: () => paralelo.fueraDelAvance(frentesDelMapa) } : {}),
    // Frentes en paralelo (D-274): un paso de otro frente del mismo proyecto, en una copia que se cierra sola.
    ...(paralelo
      ? {
          copias: {
            frentes: frentesDelMapa,
            pueden: async (ruta: string) => {
              const puede = await paralelo.puede(ruta, await frentesDelMapa(ruta))
              return new Set([...puede].filter(([, p]) => p.tipo === 'puede').map(([f]) => f))
            },
            motivos: async (ruta: string) => {
              const puede = await paralelo.puede(ruta, await frentesDelMapa(ruta))
              return new Map(
                [...puede].flatMap(([f, p]) => (p.tipo === 'no' ? [[f, p.motivo] as const] : [])),
              )
            },
            abrir: async (ruta: string, frente: string) => {
              await sincronia.alDia(ruta)
              return (await paralelo.abrirParaElAvance(ruta, frente, await frentesDelMapa(ruta))).carpeta
            },
            cerrar: async (carpeta: string) => void (await paralelo.cerrarDelAvance(carpeta)),
          },
        }
      : {}),
    ...(s.usadoEnIridium ? { usadoEnIridium: s.usadoEnIridium } : {}),
    sesionLista: async () => {
      const e = await motorListo()
      return e.tipo === 'listo' || e.tipo === 'clave-api'
    },
    plan: () => planDelMotor(),
    planCodex: () => planDeCodex(estadoMotor.codex?.plan),
    // Con qué IA (OA-I2, D-252): la del modelo elegido para el avance, igual en todos los proyectos.
    iaDelProyecto: async () => (esDeCodex(await modeloDelAvance()) ? 'codex' : 'claude'),
    ...(s.cuentaCodex
      ? { usoCodex: async () => (await s.cuentaCodex?.().catch(() => null))?.uso ?? null }
      : {}),
    arrancar: async (ruta, marca, texto, paso, ia, frente) => {
      // Una copia recién abierta sale de la base al día: no hace falta ponerse al día (D-274 › 4).
      if (!paralelo?.deQuien(ruta)) await sincronia.alDia(ruta)
      await conversaciones.seguir(
        ruta,
        { nueva: true, ...(texto ? { texto } : {}) },
        { arranque: marca, motivo: 'avance', paso, frente, ia, modelo: await modeloDelAvance() },
      )
    },
    archivo: s.arranques,
    segundosSinUsar: () => s.segundosSinUso(),
    registrar: (t) => s.registro.escribir(t),
    ...(s.avanceSinUsarS !== undefined ? { sinUsarS: s.avanceSinUsarS } : {}),
    alCambio: () => avisarArranque(),
    quieto: () => apagado.estaArmado || cerrado.estaArmado,
    // El enjambre no la espera (se lanzó a mano); el avance de siempre, sí (T-178). Cumplido su plazo, los dos (T-430).
    esperaActualizar,
    porEntrar: () => entrada?.pausa === true || esperado?.cerrando === true,
    alEnjambre: (e) => enviar(CANALES.enjambreCambio, e),
    detener: async (lugar) => conversaciones.detener(await conversacionDe(lugar)),
  })
  enjambreActivo = () => avance.enjambreActivo
  // La lista de lo que se podría repartir en un proyecto por encargos (PA-I21): solo se lee, no se lanza nada.
  paraRepartir = async (ruta) => {
    const lista = await listaDelAvance()
    const t = lista.tipo === 'lista' ? lista.proyectos.find((x) => mismaRuta(x.ruta, ruta)) : undefined
    if (!t || t.archivado || t.framework === null || t.framework === 'viejo') return null
    const [documentos, preguntas, afuera, comentariosAbiertos, config, respuestas] = await Promise.all([
      docs.de(t.ruta),
      leerPreguntasAbiertas(t.ruta),
      conversaciones.usadaAfuera(t.ruta),
      comentarios.losAbiertos(t.ruta),
      s.config.leer(),
      // Con su chat respondiendo también: es él quien pide la lista.
      candidatosDe([t], { enMarcha: () => [], usadaAfuera: async () => false, ...susRespuestas }),
    ])
    const proyecto = { ruta: t.ruta, nombre: t.nombre }
    const novedades = typeof t.framework === 'object' ? (t.framework.novedades ?? []) : []
    return avance.paraRepartir(
      leerParaRepartir({
        proyecto,
        tipo: t.tipo,
        documentos,
        preguntas,
        respuestas: respuestas[0] ?? null,
        comentarios: comentariosAbiertos,
        alDia: novedades.length > 0 ? { ...proyecto, novedades } : null,
        // Al prender los encargos, el avance solo se apaga y se guarda cómo estaba: vale eso, que es lo que eligió.
        apagados: conProyecto(
          config.avanceApagado,
          t.ruta,
          config.porEncargos.find((x) => mismaRuta(x.ruta, t.ruta))?.avance ?? true,
        ),
        afuera,
      }),
    )
  }
  // El enjambre (T-197, D-284): **Enjambre** en Proyectos lo lanza y lo termina, con un cartel que confirma (Q-419).
  ipcMain.handle(CANALES.enjambre, () => avance.estadoEnjambre())
  ipcMain.handle(CANALES.enjambreVista, () => avance.vista())
  ipcMain.handle(CANALES.avanceDisponible, () => avance.disponibles())
  ipcMain.handle(CANALES.enjambrePoner, (_, activo: unknown, cortar: unknown) => {
    if (typeof activo !== 'boolean') throw new Error('ponerEnjambre: activo no es sí o no')
    return avance.enjambre(activo, cortar === true)
  })

  /** El arranque, con cómo va el avance solo (T-358). */
  const estadoArranque = async () => ({ ...(await arranque.estado()), avance: avance.estado() })
  /** Lo que muestra el arranque cambió: se manda a la ventana (una vez aunque lo pidan varios juntos). */
  let avisandoArranque = false
  const avisarArranque = (): void => {
    if (avisandoArranque) return
    avisandoArranque = true
    setTimeout(() => {
      avisandoArranque = false
      void estadoArranque().then(
        (e) => enviar(CANALES.arranqueCambio, e),
        () => {},
      )
      // El celular abierto vuelve a pedir los proyectos: cambió lo que avanza solo.
      celular?.avisar({ que: 'proyectos' })
    }, 50)
  }
  ipcMain.handle(CANALES.arranque, () => estadoArranque())
  ipcMain.handle(CANALES.arranqueVisto, (_, hasta: unknown) => {
    if (typeof hasta !== 'number' || !Number.isFinite(hasta))
      throw new Error('arranqueVisto: hasta no es un número')
    return arranque.visto(hasta)
  })

  ipcMain.handle(CANALES.novedades, () => s.novedades?.leer() ?? null)
  ipcMain.handle(CANALES.novedadesVistas, () => s.novedades?.vistas())
  ipcMain.handle(CANALES.informe, async (_, ruta: unknown) => informes.vista(await proyecto(ruta)))
  ipcMain.handle(CANALES.leerInforme, async (_, ruta: unknown, n: unknown) =>
    informes.leer(await proyecto(ruta), z.number().int().parse(n)),
  )
  // Hasta dónde se miró Novedades en cada proyecto (T-214).
  ipcMain.handle(CANALES.novedadesProyectos, async () => (await novedadesProyectos?.leer()) ?? {})
  ipcMain.handle(CANALES.novedadesProyectoVistas, async (_, dato: unknown, hasta: unknown) => {
    if (typeof hasta !== 'number' || !Number.isFinite(hasta)) return
    await novedadesProyectos?.vistas(await proyecto(dato), hasta)
  })

  // La primera lista de cada arranque queda en el registro con lo que tardó (T-187).
  let primeraLista = true
  ipcMain.handle(CANALES.listarProyectos, async () => {
    if (!primeraLista) return listar()
    primeraLista = false
    const desde = Date.now()
    const l = await listar()
    s.registro.escribir(
      `Arranque: la lista de proyectos, a los ${process.uptime().toFixed(1)} s (leerla tardó ${((Date.now() - desde) / 1000).toFixed(1)} s)`,
    )
    return l
  })
  // La lista del último uso (T-196): la ventana la muestra mientras lee la de verdad.
  ipcMain.handle(CANALES.listaRecordada, async () => (await s.listaRecordada?.leer(await raiz())) ?? null)

  ipcMain.handle(CANALES.elegirCarpeta, async () => {
    const v = s.ventana()
    const opciones = { title: 'Elegir la carpeta de proyectos', defaultPath: await raiz() }
    const r = await (v ? dialog.showOpenDialog(v, { ...opciones, properties: ['openDirectory'] }) : null)
    const elegida = r && !r.canceled ? r.filePaths[0] : undefined
    if (!elegida) return null
    // El `.iridium` de la carpeta anterior queda como «de antes»: en la nueva, Mover lo trae (D-087).
    const vieja = await carpetaIridium()
    if (normalize(elegida) !== (await raiz()) && (await existeCarpeta(vieja)))
      await s.config.guardar({ raiz: elegida, carpetaIridium: vieja })
    else await s.config.guardar({ raiz: elegida })
    return listar()
  })

  ipcMain.handle(
    CANALES.leerPreferencias,
    async (): Promise<Preferencias> => preferenciasDe(await s.config.leer()),
  )

  /** Los estilos de respuesta de Claude Code (AJ-3): se piden una vez y quedan hasta cerrar; si fallan, se reintenta. */
  let estilos: Promise<EstilosRespuesta> | null = null
  const estilosDeRespuesta = (): Promise<EstilosRespuesta> => {
    if (!estilos) {
      const pedido = s.motor.estilos().catch(() => null)
      estilos = pedido
      void pedido.then((e) => {
        if (e === null && estilos === pedido) estilos = null
      })
    }
    return estilos
  }
  ipcMain.handle(CANALES.estilos, () => estilosDeRespuesta())
  // La imagen de perfil de la IA (T-72): Windows la elige, se achica como una miniatura y se guarda en la configuración.
  ipcMain.handle(CANALES.elegirImagenIa, async (): Promise<Preferencias | null> => {
    const v = s.ventana()
    const opciones = {
      title: 'Elegir la imagen de la IA',
      filters: [{ name: 'Imágenes', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }],
    }
    const elegido = await (v ? dialog.showOpenDialog(v, { ...opciones, properties: ['openFile'] }) : null)
    const archivo = elegido && !elegido.canceled ? elegido.filePaths[0] : undefined
    if (!archivo) return null
    const imagen = await s.fotos.miniatura(archivo)
    if (!imagen || imagen.length > LARGO_IMAGEN_IA)
      throw new Error('Esa imagen no se pudo leer o es muy grande')
    return preferenciasDe(await s.config.guardar({ imagenIa: imagen }))
  })

  ipcMain.handle(CANALES.guardarPreferencias, async (_, cambio: unknown): Promise<Preferencias> => {
    const valido = CambioPreferencias.parse(cambio)
    // El tono solo puede ser uno de los estilos que dio Claude Code (modulos/apariencia/diseno-tecnico.md › Seguridad).
    if (valido.tono && !(await estilosDeRespuesta())?.some((e) => e.id === valido.tono))
      throw new Error('Ese estilo no está en Claude Code')
    const limpio = Object.fromEntries(Object.entries(valido).filter(([, v]) => v !== undefined))
    const previa = await s.config.leer()
    const antes = previa.ajustesIa
    const tonoAntes = previa.tono
    const despues = preferenciasDe(await s.config.guardar(limpio))
    if (valido.abierto !== undefined) s.proyectoAbierto?.(despues.abierto)
    if (despues.tono !== tonoAntes) conversaciones.ponerTono(despues.tono || null)
    if (valido.arranque) void arranque.recalcular().then(avisarArranque)
    if (valido.actualizacionApagada) void armados?.mirar()
    // El celular abierto muestra si el avance solo está prendido (T-320).
    if (valido.avanceApagado || valido.avanceSolo) celular?.avisar({ que: 'proyectos' })
    // Al prender la sincronización sola de un proyecto, se sincroniza ya.
    for (const ruta of valido.sincroniaApagada ? previa.sincroniaApagada : [])
      if (!despues.sincroniaApagada.includes(ruta)) void sincronia.mirarYa(ruta)
    // El modelo o el esfuerzo de un proyecto con la sesión abierta valen desde su próximo mensaje (C-58).
    if (valido.ajustesIa)
      for (const [ruta, a] of Object.entries(valido.ajustesIa))
        if (antes[ruta]?.modelo !== a.modelo || antes[ruta]?.esfuerzo !== a.esfuerzo)
          conversaciones.ajustar(ruta, a)
    return despues
  })

  ipcMain.handle(CANALES.leerEscritos, async () => Object.fromEntries(await s.escritos.todos()))
  ipcMain.handle(CANALES.guardarEscrito, (_, ruta: unknown, escrito: unknown) =>
    guardando(async () => s.escritos.guardar(await proyecto(ruta), EscritoConAdjuntos.parse(escrito))),
  )

  // Los adjuntos del chat (frente Paridad, PA-I2): el selector de Windows, la foto pegada, la miniatura y la foto
  // grande (la ventana no lee el disco) y abrir el archivo de una ficha.
  ipcMain.handle(CANALES.elegirAdjuntos, async (): Promise<string[]> => {
    const v = s.ventana()
    const opciones = { title: 'Agregar archivos o fotos' }
    const r = await (v
      ? dialog.showOpenDialog(v, { ...opciones, properties: ['openFile', 'multiSelections'] })
      : null)
    return r && !r.canceled ? r.filePaths.slice(0, MAX_ADJUNTOS) : []
  })
  ipcMain.handle(CANALES.guardarPegada, async (_, bytes: unknown) => {
    if (!(bytes instanceof Uint8Array) || bytes.byteLength > MAX_PEGADA)
      throw new Error('guardarPegada: no es una imagen o pesa más de 20 MB')
    return s.fotos.guardarPegada(bytes)
  })
  ipcMain.handle(CANALES.miniatura, (_, ruta: unknown) => s.fotos.miniatura(RutaAbsoluta.parse(ruta)))
  ipcMain.handle(CANALES.fotoGrande, (_, ruta: unknown) => s.fotos.grande(RutaAbsoluta.parse(ruta)))
  ipcMain.handle(
    CANALES.abrirAdjunto,
    async (_, ruta: unknown, archivo: unknown): Promise<ResultadoAdjunto> => {
      const r = await proyecto(ruta)
      const a = RutaAbsoluta.parse(archivo)
      if (!(await existe(a))) return { tipo: 'no-esta' }
      const dentro = relative(r, a)
      if (dentro && !dentro.startsWith('..') && !isAbsolute(dentro))
        return { tipo: 'en-proyecto', archivo: dentro.replace(/\\/g, '/') }
      if (process.env.IRIDIUM_VSCODE === 'falso') return { tipo: 'ok' }
      // Un clic en una ficha nunca ejecuta un programa: se muestra en su carpeta (`diseno-tecnico.md` › Seguridad).
      if (SE_EJECUTA.test(a)) {
        shell.showItemInFolder(a)
        return { tipo: 'ok' }
      }
      const error = await shell.openPath(a)
      return error ? { tipo: 'error', mensaje: `Windows no lo pudo abrir: ${error}` } : { tipo: 'ok' }
    },
  )

  ipcMain.handle(CANALES.estadoMotor, () => estadoMotor)
  // CO-I1: el login abre el navegador; al terminar se vuelve a verificar y el marco y los avisos se enteran solos.
  ipcMain.handle(CANALES.iniciarSesion, async () => {
    s.registro.escribir('Claude Code: iniciar sesión')
    await s.motor.iniciarSesion()
    return verificarMotor()
  })
  // OA-I3: iniciar sesión en Codex con ChatGPT; al terminar se vuelve a verificar, como con Claude.
  ipcMain.handle(CANALES.iniciarSesionCodex, async () => {
    s.registro.escribir('Codex: iniciar sesión con ChatGPT')
    const ok = await (s.iniciarSesionCodex?.() ?? Promise.resolve(false)).catch((e) => {
      s.registro.escribir(`Codex: no se pudo iniciar sesión (${e instanceof Error ? e.message : e})`)
      return false
    })
    if (!ok) s.registro.escribir('Codex: quedó sin sesión')
    return verificarMotor()
  })
  ipcMain.handle(CANALES.reintentarCodex, async () => {
    await refrescarCodex()
    return estadoMotor
  })
  ipcMain.handle(CANALES.uso, () => uso.get())
  ipcMain.handle(CANALES.cerrarIgual, async () => {
    s.registro.escribir(`Cerrar igual: se frenan ${conversaciones.enMarcha().length} sesiones`)
    encargos?.cerrando()
    await conversaciones.detenerTodo()
    s.cerrarVentana()
  })

  ipcMain.handle(CANALES.cancelarCierre, () => s.cancelarCierre())
  ipcMain.handle(CANALES.zoom, (_, paso: unknown) => {
    if (paso === 1 || paso === -1 || paso === 0) s.zoom?.(paso)
  })
  ipcMain.handle(CANALES.versionNueva, () => s.versionNueva?.ultima() ?? null)
  ipcMain.handle(CANALES.reiniciarAhora, () => {
    s.registro.escribir('Actualizar: reinicia con la versión lista')
    // Se vuelve a decidir: lo que se elija en el cartel, si sale, reemplaza a la espera de antes.
    esperado?.dejar()
    s.reiniciarAhora()
  })
  s.versionNueva?.vigilar((v) => {
    if (v) s.registro.escribir(`Versión nueva lista: ${v.commit} del ${v.fecha}`)
    enviar(CANALES.versionNuevaCambio, v)
  })
  /** Lo que se cortaría al reiniciar ahora, con el nombre que ve el usuario (T-430). */
  const faltanParaEntrar = (): FaltaParaEntrar[] => {
    const nombreDe = (ruta: string) => {
      const p =
        ultimaLista?.tipo === 'lista' ? ultimaLista.proyectos.find((x) => mismaRuta(x.ruta, ruta)) : null
      return p?.nombre ?? basename(ruta)
    }
    const fichas = conversaciones.fichas()
    const rutas = conversaciones.enMarcha()
    const deIa = rutas.map((ruta): FaltaParaEntrar => {
      const c = paralelo?.deQuien(ruta)
      const f = fichas.find((x) => mismaRuta(x.ruta, ruta))
      return {
        que: f && f.estado !== 'trabajando' && f.fondo?.length ? 'fondo' : 'ia',
        nombre: c ? `${nombreDe(c.proyecto)} (${c.frente})` : nombreDe(ruta),
      }
    })
    const aMitad = new Set([...(encargos?.aMitad() ?? []), ...(paralelo?.aMitad() ?? [])].map(nombreDe))
    return [
      ...deIa,
      ...(s.consolas?.lista() ?? []).flatMap((c): FaltaParaEntrar[] =>
        c.estado === 'corriendo' ? [{ que: 'consola', nombre: c.nombre }] : [],
      ),
      ...[...aMitad].map((nombre): FaltaParaEntrar => ({ que: 'carpeta', nombre })),
      ...[...hablando.keys()].map((r): FaltaParaEntrar => ({ que: 'github', nombre: nombreDe(r) })),
      // Un armado que ya había empezado cambia la que está lista: se lo espera.
      ...(s.sinArmar?.ultimo().armando ? [{ que: 'armado', nombre: 'la versión que sigue' } as const] : []),
    ]
  }
  esperado = new ReinicioEsperado({
    hayVersion: () => !!s.versionNueva?.ultima(),
    faltan: faltanParaEntrar,
    quietos: async () => encargos?.quietos(ESPERA_A_MITAD_MS),
    reiniciar: async () => {
      const salio = await s.reiniciarEsperado()
      if (salio) encargos?.cerrando()
      return salio
    },
    alCambiar: (e) => enviar(CANALES.esperaReinicioCambio, e),
    alSoltar: () => {
      encargos?.seguir()
      void avance.mirar()
    },
    registrar: (t) => s.registro.escribir(t),
  })
  ipcMain.handle(CANALES.esperarReinicio, () => esperado?.esperar())
  ipcMain.handle(CANALES.esperaReinicio, () => esperado?.ver() ?? null)
  const solo = actualizarSolo(process.env.IRIDIUM_ACTUALIZAR_SOLO)
  void (async () => {
    const { versionNueva, reiniciarSolo } = s
    if (!solo || !versionNueva || !reiniciarSolo) return
    const { reinicioSolo } = await s.config.leer()
    entrada = new EntradaVersion({
      solo,
      sinArmar: () => s.sinArmar?.ultimo() ?? null,
      version: () => versionNueva.ultima(),
      faltan: faltanParaEntrar,
      iaIridiumOcupada: () => {
        const codigo = s.sinArmar?.ultimo().carpeta
        return codigo !== undefined && conversaciones.enMarcha().some((r) => mismaRuta(r, codigo))
      },
      segundosSinUso: () => s.segundosSinUso(),
      ultimoReinicio: reinicioSolo?.cuando ?? null,
      armar: async () => s.sinArmar?.armar(),
      quietos: async () => encargos?.quietos(ESPERA_A_MITAD_MS),
      reiniciar: async () => {
        const salio = await reiniciarSolo(avance.estadoEnjambre().activo)
        if (salio) encargos?.cerrando()
        return salio
      },
      alCambiar: (v) => {
        enviar(CANALES.entradaCambio, v)
        // «Ahora» dice que detiene la cola y qué le falta (E-213).
        void avisarEncargos().catch((e: unknown) => s.registro.escribir(`Encargos: ${motivo(e)}`))
      },
      alSoltar: () => {
        encargos?.seguir()
        void avance.mirar()
      },
      alNoEntrar: (m) => void encargos?.versionNoEntro(m),
      registrar: (t) => s.registro.escribir(t),
      usuarioPrueba: () => turno?.activo === true,
    })
    entrada.iniciar()
    // El enjambre que estaba lanzado cuando se reinició solo sigue, una vez que se sabe si la IA tiene sesión.
    if (!reinicioSolo?.enjambre) return
    await s.config.guardar({ reinicioSolo: { ...reinicioSolo, enjambre: false } })
    await motorProbado
    await avance.enjambre(true)
  })().catch((e: unknown) => s.registro.escribir(`Actualizar solo: ${motivo(e)}`))
  ipcMain.handle(CANALES.entrada, () => entrada?.ver() ?? null)
  ipcMain.handle(CANALES.entradaVisto, () => entrada?.visto())
  ipcMain.handle(CANALES.noSalio, () => s.publicar?.ultima() ?? null)
  ipcMain.handle(CANALES.noSalioVisto, async (_, version: unknown) => {
    if (typeof version === 'string') await s.publicar?.visto(version)
  })
  s.publicar?.vigilar((v) => {
    if (v) s.registro.escribir(`Publicar: avisa que ${v.version} no salió (${v.motivo})`)
    enviar(CANALES.noSalioCambio, v)
  })
  ipcMain.handle(CANALES.sinArmar, () => s.sinArmar?.ultimo() ?? null)
  ipcMain.handle(CANALES.armar, async () => {
    if (!s.sinArmar) return { tipo: 'error', mensaje: 'En desarrollo no hay app de uso diario para armar.' }
    s.registro.escribir('Actualizar: arma')
    return s.sinArmar.armar()
  })
  ipcMain.handle(CANALES.actualizarSolo, () => solo)
  ipcMain.handle(CANALES.segundosSinUso, () => s.segundosSinUso())
  ipcMain.handle(CANALES.cancelarArmado, async () => {
    s.registro.escribir('Actualizar: Cancelar')
    await s.sinArmar?.cancelar()
  })
  // Una IA por vez usa la PC (T-166): de quién es cada copia (para nombrarla) y cada cambio a la ventana.
  s.turnoPc?.conectar({
    deCopia: (carpeta) => {
      const c = paralelo?.deQuien(carpeta)
      return c ? { proyecto: c.proyecto, frente: basename(c.frente) } : null
    },
    alCambiar: (e) => enviar(CANALES.turnoPcCambio, e),
  })
  ipcMain.handle(CANALES.turnoPc, () => s.turnoPc?.estado() ?? TURNO_PC_LIBRE)
  ipcMain.handle(CANALES.verConsolaArmado, async () => {
    if (!s.sinArmar) return { tipo: 'error', mensaje: 'No hay armado.' }
    const error = await shell.openPath(s.sinArmar.consola())
    return error ? { tipo: 'error', mensaje: `Windows no lo pudo abrir: ${error}` } : { tipo: 'ok' }
  })
  s.sinArmar?.vigilar((a) => {
    if (a.pendiente)
      s.registro.escribir(
        `Sin armar: ${a.pendiente.commit}${a.armando ? ' (armando)' : ''}${a.fallo ? ` (falló: ${a.fallo.motivo})` : ''}`,
      )
    enviar(CANALES.sinArmarCambio, a)
  })

  ipcMain.handle(CANALES.abrirConversacion, async (_, ruta: unknown) =>
    conversaciones.abrir(await conversacionDe(ruta)),
  )
  ipcMain.handle(CANALES.anteriores, async (_, ruta: unknown, tengo: unknown) =>
    conversaciones.anteriores(await conversacionDe(ruta), Tengo.parse(tengo)),
  )
  /** Detener, desde la ventana o el celular: Iridium no despierta a esa IA hasta que le escribas (D-416). */
  async function detenerElUsuario(ruta: string): Promise<void> {
    await encargos?.detuvoAlChat(ruta).catch((e: unknown) => s.registro.escribir(`Encargos: ${motivo(e)}`))
    await conversaciones.detener(ruta)
  }
  /** Un mensaje o Continuar en la conversación de un proyecto o de una copia, desde la ventana o el celular. */
  const seguirConversacion = async (carpeta: string, pedido: PedidoSeguir): Promise<void> => {
    const copia = paralelo?.deQuien(carpeta)
    // La ventana ya esperó con `ponerseAlDia`; esto cubre lo que llegue sin pasar por ahí (enseguida si ya se miró).
    // Una copia, en cambio, trae lo del proyecto antes de cada turno (D-254 › 5) y Continuar sigue su frente.
    if (copia) await paralelo?.antesDeTurno(carpeta)
    else await sincronia.alDia(carpeta)
    // Si le escribe a la conversación de una copia del avance, la copia pasa a ser suya y no se cierra sola (D-274 › 6).
    if (copia?.porAvance) await paralelo?.delUsuario(carpeta)
    const texto =
      copia && !pedido.texto?.trim() && !pedido.adjuntos?.length ? paralelo?.mensajeContinuar(carpeta) : null
    const mandar = () =>
      conversaciones.seguir(carpeta, {
        ...(texto ? { texto } : pedido.texto !== undefined ? { texto: pedido.texto } : {}),
        ...(pedido.nueva !== undefined ? { nueva: pedido.nueva } : {}),
        ...(pedido.adjuntos?.length ? { adjuntos: pedido.adjuntos } : {}),
      })
    // En la copia de un encargo, tu mensaje es parte de ese encargo: lo retoma o abre otro si ya había terminado.
    if (copia?.encargo && encargos) await encargos.escribio(copia.carpeta, pedido.texto?.trim() ?? '', mandar)
    else {
      // Es para la cuenta de cuándo despertarla: si no se puede anotar, tu mensaje sale igual.
      if (!copia)
        await encargos
          ?.escribioAlChat(carpeta)
          .catch((e: unknown) => s.registro.escribir(`Encargos: ${motivo(e)}`))
      await mandar()
    }
  }
  ipcMain.handle(CANALES.seguir, async (_, ruta: unknown, pedido: unknown) => {
    const valido = Pedido.parse(pedido)
    await seguirConversacion(await conversacionDe(ruta, true), {
      ...(valido.texto !== undefined ? { texto: valido.texto } : {}),
      ...(valido.nueva !== undefined ? { nueva: valido.nueva } : {}),
      ...(valido.adjuntos?.length ? { adjuntos: valido.adjuntos } : {}),
    })
  })
  ipcMain.handle(CANALES.detener, async (_, ruta: unknown) => detenerElUsuario(await conversacionDe(ruta)))
  ipcMain.handle(CANALES.capacidades, () => s.motor.capacidades())
  ipcMain.handle(CANALES.comandos, async (_, ruta: unknown) => comandos.de(await conversacionDe(ruta)))
  ipcMain.handle(CANALES.capacidadesSesion, () => (capacidades.disponible() ? capacidades.vista() : null))
  ipcMain.handle(CANALES.capacidadesGuardadas, () => capacidades.guardada())
  ipcMain.handle(CANALES.conectar, (_, nombre: unknown) =>
    capacidades.disponible() ? capacidades.conectar(NombreConector.parse(nombre)) : null,
  )
  ipcMain.handle(CANALES.navegadoresConClaude, () =>
    s.carpetaLocal ? navegadoresConClaude(s.carpetaLocal).catch(() => []) : [],
  )
  ipcMain.handle(CANALES.pcInstalada, () => capacidades.pcInstalada())
  ipcMain.handle(CANALES.instalarPc, () => capacidades.instalarPc())
  ipcMain.handle(CANALES.cerrarFicha, async (_, ruta: unknown) =>
    conversaciones.cerrarFicha(await conversacionDe(ruta)),
  )
  ipcMain.handle(CANALES.pendientes, async (_, ruta: unknown) => pendientes.proyecto(await proyecto(ruta)))
  ipcMain.handle(CANALES.responder, async (_, ruta: unknown, pedido: unknown) => {
    const carpeta = await proyecto(ruta)
    const r = await pendientes.responder(carpeta, PedidoResponder.parse(pedido))
    if (r.tipo === 'guardado') subidas.anotar(carpeta, r.pendiente.codigo)
    void demo.revisar(carpeta).catch(() => {})
    return r
  })
  ipcMain.handle(
    CANALES.pegarImagenRespuesta,
    async (_, ruta: unknown, codigo: unknown, mime: unknown, datos: unknown) =>
      pendientes.pegarImagen(
        await proyecto(ruta),
        Codigo.parse(codigo),
        Mime.parse(mime),
        ImagenBase64.parse(datos),
      ),
  )
  ipcMain.handle(
    CANALES.aMedias,
    async (_, ruta: unknown, codigo: unknown, borrador: unknown, huella: unknown, corrige: unknown) =>
      guardando(async () =>
        pendientes.aMedias(
          await proyecto(ruta),
          Codigo.parse(codigo),
          EsquemaBorrador.parse(borrador),
          z.string().max(64).parse(huella),
          z.boolean().parse(corrige),
        ),
      ),
  )
  ipcMain.handle(CANALES.documento, async (_, ruta: unknown, documento: unknown) =>
    pendientes.documento(await proyecto(ruta), Documento.parse(documento)),
  )
  ipcMain.handle(CANALES.documentos, async (_, ruta: unknown) =>
    ordenDeDocumentos((await docs.de(await proyecto(ruta))).rutas()),
  )
  ipcMain.handle(CANALES.mapa, async (_, ruta: unknown) => {
    const r = await proyecto(ruta)
    try {
      const m = await leerMapa(r)
      // Si cada frente puede trabajar en paralelo (PA-6, D-254 › 8).
      if (m.tipo === 'mapa' && paralelo) {
        const puede = await paralelo.puede(r, m.frentes)
        for (const f of m.frentes) f.paralelo = puede.get(f.clave) ?? null
      }
      return m
    } catch (e) {
      return { tipo: 'error', mensaje: `No se pudieron leer los documentos: ${motivo(e)}` }
    }
  })
  ipcMain.handle(CANALES.carpeta, async (_, ruta: unknown, carpeta: unknown) =>
    leerCarpeta(await proyecto(ruta), RutaArchivo.parse(carpeta)),
  )
  ipcMain.handle(CANALES.listaArchivos, async (_, ruta: unknown) => listarArchivos(await proyecto(ruta)))
  ipcMain.handle(CANALES.archivo, async (_, ruta: unknown, archivo: unknown) =>
    leerArchivo(await proyecto(ruta), RutaArchivo.parse(archivo)),
  )
  ipcMain.handle(CANALES.conversacionesAnteriores, async (_, ruta: unknown) => {
    const r = await conversacionDe(ruta)
    return conversaciones.lista(r, !!paralelo?.deQuien(r))
  })
  ipcMain.handle(CANALES.scripts, async (_, ruta: unknown) => {
    const d = await docs.de(await proyecto(ruta))
    return { existe: d.existe('docs/scripts.md'), scripts: d.scripts() }
  })
  /** Un comando del proyecto corre en la consola de abajo (T-116); sin la pieza, en una ventana aparte. */
  const enConsola = (carpeta: string): EnConsola | undefined => {
    const c = s.consolas
    return c?.disponible() ? { proyecto: carpeta, abrir: (p) => c.abrir(p) } : undefined
  }
  ipcMain.handle(CANALES.correrScript, async (_, ruta: unknown, id: unknown) => {
    const carpeta = await proyecto(ruta)
    const d = await docs.de(carpeta)
    const r = await ejecutarPlan(
      await d.prepararScript(IdScript.parse(id)),
      (r) => shell.openPath(r),
      abrirEnNavegador,
      enConsola(carpeta),
    )
    if (r.tipo === 'ok') void turno?.abrio()
    return r
  })
  // Los plugins del proyecto (frente Plugins, PG-I1): la ventana nombra la carpeta y el botón; lo demás se busca de nuevo.
  ipcMain.handle(CANALES.plugins, async (_, ruta: unknown) =>
    plugins ? plugins.lista(await proyecto(ruta)) : [],
  )
  ipcMain.handle(CANALES.prenderPlugin, async (_, ruta: unknown, carpeta: unknown, huella: unknown) => {
    if (!plugins) return { tipo: 'no-esta' }
    return plugins.prender(await proyecto(ruta), CarpetaPlugin.parse(carpeta), HuellaPlugin.parse(huella))
  })
  ipcMain.handle(CANALES.apagarPlugin, async (_, ruta: unknown, carpeta: unknown) =>
    plugins?.apagar(await proyecto(ruta), CarpetaPlugin.parse(carpeta)),
  )
  ipcMain.handle(CANALES.botonPlugin, async (_, ruta: unknown, carpeta: unknown, id: unknown) => {
    if (!plugins) return { tipo: 'error', mensaje: 'Los plugins no están disponibles.' }
    const r = await proyecto(ruta)
    const c = CarpetaPlugin.parse(carpeta)
    const boton = IdScript.parse(id)
    const plan = await plugins.boton(r, c, boton)
    if (plan.tipo !== 'error') s.registro.escribir(`Plugins: ${plan.nombre} en ${basename(r)}`)
    // Un comando en la consola de adentro: al terminar, su resultado despierta al plugin (diseño técnico › Un botón › 4).
    const consolas = s.consolas
    if (plan.tipo === 'terminal' && consolas?.disponible()) {
      try {
        const v = consolas.abrir({ nombre: plan.nombre, proyecto: r, cwd: plan.cwd, comando: plan.comando })
        void consolas.esperar(v.id).then((codigo) => {
          const salida = ultimasLineas(consolas.guardado(v.id)?.texto ?? '', LINEAS_BOTON)
          return plugins.alTerminarBoton(r, c, { id: boton, ok: codigo === 0, codigo, salida })
        })
        return { tipo: 'ok', mensaje: 'Corriendo en la consola de abajo.' }
      } catch (e) {
        return { tipo: 'error', mensaje: `No se pudo abrir la consola: ${motivo(e)}` }
      }
    }
    return ejecutarPlan(plan, (x) => shell.openPath(x), abrirEnNavegador, enConsola(r))
  })
  // El panel de un plugin con código (PG-I2): lo último que mostró, si se ve, sus acciones y Reintentar.
  ipcMain.handle(CANALES.panelPlugin, async (_, ruta: unknown, carpeta: unknown) => {
    if (!plugins) return null
    return plugins.panel(await proyecto(ruta), CarpetaPlugin.parse(carpeta))
  })
  // De a uno y en orden: si uno se adelantara a otro, un plugin a la vista quedaría como oculto (T-356).
  let seVe: Promise<void> = Promise.resolve()
  const enOrden = (ruta: unknown, f: (r: string) => void) => {
    seVe = seVe
      .then(() => proyecto(ruta))
      .then(f)
      .catch(() => {})
  }
  ipcMain.on(CANALES.panelPluginVisible, (_, ruta: unknown, carpeta: unknown, visible: unknown) => {
    if (!plugins || typeof visible !== 'boolean') return
    enOrden(ruta, (r) => plugins.panelVisible(r, CarpetaPlugin.parse(carpeta), visible))
  })
  ipcMain.on(CANALES.pluginALaVista, (_, ruta: unknown, carpeta: unknown, aLaVista: unknown) => {
    if (!plugins || typeof aLaVista !== 'boolean') return
    enOrden(ruta, (r) => plugins.aLaVista(r, CarpetaPlugin.parse(carpeta), aLaVista))
  })
  ipcMain.handle(
    CANALES.accionPlugin,
    async (_, ruta: unknown, carpeta: unknown, accion: unknown, fila: unknown) => {
      if (!plugins) return { tipo: 'error', mensaje: 'Los plugins no están disponibles.' }
      const r = await plugins.accion(
        await proyecto(ruta),
        CarpetaPlugin.parse(carpeta),
        IdPieza.parse(accion),
        IdPieza.parse(fila),
      )
      return r.tipo === 'ok' ? { tipo: 'ok', mensaje: 'Hecho.' } : r
    },
  )
  // La vista propia (D-268): la partición y la dirección de su `webview`, si el plugin está prendido y la tiene.
  ipcMain.handle(CANALES.vistaPlugin, async (_, ruta: unknown, carpeta: unknown) => {
    if (!plugins || !vistasPlugins) return null
    const p = await plugins.paraVista(await proyecto(ruta), CarpetaPlugin.parse(carpeta))
    return p ? vistasPlugins.preparar(p) : null
  })
  // Comentar (D-387): en su vista propia, el selector de esa página; en un panel de piezas, que dibuja Iridium, el F8 de
  // siempre de la ventana.
  ipcMain.on(CANALES.comentarPlugin, (_, ruta: unknown, carpeta: unknown) => {
    void proyecto(ruta)
      .then((r) => {
        if (comentarPlugins?.alternar(r, CarpetaPlugin.parse(carpeta))) return
        const wc = s.ventana()?.webContents
        if (!wc || wc.isDestroyed()) return
        wc.focus()
        wc.sendInputEvent({ type: 'keyDown', keyCode: 'F8' })
        wc.sendInputEvent({ type: 'keyUp', keyCode: 'F8' })
      })
      .catch(() => {})
  })
  ipcMain.on(CANALES.respuestaConfirmarPlugin, (_, id: unknown, si: unknown) => {
    if (typeof id !== 'number') return
    confirmaciones.get(id)?.(si === true)
    confirmaciones.delete(id)
  })
  ipcMain.handle(CANALES.verEnPlugin, async (_, ruta: unknown, carpeta: unknown, que: unknown) => {
    if (!plugins) return 'apagado'
    // Después de lo que la ventana ya avisó: si se adelantara al `mostrar` de su sección, este taparía lo pedido.
    await seVe
    return plugins.ver(await proyecto(ruta), CarpetaPlugin.parse(carpeta), QueVer.parse(que))
  })
  ipcMain.handle(CANALES.reintentarPlugin, async (_, ruta: unknown, carpeta: unknown) =>
    plugins?.reintentar(await proyecto(ruta), CarpetaPlugin.parse(carpeta)),
  )
  ipcMain.handle(CANALES.abrirCarpetaPlugin, async (_, ruta: unknown, carpeta: unknown) => {
    const r = await proyecto(ruta)
    if (process.env.IRIDIUM_VSCODE === 'falso') return
    await shell.openPath(join(r, '.iridium', 'plugins', CarpetaPlugin.parse(carpeta)))
  })
  ipcMain.handle(CANALES.consolas, () => s.consolas?.lista() ?? [])
  ipcMain.handle(
    CANALES.guardadoConsola,
    (_, id: unknown) => s.consolas?.guardado(IdConsola.parse(id)) ?? null,
  )
  ipcMain.handle(CANALES.escribirConsola, (_, id: unknown, datos: unknown) =>
    s.consolas?.escribir(IdConsola.parse(id), EscritoConsola.parse(datos)),
  )
  ipcMain.handle(CANALES.tamanoConsola, (_, id: unknown, columnas: unknown, filas: unknown) =>
    s.consolas?.tamano(IdConsola.parse(id), MedidaConsola.parse(columnas), MedidaConsola.parse(filas)),
  )
  ipcMain.handle(CANALES.detenerConsola, (_, id: unknown) => s.consolas?.detener(IdConsola.parse(id)))
  ipcMain.handle(CANALES.cerrarConsola, (_, id: unknown) => s.consolas?.cerrar(IdConsola.parse(id)))
  ipcMain.handle(CANALES.limpiarConsola, (_, id: unknown) => s.consolas?.limpiar(IdConsola.parse(id)))
  // Ejecutar Alfa y Armar ahora (frente Abrir, AB-1, AB-2): lo marcado en `docs/scripts.md`, buscado de nuevo.
  /** Ejecutar Alfa (AB-1): lo que abre el proyecto; si es un programa que no existe, `sin-armar` (AB-2). */
  const ejecutar = async (carpeta: string): Promise<ResultadoEjecutar> => {
    const plan = await (await docs.de(carpeta)).prepararEjecutar()
    if (plan.tipo === 'sin-armar') return plan
    const r = await ejecutarPlan(plan, (r) => shell.openPath(r), abrirEnNavegador, enConsola(carpeta))
    if (r.tipo === 'ok') void turno?.abrio()
    return r
  }
  /** Al terminar de armarse, la abre (AB-2): con la versión nueva o, si falló, con la anterior que haya. */
  const abriendo = new Set<string>()
  const abrirAlTerminar = (carpeta: string, fin: Promise<unknown>): void => {
    // Ejecutar dos veces mientras se arma la abre una sola (paso 8).
    if (abriendo.has(carpeta)) return
    abriendo.add(carpeta)
    void fin
      .then(() => ejecutar(carpeta))
      .catch(() => {})
      .finally(() => abriendo.delete(carpeta))
  }
  ipcMain.handle(CANALES.ejecutarProyecto, async (_, ruta: unknown): Promise<ResultadoEjecutar> => {
    const carpeta = await proyecto(ruta)
    // Se está armando (AB-2, AB-3): espera y la abre al terminar.
    if (armados?.armando(carpeta)) {
      abrirAlTerminar(carpeta, armados.esperar(carpeta))
      return { tipo: 'esperando' }
    }
    return ejecutar(carpeta)
  })
  // Armar ahora (AB-2): escondido, como la actualización automática, y la abre al terminar. Sin el vigía, o si el
  // proyecto no se arma solo, el script de armar a la vista, como Scripts.
  ipcMain.handle(CANALES.armarProyecto, async (_, ruta: unknown): Promise<ResultadoScript> => {
    const carpeta = await proyecto(ruta)
    if (armados && (await planDe(carpeta))) {
      abrirAlTerminar(carpeta, armados.armarYa(carpeta))
      return { tipo: 'ok', mensaje: 'Armando.' }
    }
    return ejecutarPlan(
      await (await docs.de(carpeta)).prepararArmar(),
      (r) => shell.openPath(r),
      undefined,
      enConsola(carpeta),
    )
  })
  ipcMain.handle(CANALES.actualizaciones, () => armados?.ultimos() ?? {})
  ipcMain.handle(CANALES.actualizarAhora, async (_, ruta: unknown) => {
    const carpeta = await proyecto(ruta)
    if (!armados || !(await planDe(carpeta))) return 'falla'
    return armados.armarYa(carpeta)
  })
  // Ver la consola del armado (AB-4, R-190): en la consola de abajo, con lo que va armando hasta que termina; si la
  // consola de adentro no cargó, el log con Windows. Una que ya lo está siguiendo no se repite: se
  // vuelve a mostrar.
  ipcMain.handle(CANALES.consolaArmado, async (_, ruta: unknown, alArmar: unknown) => {
    if (!s.armados) return
    const r = await proyecto(ruta)
    // Recién pedido (Ejecutar o Armar ahora): el armado empieza en la próxima vuelta; hasta entonces el log es el de
    // la vez anterior. Si no empieza en 20 s, nada.
    if (alArmar === true) {
      const desde = Date.now()
      const fin = join(carpetaDeArmado(s.armados.carpetaDatos, r), FIN_ARMADO)
      // Uno muy corto puede terminar entre dos miradas: su marca de fin, nueva, también vale.
      const empezo = async () => armados?.armando(r) || ((await fechaDe(fin)) ?? 0) >= desde - 1000
      while (!(await empezo())) {
        if (Date.now() > desde + 20_000) return
        await new Promise((listo) => setTimeout(listo, 250))
      }
    }
    const carpeta = carpetaDeArmado(s.armados.carpetaDatos, r)
    const consolas = s.consolas
    if (consolas?.disponible()) {
      const nombre = `Armado de ${basename(r)}`
      const ya = consolas
        .lista()
        .find((c) => c.estado === 'corriendo' && c.nombre === nombre && c.proyecto === r)
      if (ya) return consolas.mostrar(ya.id)
      const armando = armados?.armando(r) ?? false
      const comando = await comandoSeguirArmado(carpeta, armando)
      if (comando) {
        const v = consolas.abrir({ nombre, proyecto: r, cwd: carpeta, comando })
        // Si el armado se corta sin dejar su marca, la consola no se queda esperando para siempre.
        if (armando && armados)
          void armados.esperar(r).then(() =>
            setTimeout(() => {
              if (consolas.lista().some((c) => c.id === v.id && c.estado === 'corriendo'))
                consolas.detener(v.id)
            }, 5000),
          )
        return
      }
    }
    await shell.openPath(join(carpeta, LOG_ARMADO))
  })
  ipcMain.handle(CANALES.comentarios, async (_, ruta: unknown) => comentarios.listar(await proyecto(ruta)))
  ipcMain.handle(CANALES.capturaComentario, async (_, ruta: unknown, codigo: unknown) =>
    comentarios.captura(await proyecto(ruta), CodigoComentario.parse(codigo)),
  )
  ipcMain.handle(CANALES.enviarComentario, async (_, ruta: unknown, codigo: unknown) =>
    comentarios.enviar(await proyecto(ruta), CodigoComentario.parse(codigo)),
  )
  ipcMain.handle(CANALES.reabrirComentario, async (_, ruta: unknown, codigo: unknown, nota: unknown) =>
    comentarios.reabrir(await proyecto(ruta), CodigoComentario.parse(codigo), NotaReabrir.parse(nota)),
  )
  ipcMain.handle(CANALES.corregirComentario, async (_, ruta: unknown, codigo: unknown, texto: unknown) =>
    comentarios.corregir(await proyecto(ruta), CodigoComentario.parse(codigo), TextoComentario.parse(texto)),
  )
  ipcMain.handle(CANALES.eliminarComentario, async (_, ruta: unknown, codigo: unknown) =>
    comentarios.eliminar(await proyecto(ruta), CodigoComentario.parse(codigo)),
  )
  // Lo de git de un proyecto se pide en cada cambio de sus documentos (la barra y la sección Git): mientras corre una
  // lectura, el que pide de nuevo recibe la que viene, no una más en paralelo (T-184).
  const gitSinApilar = new Map<string, () => Promise<GitProyecto>>()
  ipcMain.handle(CANALES.git, async (_, ruta: unknown) => {
    const carpeta = await proyecto(ruta)
    let leer = gitSinApilar.get(carpeta)
    if (!leer) {
      leer = sinApilar(() => leerGit(carpeta))
      gitSinApilar.set(carpeta, leer)
    }
    const g = await leer()
    return g.tipo === 'ok' && g.remoto.tipo === 'remoto'
      ? { ...g, remoto: { ...g.remoto, sincronia: sincronia.de(carpeta) } }
      : g
  })
  ipcMain.handle(CANALES.commit, async (_, ruta: unknown, hash: unknown) =>
    leerCommit(await proyecto(ruta), HashCommit.parse(hash)),
  )
  ipcMain.handle(CANALES.diferencia, async (_, ruta: unknown, commit: unknown, archivo: unknown) =>
    leerDiferencia(await proyecto(ruta), CommitPedido.parse(commit), RutaArchivo.parse(archivo)),
  )
  // Lo único que cambia el repositorio desde Iridium (D-081): crearlo y publicarlo en GitHub.
  const github = process.env.IRIDIUM_GITHUB === 'falso' ? githubFalso() : githubReal()
  ipcMain.handle(CANALES.inicializarGit, async (_, ruta: unknown) => inicializarRepo(await proyecto(ruta)))
  ipcMain.handle(CANALES.cuentaGithub, () => github.cuenta())
  ipcMain.handle(CANALES.sincronias, () => sincronia.todos())
  ipcMain.handle(CANALES.publicarGithub, async (_, ruta: unknown, pedido: unknown) =>
    publicarRepo(await proyecto(ruta), PedidoPublicar.parse(pedido), github),
  )
  // Commit y subir, y Sincronizar (D-159): no mientras la IA trabaja en el proyecto (guardaría su trabajo a medias).
  const ocupadaLaIa = {
    tipo: 'error',
    mensaje: 'La IA está trabajando en este proyecto: espera a que termine.',
  } as const
  const anotarSincronia = (carpeta: string, r: ResultadoGit) => {
    if (r.tipo === 'ok')
      sincronia.anotar(carpeta, { cuando: Date.now(), resultado: 'al-dia', bajados: 0, motivo: null })
    armados?.alTerminarTurno(carpeta)
    return r
  }
  ipcMain.handle(CANALES.guardarGit, async (_, ruta: unknown, mensaje: unknown, subir: unknown) => {
    const carpeta = await proyecto(ruta)
    if (iaEnMarcha(carpeta)) return ocupadaLaIa
    await sincronia.alDia(carpeta)
    const sube = z.boolean().parse(subir)
    const guardar = () => guardarYSubir(carpeta, MensajeCommit.parse(mensaje), sube)
    return sube ? anotarSincronia(carpeta, await conRemoto(carpeta, guardar)) : enSuFila(carpeta, guardar)
  })
  ipcMain.handle(CANALES.sincronizarGit, async (_, ruta: unknown) => {
    const carpeta = await proyecto(ruta)
    if (iaEnMarcha(carpeta)) return ocupadaLaIa
    return anotarSincronia(carpeta, await conRemoto(carpeta, () => sincronizar(carpeta)))
  })
  ipcMain.handle(CANALES.quedarmeConElRemoto, async (_, ruta: unknown) => {
    const carpeta = await proyecto(ruta)
    if (iaEnMarcha(carpeta)) return ocupadaLaIa
    return anotarSincronia(carpeta, await conRemoto(carpeta, () => quedarmeConElRemoto(carpeta)))
  })
  // Elegir archivo por archivo (T-174): mirar qué choca (trae lo de la nube) y juntar con lo elegido.
  ipcMain.handle(CANALES.choquesGit, async (_, ruta: unknown) => {
    const carpeta = await proyecto(ruta)
    return conRemoto(carpeta, () => choquesConLaNube(carpeta))
  })
  ipcMain.handle(CANALES.juntarEligiendo, async (_, ruta: unknown, elecciones: unknown) => {
    const carpeta = await proyecto(ruta)
    if (iaEnMarcha(carpeta)) return ocupadaLaIa
    const e = z.record(Ruta, z.enum(['mio', 'nube'])).parse(elecciones)
    return anotarSincronia(carpeta, await conRemoto(carpeta, () => juntarEligiendo(carpeta, e)))
  })
  ipcMain.handle(CANALES.descartarArchivo, async (_, ruta: unknown, archivo: unknown) => {
    const carpeta = await proyecto(ruta)
    if (iaEnMarcha(carpeta)) return ocupadaLaIa
    return descartarArchivo(carpeta, Ruta.parse(archivo))
  })
  ipcMain.handle(CANALES.recuperarGuardado, async (_, ruta: unknown, hash: unknown) => {
    const carpeta = await proyecto(ruta)
    if (iaEnMarcha(carpeta)) return ocupadaLaIa
    return recuperarGuardado(carpeta, z.string().max(64).parse(hash))
  })
  ipcMain.handle(CANALES.borrarGuardado, async (_, ruta: unknown, hash: unknown) => {
    const carpeta = await proyecto(ruta)
    if (iaEnMarcha(carpeta)) return ocupadaLaIa
    return borrarGuardado(carpeta, z.string().max(64).parse(hash))
  })
  ipcMain.handle(CANALES.revisarRemoto, async (_, ruta: unknown) => sincronia.revisar(await proyecto(ruta)))
  ipcMain.handle(CANALES.ponerseAlDia, async (_, ruta: unknown) => {
    const carpeta = await proyecto(ruta)
    const desde = Date.now()
    const r = await sincronia.alDia(carpeta)
    // R-132: una espera larga antes de mandarle algo a la IA queda en el registro, para saber si fue GitHub.
    const ms = Date.now() - desde
    if (ms > 2000)
      s.registro.escribir(`Mandar: ${carpeta} esperó ${(ms / 1000).toFixed(1)} s a ponerse al día`)
    return r
  })
  ipcMain.handle(CANALES.elegirConversacion, async (_, ruta: unknown, id: unknown) =>
    conversaciones.elegir(await conversacionDe(ruta), IdConversacion.parse(id)),
  )
  ipcMain.handle(CANALES.recordarModelo, async (_, ruta: unknown, id: unknown, ajuste: unknown) =>
    conversaciones.recordar(
      await conversacionDe(ruta),
      IdConversacion.parse(id),
      AjusteIaValido.strict().parse(ajuste),
    ),
  )
  const ModeloValido = AjusteIaValido.shape.modelo
  ipcMain.handle(CANALES.memoria, async (_, ruta: unknown, id: unknown, modelo: unknown) =>
    conversaciones.memoria(await conversacionDe(ruta), IdConversacion.parse(id), ModeloValido.parse(modelo)),
  )
  ipcMain.handle(
    CANALES.ponerMemoria,
    async (_, ruta: unknown, id: unknown, modelo: unknown, completa: unknown) =>
      conversaciones.ponerMemoria(
        await conversacionDe(ruta),
        IdConversacion.parse(id),
        ModeloValido.parse(modelo),
        z.boolean().parse(completa),
      ),
  )
  ipcMain.handle(CANALES.leerConversacion, async (_, ruta: unknown, id: unknown) =>
    conversaciones.leer(await conversacionDe(ruta), IdConversacion.parse(id)),
  )

  // Skills (modulos/skills/): se lee todo cada vez (unas 35 carpetas). Abrir carpeta y Actualizar al framework solo aceptan
  // lo que salió de la última lectura (diseno-tecnico.md › Seguridad).
  let carpetasSkills = new Set<string>()
  const leerSkills = async () => {
    await listar()
    const r = await leerSeccionSkills(s.carpetaClaude, enDisco.rutas.skills)
    carpetasSkills = new Set(r.skills.map((x) => x.id))
    return r
  }
  const conFramework = async () => {
    const lista = await listar()
    return proyectosConFramework(lista.tipo === 'lista' ? lista.proyectos : [])
  }
  ipcMain.handle(CANALES.skills, () => leerSkills())
  // El tema propio (T-75, D-134): la carpeta Tema de Iridium; al leerlo por primera vez, su guía se pone al día con los
  // tokens de esta versión. Hacerlo crea la carpeta si falta, lo prende y la ventana abre su conversación.
  let guiaAlDia = false
  ipcMain.handle(CANALES.tema, async () => {
    const carpeta = await rutaTema()
    if (carpeta && !guiaAlDia) {
      guiaAlDia = true
      await ponerGuia(carpeta, tokensCss, app.getVersion()).catch((e: unknown) =>
        s.registro.escribir(`Tema: no se pudo poner la guía al día — ${motivo(e)}`),
      )
    }
    return leerEstadoTema(carpeta, tokensCss)
  })
  ipcMain.handle(CANALES.hacerTema, async () => {
    const carpeta = await prepararTema(await carpetaIridium(), tokensCss, app.getVersion())
    guiaAlDia = true
    await listar()
    void avisarTema()
    return carpeta
  })
  // Las mascotas (frente Mascotas, D-352): la lista para Ajustes y el protocolo que las sirve como imagen, con los
  // colores del tema actual (los tokens de Iridium, el acento y, si está prendido, el tema propio).
  // Al leerlas, la guía de cada propia se pone al día con esta versión (como la del tema).
  ipcMain.handle(CANALES.mascotas, async () => {
    const iridium = await carpetaIridium()
    for (const c of await carpetasDeMascotas(iridium))
      await ponerGuiaMascota(c, app.getVersion()).catch((e) =>
        s.registro.escribir(`Mascotas: no se pudo poner la guía al día — ${motivo(e)}`),
      )
    return listaMascotas(iridium)
  })
  // Crear la mía (MS-9): la carpeta con su guía; la ventana abre su conversación.
  ipcMain.handle(CANALES.crearMascota, async () => {
    const carpeta = await crearMascota(await carpetaIridium(), app.getVersion())
    await listar()
    return carpeta
  })
  // Borrar (MS-5): la carpeta a la papelera y sus conversaciones olvidadas; si era la elegida, vuelve a Ninguna.
  ipcMain.handle(CANALES.borrarMascota, async (_, dato: unknown) => {
    const id = z
      .string()
      .regex(/^Mascota \d{1,4}$/)
      .parse(dato)
    const iridium = await carpetaIridium()
    const carpeta = join(iridium, CARPETA_MASCOTAS, id)
    if (!(await existeCarpeta(carpeta))) throw new Error('Esa mascota ya no está')
    // Su sesión se cierra (si la IA está trabajando ahí, no se borra).
    if (!conversaciones.olvidar(carpeta)) throw new Error('La IA está trabajando en esa mascota')
    await aLaPapelera(carpeta)
    await s.sesiones.olvidarRuta(carpeta)
    const c = await s.config.leer()
    if (c.mascota?.de === 'propia' && c.mascota.id === id) await s.config.guardar({ mascota: null })
    await listarYAvisar()
    return listaMascotas(iridium)
  })
  const tokensDeIridium = cssDelTema(leerTokens(tokensCss).tokens, [])
  protocol.handle(ESQUEMA_MASCOTA, (pedido) =>
    responderMascota(
      pedido.url,
      async () => {
        const c = await s.config.leer()
        const tema = c.temaPropio ? await leerEstadoTema(await rutaTema(), tokensCss) : null
        return temaParaMascota(tokensDeIridium, c.acento, tema)
      },
      carpetaIridium,
    ),
  )
  ipcMain.handle(CANALES.framework, () => conFramework())
  const carpetaDeSkill = (id: unknown): string => {
    const carpeta = Ruta.parse(id)
    if (!carpetasSkills.has(carpeta)) throw new Error('Esa carpeta no es de una skill de la lista')
    return carpeta
  }
  ipcMain.handle(CANALES.abrirCarpetaSkill, async (_, id: unknown) => {
    const error = await shell.openPath(carpetaDeSkill(id))
    if (error) throw new Error(error)
  })
  // Los archivos de una skill, con el árbol y el visor de Archivos (Q-95): solo lectura y sin salir de su carpeta.
  ipcMain.handle(CANALES.carpetaSkill, async (_, id: unknown, carpeta: unknown) =>
    leerCarpeta(carpetaDeSkill(id), RutaArchivo.parse(carpeta)),
  )
  ipcMain.handle(CANALES.archivoSkill, async (_, id: unknown, archivo: unknown) => {
    const r = await leerArchivo(carpetaDeSkill(id), RutaArchivo.parse(archivo))
    // «Ver en Docs» es de los documentos de un proyecto: acá no va.
    return r.tipo === 'texto' ? { ...r, documento: false } : r
  })
  // La biblioteca (PL-I4, D-236). Abrir una entrada o su carpeta acepta solo lo de la última lectura.
  let entradasBiblioteca = new Set<string>()
  ipcMain.handle(CANALES.biblioteca, async () => {
    const donde = await carpetaBiblioteca()
    const r = await leerBibliotecaVista(donde, (await paraCambios(donde)) ?? undefined)
    entradasBiblioteca = new Set(r.tipo === 'ok' ? r.entradas.map((e) => e.ruta) : [])
    return r
  })
  const entradaDeLaLista = (ruta: unknown): string => {
    const r = z.string().parse(ruta)
    if (!entradasBiblioteca.has(r)) throw new Error('Esa entrada no es de la biblioteca')
    return r
  }
  ipcMain.handle(CANALES.entradaBiblioteca, async (_, ruta: unknown) =>
    abrirEntradaBiblioteca(await carpetaBiblioteca(), entradaDeLaLista(ruta)),
  )
  // Lo que cambió y las versiones (PL-I29, D-447): lo que hace el usuario pasa por el único que escribe.
  let delFramework: Promise<ReadonlySet<string>> | null = null
  const paraCambios = async (carpeta: string): Promise<ParaCambios | null> => {
    if (s.biblioteca.fija || carpeta === s.biblioteca.semilla) return null
    delFramework ??= entradasDelFramework(dirname(dirname(s.plantillas)))
    return { escritor: biblioteca, carpeta, fijas: await delFramework }
  }
  const cambiosDeLaBiblioteca = async (): Promise<ParaCambios> => {
    const p = await paraCambios(await carpetaBiblioteca())
    if (!p) throw new Error('La carpeta Biblioteca todavía no está lista')
    return p
  }
  const RutaEntrada = z.string().refine((r) => r.endsWith('.md') && rutaDeBiblioteca(r))
  const Ultimo = z.string().nullable()
  ipcMain.handle(CANALES.versionesBiblioteca, async (_, ruta: unknown) =>
    leerVersiones(await cambiosDeLaBiblioteca(), RutaEntrada.parse(ruta)),
  )
  ipcMain.handle(CANALES.queCambioBiblioteca, async (_, id: unknown) =>
    leerQueCambio(await cambiosDeLaBiblioteca(), z.string().parse(id)),
  )
  ipcMain.handle(CANALES.nuevaBiblioteca, async (_, ruta: unknown) =>
    leerVersionNueva(await cambiosDeLaBiblioteca(), RutaEntrada.parse(ruta)),
  )
  ipcMain.handle(CANALES.volverBiblioteca, async (_, id: unknown, a: unknown, ultimo: unknown) =>
    volverA(
      await cambiosDeLaBiblioteca(),
      z.string().parse(id),
      z.enum(['antes', 'despues']).parse(a),
      z.string().parse(ultimo),
    ),
  )
  ipcMain.handle(CANALES.borrarBiblioteca, async (_, ruta: unknown, ultimo: unknown, aunque: unknown) =>
    borrarEntrada(
      await cambiosDeLaBiblioteca(),
      RutaEntrada.parse(ruta),
      Ultimo.parse(ultimo),
      z.array(z.string()).parse(aunque),
    ),
  )
  ipcMain.handle(
    CANALES.elegirBiblioteca,
    async (_, ruta: unknown, cual: unknown, ultimo: unknown, huella: unknown) =>
      elegirVersion(
        await cambiosDeLaBiblioteca(),
        RutaEntrada.parse(ruta),
        z.enum(['mia', 'nueva']).parse(cual),
        Ultimo.parse(ultimo),
        z.string().parse(huella),
      ),
  )
  ipcMain.handle(CANALES.deshacerEleccionBiblioteca, async (_, ruta: unknown, ultimo: unknown) =>
    deshacerEleccion(await cambiosDeLaBiblioteca(), RutaEntrada.parse(ruta), Ultimo.parse(ultimo)),
  )
  // Publicar (PL-I30, D-430): solo en la PC que publica Iridium, y se sube solo lo que pasó el repaso.
  const publicador = new Publicador()
  const publicaAca = async () => !s.biblioteca.fija && !!(await s.biblioteca.nube?.publica())
  const paraPublicar = async (): Promise<ParaPublicarBiblioteca> => {
    const nube = s.biblioteca.nube
    if (!nube || !(await publicaAca())) throw new Error('Esta no es la PC que publica Iridium')
    return {
      ...(await cambiosDeLaBiblioteca()),
      nube: nube.publicada,
      privado: async () => {
        const carpeta = await raiz()
        return privadoDeEstaPc(carpeta, carpeta, false)
      },
      comunes: async () =>
        [...(await leerPublicada(s.biblioteca.semilla)).archivos.values()].map((x) => x.datos).join('\n'),
      registrar: (t) => s.registro.escribir(t),
    }
  }
  ipcMain.handle(CANALES.publicaBiblioteca, publicaAca)
  ipcMain.handle(CANALES.porPublicarBiblioteca, async () => leerPorPublicar(await paraPublicar()))
  ipcMain.handle(CANALES.queSePublicaBiblioteca, async (_, ruta: unknown) =>
    leerQueSePublica(await paraPublicar(), RutaEntrada.parse(ruta)),
  )
  ipcMain.handle(CANALES.repasarBiblioteca, async () => publicador.repasar(await paraPublicar()))
  ipcMain.handle(CANALES.publicarBiblioteca, async (_, foto: unknown) =>
    publicador.publicar(await paraPublicar(), z.string().parse(foto)),
  )
  // La Tienda (T-182): solo lee. La ficha, las imágenes y «Ver dónde se publica» aceptan solo apps de la última lista.
  let appsTienda = new Map<string, string | null>()
  const fichasTienda = new Map<string, { versiones: string | null; pagina: string }>()
  const appDeLaTienda = (id: unknown) => {
    const r = z.string().max(40).parse(id)
    if (!appsTienda.has(r)) throw new Error('Esa app no es de la Tienda')
    return r
  }
  ipcMain.handle(CANALES.hayTienda, () => s.tienda !== null)
  // Mandar al celular (D-338 › Android): el ícono sale de las imágenes de la Tienda; una por app a la vez.
  const paraMandar = (t: NonNullable<typeof s.tienda>): ParaMandar => ({
    lector: t.lector,
    mandadas: t.mandadas,
    icono: async (id, archivo) => {
      const ruta = await t.lector.imagen(id, archivo)
      const tipo = ruta.endsWith('.svg') ? 'image/svg+xml' : 'image/png'
      return `data:${tipo};base64,${(await readFile(ruta)).toString('base64')}`
    },
  })
  const mandando = new Map<string, Promise<unknown>>()
  // Las mandadas se ponen al día solas cuando la Tienda ve una versión nueva (es una app que ya elegiste).
  let poniendoAlDia: Promise<void> | null = null
  const ponerAlDiaLasMandadas = () => {
    const t = s.tienda
    if (!t || poniendoAlDia) return
    poniendoAlDia = ponerAlDiaMandadas(paraMandar(t))
      .then((hechas) => {
        for (const h of hechas)
          s.registro.escribir(
            h.resultado.tipo === 'ok'
              ? `Tienda: ${h.id} ${h.resultado.version} lista para el celular`
              : `Tienda: no se puso al día ${h.id} para el celular: ${h.resultado.motivo}`,
          )
      })
      .catch((e) =>
        s.registro.escribir(`Tienda: las mandadas al celular: ${e instanceof Error ? e.message : e}`),
      )
      .finally(() => {
        poniendoAlDia = null
      })
  }
  // Al abrir Iridium, un rato después (sin apurar el arranque), por si salió una versión mientras estaba cerrada.
  if (s.tienda) setTimeout(ponerAlDiaLasMandadas, 60_000).unref?.()
  ipcMain.handle(CANALES.tienda, async () => {
    if (!s.tienda) return { tipo: 'error', motivo: 'esta Iridium no tiene Tienda' }
    const r = await leerTiendaVista(s.tienda.lector, s.tienda.localAppData, s.tienda.versionesDe)
    if (r.tipo === 'ok' && r.origen === 'internet') ponerAlDiaLasMandadas()
    if (r.tipo === 'ok') appsTienda = new Map(r.apps.map((a) => [a.id, a.icono]))
    else s.registro.escribir(`No se pudo ver la Tienda: ${r.motivo}`)
    // Vacía: al dueño se le dice dónde se publica la primera.
    if (r.tipo === 'ok' && r.apps.length === 0 && (await cuentaDuena(s.tienda.publicar)))
      return { ...r, esDueno: true }
    return r
  })
  ipcMain.handle(CANALES.fichaTienda, async (_, id: unknown) => {
    if (!s.tienda) return { tipo: 'error', motivo: 'esta Iridium no tiene Tienda' }
    const r = await leerFichaVista(
      s.tienda.lector,
      appDeLaTienda(id),
      s.tienda.localAppData,
      undefined,
      s.tienda.versionesDe,
    )
    if (r.tipo === 'ok') {
      fichasTienda.set(r.id, { versiones: r.versiones, pagina: r.pagina })
      const extra: {
        puedeSacar?: true
        mandada?: { version: string }
        celular?: boolean
        deUnProyecto?: true
        deIridium?: true
      } = {}
      if (await cuentaDuena(s.tienda.publicar)) extra.puedeSacar = true
      if (r.android) {
        // La de un proyecto tuyo llega al celular por él (Apps muestra la del proyecto): no se ofrece mandarla.
        const paquete = r.paquete
        const lista = ultimaLista ?? (await listar())
        const tarjetas = lista.tipo === 'lista' ? lista.proyectos.filter((t) => !t.archivado) : []
        const locales = await Promise.all(tarjetas.map((t) => apks(t.ruta).catch(() => null)))
        // La app de Iridium del celular se pone al día por su lado (AN-I4): tampoco se manda.
        if (paquete === PAQUETE_IRIDIUM) extra.deIridium = true
        if (paquete === PAQUETE_IRIDIUM || (paquete && locales.some((a) => a?.ficha.paquete === paquete)))
          extra.deUnProyecto = true
        const m = await s.tienda.mandadas.una(r.id)
        if (m) extra.mandada = { version: m.mandada.version }
        extra.celular = (await celular?.estado().catch(() => null))?.tipo === 'emparejado'
      }
      return { ...r, ...extra }
    }
    return r
  })
  ipcMain.handle(CANALES.mandarAlCelularTienda, async (_, id: unknown) => {
    const t = s.tienda
    if (!t) throw new Error('esta Iridium no tiene Tienda')
    const idApp = appDeLaTienda(id)
    const ya = mandando.get(idApp)
    if (ya) return ya
    const hacer = mandarAlCelular(paraMandar(t), idApp).then((r) => {
      s.registro.escribir(
        r.tipo === 'ok'
          ? `Tienda: ${idApp} ${r.version} mandada al celular`
          : `Tienda: no se mandó ${idApp} al celular: ${r.motivo}`,
      )
      return r
    })
    mandando.set(idApp, hacer)
    try {
      return await hacer
    } finally {
      mandando.delete(idApp)
    }
  })
  ipcMain.handle(CANALES.dejarDeMandarTienda, async (_, id: unknown) => {
    const t = s.tienda
    if (!t) throw new Error('esta Iridium no tiene Tienda')
    const idApp = z.string().max(40).parse(id)
    await dejarDeMandar(t, idApp)
    s.registro.escribir(`Tienda: ${idApp} ya no se manda al celular`)
  })
  ipcMain.handle(CANALES.imagenTienda, async (_, id: unknown, archivo: unknown) => {
    if (!s.tienda) return null
    try {
      const ruta = await s.tienda.lector.imagen(appDeLaTienda(id), z.string().max(20).parse(archivo))
      const tipo = ruta.endsWith('.svg') ? 'image/svg+xml' : 'image/png'
      return `data:${tipo};base64,${(await readFile(ruta)).toString('base64')}`
    } catch {
      return null
    }
  })
  // Instalar (D-295, D-312): una por app a la vez; Cancelar corta la bajada y cerrar Iridium corta todas.
  const instalando = new Map<string, AbortController>()
  app.on('will-quit', () => {
    for (const c of instalando.values()) c.abort()
  })
  ipcMain.handle(CANALES.instalarTienda, async (_, id: unknown) => {
    if (!s.tienda) throw new Error('esta Iridium no tiene Tienda')
    const idApp = appDeLaTienda(id)
    if (instalando.has(idApp)) return
    const control = new AbortController()
    instalando.set(idApp, control)
    try {
      const fin = await instalar(
        {
          ...s.tienda,
          avisar: (e) => enviar(CANALES.tiendaInstalando, e),
          senal: control.signal,
        },
        idApp,
      )
      s.registro.escribir(
        fin.estado === 'error'
          ? `Tienda: no se instaló ${idApp}: ${fin.motivo}`
          : `Tienda: ${idApp} ${fin.estado === 'instalada' ? 'quedó instalada' : 'no se instaló (cancelada)'}`,
      )
    } finally {
      instalando.delete(idApp)
    }
  })
  ipcMain.handle(CANALES.cancelarInstalarTienda, (_, id: unknown) => {
    instalando.get(appDeLaTienda(id))?.abort()
  })
  ipcMain.handle(CANALES.abrirAppTienda, async (_, id: unknown) => {
    if (!s.tienda) throw new Error('esta Iridium no tiene Tienda')
    const instalada = instaladaDeLaFicha(await s.tienda.lector.ficha(appDeLaTienda(id)))
    if (!instalada) throw new Error('esa app no se instala en la PC')
    await s.tienda.abrir(join(s.tienda.localAppData, ...partesDeLaInstalada(instalada)))
  })
  // Publicar y Sacar (D-295, D-312): solo para el dueño del catálogo; lo comprueba cada caso de uso.
  const datosFicha = z.object({
    nombre: z.string().max(200),
    descripcion: z.string().max(1000),
    cambios: z.string().max(5000),
  })
  const conTienda = () => {
    if (!s.tienda) throw new Error('esta Iridium no tiene Tienda')
    return s.tienda.publicar
  }
  ipcMain.handle(CANALES.enLaTienda, async (_, ruta: unknown) =>
    s.tienda ? enLaTienda(s.tienda.publicar, await proyecto(ruta)) : { tipo: 'no' },
  )
  ipcMain.handle(CANALES.prepararPublicacion, async (_, ruta: unknown) =>
    prepararPublicacion(conTienda(), await proyecto(ruta)),
  )
  ipcMain.handle(CANALES.guardarFichaTienda, async (_, ruta: unknown, datos: unknown) =>
    guardarDatos(conTienda(), await proyecto(ruta), datosFicha.parse(datos)),
  )
  ipcMain.handle(CANALES.agregarCapturaTienda, async (_, ruta: unknown) => {
    const p = conTienda()
    const carpeta = await proyecto(ruta)
    const v = s.ventana()
    const opciones = {
      title: 'Elegir una captura',
      filters: [{ name: 'Imágenes', extensions: ['png', 'jpg', 'jpeg', 'webp'] }],
    }
    const elegido = await (v ? dialog.showOpenDialog(v, { ...opciones, properties: ['openFile'] }) : null)
    const archivo = elegido && !elegido.canceled ? elegido.filePaths[0] : undefined
    if (!archivo) return null
    if ((await stat(archivo)).size > 30 * 1024 * 1024) throw new Error('Esa imagen es demasiado grande')
    return agregarCaptura(p, carpeta, await readFile(archivo))
  })
  // Una captura desde una maqueta de Diseño del proyecto (`ux.md` › La vista previa): solo una del índice, dibujada en
  // su ventana escondida (sin red, como las miniaturas) a tamaño de ficha.
  ipcMain.handle(CANALES.maquetasParaTienda, async (_, ruta: unknown) => {
    if (!s.fotografoTienda) return []
    return maquetasDelProyecto(await proyecto(ruta))
  })
  ipcMain.handle(CANALES.agregarCapturaDeMaqueta, async (_, ruta: unknown, archivo: unknown) => {
    const p = conTienda()
    const carpeta = await proyecto(ruta)
    const fotografo = s.fotografoTienda
    if (!fotografo) throw new Error('Esta Iridium no dibuja maquetas')
    const elegida = (await maquetasDelProyecto(carpeta)).find((m) => m.archivo === archivo)
    if (!elegida) throw new Error('Esa maqueta ya no está en el diseño del proyecto')
    const base = `${ESQUEMA_MAQUETA}://${s.maquetas.abrir(carpeta)}/`
    const url = new URL(elegida.archivo.split('/').map(encodeURIComponent).join('/'), base).href
    let png: Buffer | null
    try {
      png = await fotografo.sacar(url)
    } finally {
      fotografo.cerrar()
    }
    if (!png) throw new Error(`No se pudo dibujar «${elegida.nombre}»`)
    return agregarCaptura(p, carpeta, png)
  })
  ipcMain.handle(CANALES.ordenarCapturasTienda, async (_, ruta: unknown, claves: unknown) =>
    ordenarCapturas(conTienda(), await proyecto(ruta), z.array(z.string().max(40)).max(12).parse(claves)),
  )
  ipcMain.handle(
    CANALES.repasarTienda,
    async (_, ruta: unknown, parte: unknown, datos: unknown, deNuevo: unknown) =>
      repasarParte(
        conTienda(),
        await proyecto(ruta),
        z.enum(['ficha', 'instalador', 'capturas']).parse(parte),
        datosFicha.parse(datos),
        (e) => enviar(CANALES.tiendaRepasando, e),
        deNuevo === true,
      ),
  )
  ipcMain.handle(CANALES.publicarTienda, async (_, ruta: unknown, datos: unknown) => {
    const carpeta = await proyecto(ruta)
    const r = await publicarEnTienda(conTienda(), carpeta, datos)
    s.registro.escribir(
      r.tipo === 'ok' ? `Tienda: se publicó la app de ${carpeta}` : `Tienda: no se publicó: ${r.motivo}`,
    )
    return r
  })
  ipcMain.handle(CANALES.sacarTienda, async (_, id: unknown) => {
    // La app la busca `sacar` en el catálogo: desde Ajustes, la lista de la Tienda puede no estar leída.
    const idApp = z
      .string()
      .max(40)
      .regex(/^[a-z0-9-]+$/)
      .parse(id)
    const r = await sacarDeTienda(conTienda(), idApp)
    s.registro.escribir(
      r.tipo === 'ok' ? `Tienda: se sacó ${idApp}` : `Tienda: no se sacó ${idApp}: ${r.motivo}`,
    )
    return r
  })
  // Enlaces (frente Enlaces, EN-I1, D-379): la lista de la carpeta Ideas, que escribe solo `app/enlaces.ts`. Lo copiado se
  // lee solo cuando la sección lo pide, mientras está a la vista (D-365).
  const proyectosParaEnlaces = async () => {
    const lista = ultimaLista ?? (await listar())
    if (lista.tipo !== 'lista') return []
    return lista.proyectos
      .filter((p) => !p.mascota && !deIridiumAparte(p.ruta))
      .map((p) => ({
        carpeta: relative(raizActual, p.ruta).replaceAll('\\', '/'),
        nombre: p.nombre,
        otroNombre: basename(p.ruta),
      }))
  }
  const enlaces = new Enlaces({
    carpeta: async () => {
      await Promise.race([discoPreparado, new Promise((r) => setTimeout(r, 5000))])
      return enDisco.rutas.ideas
    },
    proyectos: proyectosParaEnlaces,
    fuentesPlugin: async () => {
      if (!s.archivoPlugins) return []
      const lista = ultimaLista ?? (await listar())
      const rutas = lista.tipo === 'lista' ? lista.proyectos.map((p) => p.ruta) : []
      return fuentesDelPlugin(rutas, join(dirname(s.archivoPlugins), 'plugins-datos'))
    },
    fuentesIdeas: async (solo) => {
      const ideas = enDisco.rutas.ideas
      const de = (await proyectosParaEnlaces()).filter((p) => solo === undefined || p.carpeta === solo)
      const fuentes = await Promise.all([
        ...(ideas && solo == null ? [enlacesDeAntes(lugarDeSueltas(ideas), null)] : []),
        ...de.map(({ carpeta, nombre }) =>
          enlacesDeAntes(lugarDeProyecto(join(raizActual, carpeta)), { carpeta, nombre }).catch(() => null),
        ),
      ])
      return fuentes.filter((f) => f !== null)
    },
    cerrarIdeas: async (fuente, codigos) => {
      const ideas = enDisco.rutas.ideas
      if (fuente.proyecto)
        await cerrarMudados(conGit(lugarDeProyecto(join(raizActual, fuente.proyecto.carpeta))), codigos)
      else if (ideas) await cerrarMudados(lugarDeSueltas(ideas), codigos)
    },
    titulo: async (url) => {
      try {
        const p = await paraLaVista(s.fotos.imagenes).pagina(url)
        return { respondio: true, titulo: leerVistaPrevia(p.html, p.url).titulo ?? null }
      } catch (e) {
        return { respondio: !nadieContesto(e), titulo: null }
      }
    },
    hayInternet: () => internetParaLaVista(),
    alCambiar: () => enviar(CANALES.enlacesCambio, null),
    registrar: (t) => s.registro.escribir(t),
  })
  // Ideas y Enlaces (EN-I3, D-377): lo pegado en Ideas se guarda en Enlaces y «Para revisar» se lee de ahí.
  /** Un lugar de un proyecto, que guarda solo en git lo que se escribe en él (T-435). */
  const conGit = (l: LugarIdeas): LugarIdeas => ({ ...l, registro: registroDeIdeas(l.carpeta) })
  /** La carpeta de un lugar de ideas como la nombra Enlaces; null, las sueltas; undefined si no es un proyecto. */
  const carpetaEnEnlaces = async (l: string | LugarIdeas): Promise<string | null | undefined> => {
    const ruta = typeof l === 'string' ? l : l.carpeta
    if (ruta === enDisco.rutas.ideas) return null
    const igual = (x: string) => normalize(x).toLowerCase() === normalize(ruta).toLowerCase()
    return (await proyectosParaEnlaces()).find((p) => igual(join(raizActual, p.carpeta)))?.carpeta
  }
  const ideasConEnlaces = async (l: string | LugarIdeas, quienPidio?: typeof s.nombresPedidos) => {
    const r = await ideasDeProyecto(l, quienPidio)
    const carpeta = r.tipo === 'ok' ? await carpetaEnEnlaces(l) : undefined
    return r.tipo === 'ok' && carpeta !== undefined ? { ...r, enlaces: await enlaces.deIdeas(carpeta) } : r
  }
  const anotarEnIdeas = (l: string | LugarIdeas, escrito: string, imagenes: ImagenAlAnotar[]) =>
    anotarIdea(l, escrito, undefined, imagenes, async (url, descripcion) => {
      const carpeta = await carpetaEnEnlaces(l)
      if (carpeta === undefined) return { tipo: 'error', mensaje: 'esta carpeta no es un proyecto' }
      return enlaces.anotarDeIdeas(url, descripcion, carpeta)
    })
  const idEnlace = z.string().min(1).max(80)
  ipcMain.handle(CANALES.enlaces, () => enlaces.lista())
  ipcMain.handle(CANALES.anotarEnlace, (_, url: unknown, proyecto: unknown) =>
    enlaces.anotar(
      z.string().max(4000).parse(url),
      EsquemaProyectoDeEnlace.optional().parse(proyecto ?? undefined),
    ),
  )
  ipcMain.handle(CANALES.mirarCopiado, async (_, primera: unknown) =>
    enlaces.mirarCopiado(await leerTextoCopiado(), z.boolean().parse(primera)),
  )
  ipcMain.handle(CANALES.cambiarEnlace, (_, id: unknown, cambio: unknown) =>
    enlaces.cambiar(idEnlace.parse(id), CambioEnlace.parse(cambio)),
  )
  ipcMain.handle(CANALES.estadoEnlace, (_, id: unknown, estado: unknown, texto: unknown) =>
    enlaces.estado(
      idEnlace.parse(id),
      z.enum(ESTADOS_ENLACE).parse(estado),
      z.string().max(300).nullish().parse(texto),
    ),
  )
  ipcMain.handle(CANALES.abrirEnlaceGuardado, async (_, id: unknown) => {
    const url = await enlaces.abrir(idEnlace.parse(id))
    if (url) await abrirEnNavegador(url).catch(() => {})
  })
  ipcMain.handle(CANALES.borrarEnlace, (_, id: unknown) => enlaces.borrar(idEnlace.parse(id)))
  ipcMain.handle(CANALES.avisoMudanzaVisto, () => enlaces.avisoVisto())
  ipcMain.handle(CANALES.enlacesPorVer, async () =>
    (await enlaces.porVer()).map((p) => ({ ...p, ruta: join(raizActual, p.carpeta) })),
  )
  ipcMain.handle(CANALES.renombrarEtiqueta, (_, clase: unknown, vieja: unknown, escrito: unknown) =>
    enlaces.renombrarEtiqueta(
      z.enum(CLASES_ETIQUETA).parse(clase),
      z.string().min(1).max(60).parse(vieja),
      z.string().max(60).parse(escrito),
    ),
  )
  // La sección Android de la Tienda (T-252): las apps de Android de tus proyectos, archivadas en esta PC. No sale nada
  // a internet: son los APK que cada proyecto dejó en `.iridium/apk/`, los mismos que el celular ve en Apps.
  ipcMain.handle(CANALES.appsAndroidTienda, async () => {
    const lista = ultimaLista ?? (await listar())
    if (lista.tipo !== 'lista') return []
    return appsAndroid(lista.proyectos, apks, s.tienda ? await paquetesPublicos(s.tienda.lector) : new Set())
  })
  // Poner al día desde el `…` de la ficha: el proyecto de esta PC que publica esa app (solo para el dueño).
  ipcMain.handle(CANALES.proyectoDeAppTienda, async (_, id: unknown) => {
    const idApp = appDeLaTienda(id)
    const vista = fichasTienda.get(idApp)
    if (!vista || !s.tienda || !(await cuentaDuena(conTienda()))) return null
    const ficha = vista.versiones ? null : await s.tienda.lector.ficha(idApp)
    const paquete = ficha ? paqueteDe(ficha) : null
    const carpeta = ficha ? (instaladaDeLaFicha(ficha)?.carpeta ?? null) : null
    const lista = ultimaLista ?? (await listar())
    const rutas = lista.tipo === 'lista' ? lista.proyectos.filter((x) => !x.archivado).map((x) => x.ruta) : []
    return proyectoDeLaApp(rutas, { versiones: vista.versiones, paquete, carpeta }, apks)
  })
  ipcMain.handle(CANALES.verDondeSePublica, async (_, id: unknown) => {
    const pagina = fichasTienda.get(appDeLaTienda(id))?.pagina
    if (
      !pagina ||
      !/^https:\/\/github\.com\/[A-Za-z0-9-]+\/[A-Za-z0-9._-]+\/releases(?:\/tag\/[a-z0-9-]+)?$/.test(pagina)
    )
      throw new Error('Esa app no tiene versiones')
    await shell.openExternal(pagina)
  })
  ipcMain.handle(CANALES.abrirCarpetaBiblioteca, async (_, ruta: unknown) => {
    const raizBiblioteca = await carpetaBiblioteca()
    const carpeta =
      ruta === undefined || ruta === null
        ? raizBiblioteca
        : join(raizBiblioteca, ...dirname(entradaDeLaLista(ruta)).split('/'))
    const error = await shell.openPath(carpeta)
    if (error) throw new Error(error)
  })
  // El trabajo de un proyecto (W-11) y las skills (R-8): solo leen.
  ipcMain.handle(CANALES.trabajoProyecto, async (_, ruta: unknown) =>
    trabajoDelProyecto(await docs.de(await proyecto(ruta))),
  )
  // La sección Ideas (D-130): la ventana manda lo escrito; este lado arma el `T-n` y escribe sin pisar a la IA. La
  // carpeta Ideas es el lugar de las ideas sueltas del inicio (ID-I4): `sueltas.md`, no `trabajo.md`.
  const lugar = async (dato: unknown): Promise<string | LugarIdeas> => {
    const ruta = await proyecto(dato)
    if (ruta === enDisco.rutas.ideas) return lugarDeSueltas(ruta)
    const numeros = s.numeros?.carpeta
    return conGit({
      ...lugarDeProyecto(ruta),
      ...(numeros ? { numerar: () => darNumero(numeros, ruta, 'T') } : {}),
    })
  }
  ipcMain.handle(CANALES.ideasProyecto, async (_, ruta: unknown) =>
    ideasConEnlaces(await lugar(ruta), s.nombresPedidos),
  )
  ipcMain.handle(CANALES.anotarIdea, async (_, ruta: unknown, escrito: unknown, imagenes: unknown) =>
    anotarEnIdeas(await lugar(ruta), Escrito.parse(escrito), ImagenesAlAnotar.parse(imagenes ?? [])),
  )
  ipcMain.handle(CANALES.estadoIdea, async (_, ruta: unknown, codigo: unknown, estado: unknown) =>
    cambiarEstadoIdea(await lugar(ruta), CodigoIdea.parse(codigo), EstadoIdeaEsquema.parse(estado)),
  )
  ipcMain.handle(CANALES.comentarIdea, async (_, ruta: unknown, codigo: unknown, escrito: unknown) =>
    comentarIdea(await lugar(ruta), CodigoIdea.parse(codigo), Escrito.parse(escrito)),
  )
  ipcMain.handle(CANALES.motivoIdea, async (_, ruta: unknown, codigo: unknown, escrito: unknown) =>
    motivoDeRechazo(await lugar(ruta), CodigoIdea.parse(codigo), Escrito.parse(escrito)),
  )
  ipcMain.handle(CANALES.notaIdea, async (_, ruta: unknown, codigo: unknown) =>
    leerNotaIdea(await lugar(ruta), CodigoIdea.parse(codigo)),
  )
  ipcMain.handle(CANALES.guardarIdea, async (_, ruta: unknown, codigo: unknown, escrito: unknown) =>
    guardarIdea(await lugar(ruta), CodigoIdea.parse(codigo), TextoNotas.parse(escrito)),
  )
  ipcMain.handle(
    CANALES.pegarImagenIdea,
    async (_, ruta: unknown, codigo: unknown, mime: unknown, datos: unknown) =>
      pegarImagenIdea(
        await lugar(ruta),
        CodigoIdea.parse(codigo),
        Mime.parse(mime),
        ImagenBase64.parse(datos),
      ),
  )
  // La vista previa de un enlace pegado (T-76): solo una dirección de internet; lo demás lo revisa al pedirla.
  ipcMain.handle(CANALES.vistaDeEnlaceIdea, async (_, ruta: unknown, codigo: unknown, url: unknown) =>
    vistaDeEnlaceIdea(
      await lugar(ruta),
      CodigoIdea.parse(codigo),
      DireccionWeb.parse(url),
      paraLaVista(s.fotos.imagenes),
    ),
  )
  // Lo citado a la vista en una pregunta (T-222): la vista previa de un sitio y la base de sus maquetas.
  ipcMain.handle(CANALES.vistaDeSitio, async (_, url: unknown) =>
    s.sitios ? s.sitios.de(DireccionWeb.parse(url)) : { tipo: 'nada' },
  )
  ipcMain.handle(
    CANALES.baseMaquetas,
    async (_, ruta: unknown) => `${ESQUEMA_MAQUETA}://${s.maquetas.abrir(await proyecto(ruta))}/`,
  )
  ipcMain.handle(CANALES.imagenDelPortapapeles, () => leerImagenDelPortapapeles())
  ipcMain.handle(CANALES.borrarIdea, async (_, ruta: unknown, codigo: unknown) =>
    borrarIdea(await lugar(ruta), CodigoIdea.parse(codigo)),
  )
  // Mover solo va a un proyecto de la carpeta de proyectos (no a Ideas ni a Skills).
  ipcMain.handle(CANALES.moverIdea, async (_, desde: unknown, codigo: unknown, hacia: unknown) => {
    const a = await proyecto(hacia)
    if (deIridiumAparte(a)) throw new Error('Una idea solo se mueve a un proyecto')
    return moverIdea(await lugar(desde), CodigoIdea.parse(codigo), await lugar(a))
  })
  ipcMain.handle(CANALES.skillsProyecto, async (_, ruta: unknown) => skillsDelProyecto(await proyecto(ruta)))

  // Diseño (frente Diseño, DS-11 a DS-13): abrirlo da de alta el proyecto para el protocolo `maqueta:` y la grande.
  ipcMain.handle(CANALES.abrirDiseno, async (_, ruta: unknown) => {
    const r = await proyecto(ruta)
    // Lo que nadie abrió en 30 días va solo a la papelera (D-353), salvo con la IA del proyecto trabajando.
    if (s.abiertosDiseno && !iaEnMarcha(r))
      await juntarOlvidadas(r, s.abiertosDiseno, s.papeleraDiseno).catch(() => 0)
    return vistaDiseno(r, `${ESQUEMA_MAQUETA}://${s.maquetas.abrir(r)}/`, s.vistos, s.papeleraDiseno)
  })
  // La captura de una miniatura (T-170): solo de una maqueta de un proyecto abierto en Diseño.
  ipcMain.handle(CANALES.capturaMaqueta, async (_, url: unknown, huella: unknown, soloGuardada: unknown) => {
    if (typeof url !== 'string' || typeof huella !== 'string' || url.length > 1024 || huella.length > 80)
      return null
    if (s.maquetas.archivoDe(url) === null) return null
    return s.capturas.pedir(url, huella, soloGuardada === true)
  })
  ipcMain.handle(CANALES.marcarVista, async (_, ruta: unknown, archivo: unknown) =>
    marcarVista(await proyecto(ruta), ArchivoMaqueta.parse(archivo), s.vistos, s.abiertosDiseno),
  )
  // Los pedidos a la IA (DS-1, DS-5): el texto lo arma este lado y cita el framework; la ventana lo deja citado en la
  // conversación, sin mandarlo (D-196): el usuario elige si va en esa conversación o en una nueva, y qué agrega.
  ipcMain.handle(CANALES.citaDiseno, async (_, ruta: unknown, dato: unknown) => {
    const r = await proyecto(ruta)
    const pedido = PedidoDisenoEsquema.parse(dato)
    if (pedido === 'empezar') {
      const raiz = await readdir(r).catch(() => [] as string[])
      return { texto: pedidoEmpezar(tieneCodigo(raiz)), archivos: [] }
    }
    // Una dirección nueva: el nombre lo pone la IA, distinto de los que hay.
    if (pedido.tipo === 'direccion') {
      const lista = (await listarDiseno(r)) ?? []
      return { texto: pedidoDireccion(direccionesDe(lista).map(nombreDireccion)), archivos: [] }
    }
    // Las opciones (DI-I5, D-363): las próximas letras libres de la carpeta de sus versiones.
    const carpeta = carpetaVersiones(pedido.maqueta)
    const lista = await listarDiseno(r)
    if (!carpeta || !lista?.includes(pedido.maqueta)) throw new Error('Esa maqueta ya no está')
    const existentes = versionesDe(pedido.maqueta, lista)
    const cuantas = pedido.tipo === 'mezclar' ? 1 : 3
    const letras = proximasLetras(existentes, cuantas)
    if (letras.length < cuantas)
      throw new Error('Esa maqueta ya tiene casi todas las letras usadas: quédate con una antes de pedir más')
    const archivos = letras.map((l) => `${carpeta}${l}.html`)
    const base = carpetaDiseno(r)
    /** La frase y la apuesta de una versión, leídas de su archivo. */
    const vista = async (v: string): Promise<OpcionVista> => {
      const html = await readFile(join(base, ...v.split('/')), 'utf8').catch(() => '')
      return { letra: letraDe(v), frase: descripcionDe(html), apuesta: apuestaDe(html) }
    }
    const vistas = await Promise.all(existentes.map(vista))
    if (pedido.tipo === 'opciones')
      return { texto: pedidoTresOpciones(pedido.maqueta, archivos, vistas), archivos }
    if (pedido.tipo === 'mas-como') {
      if (!existentes.includes(pedido.version)) throw new Error('Esa opción ya no está')
      return {
        texto: pedidoMasComoEsta(
          pedido.maqueta,
          { archivo: pedido.version, letra: letraDe(pedido.version) },
          archivos,
          vistas,
        ),
        archivos,
      }
    }
    // Mezclar dos: la de hoy o versiones suyas.
    const nombrar = (a: string) => {
      if (a === pedido.maqueta) return { archivo: a, nombre: 'de hoy' }
      if (!existentes.includes(a)) throw new Error('Esa opción ya no está')
      return { archivo: a, nombre: letraDe(a) }
    }
    const [a, b] = pedido.dos
    if (a === b) throw new Error('Elige dos distintas')
    const archivo = archivos[0] as string
    return { texto: pedidoMezclar(pedido.maqueta, [nombrar(a), nombrar(b)], archivo), archivos }
  })
  /** Lo que Diseño saca de `docs/diseno/` va a su papelera (T-260), no a la de Windows: se recupera desde la sección. */
  const papeleraDe =
    (proyectoDiseno: string) =>
    (absoluta: string): Promise<void> =>
      s.papeleraDiseno.mandar(
        proyectoDiseno,
        relative(carpetaDiseno(proyectoDiseno), absoluta).split(/[\\/]/).join('/'),
      )
  // Quedarme con esta (DS-5): lo de antes queda en Git y lo que se saca va a la papelera de Diseño (T-260).
  ipcMain.handle(CANALES.quedarmeConVersion, async (_, ruta: unknown, maqueta: unknown, version: unknown) => {
    const r = await proyecto(ruta)
    if (iaEnMarcha(r)) throw new Error('La IA de ese proyecto está trabajando')
    await quedarmeConVersion(
      r,
      ArchivoMaqueta.parse(maqueta),
      version === null ? null : ArchivoMaqueta.parse(version),
      papeleraDe(r),
    )
  })

  // Elegir o descartar una dirección (DS-5): lo que se va, a la papelera; los tokens de hoy quedan como una dirección.
  ipcMain.handle(CANALES.elegirDireccion, async (_, ruta: unknown, archivo: unknown) => {
    const r = await proyecto(ruta)
    if (iaEnMarcha(r)) throw new Error('La IA de ese proyecto está trabajando')
    return elegirDireccion(r, ArchivoMaqueta.parse(archivo), papeleraDe(r))
  })
  ipcMain.handle(CANALES.descartarDireccion, async (_, ruta: unknown, archivo: unknown) => {
    const r = await proyecto(ruta)
    if (iaEnMarcha(r)) throw new Error('La IA de ese proyecto está trabajando')
    await descartarDireccion(r, ArchivoMaqueta.parse(archivo), papeleraDe(r))
  })
  // Recuperar de la papelera de Diseño (T-260): vuelve a su lugar o, si está ocupado, como otra versión o con otro nombre.
  ipcMain.handle(CANALES.recuperarDePapelera, async (_, ruta: unknown, id: unknown) => {
    const r = await proyecto(ruta)
    if (iaEnMarcha(r)) throw new Error('La IA de ese proyecto está trabajando')
    const destino = await s.papeleraDiseno.recuperar(
      r,
      z
        .string()
        .regex(/^[a-z0-9]{1,40}$/)
        .parse(id),
    )
    // Lo recuperado vuelve a contar desde hoy: no se va solo de nuevo al abrir Diseño (D-353).
    await s.abiertosDiseno?.abrir(r, destino).catch(() => {})
    return destino
  })

  // El menú de la tarjeta y Nuevo proyecto (R-7, D-089). Solo sobre carpetas de la carpeta de proyectos (no Ideas ni
  // Skills) y, en la ficha, solo estado, archivado e ícono.
  const deLaRaiz = async (dato: unknown): Promise<string> => {
    const ruta = normalize(Ruta.parse(dato))
    if (dirname(ruta) !== (await raiz()) || !(await existeCarpeta(ruta)))
      throw new Error('Ese proyecto no está en la carpeta de proyectos')
    return ruta
  }
  /**
   * La lista después de reescribir la ficha de `ruta`: su tarjeta recordada se olvida antes (T-187), si no la lista
   * volvía con la ficha de antes hasta que la vigilancia del disco avisara, y la grilla deshacía el cambio (T-221).
   */
  const ficha = async (
    ruta: string,
    r: { ok: true } | { ok: false; mensaje: string },
  ): Promise<ResultadoFicha> => {
    if (!r.ok) return { tipo: 'error', mensaje: r.mensaje }
    recuerdo.olvidar(ruta)
    return { tipo: 'ok', lista: await listar() }
  }
  ipcMain.handle(CANALES.estadoProyecto, async (_, ruta: unknown, estado: unknown) => {
    const r = await deLaRaiz(ruta)
    return ficha(r, await cambiarEstadoProyecto(await raiz(), r, EstadoFicha.parse(estado)))
  })
  ipcMain.handle(CANALES.tipoProyecto, async (_, ruta: unknown, tipo: unknown) => {
    const r = await deLaRaiz(ruta)
    return ficha(r, await cambiarTipoProyecto(await raiz(), r, z.enum(TIPOS_PROYECTO).parse(tipo)))
  })
  ipcMain.handle(CANALES.archivarProyecto, async (_, ruta: unknown, archivado: unknown) => {
    const r = await deLaRaiz(ruta)
    return ficha(r, await archivarProyecto(await raiz(), r, z.boolean().parse(archivado)))
  })
  ipcMain.handle(CANALES.iconoProyecto, async (_, ruta: unknown): Promise<ResultadoFicha> => {
    const r = await deLaRaiz(ruta)
    const v = s.ventana()
    const opciones = {
      title: 'Elegir el ícono del proyecto',
      defaultPath: r,
      filters: [{ name: 'Imágenes', extensions: ['svg', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'ico'] }],
    }
    const elegido = await (v ? dialog.showOpenDialog(v, { ...opciones, properties: ['openFile'] }) : null)
    const archivo = elegido && !elegido.canceled ? elegido.filePaths[0] : undefined
    if (!archivo) return { tipo: 'cancelada' }
    return ficha(r, await cambiarIconoProyecto(await raiz(), r, archivo))
  })
  ipcMain.handle(
    CANALES.abrirEnVsCode,
    async (_, ruta: unknown, archivo: unknown, linea: unknown): Promise<ResultadoAbrir> => {
      const r = await deLaRaiz(ruta)
      // Un archivo del proyecto (Archivos): solo si queda adentro, también siguiendo enlaces.
      let elegido: { real: string; linea: number | null } | undefined
      if (archivo !== undefined && archivo !== null) {
        const real = await enElProyecto(r, RutaArchivo.parse(archivo)).catch(() => null)
        if (!real) return { tipo: 'error', mensaje: 'Ese archivo no es del proyecto o ya no existe.' }
        elegido = { real, linea: z.number().int().positive().nullish().parse(linea) ?? null }
      }
      s.registro.escribir(
        `Abrir en VS Code: ${basename(r)}${elegido ? ` › ${String(archivo)}:${elegido.linea ?? 1}` : ''}`,
      )
      if (process.env.IRIDIUM_VSCODE === 'falso') return { tipo: 'ok' }
      return abrirEnVsCode(r, elegido)
    },
  )
  ipcMain.handle(CANALES.abrirCarpetaProyecto, async (_, ruta: unknown): Promise<ResultadoAbrir> => {
    const r = await deLaRaiz(ruta)
    if (process.env.IRIDIUM_VSCODE === 'falso') return { tipo: 'ok' }
    const error = await shell.openPath(r)
    return error ? { tipo: 'error', mensaje: `Windows no la pudo abrir: ${error}` } : { tipo: 'ok' }
  })
  // Eliminar (R-10, D-090): primero el plan, que queda de este lado; con la confirmación, se ejecuta ese mismo plan.
  // Lo regenerable se borra; el resto va a la papelera de Windows (o, en las pruebas, a `IRIDIUM_PAPELERA`).
  const planes = new Map<string, PlanEliminacion>()
  const trabajando = (r: string) => conversaciones.enMarcha().some((c) => normalize(c) === r)
  /** Con encargos sin terminar no se elimina: sus copias quedarían sueltas. */
  const faltaParaEliminar = async (r: string): Promise<string | null> =>
    (await conEncargos()).includes(r) ? ((await encargos?.faltaParaPrender(r, false)) ?? null) : null
  ipcMain.handle(CANALES.planEliminarProyecto, async (_, ruta: unknown): Promise<ResultadoPlanEliminar> => {
    const r = await deLaRaiz(ruta)
    if (trabajando(r))
      return { tipo: 'error', mensaje: 'La IA de ese proyecto está trabajando: frénala primero.' }
    const falta = await faltaParaEliminar(r)
    if (falta) return { tipo: 'error', mensaje: falta }
    const p = await prepararEliminacion(await raiz(), r, undefined)
    if (!p.ok) return { tipo: 'error', mensaje: p.mensaje }
    const plan = await medirRegenerables(p.ruta, p.plan)
    planes.set(r, plan)
    return { tipo: 'ok', plan }
  })
  ipcMain.handle(CANALES.eliminarProyecto, async (_, ruta: unknown): Promise<ResultadoFicha> => {
    const r = await deLaRaiz(ruta)
    const plan = planes.get(r)
    planes.delete(r)
    if (!plan)
      return { tipo: 'error', mensaje: 'Primero hay que revisar la carpeta: vuelve a elegir Eliminar.' }
    if (trabajando(r))
      return { tipo: 'error', mensaje: 'La IA de ese proyecto está trabajando: frénala primero.' }
    const falta = await faltaParaEliminar(r)
    if (falta) return { tipo: 'error', mensaje: falta }
    s.registro.escribir(`Eliminar: ${basename(r)}`)
    const hecho = await ejecutarEliminacion(await raiz(), r, plan, undefined, aLaPapelera)
    if (hecho.ok) {
      // Lo que Iridium recordaba de esa carpeta: su sesión abierta y su modelo; y si era el de la demo, la demo termina.
      conversaciones.olvidar(r)
      const c = await s.config.leer()
      if (c.ajustesIa[r]) {
        const { [r]: _, ...otros } = c.ajustesIa
        await s.config.guardar({ ajustesIa: otros })
      }
      if ([...c.porEncargos, ...c.encargosEnEspera].some((x) => x.ruta === r)) {
        avisarPorEncargos(
          await s.config.guardar({
            porEncargos: c.porEncargos.filter((x) => x.ruta !== r),
            encargosEnEspera: c.encargosEnEspera.filter((x) => x.ruta !== r),
          }),
        )
      }
      await encargos?.olvidar(r).catch((e: unknown) => s.registro.escribir(`Encargos: ${motivo(e)}`))
      await demo.eliminado(r).catch((e: unknown) => s.registro.escribir(`Demo: ${motivo(e)}`))
    }
    return ficha(r, hecho)
  })
  ipcMain.handle(
    CANALES.nuevoProyecto,
    async (_, nombre: unknown, tipo: unknown): Promise<ResultadoNuevo> => {
      const creado = await crearProyecto(
        await raiz(),
        NombreProyecto.parse(nombre),
        s.plantillas,
        new Date(),
        z
          .enum(TIPOS_PROYECTO)
          .optional()
          .parse(tipo ?? undefined),
      )
      if (!creado.ok) return { tipo: 'error', mensaje: creado.mensaje }
      s.registro.escribir(`Proyecto nuevo: ${creado.nombre}`)
      // Si la demo lo espera, lo adopta antes de listar: la tarjeta ya sale con su marca (D-269 › 1).
      await demo.creado(creado.ruta).catch((e: unknown) => s.registro.escribir(`Demo: ${motivo(e)}`))
      // Empieza con el avance solo como dice Capacidades (D-220).
      const config = await s.config.leer()
      const apagados = alCrearProyecto(config.avanceApagado, config.avanceSolo, creado.ruta)
      if (apagados !== config.avanceApagado) await s.config.guardar({ avanceApagado: apagados })
      return { tipo: 'ok', ruta: creado.ruta, lista: await listar() }
    },
  )

  // La carpeta Iridium (D-083): mudar las de antes y cambiarla de lugar. Lo que depende de la ruta se muda con ellas.
  const mudarCarpetas = async (
    pares: { cual: Cual; origen: string; destino: string }[],
  ): Promise<ResultadoMudanza> => {
    if (pares.some((p) => conversaciones.enMarcha().includes(p.origen)))
      return {
        tipo: 'error',
        mensaje: 'La IA está trabajando en esa carpeta: espera a que termine y prueba de nuevo.',
      }
    const avisos: string[] = []
    let movidas = 0
    for (const { cual, origen, destino } of pares) {
      try {
        // La Biblioteca se mueve sin que nadie escriba en ella mientras tanto.
        await (cual === 'biblioteca'
          ? biblioteca.aparte(origen, () => moverCarpeta(origen, destino))
          : moverCarpeta(origen, destino))
      } catch (e) {
        const mensaje = `No se pudo mover ${origen}: ${e instanceof Error ? e.message : String(e)}`
        s.registro.escribir(`Mudanza: ${mensaje}`)
        if (movidas === 0) return { tipo: 'error', mensaje: `${mensaje}. No se cambió nada.` }
        avisos.push(mensaje)
        continue
      }
      movidas++
      s.registro.escribir(`Mudanza: ${origen} → ${destino}`)
      // De la Biblioteca no depende nada más: ni conversaciones, ni enlaces, ni pestañas.
      if (cual === 'biblioteca') continue
      conversaciones.olvidar(origen)
      const fallas = await reenlazarSkills(s.carpetaClaude, origen, destino)
      if (fallas.length > 0) avisos.push(`No se pudieron rehacer los enlaces de: ${fallas.join(', ')}.`)
      await s.motor.mudarConversaciones(origen, destino).catch(() => {
        avisos.push(
          `Las conversaciones anteriores de ${basename(destino)} quedaron en Claude Code sin mudar.`,
        )
      })
      await s.sesiones.mudarRuta(origen, destino)
      await s.escritos.mudarRuta(origen, destino)
      const c = await s.config.leer()
      const { [origen]: ajuste, ...otros } = c.ajustesIa
      await s.config.guardar({
        pestanas: c.pestanas.map((r) => (r === origen ? destino : r)),
        ajustesIa: ajuste ? { ...otros, [destino]: ajuste } : c.ajustesIa,
        abierto: c.abierto === origen ? destino : c.abierto,
      })
    }
    for (const a of avisos) s.registro.escribir(`Mudanza: ${a}`)
    return { tipo: 'ok', lista: await listar(), avisos }
  }

  ipcMain.handle(CANALES.mudar, async (): Promise<ResultadoMudanza> => {
    await listar()
    const { mudanza } = enDisco
    if (!mudanza) return { tipo: 'error', mensaje: 'No hay nada para mover.' }
    const iridium = await carpetaIridium()
    const destinos = rutasIridium(iridium)
    const pares = CUALES.flatMap((cual) => {
      const origen = mudanza[cual]
      return origen ? [{ cual, origen, destino: destinos[cual] }] : []
    })
    const v = s.ventana()
    const r = await (v
      ? dialog.showMessageBox(v, {
          type: 'question',
          title: 'Mover a la carpeta de Iridium',
          message: `¿Mover ${new Intl.ListFormat('es').format(pares.map((p) => basename(p.origen)))} a ${iridium}?`,
          detail:
            'Se mueven enteras, con su historial de git, a la carpeta .iridium de tu carpeta de proyectos. Iridium ' +
            'rehace los enlaces de tus skills y se lleva las conversaciones de esas carpetas. Tus proyectos no se mueven.',
          buttons: ['Mover', 'Cancelar'],
          defaultId: 0,
          cancelId: 1,
        })
      : null)
    if (r?.response !== 0) return { tipo: 'cancelada' }
    mudando = true
    try {
      return await mudarCarpetas(pares)
    } finally {
      mudando = false
    }
  })

  // Al abrir, el motor se verifica aparte: la grilla no lo espera (05-arquitectura.md › Abrir la app).
  // La carpeta de la Biblioteca se sabe antes: Codex se abre al verificar y se queda con las variables de ese momento.
  void (async () => {
    if (s.biblioteca.fija) return
    const [iridium, antes] = await Promise.all([carpetaIridium(), anteriores()])
    const { rutas } = await prepararCarpetaIridium(iridium, false, antes)
    // Se pone siempre: si a Iridium lo abrió otro Iridium, la que hereda es la del otro.
    if (!bibliotecaAbierta)
      process.env[VARIABLE_BIBLIOTECA] = rutas.biblioteca ?? rutasIridium(iridium).biblioteca
  })()
    .catch(() => {})
    .then(() => verificarMotor())
    .finally(() => motorVerificado())
  void arranque.iniciar()
  avance.iniciar()
  armados?.vigilar()
  sincronia.vigilar()
  let durmioDesde: number | null = null

  return {
    comentarios,
    enMarcha: (reinicia = false) => [
      ...conversaciones.enMarcha(),
      ...(reinicia ? [] : programasDeEncargos()),
    ],
    pedirCierre: (pedido) => {
      // El programa de un encargo corre en la carpeta del proyecto: también sigue solo al volver a abrir (T-348).
      const programas = programasDeEncargos()
      enviar(CANALES.pedirCierre, {
        ...pedido,
        encargos: pedido.trabajando.filter((r) => paralelo?.deQuien(r)?.encargo || programas.includes(r))
          .length,
      })
    },
    alVolver() {
      if (estadoMotor.tipo === 'listo') void uso.alVolver()
    },
    async terminarDeGuardar() {
      // Lo último que manda la ventana al cerrarse llega un instante después: se le da ese momento.
      await new Promise((r) => setTimeout(r, 150))
      // Una carpeta que se está dando o juntando termina antes de salir (T-430): cortada, quedaría a medias.
      encargos?.cerrando()
      await encargos?.quietos(ESPERA_A_MITAD_MS)
      await Promise.race([
        Promise.all([
          ...enCurso,
          subidas.subirTodo(),
          ideasPorGuardar?.guardarTodo(),
          enlaces.guardarYa(),
          encargos?.guardarYa(),
        ]),
        new Promise((r) => setTimeout(r, 3000)),
      ])
    },
    alSuspender: () => {
      durmioDesde = Date.now()
      arranque.alSuspender()
    },
    alDespertar: () => {
      void arranque.alDespertar()
      if (durmioDesde !== null) void turno?.desperto(Date.now() - durmioDesde)
      durmioDesde = null
    },
    alApagarse: () => turno?.seApaga(),
    async sinElUsuario() {
      while (turno?.activo) await new Promise((r) => setTimeout(r, 30_000))
    },
    cerrarPlugins: () => {
      for (const r of confirmaciones.values()) r(false)
      confirmaciones.clear()
      anfitrion?.cerrarTodo()
    },
    vistasPlugins,
    comentarPlugins,
    carpetaBiblioteca,
    async guardarEnBiblioteca(carpeta, args) {
      const donde = await carpetaBiblioteca()
      if (s.biblioteca.fija || donde === s.biblioteca.semilla)
        return {
          ok: false,
          texto: 'No se guardó: la carpeta Biblioteca todavía no está lista. Prueba de nuevo en un momento.',
        }
      await paraleloListo
      // Desde la copia de un frente, el proyecto es el suyo.
      const proyecto = paralelo?.deQuien(normalize(carpeta))?.proyecto ?? carpeta
      return guardarDesdeIa(
        {
          escritor: biblioteca,
          carpeta: donde,
          semilla: s.biblioteca.semilla,
          proyecto: await nombreDeProyecto(proyecto),
          privado: await privadoDeEstaPc(await raiz(), proyecto, !deIridiumAparte(normalize(proyecto))),
        },
        args,
      )
    },
    async carpetaIdeas() {
      // Se conoce con la primera lista; si tarda, no se espera más que un momento.
      await Promise.race([discoPreparado, new Promise((r) => setTimeout(r, 5000))])
      return enDisco.rutas.ideas
    },
    registroDeIdeas,
    async informeParaIa(carpeta, args) {
      await paraleloListo
      const ruta = normalize(carpeta)
      if (deIridiumAparte(ruta) || paralelo?.deQuien(ruta))
        return { ok: false, texto: 'El informe de avance se da en el chat del proyecto, no acá.' }
      const n = args.repetir
      const texto = await conversaciones.informePorHerramienta(
        ruta,
        Number.isInteger(n) ? (n as number) : null,
      )
      return texto === null
        ? {
            ok: false,
            texto:
              'El usuario no escribió en este turno, así que no lo va a leer ahora: el informe se da cuando lo pide él.',
          }
        : { ok: true, texto }
    },
    encargosParaIa: {
      async rol(carpeta) {
        await paraleloListo
        return (await encargos?.rol(normalize(carpeta))) ?? null
      },
      async usar(carpeta, herramienta, args) {
        await paraleloListo
        return (
          (await encargos?.paraIa(normalize(carpeta), herramienta, args)) ?? {
            ok: false,
            texto: 'Este proyecto no trabaja por encargos.',
          }
        )
      },
    },
    async enlacesParaIa(carpeta, herramienta, args) {
      await Promise.race([discoPreparado, new Promise((r) => setTimeout(r, 5000))])
      const igual = (a: string, b: string) => normalize(a).toLowerCase() === normalize(b).toLowerCase()
      const ideas = enDisco.rutas.ideas
      if (ideas && igual(carpeta, ideas)) return enlaces.paraIa(herramienta, args, { tipo: 'inicio' })
      // La copia de un frente en paralelo ve los de su proyecto.
      const ruta = paralelo?.deQuien(carpeta)?.proyecto ?? carpeta
      const p = (await proyectosParaEnlaces()).find((x) => igual(join(raizActual, x.carpeta), ruta))
      if (!p) return { ok: false, texto: 'Esta carpeta no es un proyecto: no tiene enlaces.' }
      return enlaces.paraIa(herramienta, args, { tipo: 'proyecto', carpeta: p.carpeta })
    },
    cerrar() {
      entrada?.cerrar()
      turno?.cerrar()
      esperado?.dejar()
      encargos?.cerrando()
      void celular?.cerrar()
      arranque.cerrar()
      avance.cerrar()
      apagado.cerrar()
      cerrado.cerrar()
      armados?.cerrar()
      sincronia.cerrar()
      subidas.cerrar()
      ideasPorGuardar?.cerrar()
      uso.cerrar()
      conversaciones.cerrarTodo()
      anfitrion?.cerrarTodo()
      vigilancia?.cerrar()
      vigilanciaIridium?.cerrar()
      for (const canal of Object.values(CANALES)) ipcMain.removeHandler(canal)
    },
  }
}
