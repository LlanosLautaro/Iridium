// Los APK de los proyectos para el celular (frente Android, T-236; `modulos/android/diseno-tecnico.md` › Los APK de
// tus proyectos). Un proyecto que arma una app de Android deja su último APK en `.iridium/apk/` con `apk.json` al lado:
// el id de la app en Android, su versión, su número de Android y el nombre del archivo. La PC lo ofrece por la Wi-Fi y
// la app del celular lo instala o lo actualiza. Lo escribe el script de armar de cada proyecto
// (`recetas/apk-al-celular.md` de la biblioteca); acá solo se lee, y el control dice qué está mal escrito.
import { z } from 'zod'

/** La carpeta del proyecto donde queda el último APK, relativa a su raíz. */
export const CARPETA_APK = '.iridium/apk'
/** El archivo con los datos del APK, dentro de `CARPETA_APK`. */
export const ARCHIVO_APK = 'apk.json'

/** El id de una app de Android (`applicationId`): dos partes o más, cada una empieza con una letra. */
const PAQUETE = /^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/
/** Un nombre de archivo suelto, sin carpetas, que termina en `.apk`. */
const NOMBRE_APK = /^[^\\/:*?"<>|]+\.apk$/i

export const FichaApk = z.object({
  paquete: z.string().regex(PAQUETE),
  version: z.string().trim().min(1).max(40),
  codigo: z.number().int().positive().max(2_100_000_000),
  archivo: z.string().regex(NOMBRE_APK),
})
export type FichaApk = z.infer<typeof FichaApk>

const QUE_ES: Record<keyof FichaApk, string> = {
  paquete: '`paquete` tiene que ser el id de la app en Android (`applicationId`, como `ar.alfa.app`)',
  version: '`version` tiene que ser la versión a la vista (`1.2.0`)',
  codigo: '`codigo` tiene que ser el número de versión de Android (`versionCode`, un entero mayor que 0)',
  archivo: '`archivo` tiene que ser el nombre del APK, sin carpetas (`Alfa-1.2.0.apk`)',
}

export type LecturaApk = { tipo: 'ok'; ficha: FichaApk } | { tipo: 'mal'; problemas: string[] }

/** Lee `apk.json`: la ficha, o qué está mal (para el control). */
export function leerFichaApk(texto: string): LecturaApk {
  let datos: unknown
  try {
    datos = JSON.parse(texto)
  } catch {
    return { tipo: 'mal', problemas: [`\`${ARCHIVO_APK}\` no es JSON`] }
  }
  const p = FichaApk.safeParse(datos)
  if (p.success) return { tipo: 'ok', ficha: p.data }
  const campos = new Set(p.error.issues.map((i) => String(i.path[0] ?? '')))
  const problemas = (Object.keys(QUE_ES) as (keyof FichaApk)[])
    .filter((c) => campos.has(c))
    .map((c) => QUE_ES[c])
  return {
    tipo: 'mal',
    problemas: problemas.length > 0 ? problemas : [`\`${ARCHIVO_APK}\` no tiene la forma esperada`],
  }
}

/**
 * Lo que el control dice de `.iridium/apk/` (null si el proyecto no tiene esa carpeta): `texto` es `apk.json` (null si
 * falta) y `archivos`, los nombres que hay en la carpeta.
 */
export function problemasDeApk(texto: string | null, archivos: readonly string[]): string[] {
  if (texto === null)
    return [`falta \`${ARCHIVO_APK}\` con el paquete, la versión, el código y el archivo del APK`]
  const l = leerFichaApk(texto)
  if (l.tipo === 'mal') return l.problemas
  if (!archivos.includes(l.ficha.archivo))
    return [`el APK \`${l.ficha.archivo}\` que nombra \`${ARCHIVO_APK}\` no está en \`${CARPETA_APK}/\``]
  return []
}
