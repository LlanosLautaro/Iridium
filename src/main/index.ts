// Ventana, menú y ciclo de vida de la app (05-arquitectura.md › Estructura del repo).
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { cpus, homedir, tmpdir, uptime } from 'node:os'
import { basename, dirname, join, normalize } from 'node:path'
import { pathToFileURL } from 'node:url'
import {
  app,
  BrowserWindow,
  crashReporter,
  ipcMain,
  Menu,
  powerMonitor,
  protocol,
  screen,
  session,
  shell,
  webContents,
} from 'electron'
import { CANALES } from '../compartido/puente'
import { PUERTO_REVISION } from '../compartido/revision'
import { repoDeLasVersiones } from '../compartido/versiones'
import { controlarProyecto } from './app/control'
import { nombresDePedidos } from './app/ideas'
import { contextoMcp } from './app/mcp-iridium'
import type { ParaPublicar } from './app/publicar-tienda'
import { Revision } from './app/revision/recibir'
import { atenderHookCodex, TurnoPc } from './app/turno-pc'
import { VistasDeSitios } from './app/vista-de-sitio'
import { paraLaVista } from './app/vista-previa'
import { PUERTO_CELULAR } from './core/celular'
import { elegirComplementos } from './core/complementos'
import { ENCABEZADO_CONTROL } from './core/control'
import { enCurso } from './core/en-curso'
import { ID_DE_WINDOWS } from './core/identidad'
import { padresQueVigilar, procesoVive, vigilarPadres } from './core/padre'
import { resumirUso, textoMemoria, textoUso, VigiaMemoria, VigiaUsoAlto } from './core/salud'
import { esDuenoDelCatalogo, repoDeInstaladores, repoDelCatalogo } from './core/tienda'
import { abrirDeFondo, UsoDeIridium } from './core/uso-iridium'
import { comoAbrir, type VentanaGuardada } from './core/ventana'
import { zoomSiguiente } from './core/zoom'
import { Actualizador } from './infra/actualizador'
import { actualizableElectron } from './infra/actualizador-electron'
import { arreglarAnclados, carpetaAnclados } from './infra/anclados'
import { apagadorDePc } from './infra/apagar-pc'
import { lectorApks } from './infra/apk-proyectos'
import { CARPETA_APP_CELULAR } from './infra/app-celular'
import { ArchivoArmados } from './infra/armados'
import { ArchivoArranques } from './infra/arranques'
import { CARPETA_PUBLICADA } from './infra/biblioteca-guardada'
import { ARCHIVO_OFICIAL, bibliotecaOficial } from './infra/biblioteca-oficial'
import { BibliotecaPublicada } from './infra/biblioteca-publicada'
import { ArchivoBorradores } from './infra/borradores'
import { buscarPc } from './infra/capacidades'
import { ClonCatalogo, cuentasDeGithub, type RemotoCatalogo, remotoDeGithub } from './infra/catalogo-tienda'
import { consolaDelComplementoPc, recursosCodexEscritorio } from './infra/codex-escritorio'
import { ArchivoConfig } from './infra/config'
import { Consolas } from './infra/consolas'
import { nombreDeTubo, servirControl, VARIABLE_CONTROL } from './infra/control-comando'
import { deQuien, leerArchivoCopias } from './infra/copias'
import { ArchivoAbiertos } from './infra/diseno/abiertos'
import { CapturasMaquetas } from './infra/diseno/capturas'
import { FotografoElectron } from './infra/diseno/fotografo'
import { PapeleraDiseno } from './infra/diseno/papelera'
import { ESQUEMA_MAQUETA, MaquetasAbiertas } from './infra/diseno/protocolo'
import { ArchivoVistos } from './infra/diseno/vistos'
import { ArchivoEscritos } from './infra/escritos'
import { Fotos } from './infra/fotos'
import { githubFalso, githubReal } from './infra/github'
import { githubDePrueba, REPO_DE_PRUEBA } from './infra/github-de-prueba'
import { fijarHiloProyectos } from './infra/hilo-proyectos'
import { imagenesElectron } from './infra/imagenes'
import { ESQUEMA_IMAGENES_DOCS } from './infra/imagenes-docs'
import { type ApiDeInstaladores, apiDeGithub, apiEnCarpeta } from './infra/instaladores-tienda'
import { ArchivoListaRecordada } from './infra/lista-recordada'
import { MandadasTienda } from './infra/mandadas-tienda'
import { ESQUEMA_MASCOTAS } from './infra/mascota-protocolo'
import { type ServidorMcp, servirMcp } from './infra/mcp-iridium'
import { abrirEnNavegador } from './infra/navegador'
import { archivoNovedades } from './infra/novedades'
import { fijarCarpetaFramework } from './infra/novedades-framework'
import { darNumero, instalarComando, instalarRepaso, ponerEnPath } from './infra/numeros'
import { repasarCapturas, rutaDelOcr } from './infra/ocr'
import { grabarPerfilDelArranque } from './infra/perfil'
import { leerPlanDeLaCuenta } from './infra/plan-cuenta'
import { datosDeLaPC, nombresDeProyectos, raizDelRepo } from './infra/privado-de-la-pc'
import { publicarSola, VigiaPublicar } from './infra/publicar-sola'
import { cerrarPuentesDelNavegador } from './infra/puente-navegador'
import { leerCarpetas } from './infra/raiz'
import { redDeLaPc, redFalsa } from './infra/red-local'
import { nombreDelDia, Registro } from './infra/registro'
import { repasarApk, repasarInstalador, rutaDelSieteZip } from './infra/repaso-instalador'
import { ArchivoRevision } from './infra/revision/datos'
import { despuesDeCopiar, instalarExtension } from './infra/revision/extension'
import { capturarPantalla } from './infra/revision/pantalla'
import { lineasDeComandosDelPuerto } from './infra/revision/puerto'
import { arrancarReceptor, type Receptor } from './infra/revision/receptor'
import { MarcaDeSesion, medirMemoria, procesosHijos, volcadosDesde } from './infra/salud'
import { ArchivoSesiones } from './infra/sesiones'
import { VigiaSinArmar } from './infra/sin-armar'
import { skillsDelProyectoParaCodex, skillsPropiasParaCodex } from './infra/skills'
import {
  correrInstalador,
  estaAbierta,
  LectorTienda,
  marcarDeInternet,
  versionesDeLosExe,
} from './infra/tienda'
import {
  abrirDeMuestra,
  correrDeMuestra,
  pedirDeMuestra,
  REPO_MUESTRA,
  repasarDeMuestra,
  versionesDeMuestra,
} from './infra/tienda-muestra'
import { carpetaDelActualizador, type VentanaActualizando } from './infra/ventana-actualizando'
import { VigiaVersionNueva } from './infra/version-nueva'
import { exeInstalado, leerCodigoLocal, servirVersiones, vigilarArchivo } from './infra/versiones-locales'
import { type Puente, registrarPuente } from './ipc/puente'
import { crearMotorCodex, type MotorCodex, rutaCodex } from './motor/codex'
import { turnoDemoFalso } from './motor/demo-falsa'
import { conGrabada, crearMotorGrabado } from './motor/grabado'
import { crearMotorFalso, crearMotorQueFalla, type Motor } from './motor/motor'
import { codexDesdeMotor, crearMotorRepartidor, leerCodex } from './motor/repartidor'
import { crearMotorSdk } from './motor/sdk'
import { ESQUEMA_PLUGINS } from './plugins/pagina'

/**
 * Lo que dibuja Windows, del único tema, el negro (D-104): el fondo de la ventana antes de la primera pintura (`--fondo`)
 * y los tres botones de la barra de título, que es propia (D-041), sobre el fondo (`--texto-2`).
 */
const COLORES = { fondo: '#000000', barra: '#000000', simbolos: '#a3a3a3' }
const ALTO_BARRA = 36
/**
 * El alto de los tres botones de Windows: el de la barra menos su línea de abajo (`border-bottom` de `.titulo`), para
 * que la línea siga debajo de ellos y se vean parte de la misma barra; a 36 la tapaban.
 */
function altoBotonesVentana(z: number): number {
  return Math.floor((ALTO_BARRA - 1) * z)
}
grabarPerfilDelArranque()
/** El tamaño de la ventana (Defecto 17): la barra de Windows de arriba crece con él. */
let zoom = 1
/** Cuánto lleva Iridium sin usarse (T-67): Actualizar solo reinicia recién ahí. */
const uso = new UsoDeIridium()

// Las pruebas y las herramientas abren la ventana sin que se vea (D-072): fuera de la pantalla y de la barra de tareas.
// Chromium deja de dibujar las ventanas que cree tapadas; ahí se lo saca, para que las capturas salgan.
const oculta = process.env.IRIDIUM_OCULTA === '1'
if (oculta) app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion')

// La letra sin el suavizado de colores de Windows (ClearType): sobre negro deja bordes rosas y verdes que cambian al
// desplazar (R-51). Así se suaviza en gris, igual en reposo y al desplazar, como en las maquetas.
app.commandLine.appendSwitch('disable-lcd-text')

// Datos del Centro en %APPDATA%\Centro de Desarrollo (05-arquitectura.md › Modelo de datos). Las pruebas usan
// una carpeta aparte (IRIDIUM_DATOS) y el motor falso (IRIDIUM_MOTOR=falso), que no gasta uso.
const carpetaDatos = process.env.IRIDIUM_DATOS ?? join(app.getPath('appData'), 'Centro de Desarrollo')
const config = new ArchivoConfig(join(carpetaDatos, 'config.json'))
const datosRevision = new ArchivoRevision(join(carpetaDatos, 'revision.json'))
/** Los proyectos abiertos en Diseño: el protocolo `maqueta:` y la grande solo cargan sus `docs/diseno/` (S-4). */
const maquetas = new MaquetasAbiertas()
/** Las miniaturas como capturas (T-170): la ventana escondida que las dibuja y las imágenes guardadas en los datos. */
const fotografo = new FotografoElectron()
const capturas = new CapturasMaquetas(join(carpetaDatos, 'miniaturas'), fotografo)
/** Las maquetas enteras para Diseño en el celular (T-274): otra ventana escondida, que las dibuja con todo su alto. */
const fotografoEntero = new FotografoElectron('entera')
const capturasEnteras = new CapturasMaquetas(join(carpetaDatos, 'maquetas-enteras'), fotografoEntero)
/** La papelera de Diseño (T-260): un mes para recuperar lo que la sección saca; al arrancar se borra lo vencido. */
const papeleraDiseno = new PapeleraDiseno(join(carpetaDatos, 'papelera-diseno'))
/** Las capturas de la Tienda desde una maqueta (T-182): otra ventana escondida, a tamaño de ficha. */
const fotografoTienda = new FotografoElectron('ficha')
// Las miniaturas de Diseño piden `maqueta://<id>/…` (S-4): se registra antes de que la app esté lista.
protocol.registerSchemesAsPrivileged([
  { scheme: ESQUEMA_MAQUETA, privileges: { standard: true, supportFetchAPI: false } },
  // Las páginas de los plugins con código (frente Plugins, PG-I2): `iridium-plugin://<carpeta>/`.
  ESQUEMA_PLUGINS,
  // Las mascotas (D-352): `mascota://iridium/<id>.svg`, siempre como imagen.
  ESQUEMA_MASCOTAS,
  // Las imágenes de los documentos de un proyecto en Docs y en el chat (R-219).
  ESQUEMA_IMAGENES_DOCS,
])

