// El certificado propio de la PC para el celular (frente Android, T-208; `diseno-tecnico.md` › Cifrado). Como
// LocalSend: la PC firma su propio certificado y la app del celular lo reconoce por su huella (la del QR o la de la
// primera vez), no por una autoridad. Se arma a mano, en DER, con la clave ECDSA P-256 de la PC: Node lee certificados
// pero no los crea, y así no hace falta otra dependencia. Sin disco ni reloj propio: la clave, el azar y la fecha llegan
// de afuera.
import { createHash, type KeyObject, sign } from 'node:crypto'

/** Cuánto vale el certificado: lo reconoce su huella, no su fecha; el celular no mira el vencimiento. */
export const ANOS_CERTIFICADO = 20

// Lo justo de DER (X.690) para un certificado X.509 v3.
function largo(n: number): Buffer {
  if (n < 0x80) return Buffer.from([n])
  const bytes: number[] = []
  for (let x = n; x > 0; x = Math.floor(x / 256)) bytes.unshift(x & 0xff)
  return Buffer.from([0x80 | bytes.length, ...bytes])
}
const tlv = (tag: number, contenido: Buffer) =>
  Buffer.concat([Buffer.from([tag]), largo(contenido.length), contenido])
const secuencia = (...partes: Buffer[]) => tlv(0x30, Buffer.concat(partes))
const conjunto = (...partes: Buffer[]) => tlv(0x31, Buffer.concat(partes))
const explicito = (n: number, contenido: Buffer) => tlv(0xa0 | n, contenido)
const octetos = (b: Buffer) => tlv(0x04, b)
const bits = (b: Buffer) => tlv(0x03, Buffer.concat([Buffer.from([0]), b]))
const verdadero = () => tlv(0x01, Buffer.from([0xff]))

function oid(texto: string): Buffer {
  const n = texto.split('.').map(Number)
  const bytes = [40 * (n[0] ?? 0) + (n[1] ?? 0)]
  for (const v of n.slice(2)) {
    const grupo = [v & 0x7f]
    for (let x = Math.floor(v / 128); x > 0; x = Math.floor(x / 128)) grupo.unshift((x & 0x7f) | 0x80)
    bytes.push(...grupo)
  }
  return tlv(0x06, Buffer.from(bytes))
}

/** Un entero positivo (el número de serie): con un cero adelante si el primer bit está prendido. */
function entero(b: Buffer): Buffer {
  let i = 0
  while (i < b.length - 1 && b[i] === 0) i++
  const sin = b.subarray(i)
  return tlv(0x02, (sin[0] ?? 0) & 0x80 ? Buffer.concat([Buffer.from([0]), sin]) : sin)
}

/** UTCTime (hasta 2049) o GeneralizedTime, en UTC y sin milésimas. */
function fecha(d: Date): Buffer {
  const iso = d.toISOString().replace(/[-:T]/g, '').slice(0, 14)
  return d.getUTCFullYear() < 2050
    ? tlv(0x17, Buffer.from(`${iso.slice(2)}Z`))
    : tlv(0x18, Buffer.from(`${iso}Z`))
}

const nombre = (cn: string) =>
  secuencia(conjunto(secuencia(oid('2.5.4.3'), tlv(0x0c, Buffer.from(cn, 'utf8')))))
const ECDSA_SHA256 = () => secuencia(oid('1.2.840.10045.4.3.2'))

/**
 * Arma el certificado de la PC firmado por ella misma, en DER.
 * @param publica y `privada`: la clave ECDSA P-256 de la PC.
 * @param serie 16 bytes al azar.
 */
export function armarCertificado(o: {
  publica: KeyObject
  privada: KeyObject
  serie: Uint8Array
  desde: Date
  nombre?: string
}): Buffer {
  const cn = o.nombre ?? 'Iridium'
  const hasta = new Date(o.desde)
  hasta.setUTCFullYear(hasta.getUTCFullYear() + ANOS_CERTIFICADO)
  // Un minuto antes, por si el reloj del celular va un poco atrasado.
  const desde = new Date(o.desde.getTime() - 60_000)
  const extensiones = secuencia(
    // basicConstraints: no es una autoridad.
    secuencia(oid('2.5.29.19'), verdadero(), octetos(secuencia())),
    // keyUsage: firma digital (critical).
    secuencia(oid('2.5.29.15'), verdadero(), octetos(tlv(0x03, Buffer.from([0x07, 0x80])))),
    // extKeyUsage: servidor TLS.
    secuencia(oid('2.5.29.37'), octetos(secuencia(oid('1.3.6.1.5.5.7.3.1')))),
    // subjectAltName: un nombre fijo; la dirección cambia con el router y el celular no la mira (fija la huella).
    secuencia(oid('2.5.29.17'), octetos(secuencia(tlv(0x82, Buffer.from('iridium.local'))))),
  )
  const tbs = secuencia(
    explicito(0, tlv(0x02, Buffer.from([2]))),
    entero(Buffer.from(o.serie)),
    ECDSA_SHA256(),
    nombre(cn),
    secuencia(fecha(desde), fecha(hasta)),
    nombre(cn),
    o.publica.export({ type: 'spki', format: 'der' }),
    explicito(3, extensiones),
  )
  const firma = sign('sha256', tbs, { key: o.privada, dsaEncoding: 'der' })
  return secuencia(tbs, ECDSA_SHA256(), bits(firma))
}

/** La huella del certificado: SHA-256 de su DER, en hexadecimal. La misma que calcula el celular. */
export function huellaDeCertificado(der: Uint8Array): string {
  return createHash('sha256').update(der).digest('hex')
}

/** DER a PEM, como lo pide el servidor TLS de Node. */
export function aPem(der: Uint8Array): string {
  const b64 = Buffer.from(der).toString('base64')
  return `-----BEGIN CERTIFICATE-----\n${b64.replace(/(.{64})/g, '$1\n').replace(/\n$/, '')}\n-----END CERTIFICATE-----\n`
}

/** Si el texto es una huella de certificado (64 letras hexadecimales en minúscula). */
export const esHuellaDeCertificado = (t: unknown): t is string =>
  typeof t === 'string' && /^[0-9a-f]{64}$/.test(t)
