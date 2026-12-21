// La Tienda (T-182, D-295; `modulos/tienda/ux.md` › Pantallas): lo que la ventana recibe para verla y los textos que
// arma con eso. Lo de afuera llega ya validado por el proceso principal y se muestra siempre como texto.

/** Una app en la lista de la Tienda. */
export interface AppTienda {
  id: string
  nombre: string
  descripcion: string
  /** `icono.png` o `icono.svg` si tiene; sin él, su inicial. */
  icono: string | null
  /**
   * `instalada`: su `.exe` está en esta PC; `en-esta-pc`: es una app que armas en esta PC (tiene su carpeta de
   * versiones de la receta); `version-nueva`: instalada, con una versión publicada más nueva (Actualizar, D-338);
   * `mas-nueva`: es de una Iridium más nueva (se ve, sin Instalar).
   */
  estado: 'instalada' | 'en-esta-pc' | 'version-nueva' | 'mas-nueva' | null
  /** Trae una app de Android (D-338): se instala desde el celular. */
  android?: boolean
}

export type LecturaTienda =
  | {
      tipo: 'ok'
      apps: AppTienda[]
      /** `recordado`: no se pudo bajar y es lo último visto (con el día en `vistoEl` y el `motivo`). */
      origen: 'internet' | 'recordado'
      vistoEl: string
      motivo?: string
      /** Vacía y quien mira es el dueño del catálogo: suma cómo publicar una (`ux.md` › La Tienda › Vacío). */
      esDueno?: boolean
    }
  | { tipo: 'error'; motivo: string }

/** Una maqueta de Diseño que se puede capturar para la ficha (la vista previa de Publicar). */
export interface MaquetaParaTienda {
  seccion: string
  nombre: string
  /** Relativo a `docs/diseno/`. */
  archivo: string
}

/** La ficha abierta de una app. */
export type FichaTiendaVista =
  | {
      tipo: 'ok'
      id: string
      nombre: string
      descripcion: string
      icono: string | null
      /** La cuenta de GitHub que la publica. */
      publica: string
      /** `dueño/repo` de sus versiones (las de la versión 1 de la ficha); null en una app del repo de instaladores. */
      versiones: string | null
      /** La página de GitHub donde están sus versiones, para «Ver dónde se publica». */
      pagina: string
      /** Trae una app de Android (D-338): no se instala en la PC, sino desde el celular. */
      android?: boolean
      /** El id de Android de esa app (`ar.alfa.app`), con `android`. */
      paquete?: string
      /** Trae también su app de escritorio (D-338): con `android`, Instalar es la de escritorio. */
      escritorio?: boolean
      /** Instalada con una versión más vieja que la publicada: Actualizar en vez de Abrir (D-338). */
      actualizar?: { instalada: string }
      cambios: string
      /** Los archivos de sus capturas (`captura-1.png`…), en orden. */
      capturas: string[]
      instalada: boolean
      /** La armas en esta PC: ningún botón, la señal «La armas en esta PC». */
      enEstaPC?: boolean
      /** Quien mira es el dueño del catálogo: el `…` tiene Sacar de la tienda. */
      puedeSacar?: boolean
      /**
       * La app de Android de esta ficha, mandada al celular (D-338): la versión que tiene la PC para Apps. Sin el campo,
       * no está mandada.
       */
      mandada?: { version: string }
      /** Si hay un celular emparejado: sin él, Mandar al celular dice cómo emparejarlo. */
      celular?: boolean
      /** Su app de Android la arma un proyecto de esta PC: ya llega al celular por él, sin Mandar al celular. */
      deUnProyecto?: boolean
      /** Es la app de Iridium del celular (T-282): sin celular emparejado, se baja con un QR. */
      deIridium?: boolean
      /** La última versión que ofrece; null si no se pudo leer (con `motivoVersion`). */
      version: { numero: string; fecha?: string; tamano?: number } | null
      motivoVersion?: string
    }
  | { tipo: 'error'; motivo: string }

const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

/** «5 de diciembre» (con el año si no es el de `hoy`), de una fecha ISO o `AAAA-MM-DD`; vacío si no se entiende. */
export function diaEnPalabras(fecha: string, hoy: Date): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(fecha)
  if (!m) return ''
  // Con hora, el día es el de la PC; sin hora, el escrito.
  const d = fecha.length > 10 && !Number.isNaN(Date.parse(fecha)) ? new Date(fecha) : null
  const anio = d ? d.getFullYear() : Number(m[1])
  const mes = d ? d.getMonth() : Number(m[2]) - 1
  const dia = d ? d.getDate() : Number(m[3])
  if (mes < 0 || mes > 11 || dia < 1 || dia > 31) return ''
  return `${dia} de ${MESES[mes]}${anio === hoy.getFullYear() ? '' : ` de ${anio}`}`
}