if (process.env.IRIDIUM_DATOS) app.setPath('userData', join(carpetaDatos, 'electron'))
// La app armada arranca parada en su carpeta (el acceso directo, el ayudante que la abre) y lo que lanza la hereda: un
// VS Code o una consola que siga abierta después de Iridium traba esa carpeta y la versión nueva no entra («Windows no
// soltó la carpeta», T-132). Se para en la carpeta del usuario, que ninguna actualización mueve.
if (app.isPackaged) process.chdir(homedir())

/**
 * Las carpetas por defecto (D-083): la de proyectos y la carpeta Iridium, en Documentos. Con IRIDIUM_DATOS, dentro de
 * esa carpeta: las pruebas nunca crean nada en Documentos.
 */
const porDefecto = (nombre: string) =>
  process.env.IRIDIUM_DATOS ? join(carpetaDatos, nombre) : join(app.getPath('documents'), nombre)
const raizInicial = async () => porDefecto('Proyectos')

// El registro del día (05-arquitectura.md › Errores y registros): arranques, errores del motor y fallas de lectura.
const registro = new Registro(join(carpetaDatos, 'registros'))
const marca = new MarcaDeSesion(join(carpetaDatos, 'registros'), app.getVersion())
registro.escribir(`Arranca Iridium ${app.getVersion()}${app.isPackaged ? '' : ' (desarrollo)'}`)
void registro.limpiar()
// Abierta por una prueba o una herramienta (Playwright la lanza con su puerto de depuración), se cierra sola si quien
// la abrió ya no está (D-322): una prueba cortada a la mitad no deja un Iridium escondido gastando procesador.
vigilarPadres(
  padresQueVigilar(
    process.env.IRIDIUM_PADRE,
    app.commandLine.hasSwitch('remote-debugging-port'),
    process.ppid,
  ),
  procesoVive,
  (padre) => {
    registro.escribir(`Quien abrió esta prueba ya no está (proceso ${padre}): Iridium se cierra solo`)
    app.quit()
    // Si el cierre normal se traba, a la fuerza y con todo lo que cuelga de ella (consolas, la IA falsa).
    setTimeout(() => {
      try {
        spawn('taskkill', ['/PID', String(process.pid), '/T', '/F'], {
          detached: true,
          stdio: 'ignore',
          windowsHide: true,
        }).unref()
      } catch {
        // Sin taskkill, al menos ella.
      }
      setTimeout(() => app.exit(0), 2000)
    }, 5000)
  },
)
process.on('uncaughtException', (e) => {
  registro.escribir(`Error sin atrapar: ${e.stack ?? e.message}`)
  console.error(e)
})
// Si Iridium se cae entero (T-184), Electron deja un volcado en `crashDumps` (no se manda a ningún lado) y el próximo
// arranque lo nombra en el registro.
crashReporter.start({ uploadToServer: false })
process.on('unhandledRejection', (e) => {
  registro.escribir(
    `Promesa rechazada sin atrapar: ${e instanceof Error ? (e.stack ?? e.message) : String(e)}`,
  )
})

// La extensión de la Revisión se copia a su carpeta fija (si cambió) antes de que nada la cargue. Con
// IRIDIUM_REVISION=no no se copia (pruebas que no la usan).
const extensionCopiada: Promise<unknown> =
  process.env.IRIDIUM_REVISION === 'no'
    ? Promise.resolve()
    : instalarExtension(
        app.isPackaged
          ? join(process.resourcesPath, 'extension')
          : join(app.getAppPath(), 'out', 'extension'),
        join(carpetaDatos, 'extension'),
      ).catch((e) => console.error('Revisión: no se pudo copiar la extensión', e))

// El comando de los números (D-254 › 4): se copia a los datos y su carpeta va al PATH, que heredan las sesiones de
// Claude y de Codex. En el PATH desde ya: las sesiones se abren después, cuando el script ya está copiado.
const herramientas = join(carpetaDatos, 'herramientas')
ponerEnPath(herramientas)
void instalarComando(
  app.isPackaged
    ? join(process.resourcesPath, 'herramientas')
    : join(app.getAppPath(), 'recursos', 'herramientas'),
  herramientas,
).catch((e) =>
  registro.escribir(`No se pudo copiar los comandos de las IA: ${e instanceof Error ? e.message : e}`),
)
// El repaso de privacidad para el script de publicar de cada app (D-304): el comando armado y su 7-Zip, al lado.
void instalarRepaso(
  app.isPackaged ? join(process.resourcesPath, 'tienda') : join(app.getAppPath(), 'out', 'tienda'),
  herramientas,
).catch((e) =>
  registro.escribir(`No se pudo copiar el repaso de privacidad: ${e instanceof Error ? e.message : e}`),
)

// La Tienda (T-182, D-295): el catálogo es el de `package.json` › `iridium.tienda` (o `IRIDIUM_TIENDA`); sin él, la
// sección no aparece. Las pruebas usan uno de muestra en una carpeta (`IRIDIUM_TIENDA_MUESTRA`), sin internet y con un
// instalador que no es un programa. Instalar baja a `%TEMP%\iridium-tienda` (D-295 › Lo que guarda Iridium).
function armarTienda(): NonNullable<Parameters<typeof registrarPuente>[0]['tienda']> | null {
  const carpeta = join(carpetaDatos, 'tienda')
  const localAppData =
    process.env.IRIDIUM_LOCALAPPDATA ?? process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local')
  const instalar = {
    localAppData,
    temporal: join(tmpdir(), 'iridium-tienda'),
    marcar: marcarDeInternet,
    // Actualizar (D-338): la versión de cada app instalada y si está abierta.
    versionesDe: versionesDeLosExe,
    abierta: estaAbierta,
    // Las apps de Android mandadas al celular (D-338 › Android).
    mandadas: new MandadasTienda(join(carpeta, 'apk')),
  }
  // Publicar y Sacar (D-295): el clon del catálogo en los datos, el repaso de privacidad con el 7-Zip y el OCR de Iridium.
  const recursos = { armada: app.isPackaged, recursos: process.resourcesPath, app: app.getAppPath() }
  const paraPublicar = (
    lector: LectorTienda,
    catalogo: string,
    remoto: RemotoCatalogo,
    cuentas: () => Promise<string[]>,
    repasar: ParaPublicar['repasarInstalador'],
    instaladores: ApiDeInstaladores,
    repasarElApk: ParaPublicar['repasarApk'],
  ): ParaPublicar => ({
    lector,
    catalogo,
    remoto,
    localAppData,
    apks: lectorApks(),
    instaladores,
    repasarApk: repasarElApk,
    clon: new ClonCatalogo(join(carpeta, 'clon'), remoto),
    cuentas,
    carpeta,
    temporal: join(tmpdir(), 'iridium-tienda'),
    privado: (proyecto) => {
      const raiz = raizDelRepo(proyecto)
      return { privado: datosDeLaPC(raiz), nombres: nombresDeProyectos(raiz) }
    },
    repasarInstalador: repasar,
    repasarCapturas: (imagenes, reglas, nombre) =>
      repasarCapturas({ imagenes, script: rutaDelOcr(recursos), reglas, nombre }),
    imagenes: imagenesElectron,
    ahora: () => new Date(),
  })
  const muestra = process.env.IRIDIUM_TIENDA_MUESTRA
  if (muestra) {
    const lector = new LectorTienda(carpeta, REPO_MUESTRA, pedirDeMuestra(muestra))
    return {
      ...instalar,
      lector,
      correr: correrDeMuestra(localAppData),
      versionesDe: versionesDeMuestra,
      abrir: abrirDeMuestra(muestra),
      // El catálogo de muestra es un repo de git en la carpeta; la cuenta dueña es «muestra».
      publicar: paraPublicar(
        lector,
        REPO_MUESTRA,
        { url: join(muestra, 'catalogo'), crear: async () => undefined },
        async () => ['muestra'],
        repasarDeMuestra,
        // El repo de instaladores de muestra, en la carpeta que lee la Tienda de muestra (D-338).
        apiEnCarpeta(join(muestra, 'versiones'), repoDeInstaladores(REPO_MUESTRA)),
        async () => ({ hallazgos: [], archivos: 1, propios: 1 }),
      ),
    }
  }
  // `IRIDIUM_TIENDA=no`: sin Tienda aunque `package.json` tenga catálogo (la prueba de la sección que no aparece).
  if (process.env.IRIDIUM_TIENDA === 'no') return null
  let repo = repoDelCatalogo(process.env.IRIDIUM_TIENDA)
  if (!repo)
    try {
      const pkg = JSON.parse(readFileSync(join(app.getAppPath(), 'package.json'), 'utf8')) as {
        iridium?: { tienda?: unknown }
      }
      repo = repoDelCatalogo(pkg.iridium?.tienda)
    } catch {
      repo = null
    }
  if (!repo) return null
  const lector = new LectorTienda(carpeta, repo)
  const github = process.env.IRIDIUM_GITHUB === 'falso' ? githubFalso() : githubReal()
  const sieteZip = rutaDelSieteZip(recursos)
  return repo
    ? {
        ...instalar,
        lector,
        publicar: paraPublicar(
          lector,
          repo,
          remotoDeGithub(repo, async (nombre) => {
            await github.crear({ nombre, privado: false })
          }),
          cuentasDeGithub,
          (instalador, proyecto) => {
            const raiz = raizDelRepo(proyecto)
            return repasarInstalador({
              instalador,
              sieteZip,
              privado: datosDeLaPC(raiz),
              proyectos: nombresDeProyectos(raiz),
            })
          },
          // Lo público (D-338): el repo de instaladores, al lado del catálogo; `IRIDIUM_GITHUB=falso`, en una carpeta.
          process.env.IRIDIUM_GITHUB === 'falso'
            ? apiEnCarpeta(join(tmpdir(), 'iridium-github-falso', 'instaladores'), repoDeInstaladores(repo))
            : apiDeGithub(repoDeInstaladores(repo)),
          (apk, proyecto) => {
            const raiz = raizDelRepo(proyecto)
            return repasarApk({
              apk,
              sieteZip,
              privado: datosDeLaPC(raiz),
              proyectos: nombresDeProyectos(raiz),
            })
          },
        ),
        correr: correrInstalador,
        abrir: async (exe) => {
          const error = await shell.openPath(exe)
          if (error) throw new Error(error)
        },
      }
    : null
}

