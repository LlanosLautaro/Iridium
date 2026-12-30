// Un zip chico, entero en memoria (PL-I30, D-430): el de la Biblioteca publicada. Se lee sin tocar el disco: nada de lo
// que trae se escribe hasta que toda la lista está revisada, y al descomprimir hay un tope que no se puede pasar. Por
// eso no se usa 7-Zip acá, que saca los archivos a una carpeta. Solo lo que escribe este mismo archivo y los zip
// comunes: sin partes, sin contraseña y sin Zip64. Todo lo demás es un error.
import { crc32, deflateRawSync, inflateRawSync } from 'node:zlib'

export interface ArchivoDeZip {
  ruta: string
  datos: Buffer
}
export interface TopesDeZip {
  archivos: number
  /** Los bytes de todos juntos, ya descomprimidos. */
  bytes: number
}

const LOCAL = 0x04034b50
const CENTRAL = 0x02014b50
const FIN = 0x06054b50
/** Los nombres van en UTF-8. */
const UTF8 = 0x0800
/** 1 de enero de 1980, la primera fecha de un zip: la misma biblioteca da siempre el mismo zip. */
const FECHA = 0x0021

export function armarZip(archivos: readonly ArchivoDeZip[]): Buffer {
  const locales: Buffer[] = []
  const centrales: Buffer[] = []
  let desde = 0
  for (const { ruta, datos } of archivos) {
    const nombre = Buffer.from(ruta, 'utf8')
    const chico = deflateRawSync(datos, { level: 9 })
    const comun = Buffer.alloc(26)
    comun.writeUInt16LE(20, 0)
    comun.writeUInt16LE(UTF8, 2)
    comun.writeUInt16LE(8, 4)
    comun.writeUInt16LE(0, 6)
    comun.writeUInt16LE(FECHA, 8)
    comun.writeUInt32LE(crc32(datos), 10)
    comun.writeUInt32LE(chico.length, 14)
    comun.writeUInt32LE(datos.length, 18)
    comun.writeUInt16LE(nombre.length, 22)
    const local = Buffer.alloc(4)
    local.writeUInt32LE(LOCAL, 0)
    locales.push(local, comun, nombre, chico)
    const antes = Buffer.alloc(6)
    antes.writeUInt32LE(CENTRAL, 0)
    antes.writeUInt16LE(20, 4)
    const despues = Buffer.alloc(14)
    despues.writeUInt32LE(desde, 10)
    centrales.push(antes, comun, despues, nombre)
    desde += 4 + comun.length + nombre.length + chico.length
  }
  const central = Buffer.concat(centrales)
  const fin = Buffer.alloc(22)
  fin.writeUInt32LE(FIN, 0)
  fin.writeUInt16LE(archivos.length, 8)
  fin.writeUInt16LE(archivos.length, 10)
  fin.writeUInt32LE(central.length, 12)
  fin.writeUInt32LE(desde, 16)
  return Buffer.concat([...locales, central, fin])
}

const mal = (que: string): never => {
  throw new Error(`el zip ${que}`)
}

interface EnLaLista {
  ruta: string
  metodo: number
  crc: number
  chico: number
  largo: number
  desde: number
}

/** La lista de un zip, sin abrir nada: lo que no es un archivo común (un enlace, uno con contraseña) es un error. */
function listar(zip: Buffer, topes: TopesDeZip): EnLaLista[] {
  let fin = zip.length - 22
  const limite = Math.max(0, fin - 0xffff)
  while (fin >= limite && zip.readUInt32LE(fin) !== FIN) fin--
  if (fin < limite) mal('está cortado o no es un zip')
  const cuantos = zip.readUInt16LE(fin + 10)
  let i = zip.readUInt32LE(fin + 16)
  if (cuantos === 0xffff || i === 0xffffffff) mal('es demasiado grande')
  if (cuantos > topes.archivos) mal(`trae ${cuantos} archivos, más de ${topes.archivos}`)
  const lista: EnLaLista[] = []
  let total = 0
  for (let n = 0; n < cuantos; n++) {
    if (i + 46 > fin || zip.readUInt32LE(i) !== CENTRAL) mal('tiene la lista rota')
    const marcas = zip.readUInt16LE(i + 8)
    const [nombre, extra, nota] = [
      zip.readUInt16LE(i + 28),
      zip.readUInt16LE(i + 30),
      zip.readUInt16LE(i + 32),
    ]
    const ruta = zip.toString('utf8', i + 46, i + 46 + nombre)
    // Los permisos de Unix, arriba: el tipo tiene que ser un archivo común o no estar. En los de DOS, 0x400 es un enlace.
    const atributos = zip.readUInt32LE(i + 38)
    const tipo = (atributos >>> 28) & 0xf
    if (marcas & 0x2041) mal(`trae ${ruta} con contraseña`)
    if ((tipo !== 0 && tipo !== 8) || atributos & 0x400) mal(`trae ${ruta}, que es un enlace o una carpeta`)
    const e = {
      ruta,
      metodo: zip.readUInt16LE(i + 10),
      crc: zip.readUInt32LE(i + 16),
      chico: zip.readUInt32LE(i + 20),
      largo: zip.readUInt32LE(i + 24),
      desde: zip.readUInt32LE(i + 42),
    }
    if (e.metodo !== 0 && e.metodo !== 8) mal(`trae ${ruta} comprimido de otra manera`)
    total += e.largo
    if (total > topes.bytes) mal('trae demasiado')
    lista.push(e)
    i += 46 + nombre + extra + nota
  }
  return lista
}

/**
 * Los archivos de un zip. `vale` revisa la ruta de cada uno antes de abrir ninguno: si una no vale, no se abre nada.
 */
export function leerZip(zip: Buffer, topes: TopesDeZip, vale: (ruta: string) => boolean): ArchivoDeZip[] {
  try {
    const lista = listar(zip, topes)
    const vistas = new Set<string>()
    for (const { ruta } of lista) {
      if (!vale(ruta)) mal(`trae ${ruta}, que no va`)
      if (vistas.has(ruta.toLowerCase())) mal(`trae ${ruta} dos veces`)
      vistas.add(ruta.toLowerCase())
    }
    return lista.map((e) => {
      if (zip.readUInt32LE(e.desde) !== LOCAL) mal(`tiene roto ${e.ruta}`)
      const largoDelNombre = zip.readUInt16LE(e.desde + 26)
      // El nombre va dos veces: si no dicen lo mismo, cada programa sacaría un archivo distinto.
      if (zip.toString('utf8', e.desde + 30, e.desde + 30 + largoDelNombre) !== e.ruta)
        mal(`nombra ${e.ruta} de dos maneras`)
      const desde = e.desde + 30 + largoDelNombre + zip.readUInt16LE(e.desde + 28)
      if (desde + e.chico > zip.length) mal('está cortado')
      const crudo = zip.subarray(desde, desde + e.chico)
      // Con un tope: uno que dice medir poco y mide mucho no llena la memoria.
      const datos =
        e.metodo === 8 ? inflateRawSync(crudo, { maxOutputLength: e.largo + 1 }) : Buffer.from(crudo)
      if (datos.length !== e.largo || crc32(datos) !== e.crc) mal(`tiene roto ${e.ruta}`)
      return { ruta: e.ruta, datos }
    })
  } catch (e) {
    if (e instanceof Error && e.message.startsWith('el zip ')) throw e
    // Un número fuera de lugar o un pedazo que no se descomprime.
    throw new Error('el zip está roto')
  }
}