/** «84 MB», «950 KB». */
export function tamanoEnPalabras(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024 / 1024).toFixed(1).replace('.', ',')} GB`
  if (bytes >= 1024 * 1024) return `${Math.round(bytes / 1024 / 1024)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

/**
 * Una app de Android de tus proyectos, en la Tienda de la PC (T-252): el último APK que dejó su script de armar en
 * `.iridium/apk/` (`recetas/apk-al-celular.md`). Queda archivada en esta PC: no se instala acá, sino en el celular,
 * desde Apps (D-333). No sale de la PC ni pasa por el catálogo público.
 */
export interface AppAndroidTienda {
  /** El proyecto (`idDeProyecto`). */
  id: string
  /** La carpeta del proyecto, para abrirlo desde la fila. */
  ruta: string
  nombre: string
  inicial: string
  /** El ícono del proyecto, como lo muestra su tarjeta; null, su inicial. */
  icono: string | null
  version: string
  bytes: number
}

/** La línea de una app de Android: «Versión 0.1.2 · 35 MB · se instala desde el celular, en Apps». */
export function lineaDeAndroid(a: Pick<AppAndroidTienda, 'version' | 'bytes'>): string {
  return `Versión ${a.version} · ${tamanoEnPalabras(a.bytes)} · se instala desde el celular, en Apps`
}

/** La línea de la versión de la ficha: «Versión 1.3.0 · 2 de diciembre · 84 MB · la publica usuario». */
export function lineaDeVersion(f: Extract<FichaTiendaVista, { tipo: 'ok' }>, hoy: Date): string {
  const partes: string[] = []
  if (f.version) {
    partes.push(`Versión ${f.version.numero}`)
    const dia = f.version.fecha ? diaEnPalabras(f.version.fecha, hoy) : ''
    if (dia) partes.push(dia)
    if (f.version.tamano) partes.push(tamanoEnPalabras(f.version.tamano))
  }
  partes.push(`la publica ${f.publica}`)
  return partes.join(' · ')
}

/** La línea gris de abajo de la lista cuando es lo recordado: «Sin internet: lo que viste el 5 de diciembre». */
export function pieDeLaTienda(l: Extract<LecturaTienda, { tipo: 'ok' }>, hoy: Date): string | null {
  if (l.origen !== 'recordado') return null
  const dia = diaEnPalabras(l.vistoEl, hoy)
  const visto = dia ? `lo que viste el ${dia}` : 'lo último que viste'
  return l.motivo === 'sin internet'
    ? `Sin internet: ${visto}`
    : `No se pudo poner al día (${l.motivo ?? 'sin motivo'}): ${visto}`
}

/** La inicial de una app, para el ícono mientras no hay imagen. */
export const inicialDe = (nombre: string) => (nombre.trim()[0] ?? '?').toLocaleUpperCase('es')

/** En qué va Instalar una app (el evento `tienda:instalando`, `modulos/tienda/ux.md` › La ficha de una app). */
export type InstalandoTienda =
  | { id: string; estado: 'bajando'; porcentaje: number | null }
  | { id: string; estado: 'comprobando' | 'instalando' | 'instalada' | 'cancelada' }
  | { id: string; estado: 'error'; motivo: string }

/** La señal que reemplaza a Instalar mientras trabaja: «Bajando 42 %», «Comprobando…», «Instalando…». */
export function textoDeInstalando(e: InstalandoTienda): string | null {
  if (e.estado === 'bajando') return e.porcentaje === null ? 'Bajando…' : `Bajando ${e.porcentaje} %`
  if (e.estado === 'comprobando') return 'Comprobando…'
  if (e.estado === 'instalando') return 'Instalando…'
  return null
}

/** Si Instalar está trabajando (y no se puede volver a empezar). */
export const estaInstalando = (e: InstalandoTienda | undefined): boolean =>
  e?.estado === 'bajando' || e?.estado === 'comprobando' || e?.estado === 'instalando'

// ---------- Publicar y Sacar (Ajustes › Este proyecto › En la tienda; `modulos/tienda/ux.md`) ----------

/**
 * El bloque «En la tienda» de Ajustes › Este proyecto. `no`: el bloque no está (sin Tienda, sin ser el dueño o sin app
 * de escritorio ni de Android). `sin-versiones`: abre una app de escritorio que no se arma en esta PC con la receta.
 */
export type EnLaTienda =
  | { tipo: 'no' }
  | { tipo: 'sin-versiones'; nombre: string }
  /**
   * La app del proyecto (D-338), de escritorio, de Android o las dos: privada (solo en esta PC y tu celular) o
   * pública, con la versión publicada y, si esta PC armó una más nueva, cuál. La versión es la de escritorio si la hay.
   */
  | { tipo: 'privada'; nombre: string; version: string }
  | {
      tipo: 'publica'
      nombre: string
      id: string
      publicadaEl: string
      version: string
      armaste: string | null
      /** La versión que armó esta PC no subió sola (D-339): por qué frenó el repaso. */
      noSubio?: string
    }

/** Una captura elegida para publicar: su clave (el archivo guardado en esta PC) y la imagen como `data:`. */
export interface CapturaElegida {
  clave: string
  url: string
}

/** Lo que se edita en la vista previa. */
export interface DatosFichaTienda {
  nombre: string
  descripcion: string
  cambios: string
}

/** Los largos máximos de lo que se edita (los mismos del esquema de la ficha). */
export const LARGOS_FICHA = { nombre: 60, descripcion: 300, cambios: 2000 } as const
/** Las capturas que lleva una ficha, como mucho. */
export const MAX_CAPTURAS = 6

/** La vista previa de Publicar al abrirla. */
export type VistaPublicar =
  | {
      tipo: 'ok'
      id: string
      datos: DatosFichaTienda
      capturas: CapturaElegida[]
      icono: string | null
      /** La versión que se ofrece (la última publicada de la app). */
      version: { numero: string; fecha?: string; tamano?: number }
      /** La cuenta que publica. */
      publica: string
      /** La primera app: se crea el repo público del catálogo. */
      catalogoNuevo: string | null
      /** Ya está en la tienda: Publicar es Poner al día. */
      yaPublicada: boolean
      /** Si el repo de instaladores todavía no existe, su nombre: se crea al hacerla pública (D-338). */
      instaladoresNuevo: string | null
      /** Es solo una app de Android (D-338): lo que se repasa es su APK y se instala desde el celular. */
      android?: boolean
      /** Trae también su app de Android, con esa versión: va en la misma ficha y se repasa su APK. */
      conAndroid?: string
    }
  /** La app de escritorio no se arma en esta PC con la receta (no tiene su carpeta de versiones). */
  | { tipo: 'sin-versiones'; nombre: string; motivo: string }
  | { tipo: 'error'; motivo: string }

/** Lo que repasa el repaso de la vista previa, cada uno con su línea. */
export type ParteDelRepaso = 'ficha' | 'instalador' | 'capturas'

/** Una línea del repaso: qué repasó, cómo le fue y lo que encontró (sin el texto encontrado, nunca). */
export interface LineaDelRepaso {
  clave: 'ficha' | 'instalador' | 'terceros' | 'capturas'
  /** «La ficha y qué cambió», «El instalador 1.3.0» (o «El APK 0.11.0»), «Lo de terceros (2)», «Las capturas (texto leído)». */
  titulo: string
  estado: 'limpio' | 'frena' | 'avisa' | 'no-pudo'
  /** Lo que se ve al lado: «sin nada», «la carpeta de tu usuario · 3 veces · out/main/index.js». */
  resumen: string
  /** Cada hallazgo, para el detalle plegado. */
  detalle: string[]
}

/** En qué va el repaso del instalador (el evento `tienda:repasando`). */
export interface RepasandoTienda {
  ruta: string
  texto: string
}

/** Cómo terminó Publicar o Sacar. */
export type ResultadoTienda = { tipo: 'ok' } | { tipo: 'error'; motivo: string; choque?: boolean }

/** Si una línea frena la publicación. */
export const frenaElRepaso = (lineas: readonly LineaDelRepaso[]) => lineas.some((l) => l.estado === 'frena')

/** El pedido a la IA del proyecto cuando el repaso frena (D-196): qué y dónde, nunca el texto encontrado. */
export function pedidoParaSacar(
  nombre: string,
  version: string,
  lineas: readonly LineaDelRepaso[],
  android = false,
): string {
  const frenan = lineas
    .filter((l) => l.estado === 'frena')
    .flatMap((l) => l.detalle.map((d) => `- ${l.titulo}: ${d}`))
  return [
    `El repaso de privacidad de la Tienda frena la publicación de ${nombre} ${version}: lleva algo privado.`,
    ...frenan,
    '',
    android
      ? 'Sácalo del código o de lo que se arma (sin escribir lo encontrado en ningún lado), commitéalo y arma el APK de nuevo con el script de armar la app del celular. Después vuelvo a abrir Hacer pública y repaso de nuevo.'
      : 'Sácalo del código o de lo que se arma (sin escribir lo encontrado en ningún lado), commitéalo y arma la versión nueva con el script de armar la app. Después vuelvo a abrir Hacer pública y repaso de nuevo.',
  ].join('\n')
}

/** El pedido a la IA del proyecto cuando la app no se arma en esta PC con la receta (D-196, D-338). */
export function pedidoParaPreparar(nombre: string): string {
  return `Quiero hacer pública ${nombre} en la Tienda de Iridium. Para eso tiene que armarse en esta PC con su instalador: aplica la receta de la biblioteca \`recetas/actualizacion-en-esta-pc.md\` y arma la primera versión.`
}