// El control a pedido (T-183): `iridium-control` se lo pide a Iridium por un tubo con nombre al azar, que va en el
// entorno de las sesiones como el PATH. Solo lee: corre el mismo control del fin de turno.
const tuboControl = nombreDeTubo()
process.env[VARIABLE_CONTROL] = tuboControl
servirControl(tuboControl, controlarProyecto).catch((e) =>
  registro.escribir(`No se pudo abrir el control a pedido: ${e instanceof Error ? e.message : e}`),
)

/**
 * Una IA por vez usa la PC (T-166, D-279): el turno es uno solo para todas las conversaciones de Iridium. El puente le
 * dice después de quién es cada copia y a quién avisar. Codex lo pide por el servidor del conector (T-234).
 */
const turnoPc = new TurnoPc()

// El conector de Iridium (T-118): la biblioteca y el control como herramientas de la IA, en cada conversación de
// Claude y de Codex. Un servidor local con una llave por proyecto; si no abre, las conversaciones van sin él.
let servidorMcp: ServidorMcp | null = null
/** De dónde se lee la biblioteca: también la sabe el puente; mientras no está, la que trae la app. */
let bibliotecaMcp: () => Promise<string> = async () => process.env.IRIDIUM_BIBLIOTECA ?? semillaBiblioteca()
/** La carpeta Ideas, para los pedidos a Iridium (D-374): la sabe el puente, que se arma después. */
let carpetaIdeasMcp: () => Promise<string | null> = async () => null
/** Los enlaces del usuario para la IA (EN-I2): los tiene el puente, el único que los escribe. */
let enlacesMcp: Puente['enlacesParaIa'] | null = null
/** Los encargos (D-414): también los tiene el puente. */
let encargosMcp: Puente['encargosParaIa'] | null = null
/** Lo que una IA suma o corrige en la Biblioteca (E-83): escribe el puente, el único. */
let guardarEnBibliotecaMcp: Puente['guardarEnBiblioteca'] | null = null
/** El informe de avance (T-389): lo junta el puente. */
let informeMcp: Puente['informeParaIa'] | null = null
/** Lo que se escribe en las ideas queda solo en git (T-435): también lo guarda el puente. */
let guardadoMcp: Puente['registroDeIdeas'] | null = null
/** Quién pidió cada pedido que llegó al proyecto de Iridium (D-378): en los datos de esta PC, nunca en el repo. */
const nombresPedidos = nombresDePedidos(join(carpetaDatos, 'pedidos.json'))
/** El proyecto de Iridium en esta PC (la carpeta de su código, D-198), adonde van los pedidos; null en otra PC. */
const iridiumParaPedidos = () =>
  release
    ? {
        carpeta: dirname(release),
        nombres: nombresPedidos,
        ...(guardadoMcp ? { registro: guardadoMcp(dirname(release)) } : {}),
      }
    : null
servirMcp(
  (carpeta) =>
    contextoMcp(carpeta, {
      version: app.getVersion(),
      biblioteca: () => bibliotecaMcp(),
      numerar: (carpeta, tipo) => darNumero(join(carpetaDatos, 'numeros'), carpeta, tipo),
      frenteDeCopia: async (carpeta) =>
        deQuien(await leerArchivoCopias(carpetaDatos), carpeta)?.frente ?? null,
      carpetaIdeas: () => carpetaIdeasMcp(),
      enlaces: async (carpeta, herramienta, args) =>
        enlacesMcp?.(carpeta, herramienta, args) ?? {
          ok: false,
          texto: 'Iridium todavía está abriendo: prueba en un momento.',
        },
      iridium: iridiumParaPedidos(),
      guardarEnBiblioteca: async (carpeta, args) =>
        guardarEnBibliotecaMcp?.(carpeta, args) ?? {
          ok: false,
          texto: 'Iridium todavía está abriendo: prueba en un momento.',
        },
      informe: async (carpeta, args) =>
        informeMcp?.(carpeta, args) ?? {
          ok: false,
          texto: 'Iridium todavía está abriendo: prueba en un momento.',
        },
      encargos: {
        rol: async (carpeta) => (await encargosMcp?.rol(carpeta)) ?? null,
        usar: async (carpeta, herramienta, args) =>
          encargosMcp?.usar(carpeta, herramienta, args) ?? {
            ok: false,
            texto: 'Iridium todavía está abriendo: prueba en un momento.',
          },
      },
    }),
  0,
  (carpeta, cuerpo, senal) => atenderHookCodex(turnoPc, carpeta, cuerpo, senal),
)
  .then((s) => {
    servidorMcp = s
  })
  .catch((e) =>
    registro.escribir(`No se pudo abrir el conector de Iridium: ${e instanceof Error ? e.message : e}`),
  )
const conexionIridium = (carpeta: string) => servidorMcp?.conexion(carpeta) ?? null
// Solo pruebas: con el motor falso no hay una IA que use el conector; la prueba le habla por HTTP como ella.
if (process.env.IRIDIUM_MOTOR === 'falso')
  (globalThis as { conexionIridium?: typeof conexionIridium }).conexionIridium = conexionIridium

// Revisión de Iridium, en modo desarrollo y en la versión armada (D-052): F8 comenta la app y el comentario llega a su
// proyecto (docs/modulos/revision/diseno-tecnico.md › Ayudante de Electron). Las pruebas (con datos aparte) no la cargan,
// salvo la de F8 sobre una maqueta: IRIDIUM_AYUDANTE=1 carga el de siempre y, con una ruta, ese ayudante (una copia de
// la extensión con otro puerto). Va después de copiar la extensión: con la carpeta a medias, F8 no andaba.
const ayudante = process.env.IRIDIUM_AYUDANTE
if (!process.env.IRIDIUM_DATOS || ayudante)
  void despuesDeCopiar(extensionCopiada, () =>
    import(
      pathToFileURL(
        ayudante && ayudante !== '1' ? ayudante : join(carpetaDatos, 'extension', 'electron', 'ayudante.mjs'),
      ).href
    ).then((m) => m.revision()),
  )

/** En la app instalada, Claude Code está fuera del archivo comprimido: el SDK no puede ejecutarlo desde adentro. */
function rutaClaudeInstalado(): string | undefined {
  if (!app.isPackaged) return undefined
  const requerir = createRequire(import.meta.url)
  const sdk = requerir.resolve('@anthropic-ai/claude-agent-sdk')
  const exe = createRequire(sdk).resolve('@anthropic-ai/claude-agent-sdk-win32-x64/claude.exe')
  return exe.replace(/app\.asar([\\/])/, 'app.asar.unpacked$1')
}

