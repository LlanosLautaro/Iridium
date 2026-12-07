// `celular-certificado.json` en los datos de Iridium (frente Android, T-208): la clave y el certificado propios de la
// PC con los que el servidor del celular habla cifrado. Se crea la primera vez y no cambia: el celular lo reconoce por
// su huella, y uno nuevo obliga a emparejar de nuevo. Roto o de otra forma, se crea otro (y se anota).
import {
  createPrivateKey,
  createPublicKey,
  generateKeyPairSync,
  randomBytes,
  X509Certificate,
} from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { z } from 'zod'
import { aPem, armarCertificado, huellaDeCertificado } from '../core/certificado'
import { escribirAtomico } from './escritura'

export interface CertificadoPc {
  /** La clave privada, PEM (PKCS#8). */
  clave: string
  /** El certificado, PEM. */
  certificado: string
  /** SHA-256 del certificado en DER, hexadecimal: la que va en el QR y fija el celular. */
  huella: string
}

const Archivo = z.object({ clave: z.string(), certificado: z.string() })

/** Lee el certificado y comprueba que es de esa clave; null si no sirve. */
function leerSiSirve(texto: string): CertificadoPc | null {
  try {
    const a = Archivo.parse(JSON.parse(texto))
    const x = new X509Certificate(a.certificado)
    const privada = createPrivateKey(a.clave)
    if (!x.checkPrivateKey(privada)) return null
    return { clave: a.clave, certificado: a.certificado, huella: huellaDeCertificado(x.raw) }
  } catch {
    return null
  }
}

/** Uno nuevo: clave ECDSA P-256 y el certificado firmado por ella. */
export function nuevoCertificado(desde = new Date()): CertificadoPc {
  const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' })
  const der = armarCertificado({
    publica: createPublicKey(privateKey),
    privada: privateKey,
    serie: randomBytes(16),
    desde,
  })
  return {
    clave: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
    certificado: aPem(der),
    huella: huellaDeCertificado(der),
  }
}

/** El certificado de la PC: el guardado o, si no hay (o no sirve), uno nuevo que queda guardado. */
export async function certificadoDeLaPc(
  ruta: string,
  registrar: (t: string) => void = () => {},
): Promise<CertificadoPc> {
  let texto: string | null = null
  try {
    texto = await readFile(ruta, 'utf8')
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e
  }
  const guardado = texto === null ? null : leerSiSirve(texto)
  if (guardado) return guardado
  if (texto !== null)
    registrar('Celular: el certificado guardado no servía; se creó otro (hay que emparejar de nuevo)')
  const nuevo = nuevoCertificado()
  await escribirAtomico(
    ruta,
    `${JSON.stringify({ clave: nuevo.clave, certificado: nuevo.certificado }, null, 2)}\n`,
  )
  return nuevo
}