/** Con IRIDIUM_FALSO_PREGUNTA=1, la IA falsa deja una `Q-n` en cada turno (las pruebas de H-5). */
async function dejarPreguntaFalsa(carpeta: string): Promise<void> {
  if (process.env.IRIDIUM_FALSO_PREGUNTA !== '1') return
  const ruta = join(carpeta, 'docs', 'estado.md')
  const texto = await readFile(ruta, 'utf8')
  const n = Math.max(0, ...[...texto.matchAll(/Q-(\d+)/g)].map((m) => Number(m[1]))) + 1
  const q = `- **Q-${n} — ¿La prueba del motor falso funciona?**\n  Tipo: prueba · frena\n`
  await writeFile(ruta, texto.replace(/(## Preguntas abiertas\r?\n)(\(ninguna\)\r?\n)?/, `$1${q}`))
}

/**
 * Con IRIDIUM_FALSO_MAL=1, la IA falsa deja una `Q-n` sin la línea «Tipo:» y la corrige cuando el control se la
 * devuelve (OR-2); con IRIDIUM_FALSO_MAL=terco, no la corrige.
 */
async function escribirMalFalso(carpeta: string, texto: string): Promise<void> {
  const modo = process.env.IRIDIUM_FALSO_MAL
  if (modo !== '1' && modo !== 'terco') return
  const ruta = join(carpeta, 'docs', 'estado.md')
  const antes = await readFile(ruta, 'utf8')
  if (texto.startsWith(ENCABEZADO_CONTROL)) {
    if (modo === '1')
      await writeFile(ruta, antes.replace('  Contexto: sin tipo.', '  Tipo: consulta\n  Contexto: con tipo.'))
    return
  }
  const n = Math.max(0, ...[...antes.matchAll(/Q-(\d+)/g)].map((m) => Number(m[1]))) + 1
  const q = `- **Q-${n} — ¿La escribió mal el motor falso?**\n  Contexto: sin tipo.\n`
  await writeFile(ruta, antes.replace(/(## Preguntas abiertas\r?\n)(\(ninguna\)\r?\n)?/, `$1${q}`))
}

/**
 * La IA falsa, con el pedido de Pasar al framework (F-9, T-49), deja el proyecto con framework: `**Framework:**` con la
 * fecha de hoy en `docs/README.md`, un `docs/trabajo.md` y, si era una carpeta simple, un `docs/estado.md` mínimo. Así las pruebas ven que
 * sale de los de afuera. No arregla otra cosa: lo que el control marque, queda.
 */
async function pasarAlFrameworkFalso(carpeta: string, texto: string): Promise<void> {
  if (!texto.includes('pasar-al-framework.md')) return
  const hoy = new Date().toISOString().slice(0, 10)
  await mkdir(join(carpeta, 'docs'), { recursive: true })
  const estado = join(carpeta, 'docs', 'estado.md')
  if (!existsSync(estado))
    await writeFile(
      estado,
      `# Estado del proyecto\n\n**Última actualización:** ${hoy}\n\n## Hito actual\n0 — Idea cruda — en curso\n\n## Preguntas abiertas\n(ninguna)\n\n## Próximo paso\nContar la idea.\n`,
    )
  const trabajo = join(carpeta, 'docs', 'trabajo.md')
  if (!existsSync(trabajo)) await writeFile(trabajo, '# Trabajo\n')
  const ruta = join(carpeta, 'docs', 'README.md')
  const antes = await readFile(ruta, 'utf8').catch(() => '# Docs\n')
  const sinGuia = antes.replace(/^\*\*Formato de la gu[ií]a:\*\*.*\r?\n?/m, '')
  await writeFile(ruta, `${sinGuia.trimEnd()}\n\n**Framework:** ${hoy}\n`)
}

/** Donde están armados los complementos (`pnpm build` › `out/plugins`; en la app, en sus recursos). */
function carpetaPlugins(): string {
  return app.isPackaged ? join(process.resourcesPath, 'plugins') : join(app.getAppPath(), 'out', 'plugins')
}

/**
 * La biblioteca que trae la app (`pnpm build` › `out/biblioteca`; en la app, en sus recursos), con la que se crea y se
 * pone al día la carpeta Biblioteca (D-429). Las pruebas pueden traer otra (`IRIDIUM_SEMILLA`).
 */
function semillaBiblioteca(): string {
  if (process.env.IRIDIUM_SEMILLA) return process.env.IRIDIUM_SEMILLA
  return app.isPackaged
    ? join(process.resourcesPath, 'biblioteca')
    : join(app.getAppPath(), 'out', 'biblioteca')
}

/**
 * La Biblioteca publicada (PL-I30, D-430): sale de donde esta copia baja sus versiones (`app-update.yml`), así que en
 * desarrollo no hay. Publica la PC donde se arma Iridium (`carpetaRelease`), con la sesión de GitHub de la cuenta dueña
 * del repo. Las pruebas usan un GitHub de mentira en la PC (`IRIDIUM_BIBLIOTECA_GITHUB`).
 */
function bibliotecaEnLaNube(): Pick<Parameters<typeof registrarPuente>[0]['biblioteca'], 'nube' | 'oficial'> {
  const prueba = process.env.IRIDIUM_BIBLIOTECA_GITHUB
  const falso = prueba ? githubDePrueba(prueba) : null
  const repo = falso ? REPO_DE_PRUEBA : instalada && !prueba ? repoDeLasVersiones(leerAppUpdate()) : null
  const cuentas = falso?.cuentas ?? cuentasDeGithub
  const oficial = bibliotecaOficial({
    archivo: join(carpetaDatos, CARPETA_PUBLICADA, ARCHIVO_OFICIAL),
    // Un Iridium en desarrollo en la misma PC no tiene `release`, y abre la misma carpeta.
    seArmaAca: release !== null || leerCodigoLocal(carpetaDatos) !== null,
    repo,
    cuentas,
    registrar: (t) => registro.escribir(t),
  })
  if (!repo) return { nube: null, oficial }
  const nube = {
    publicada: new BibliotecaPublicada({
      carpeta: join(carpetaDatos, CARPETA_PUBLICADA),
      repo,
      ...(falso ? { pedir: falso.pedir } : {}),
      api: falso ? apiDeGithub(repo, falso) : apiDeGithub(repo),
      registrar: (t) => registro.escribir(t),
    }),
    // Sin mirar las cuentas si no es la PC donde se arma: abre un proceso de git.
    publica: async () => release !== null && esDuenoDelCatalogo(repo, await cuentas()) !== null,
    // Después del arranque; en las pruebas, enseguida.
    primeraMs: falso ? 500 : 20_000,
  }
  return { nube, oficial }
}
const leerAppUpdate = () => readFileSync(join(process.resourcesPath, 'app-update.yml'), 'utf8')

/**
 * Las consolas adentro (T-116, D-184): Scripts y el inicio de sesión corren en el panel de abajo. Lo que pasa se manda
 * a la ventana; al cerrar Iridium, lo que corre adentro se cierra con él.
 */
const consolas = new Consolas({
  alCambiar: (lista) => mandarAVentana(CANALES.consolasCambio, lista),
  alSalir: (salida) => mandarAVentana(CANALES.salidaConsola, salida),
  alAbrir: (c) => mandarAVentana(CANALES.consolaAbierta, c),
  anotar: (t) => registro.escribir(t),
})

function mandarAVentana(canal: string, dato: unknown): void {
  if (ventana && !ventana.isDestroyed()) ventana.webContents.send(canal, dato)
}

/** El inicio de sesión en una consola del panel (de Iridium, sin proyecto); espera a que termine. */
async function consolaDeIridium(nombre: string, comando: string): Promise<void> {
  if (!consolas.disponible()) throw new Error('La consola de Iridium no cargó.')
  const c = consolas.abrir({ nombre, proyecto: null, cwd: homedir(), comando })
  await consolas.esperar(c.id)
}

/** Donde se buscan los perfiles de los navegadores y uv (`%LOCALAPPDATA%`; en las pruebas, `IRIDIUM_NAVEGADORES`). */
const carpetaLocal =
  process.env.IRIDIUM_NAVEGADORES ?? process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local')

/**
 * Usar la PC (PA-I6, D-189 › 5 y 6): Windows-MCP y uv en la PC, y su instalación en la consola de abajo. En las pruebas
 * (`IRIDIUM_PC_INICIO`, una carpeta de muestra en lugar de `%USERPROFILE%`) con el motor falso, Instalar no baja nada:
 * corre un `echo` y deja un ejecutable de muestra.
 */
function crearPc() {
  const prueba = process.env.IRIDIUM_PC_INICIO
  const inicio = prueba ?? homedir()
  const falsa = prueba !== undefined && process.env.IRIDIUM_MOTOR === 'falso'
  return {
    buscar: () => buscarPc(inicio, carpetaLocal, falsa ? '' : (process.env.PATH ?? '')),
    async consola(nombre: string, comando: string) {
      if (!falsa) return consolaDeIridium(nombre, comando)
      await consolaDeIridium(nombre, `echo ${nombre}`)
      const bin = join(inicio, '.local', 'bin')
      await mkdir(bin, { recursive: true })
      await writeFile(join(bin, comando.startsWith('winget') ? 'uv.exe' : 'windows-mcp.exe'), '')
    },
  }
}

/** Codex, el segundo motor (frente OpenAI): se cierra con Iridium. */
let codex: MotorCodex | null = null

/** Los modelos de Codex del motor falso (`IRIDIUM_FALSO_CODEX=1`). */
const MODELOS_CODEX_FALSOS = [
  {
    id: 'codex:gpt-falso-mini',
    nombre: 'GPT falso mini',
    descripcion: 'El más barato',
    esfuerzos: ['low' as const, 'medium' as const, 'high' as const],
    modeloReal: 'gpt-falso-mini',
    esfuerzoPredeterminado: 'medium' as const,
    motor: 'codex' as const,
  },
]

function crearMotor(): Motor {
  const claude = crearMotorClaude()
  if (process.env.IRIDIUM_MOTOR === 'falso') {
    // IRIDIUM_FALSO_CODEX=1: también Codex, con otro motor falso (frente OpenAI); `=sin-sesion`, sin cuenta de ChatGPT.
    const falsoCodex = process.env.IRIDIUM_FALSO_CODEX
    // `=no-contesta`: Codex falla las dos primeras veces y después anda (T-341).
    if (falsoCodex !== '1' && falsoCodex !== 'sin-sesion' && falsoCodex !== 'no-contesta') return claude
    const pasoMs = Number(process.env.IRIDIUM_FALSO_PASO_MS) || 400
    codex = codexDesdeMotor(
      // Codex no tiene comandos con «/» (OA-I3): lo que empieza con «/» le llega como texto.
      // Usa la PC como Codex (T-234): pide el turno antes de anunciar la herramienta.
      crearMotorFalso({
        pasoMs,
        comandos: false,
        turnoPc,
        pcComoCodex: true,
        alTurno: (carpeta) => dejarPreguntaFalsa(carpeta),
      }),
      MODELOS_CODEX_FALSOS,
      { sinSesion: falsoCodex === 'sin-sesion', noContesta: falsoCodex === 'no-contesta' ? 2 : 0 },
    )
    return crearMotorRepartidor(claude, codex)
  }
  // Codex, si el paquete trae su programa (frente OpenAI, D-240); sin cuenta de ChatGPT no suma nada.
  if (rutaCodex())
    codex = crearMotorCodex({
      plugins: elegirComplementos(carpetaPlugins(), existsSync),
      abrirEnNavegador,
      iridium: conexionIridium,
      turnoPc,
      // Las instrucciones globales del usuario, las mismas que carga Claude (D-263).
      instruccionesUsuario: () =>
        readFile(join(process.env.IRIDIUM_CLAUDE ?? join(homedir(), '.claude'), 'CLAUDE.md'), 'utf8').catch(
          () => null,
        ),
      // Las skills que Claude carga y Codex no: las propias del usuario y las del proyecto (T-176).
      skillsPropias: () => skillsPropiasParaCodex(process.env.IRIDIUM_CLAUDE ?? join(homedir(), '.claude')),
      skillsDelProyecto: skillsDelProyectoParaCodex,
      // La consola de la PC de Codex, al día con su app de escritorio de hoy (T-264).
      codexEscritorio: async () => {
        const recursos = await recursosCodexEscritorio()
        return recursos ? { recursos, cua: await consolaDelComplementoPc() } : null
      },
    })
  return crearMotorRepartidor(claude, codex)
}

function crearMotorClaude(): Motor {
  if (process.env.IRIDIUM_MOTOR === 'falso') {
    const pasoMs = Number(process.env.IRIDIUM_FALSO_PASO_MS) || 400
    // IRIDIUM_FALSO_ESTADO=sin-sesion: Claude Code sin sesión iniciada (F-5).
    const estado =
      process.env.IRIDIUM_FALSO_ESTADO === 'sin-sesion' ? { tipo: 'sin-sesion' as const } : undefined
    // IRIDIUM_FALSO_PERIODO=cerrado: el uso sin un período de 5 horas abierto (las pruebas del arranque).
    const periodoCerrado = process.env.IRIDIUM_FALSO_PERIODO === 'cerrado'
    // IRIDIUM_FALSO_CONTEXTO=250000: cuántos tokens ocupa cada conversación al empezar, y IRIDIUM_FALSO_CACHE_MS cuánto
    // dura su caché: las que pesan (PA-I20).
    const inicial = Number(process.env.IRIDIUM_FALSO_CONTEXTO)
    const cacheMs = Number(process.env.IRIDIUM_FALSO_CACHE_MS)
    // IRIDIUM_FALSO_MEMORIA=1: los modelos llegan a 1M y se resumen a los 400 mil, salvo Haiku (T-448).
    // IRIDIUM_FALSO_GUARDADAS=1: las conversaciones guardadas se leen como el de verdad, de `CLAUDE_CONFIG_DIR` (T-405).
    const guardadas = process.env.IRIDIUM_FALSO_GUARDADAS === '1' ? crearMotorSdk() : null
    const falso = crearMotorFalso({
      pasoMs,
      turnoPc,
      contexto: {
        ...(inicial ? { inicial, maximo: 1_000_000 } : {}),
        ...(process.env.IRIDIUM_FALSO_MEMORIA === '1' ? { maximo: 400_000, limite: 1_000_000 } : {}),
        ...(cacheMs ? { cacheMs } : {}),
      },
      // IRIDIUM_FALSO_COMANDOS=no: un motor sin comandos con «/» (PA-6).
      ...(process.env.IRIDIUM_FALSO_COMANDOS === 'no' ? { comandos: false } : {}),
      // IRIDIUM_FALSO_FOTOS=no: un motor que no recibe fotos (PA-6).
      ...(process.env.IRIDIUM_FALSO_FOTOS === 'no' ? { fotos: false } : {}),
      // IRIDIUM_FALSO_CAPACIDADES=no: un motor sin complementos ni conectores (Capacidades no aparece).
      ...(process.env.IRIDIUM_FALSO_CAPACIDADES === 'no' ? { capacidades: false } : {}),
      ...(consolas.disponible() ? { consola: consolaDeIridium } : {}),
      ...(periodoCerrado
        ? {
            uso: {
              cincoHoras: { usado: 0, libera: null, agotada: false },
              semana: { usado: 40, libera: Date.now() + 3 * 24 * 3_600_000, agotada: false },
            },
          }
        : {}),
      alTurno: async (carpeta, texto) => {
        await dejarPreguntaFalsa(carpeta)
        await escribirMalFalso(carpeta, texto)
        await pasarAlFrameworkFalso(carpeta, texto)
        // En el proyecto de la demo, lo que pide la ficha Demo (frente Demo, DE-I1).
        await turnoDemoFalso(carpeta)
      },
      ...(estado ? { estado } : {}),
    })
    return guardadas
      ? { ...falso, conversaciones: guardadas.conversaciones, mensajes: guardadas.mensajes }
      : falso
  }
  try {
    const rutaClaude = rutaClaudeInstalado()
    const plugins = elegirComplementos(carpetaPlugins(), existsSync)
    return crearMotorSdk({
      ...(rutaClaude ? { rutaClaude } : {}),
      plugins,
      iridium: conexionIridium,
      turnoPc,
      archivoVentanas: join(carpetaDatos, 'ventanas-contexto.json'),
      ...(consolas.disponible() ? { consola: consolaDeIridium } : {}),
    })
  } catch (e) {
    return crearMotorQueFalla(
      `No encuentro el Claude Code que trae la app: ${e instanceof Error ? e.message : String(e)}`,
    )
  }
}

/** Cada cuánto se mira la memoria del proceso principal. */
const SEGUNDOS_MEMORIA = 2

let ventana: BrowserWindow | null = null
/** Después de «Cerrar igual» (F-6) la ventana se cierra sin volver a preguntar. */
let cerrarSinPreguntar = false
/** Se cerró con Actualizar y una versión lista (CO-I2, R-12): la versión nueva se abre sola al ponerse. */
let reiniciar = false

/** Corre desde `release/win-unpacked`: la app de uso diario de antes de D-198, o una prueba con la app armada. */
const desdeWinUnpacked = app.isPackaged && basename(dirname(process.execPath)) === 'win-unpacked'
/**
 * Una copia instalada (D-171) trae `resources/app-update.yml`, que le pone `tools/instalador.ts` al armar el instalador:
 * baja sus versiones nuevas con electron-updater. La de `win-unpacked` nunca lo trae.
 */
const instalada =
  app.isPackaged && !desdeWinUnpacked && existsSync(join(process.resourcesPath, 'app-update.yml'))
/**
 * La carpeta `release` del código de Iridium, donde `tools/actualizar.ps1` deja cada armado (CO-I2) y su instalador
 * (D-198): la de `win-unpacked` o, instalado en la PC donde se arma, la de `codigo.json`. En desarrollo y en la otra
 * PC no hay; las pruebas usan una de muestra (IRIDIUM_RELEASE).
 */
function carpetaRelease(): string | null {
  if (process.env.IRIDIUM_RELEASE) return process.env.IRIDIUM_RELEASE
  if (desdeWinUnpacked) return dirname(dirname(process.execPath))
  const codigo = instalada ? leerCodigoLocal(carpetaDatos) : null
  return codigo ? join(codigo, 'release') : null
}
const release = carpetaRelease()
/** Cuánto después de abrir se publica sola la versión en uso (T-132). */
const PUBLICAR_DESPUES_MS = 5 * 60_000
/** Un script de `tools/` que va con la app armada (sus recursos): el ayudante y la ventanita de la versión nueva. */
const deTools = (archivo: string) =>
  app.isPackaged ? join(process.resourcesPath, archivo) : join(app.getAppPath(), 'tools', archivo)
/**
 * La ventanita «Actualizando Iridium…» (T-128): con IRIDIUM_OCULTA, fuera de la pantalla como la ventana; con
 * IRIDIUM_VENTANA_REGISTRO, anota ahí lo que muestra (`tools/probar-instalador.ts`); si no, en `registros/ventanita-<día>.log`,
 * con los del día: una versión que no entró al cerrar no dejaba rastro (2026-11-28).
 */
const ventanaActualizando: VentanaActualizando = {
  script: deTools('ventana-actualizando.ps1'),
  ...(oculta ? { afuera: true } : {}),
  registro:
    process.env.IRIDIUM_VENTANA_REGISTRO ??
    join(carpetaDatos, 'registros', `ventanita-${nombreDelDia(Date.now())}`),
}
const vigiaVersion =
  release && !instalada
    ? new VigiaVersionNueva(release, deTools('cambiar-version.ps1'), tmpdir(), ventanaActualizando)
    : null
/** El código de Iridium es la carpeta de `release` (CO-I6). */
let vigiaSinArmar: VigiaSinArmar | null = null

/**
 * La Revisión de la app (modulos/revision/diseno-tecnico.md): copia la extensión a su carpeta fija y escucha a la
 * extensión en 127.0.0.1. Con IRIDIUM_REVISION=no no arranca (pruebas que no la usan); IRIDIUM_REVISION_PUERTO
 * cambia el puerto (pruebas, para no chocar con la app de uso diario).
 */
async function arrancarRevision(puente: Puente): Promise<Receptor | null> {
  if (process.env.IRIDIUM_REVISION === 'no') return null
  await extensionCopiada
  const raiz = async () => normalize((await config.leer()).raiz ?? (await raizInicial()))
  const revision = new Revision({
    proyectos: async () =>
      (await leerCarpetas(await raiz()).catch(() => [])).map((c) => {
        const otros = c.metadatos?.tipo === 'ok' ? c.metadatos.metadatos.otros : {}
        const visible = typeof otros.nombre === 'string' && otros.nombre.trim() ? otros.nombre.trim() : null
        return { nombre: c.nombre, ruta: c.ruta, visible }
      }),
    datos: datosRevision,
    lineasDelPuerto: lineasDeComandosDelPuerto,
    enviar: (ruta, codigo) => puente.comentarios.enviar(ruta, codigo),
    // La Iridium instalada es del proyecto de su código (`codigo.json`), sin preguntar ni recordar otro elegido antes.
    app: app.getAppPath(),
    propia: release ? { carpeta: app.getAppPath(), codigo: dirname(release) } : null,
    // F8 sobre una maqueta grande de Diseño: la página con el foco es ese webview. Si nada tiene el foco (la ventana
    // oculta de las pruebas), la única maqueta grande abierta: hay una sola a la vez.
    maquetaEnFoco: () => {
      const w = webContents.getFocusedWebContents()
      if (w && !w.isDestroyed()) return w.getType() === 'webview' ? w.getURL() : null
      const grandes = webContents
        .getAllWebContents()
        .filter((x) => !x.isDestroyed() && x.getType() === 'webview')
      return grandes.length === 1 ? (grandes[0]?.getURL() ?? null) : null
    },
  })
  puente.comentarPlugins?.usar(revision)
  const receptor = await arrancarReceptor(
    {
      estado: (d, v, c) => revision.estado(d, v, c),
      comentario: (p) => revision.comentario(p),
      direccion: (p) => revision.direccion(p),
      captura: (r) => capturarPantalla(r),
    },
    {
      puerto: Number(process.env.IRIDIUM_REVISION_PUERTO) || PUERTO_REVISION,
      alError: (e) => console.error('Revisión: error al atender a la extensión', e),
    },
  )
  if (receptor.error) console.error(`Revisión: ${receptor.error}`)
  return receptor
}

const MINIMO = { width: 1024, height: 640 }

function crearVentana(puente: Puente, guardada: VentanaGuardada | null, deFondo: boolean): void {
  const colores = COLORES
  // Como quedó al cerrar (T-66); oculta (las pruebas), siempre fuera de la pantalla y sin maximizar.
  const como = oculta
    ? { rect: null, maximizada: false }
    : comoAbrir(
        guardada,
        screen.getAllDisplays().map((d) => d.workArea),
        MINIMO,
      )
  const v = new BrowserWindow({
    width: 1440,
    height: 900,
    ...(como.rect ?? {}),
    minWidth: MINIMO.width,
    minHeight: MINIMO.height,
    title: 'Iridium',
    backgroundColor: colores.fondo,
    show: false,
    // Las pruebas la abren fuera de la pantalla y de la barra de tareas (IRIDIUM_OCULTA, D-072).
    ...(oculta ? { x: -20_000, y: -20_000, skipTaskbar: true } : {}),
    autoHideMenuBar: true,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: colores.barra,
      symbolColor: colores.simbolos,
      height: altoBotonesVentana(zoom),
    },
    webPreferences: {
      preload: join(import.meta.dirname, '../preload/index.cjs'),
      // El número de la versión armada (R-107): el del `package.json` es siempre 1.0.0; el armado le pone 1.0.x.
      additionalArguments: [`--iridium-version=${app.getVersion()}`],
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      // Fuera de la pantalla, Chromium la daría por tapada y dejaría de dibujarla.
      backgroundThrottling: !oculta,
      // La maqueta grande de Diseño (S-4): un `webview` con `file://`, donde entra la extensión de la Revisión.
      webviewTag: true,
    },
  })
  ventana = v
  // Escondida, también muda: las pruebas abren muchas Iridium mientras la IA trabaja y su sonido al terminar se oía
  // como si fuera el de la conversación de verdad (T-124). El sonido se sigue tocando (y anotando), sin oírse.
  if (oculta) v.webContents.setAudioMuted(true)
  reglasDelWebview(v, puente)
  // El tamaño guardado (Defecto 17); Ctrl+= y los demás los atiende la ventana, con sus otros atajos.
  v.webContents.on('did-finish-load', () => ponerZoom(zoom))
  // Oculta, se «muestra» sin quitarle el foco a lo que el usuario está usando: no se ve, pero se dibuja.
  v.once('ready-to-show', () => {
    // Cuánto tardó en haber algo para mostrar (T-187): si un arranque sale lento, el registro dice cuánto.
    registro.escribir(`Arranque: la ventana, a los ${process.uptime().toFixed(1)} s`)
    if (oculta) return v.showInactive()
    // Actualizar solo reinició con Iridium minimizada o detrás de otra ventana (T-67): vuelve minimizada, sin tapar
    // lo que se está usando ni quitarle el foco; al abrirla, se maximiza si lo estaba.
    if (deFondo) {
      if (como.maximizada) v.once('restore', () => v.maximize())
      return v.minimize()
    }
    if (como.maximizada) v.maximize()
    v.show()
  })
  // Cerrar con sesiones trabajando o consolas corriendo se confirma en la ventana (F-6, I-10); sin nada, se cierra.
  v.on('session-end', () => puente.alApagarse())
  v.on('close', (e) => {
    guardarVentana(v)
    if (cerrarSinPreguntar) return
    // Al reiniciar, los programas de los encargos siguen solos y se retoman (T-430): no hay nada que preguntar.
    const trabajando = puente.enMarcha(reiniciar)
    const corriendo = consolas.corriendo()
    if (trabajando.length === 0 && corriendo === 0) return
    e.preventDefault()
    puente.pedirCierre({ trabajando, consolas: corriendo })
  })
  v.on('closed', () => {
    ventana = null
    // Las páginas escondidas de los plugins también son ventanas: sin cerrarlas, la app no se cierra (PG-I2).
    puente.cerrarPlugins()
  })
  // Lo gastado en VS Code o claude.ai mientras tanto: el uso se relee al volver (Defecto 16).
  v.on('focus', () => {
    uso.marcar()
    puente.alVolver()
  })

  // Los enlaces externos se abren en el navegador (`abrirEnNavegador`); la ventana nunca navega a otra página.
  const abrirAfuera = (url: string) => void abrirEnNavegador(url)
  v.webContents.setWindowOpenHandler(({ url }) => {
    abrirAfuera(url)
    return { action: 'deny' }
  })
  v.webContents.on('will-navigate', (e, url) => {
    if (url === v.webContents.getURL()) return
    e.preventDefault()
    abrirAfuera(url)
  })

  // Lo que le pasa a la ventana va al registro del día (T-111): una falla al abrir era una ventana negra sin rastro.
  // De la consola, solo los errores y como mucho cien por sesión; si su proceso se cae, se vuelve a cargar una vez.
  let erroresDeConsola = 0
  let recargada = false
  v.webContents.on('console-message', (e) => {
    if (e.level !== 'error' || ++erroresDeConsola > 100) return
    registro.escribir(`Ventana: ${e.message}${e.sourceId ? ` (${e.sourceId}:${e.lineNumber})` : ''}`)
  })
  v.webContents.on('preload-error', (_e, ruta, error) =>
    registro.escribir(`Ventana: falló ${ruta}: ${error.stack ?? error.message}`),
  )
  v.webContents.on('did-fail-load', (_e, codigo, descripcion, url, principal) => {
    if (principal) registro.escribir(`Ventana: no cargó ${url} (${codigo} ${descripcion})`)
  })
  v.webContents.on('render-process-gone', (_e, d) => {
    registro.escribir(`Ventana: se cerró su proceso (${d.reason}, código ${d.exitCode})`)
    if (d.reason === 'clean-exit' || recargada || v.isDestroyed()) return
    recargada = true
    v.webContents.reload()
  })
  v.on('unresponsive', () => registro.escribir('Ventana: no responde'))
  v.on('responsive', () => registro.escribir('Ventana: volvió a responder'))

  const urlDesarrollo = process.env.ELECTRON_RENDERER_URL
  if (urlDesarrollo) void v.loadURL(urlDesarrollo)
  else void v.loadFile(join(import.meta.dirname, '../renderer/index.html'))
}

/** Guarda cómo está la ventana (T-66): el lugar sin maximizar, para volver a él al desmaximizar. Oculta, no. */
function guardarVentana(v: BrowserWindow): void {
  if (oculta || v.isDestroyed() || v.isMinimized() || v.isFullScreen()) return
  const r = v.getNormalBounds()
  void config.guardar({ ventana: { ...r, maximizada: v.isMaximized() } }).catch(() => {})
}

/** Si en la maqueta se está escribiendo: un campo, o la tarjeta del comentario (la capa de la extensión). */
const ESCRIBIENDO = `(() => { const a = document.activeElement; return !!a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT|IRIDIUM-REVISION)$/.test(a.tagName)) })()`
/** Si el modo comentar de la extensión está prendido en la página: su capa está puesta solo mientras tanto. */
const COMENTANDO = `!!document.querySelector('iridium-revision')`
/** Prende el modo comentar de la extensión si ya entró en la página (su capa aparece al prenderse). */
const PRENDER_COMENTAR = `(() => { if (document.querySelector('iridium-revision')) return true; window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F8' })); return !!document.querySelector('iridium-revision') })()`

/** Lo que escribe en su consola una maqueta grande cuando se toca el botón «atrás» del mouse (R-189). */
const MARCA_ATRAS = 'iridium:volver-al-lienzo'
/** El botón «atrás» del mouse es el 3; se escucha antes que la página y no hace nada más. */
const ESCUCHAR_ATRAS = `(() => { if (window.__iridiumAtras) return; window.__iridiumAtras = true
  const frenar = (e) => { if (e.button !== 3) return; e.preventDefault(); e.stopPropagation(); return true }
  addEventListener('mousedown', frenar, true)
  addEventListener('mouseup', (e) => { if (frenar(e)) console.info(${JSON.stringify(MARCA_ATRAS)}) }, true) })()`

/**
 * El `webview` de la maqueta grande (S-4, `modulos/diseno/diseno-tecnico.md` › La grande): sin preload, sin Node,
 * aislado, y solo dentro de `docs/diseno/` de un proyecto abierto en Diseño. Nunca abre ventanas.
 */
function reglasDelWebview(v: BrowserWindow, puente: Puente): void {
  v.webContents.on('will-attach-webview', (e, prefs, params) => {
    // La vista propia de un plugin (D-268): solo la esperada, con el preload de plugins y el sandbox forzados.
    const vistas = puente.vistasPlugins
    if (vistas?.esDePlugin(params.partition)) {
      if (!vistas.aceptar(prefs, params as unknown as Record<string, string>)) e.preventDefault()
      return
    }
    delete prefs.preload
    prefs.nodeIntegration = false
    prefs.nodeIntegrationInSubFrames = false
    prefs.contextIsolation = true
    prefs.sandbox = true
    prefs.webSecurity = true
    if (!maquetas.proyectoDeArchivo(params.src ?? '')) e.preventDefault()
  })
  // Una maqueta viva en el visor es otra página: después de tocarla, Esc no le llega a Iridium (T-402).
  v.webContents.on('before-input-event', (_e, tecla) => {
    const { focusedFrame, mainFrame } = v.webContents
    if (tecla.type === 'keyDown' && tecla.key === 'Escape' && focusedFrame && focusedFrame !== mainFrame)
      v.webContents.send(CANALES.visorEscape, null)
  })
  v.webContents.on('did-attach-webview', (_e, wc) => {
    if (puente.vistasPlugins?.adjuntado(wc)) return
    const frenar = (e: { preventDefault(): void }, url: string) => {
      if (!maquetas.proyectoDeArchivo(url)) e.preventDefault()
    }
    wc.on('will-navigate', frenar)
    wc.on('will-frame-navigate', (e) => frenar(e, e.url))
    wc.on('will-redirect', frenar)
    wc.setWindowOpenHandler(() => ({ action: 'deny' }))
    // Esc vuelve al lienzo (DS-4), salvo que esté comentando: F8 prende y apaga el modo comentar de la extensión,
    // y ahí Esc es suyo (lo cancela). Las flechas de los costados pasan a la anterior y la siguiente, también
    // comentando, salvo que se esté escribiendo (R-24). La sección sabe si está comentando, para su botón (Q-152).
    let comentando = false
    const avisar = (canal: string, dato: unknown) => {
      if (!wc.hostWebContents?.isDestroyed()) wc.hostWebContents?.send(canal, dato)
    }
    const marcar = (si: boolean) => {
      if (si === comentando) return
      comentando = si
      avisar(CANALES.disenoComentando, si)
    }
    // Lo que hizo la tecla se mira en la página: Esc con la tarjeta del comentario abierta la cierra y sigue comentando.
    const verificar = () =>
      setTimeout(() => {
        if (wc.isDestroyed()) return
        wc.executeJavaScript(COMENTANDO, true).then(marcar, () => {})
      }, 60)
    wc.on('before-input-event', (_e, tecla) => {
      if (tecla.type !== 'keyDown') return
      if (tecla.key === 'F8') {
        marcar(!comentando)
        verificar()
      } else if (tecla.key === 'Escape') {
        if (comentando) verificar()
        else avisar(CANALES.disenoEscape, null)
      } else if (
        (tecla.key === 'ArrowLeft' || tecla.key === 'ArrowRight') &&
        !tecla.alt &&
        !tecla.control &&
        !tecla.shift &&
        !tecla.meta
      ) {
        const paso = tecla.key === 'ArrowRight' ? 1 : -1
        wc.executeJavaScript(ESCRIBIENDO, true).then(
          (escribiendo: boolean) => {
            if (!escribiendo) avisar(CANALES.disenoFlecha, paso)
          },
          () => {},
        )
      }
    })
    // El botón «atrás» del mouse también vuelve (R-189): adentro de la maqueta el clic no llega a Iridium, así que la
    // página lo avisa por su consola. Comentando no, como Esc.
    wc.on('dom-ready', () => {
      wc.executeJavaScript(ESCUCHAR_ATRAS, true).catch(() => {})
    })
    wc.on('console-message', (e) => {
      if (e.message === MARCA_ATRAS && !comentando) avisar(CANALES.disenoEscape, null)
    })
    // Pasar a otra maqueta comentando sigue comentando en la nueva, cuando la extensión entre en ella.
    let seguir = false
    wc.on('did-navigate', () => {
      seguir = comentando
      marcar(false)
    })
    wc.on('did-finish-load', () => {
      if (!seguir) return
      seguir = false
      let intentos = 0
      const probar = () => {
        if (wc.isDestroyed()) return
        wc.executeJavaScript(PRENDER_COMENTAR, true).then(
          (prendido: boolean) => {
            if (prendido) marcar(true)
            else if (++intentos < 20) setTimeout(probar, 150)
          },
          () => {},
        )
      }
      probar()
    })
  })
}

/**
 * Lo que pide una maqueta grande: solo `file://` de un `docs/diseno/` abierto y la extensión de la Revisión; lo demás
 * (la red, otros archivos de la PC) se cancela. Las otras páginas de la sesión no pasan por acá.
 */
function filtrarPedidosDeMaquetas(): void {
  session.defaultSession.webRequest.onBeforeRequest((d, responder) => {
    // La ventana escondida de las capturas (T-170): solo su maqueta.
    if (
      fotografo.esSuya(d.webContents) ||
      fotografoTienda.esSuya(d.webContents) ||
      fotografoEntero.esSuya(d.webContents)
    )
      return responder({ cancel: !(d.url.startsWith(`${ESQUEMA_MAQUETA}:`) || d.url.startsWith('data:')) })
    if (d.webContents?.getType() !== 'webview') return responder({})
    const deja =
      d.url.startsWith('chrome-extension:') ||
      d.url.startsWith('devtools:') ||
      d.url.startsWith('data:') ||
      maquetas.proyectoDeArchivo(d.url) !== null
    responder({ cancel: !deja })
  })
}

/** Los botones de Windows siguen el alto de la barra, que crece con el zoom. */
function pintarVentana(): void {
  if (!ventana || ventana.isDestroyed()) return
  ventana.setTitleBarOverlay({
    color: COLORES.barra,
    symbolColor: COLORES.simbolos,
    height: altoBotonesVentana(zoom),
  })
}

/** Agranda o achica todo; los botones de Windows siguen el alto de la barra. El ancho mínimo lo ajusta la ventana. */
function ponerZoom(nuevo: number): void {
  zoom = nuevo
  if (!ventana || ventana.isDestroyed()) return
  ventana.webContents.setZoomFactor(zoom)
  pintarVentana()
}

/**
 * La app de uso diario está instalada (D-198): la de `win-unpacked` (el acceso directo de antes, «Volver a la versión
 * anterior», el ayudante de una versión vieja) abre la instalada y se cierra. Las pruebas con la app armada no pasan.
 */
const instaladaEnEstaPc = exeInstalado(process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local'))
const pasarALaInstalada =
  desdeWinUnpacked &&
  !oculta &&
  !process.env.IRIDIUM_DATOS &&
  !process.env.IRIDIUM_RELEASE &&
  existsSync(instaladaEnEstaPc)

if (pasarALaInstalada) {
  spawn(instaladaEnEstaPc, [], { detached: true, stdio: 'ignore', cwd: homedir() }).unref()
  app.exit(0)
} else if (app.isPackaged && !app.requestSingleInstanceLock()) {
  // Una sola ventana de la app instalada; en desarrollo puede convivir con ella.
  app.quit()
} else {
  // La misma identidad que los accesos del instalador (T-163): Windows junta la ventana con el ícono anclado. En
  // desarrollo no, así la versión sin armar queda en su propio ícono y no se mezcla con la instalada.
  if (app.isPackaged) app.setAppUserModelId(ID_DE_WINDOWS)
  app.on('second-instance', () => {
    if (ventana?.isMinimized()) ventana.restore()
    ventana?.focus()
  })

  app.whenReady().then(async () => {
    Menu.setApplicationMenu(null)
    // La papelera de Diseño (T-260): lo que cumplió su mes se borra al arrancar (y al abrir Diseño).
    void papeleraDiseno.vaciarVencidas().catch(() => {})
    // El ícono anclado de antes (T-163) se junta con la ventana: misma identidad y la instalada como destino.
    if (instalada && !oculta && !process.env.IRIDIUM_DATOS)
      void arreglarAnclados(carpetaAnclados(app.getPath('appData')), process.execPath).then((cambiados) => {
        if (cambiados.length > 0)
          registro.escribir(`Accesos anclados arreglados (T-163): ${cambiados.join(', ')}`)
      })
    // La marca de la sesión abierta (T-184): si quedó la del arranque anterior, Iridium se cerró sin pasar por su cierre.
    void marca.abrir().then(async ({ anterior, texto }) => {
      if (!texto || !anterior) return
      registro.escribir(texto)
      const volcados = await volcadosDesde(app.getPath('crashDumps'), anterior.desde)
      if (volcados.length > 0) registro.escribir(`Volcados de error desde entonces: ${volcados.join(', ')}`)
    })
    app.on('child-process-gone', (_e, d) => {
      if (d.reason === 'clean-exit') return
      registro.escribir(
        `Proceso ${d.type}${d.name ? ` (${d.name})` : ''} se cerró: ${d.reason}, código ${d.exitCode}`,
      )
    })
    protocol.handle(ESQUEMA_MAQUETA, (pedido) => maquetas.responder(pedido.url))
    filtrarPedidosDeMaquetas()
    const leida = await config.leer()
    zoom = leida.zoom
    // Se vuelve a abrir en el proyecto de antes (D-060): cuenta como el que se usa (D-229 › 4).
    uso.abrir(leida.abierto)
    if (release) vigiaSinArmar = new VigiaSinArmar(dirname(release), release)
    // La versión en uso se publica sola para la otra PC (T-132), un rato después de abrir: que no compita con el
    // arranque. Las pruebas no publican (corren sin armar o escondidas).
    if (release && app.isPackaged && !oculta && process.env.IRIDIUM_PUBLICAR !== 'no')
      setTimeout(() => {
        // Copiado al abrir: con los valores fijos de `__ARMADO__` a la vista, Rollup 4.65 dejaba `debePublicar` en
        // «nunca» y la versión en uso no se publicaba nunca (2026-11-28; tests/t132-actualizaciones.test.ts).
        const armadoEnUso = JSON.parse(JSON.stringify(__ARMADO__)) as typeof __ARMADO__
        // Armarla carga la PC: si el usuario está probando, espera a que termine (T-472).
        void puente
          .sinElUsuario()
          .then(() =>
            publicarSola({
              codigo: dirname(release),
              archivo: join(carpetaDatos, 'publicar.json'),
              version: app.getVersion(),
              commit: armadoEnUso.commit,
              sinGuardar: armadoEnUso.sinGuardar,
              anotar: (t) => registro.escribir(t),
            }),
          )
          .then((l) => l && registro.escribir(`Publicar: manda ${app.getVersion()} a GitHub`))
          .catch((e) => registro.escribir(`Publicar: no se pudo lanzar (${e})`))
      }, PUBLICAR_DESPUES_MS)
    // En la PC donde se arma (D-198), las versiones salen de `release/instalador`, servida acá mismo.
    const locales = instalada && release ? join(release, 'instalador') : null
    const servidor = locales ? await servirVersiones(locales).catch(() => null) : null
    if (locales)
      registro.escribir(`Actualizaciones: desde ${locales}${servidor ? '' : ' (no se pudo servir)'}`)
    const actualizador = instalada
      ? new Actualizador({
          updater: actualizableElectron((t) => registro.escribir(t), servidor?.url),
          anotar: (t) => registro.escribir(t),
          ...(process.env.IRIDIUM_ACTUALIZAR_DESDE ? { primeraMs: 2000 } : {}),
          ventana: {
            ...ventanaActualizando,
            carpeta: dirname(process.execPath),
            pendiente: await carpetaDelActualizador(
              join(process.resourcesPath, 'app-update.yml'),
              process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local'),
            ),
            temporal: tmpdir(),
          },
          antesDeInstalar: async () => {
            const n = await cerrarPuentesDelNavegador(dirname(process.execPath))
            if (n) registro.escribir(`Actualizaciones: cerrado el puente del navegador (${n})`)
          },
        })
      : null
    // Cada armado nuevo se baja enseguida, sin esperar la vuelta de las seis horas.
    const dejarDeMirar =
      actualizador && servidor && locales
        ? vigilarArchivo(join(locales, 'latest.yml'), () => void actualizador.mirar(true))
        : null
    // Las novedades del framework (T-64): las lee del `novedades.md` del framework que trae esta versión; las pruebas
    // usan una carpeta de muestra (IRIDIUM_NOVEDADES); `si` no es una carpeta: prende las novedades de Iridium (Q-290).
    const muestraFramework = process.env.IRIDIUM_NOVEDADES
    fijarCarpetaFramework(
      muestraFramework && muestraFramework !== 'si'
        ? muestraFramework
        : join(carpetaPlugins(), 'iridium', 'skills', 'iridium'),
    )
    // Las tarjetas y el control, fuera del proceso principal (T-303).
    fijarHiloProyectos(join(import.meta.dirname, 'hilo-proyectos.js'), (t) => registro.escribir(t))
    const escritos = new ArchivoEscritos(join(carpetaDatos, 'escritos.json'))
    // Las fotos pegadas sin mandar viven en los datos hasta mandarlas; al abrir se borran las que ningún escrito nombra.
    const fotos = new Fotos(join(carpetaDatos, 'pegadas'), imagenesElectron)
    void escritos
      .rutasAdjuntas()
      .then((usadas) => fotos.limpiar(usadas))
      .catch(() => {})
    // Lo que pide la ventana se cuenta mientras se atiende, para el registro de la memoria (T-455).
    const atender = ipcMain.handle.bind(ipcMain)
    ipcMain.handle = (canal, f) =>
      atender(canal, (e, ...datos) => enCurso.llevar(`pedido «${canal}»`, () => f(e, ...datos)))
    const puente = registrarPuente({
      config,
      sesiones: new ArchivoSesiones(join(carpetaDatos, 'sesiones.json')),
      borradores: new ArchivoBorradores(join(carpetaDatos, 'borradores.json')),
      escritos,
      listaRecordada: new ArchivoListaRecordada(join(carpetaDatos, 'lista-recordada.json')),
      fotos,
      turnoPc,
      // La versión grabada de la demo va con cualquier motor (DE-I2): sin IA, con los números de Iridium.
      motor: conGrabada(
        crearMotor(),
        crearMotorGrabado({
          numerar: (carpeta) => darNumero(join(carpetaDatos, 'numeros'), carpeta, 'Q'),
          // En las pruebas, al paso del motor falso.
          ...(process.env.IRIDIUM_MOTOR === 'falso'
            ? { pasoMs: Number(process.env.IRIDIUM_FALSO_PASO_MS) || 400 }
            : {}),
        }),
      ),
      // Codex se arma dentro de crearMotor: se lo busca al pedir.
      cuentaCodex: async () => (codex ? await codex.cuenta() : null),
      leerCodex: async () => (codex ? await leerCodex(codex) : null),
      iniciarSesionCodex: async () => (codex ? await codex.iniciarSesion() : false),
      raizInicial,
      carpetaIridiumInicial: () => porDefecto('Iridium'),
      ventana: () => ventana,
      ultimaConexionExtension: async () => (await datosRevision.leer()).extension?.ultima ?? null,
      registro,
      // Las skills de la PC; las pruebas usan una carpeta de muestra (IRIDIUM_CLAUDE).
      carpetaClaude: process.env.IRIDIUM_CLAUDE ?? join(homedir(), '.claude'),
      plantillas: join(carpetaPlugins(), 'iridium', 'skills', 'iridium', 'plantillas'),
      biblioteca: {
        semilla: semillaBiblioteca(),
        fija: process.env.IRIDIUM_BIBLIOTECA ?? null,
        ...bibliotecaEnLaNube(),
      },
      tienda: armarTienda(),
      cerrarVentana: () => {
        cerrarSinPreguntar = true
        ventana?.close()
      },
      zoom: (paso) => {
        ponerZoom(zoomSiguiente(zoom, paso))
        void config.guardar({ zoom }).catch(() => {})
      },
      versionNueva: vigiaVersion ?? actualizador,
      publicar: release
        ? new VigiaPublicar({
            archivo: join(carpetaDatos, 'publicar.json'),
            resultado: join(release, 'publicar-resultado.json'),
          })
        : null,
      sinArmar: vigiaSinArmar,
      maquetas,
      capturas,
      capturasEnteras,
      sitios: new VistasDeSitios(join(carpetaDatos, 'sitios'), () => paraLaVista(fotos.imagenes)),
      fotografoTienda,
      vistos: new ArchivoVistos(join(carpetaDatos, 'diseno.json')),
      papeleraDiseno,
      abiertosDiseno: new ArchivoAbiertos(join(carpetaDatos, 'diseno-abiertos.json')),
      // Actualizar solo (T-430): nunca pregunta. Se mira justo antes de cerrar, sin nada en el medio.
      reiniciarSolo: async (enjambre) => {
        const deFondo = !!ventana && !ventana.isFocused() && !oculta
        const antes = (await config.leer()).reinicioSolo
        await config.guardar({
          abrirDeFondo: deFondo ? Date.now() : null,
          reinicioSolo: { cuando: Date.now(), enjambre },
        })
        if (!ventana || puente.enMarcha(true).length > 0 || consolas.corriendo() > 0) {
          await config.guardar({ abrirDeFondo: null, reinicioSolo: antes }).catch(() => {})
          return false
        }
        reiniciar = true
        cerrarSinPreguntar = true
        ventana.close()
        return true
      },
      reiniciarAhora: () => {
        reiniciar = true
        // Sin Iridium al frente (Actualizar solo, T-67), la versión nueva abre minimizada.
        const deFondo = !!ventana && !ventana.isFocused() && !oculta
        void config
          .guardar({ abrirDeFondo: deFondo ? Date.now() : null })
          .catch(() => {})
          .finally(() => ventana?.close())
      },
      // Después de «Esperar» (T-478): como Actualizar solo, nunca pregunta ni corta; se mira justo antes de cerrar.
      reiniciarEsperado: async () => {
        const deFondo = !!ventana && !ventana.isFocused() && !oculta
        await config.guardar({ abrirDeFondo: deFondo ? Date.now() : null })
        if (!ventana || puente.enMarcha(true).length > 0 || consolas.corriendo() > 0) {
          await config.guardar({ abrirDeFondo: null }).catch(() => {})
          return false
        }
        reiniciar = true
        cerrarSinPreguntar = true
        ventana.close()
        return true
      },
      cancelarCierre: () => {
        reiniciar = false
        void config.guardar({ abrirDeFondo: null }).catch(() => {})
      },
      segundosSinUso: () => uso.segundosSinUsar(),
      segundosSinTocarLaPc: () => powerMonitor.getSystemIdleTime(),
      arrancoLaPc: () => Date.now() - uptime() * 1000,
      mostrarVentana: () => {
        if (ventana?.isMinimized()) ventana.restore()
        ventana?.focus()
      },
      proyectoAbierto: (ruta) => uso.abrir(ruta),
      usadoEnIridium: (ruta, desde) => uso.usadoEnIridium(ruta, Date.now(), desde ?? null),
      datosInformes: carpetaDatos,
      arranques: new ArchivoArranques(join(carpetaDatos, 'arranques.json')),
      // El plan de la cuenta (D-366); con el motor falso no se le pregunta a nadie.
      ...(process.env.IRIDIUM_MOTOR === 'falso' ? {} : { planDeLaCuenta: leerPlanDeLaCuenta }),
      archivoCapacidades: join(carpetaDatos, 'capacidades.json'),
      archivoDemo: join(carpetaDatos, 'demo.json'),
      archivoPlugins: join(carpetaDatos, 'plugins.json'),
      carpetaExtension: join(carpetaDatos, 'extension'),
      // Las novedades de Iridium (Q-290, NV-I1), en la app de uso diario y en las copias instaladas; las pruebas lo piden.
      ...((app.isPackaged && !oculta) || process.env.IRIDIUM_NOVEDADES === 'si'
        ? {
            novedades: archivoNovedades(join(carpetaDatos, 'novedades.json'), {
              version: app.getVersion(),
              commit: __ARMADO__.commit,
              cambios: __ARMADO__.cambios,
            }),
          }
        : {}),
      carpetaLocal,
      ...(consolas.disponible() ? { pc: crearPc() } : {}),
      // Abrir (AB-I2): las apps de escritorio de los proyectos se arman solas; la de Iridium, con D-122.
      armados: {
        archivo: new ArchivoArmados(join(carpetaDatos, 'armados.json')),
        carpetaDatos,
        excluida: release ? dirname(release) : app.getAppPath(),
      },
      consolas,
      // Los números los da Iridium (D-254 › 4): a sus ideas y, con el comando, a las IA.
      numeros: { carpeta: join(carpetaDatos, 'numeros'), herramientas },
      nombresPedidos,
      archivoIdeasPorGuardar: join(carpetaDatos, 'ideas-por-guardar.json'),
      copias: carpetaDatos,
      archivoNovedadesProyectos: join(carpetaDatos, 'novedades-proyectos.json'),
      // Apagar al terminar (T-134): las pruebas nunca apagan; con IRIDIUM_APAGAR lo anotan en ese archivo.
      apagarPc: apagadorDePc({
        anotarEn: process.env.IRIDIUM_APAGAR ?? null,
        prueba: process.env.IRIDIUM_DATOS !== undefined,
        cerrarIridium: () => {
          cerrarSinPreguntar = true
          ventana?.close()
        },
        registrar: (t) => registro.escribir(t),
      }),
      // El celular (frente Android, D-255 y D-297), por la red de la casa. Las pruebas no abren nada hacia la red: con
      // datos aparte, sin IRIDIUM_RED, es como si la PC no tuviera red; con `falso`, solo en 127.0.0.1.
      celular: {
        archivo: join(carpetaDatos, 'celular.json'),
        app: join(carpetaDatos, CARPETA_APP_CELULAR),
        certificado: join(carpetaDatos, 'celular-certificado.json'),
        red:
          process.env.IRIDIUM_RED || process.env.IRIDIUM_DATOS
            ? redFalsa(process.env.IRIDIUM_RED ?? 'no')
            : redDeLaPc(),
        puerto: Number(process.env.IRIDIUM_CELULAR_PUERTO) || PUERTO_CELULAR,
        version: app.getVersion(),
      },
      ...(process.env.IRIDIUM_APAGAR_SEG
        ? { apagarCuentaMs: Number(process.env.IRIDIUM_APAGAR_SEG) * 1000 }
        : {}),
      // Solo pruebas: el primer momento del arranque, a tantos segundos de abrir.
      ...(process.env.IRIDIUM_ARRANQUE_EN
        ? { arranqueEnSegundos: Number(process.env.IRIDIUM_ARRANQUE_EN) }
        : {}),
      // Solo pruebas: los segundos sin usar del avance solo, que mira cada segundo.
      ...(process.env.IRIDIUM_AVANCE_SIN_USAR
        ? { avanceSinUsarS: Number(process.env.IRIDIUM_AVANCE_SIN_USAR) }
        : {}),
    })
    carpetaIdeasMcp = () => puente.carpetaIdeas()
    bibliotecaMcp = () => puente.carpetaBiblioteca()
    enlacesMcp = (carpeta, herramienta, args) => puente.enlacesParaIa(carpeta, herramienta, args)
    encargosMcp = puente.encargosParaIa
    guardadoMcp = puente.registroDeIdeas
    informeMcp = puente.informeParaIa
    guardarEnBibliotecaMcp = puente.guardarEnBiblioteca
    // La suspensión de la PC, para el arranque (D-149 › 2): un momento que cayó durmiendo se hace al despertar.
    // El latido (T-184): cada minuto, la marca dice que sigue vivo con su uso y qué IA trabaja; con el procesador alto
    // tres minutos seguidos, el registro lo anota con lo que corre colgado de Iridium.
    const vigiaUso = new VigiaUsoAlto()
    const nucleos = cpus().length
    let minuto = 0
    const latido = setInterval(() => {
      minuto++
      const uso = resumirUso(
        app.getAppMetrics().map((m) => ({
          type: m.type,
          cpu: m.cpu.percentCPUUsage,
          memoriaKb: m.memory.workingSetSize,
        })),
        nucleos,
      )
      const texto = textoUso(
        uso,
        puente.enMarcha().map((r) => basename(r)),
      )
      void marca.latir(texto)
      if (vigiaUso.medir(uso.cpu, minuto))
        void procesosHijos(process.pid).then((h) =>
          registro.escribir(`Uso alto: ${texto}; corriendo: ${h || 'nada'}`),
        )
    }, 60_000)
    latido.unref()
    // IRIDIUM_MEMORIA_ALTA_MB: desde cuántos MB se anota (solo pruebas).
    // La memoria (T-455), seguido: la que cerró Iridium se llenaba en menos de un minuto, entre dos latidos.
    const vigiaMemoria = new VigiaMemoria(Number(process.env.IRIDIUM_MEMORIA_ALTA_MB) || undefined)
    setInterval(() => {
      const m = medirMemoria()
      const que = vigiaMemoria.medir(m.js, Date.now())
      if (!que) return
      const texto = textoMemoria(
        m,
        enCurso.texto(),
        puente.enMarcha().map((r) => basename(r)),
      )
      registro.escribir(
        que.tipo === 'sube' ? `Memoria alta: ${texto}` : `La memoria bajó (llegó a ${que.pico} MB): ${texto}`,
      )
    }, SEGUNDOS_MEMORIA * 1000).unref()
    powerMonitor.on('suspend', () => puente.alSuspender())
    powerMonitor.on('resume', () => puente.alDespertar())
    // El teclado y el mouse en la ventana o en la maqueta de Diseño (su `webview`) cuentan como usar Iridium.
    app.on('web-contents-created', (_e, wc) => wc.on('input-event', () => uso.marcar()))
    for (const wc of webContents.getAllWebContents()) wc.on('input-event', () => uso.marcar())
    const deFondo = abrirDeFondo(leida.abrirDeFondo)
    if (leida.abrirDeFondo !== null) void config.guardar({ abrirDeFondo: null }).catch(() => {})
    crearVentana(puente, leida.ventana, deFondo)
    const revision = arrancarRevision(puente)
    app.on('window-all-closed', () => app.quit())
    // Antes de salir se espera lo que la ventana mandó a guardar (D-060). Va acá y no en window-all-closed porque
    // app.quit() desde afuera (las pruebas, otro programa) no pasa por ahí; y lo que la ventana manda al cerrarse puede
    // llegar recién ahora, por eso la espera corta antes.
    let saliendo = false
    app.on('will-quit', (e) => {
      if (saliendo) return
      saliendo = true
      e.preventDefault()
      void new Promise((r) => setTimeout(r, 100))
        .then(() => puente.terminarDeGuardar())
        .finally(async () => {
          puente.cerrar()
          codex?.cerrar()
          // Lo que corre en las consolas de adentro se cierra con Iridium (D-184 › 4).
          consolas.cerrarTodas()
          void revision.then((r) => r?.cerrar())
          // La versión nueva entra ahora (CO-I2): el ayudante espera a que Iridium termine de cerrarse.
          vigiaVersion?.cerrar()
          vigiaSinArmar?.cerrar()
          actualizador?.cerrar()
          dejarDeMirar?.()
          servidor?.cerrar()
          // La marca se borra antes de poner la versión: con Actualizar, el instalador cierra Iridium a la fuerza y el
          // próximo arranque decía que el cierre no fue normal (2026-12-04).
          clearInterval(latido)
          await marca.cerrar()
          await (vigiaVersion ?? actualizador)
            ?.ponerAlCerrar(reiniciar)
            .then(
              (puesta) =>
                puesta &&
                registro.escribir(`Versión nueva: se pone al cerrar${reiniciar ? ' y se abre' : ''}`),
            )
            .catch((e) => registro.escribir(`Versión nueva: no se pudo lanzar el ayudante: ${e}`))
          // Lo último del registro (la versión que se pone al cerrar) se perdía: la app salía antes de escribirlo.
          registro.escribir('Cierra Iridium')
          await Promise.race([registro.listo(), new Promise((r) => setTimeout(r, 1000))])
          app.quit()
        })
    })
  })
}
