// Cifrar lo que viaja por la Wi-Fi (frente Android, T-208): el certificado propio de la PC (bien formado, el mismo de
// una vez a la otra, otro si el guardado no sirve), el servidor que en el mismo puerto atiende cifrado y, mientras el
// celular no se puso al día, sin cifrar; el QR con la huella; y el código de Android que fija la huella
// (`Certificados.java`), compilado con el Java de `movil/.herramientas/` y usado contra el servidor de verdad.
import { execFile, execFileSync } from 'node:child_process'
import { X509Certificate } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { request as pedirHttp } from 'node:http'
import { request as pedirHttps } from 'node:https'
import { connect } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import type { TLSSocket } from 'node:tls'
import { promisify } from 'node:util'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { EstadoCelular } from '../src/compartido/celular'
import { ANOS_CERTIFICADO, huellaDeCertificado } from '../src/main/core/certificado'
import { archivoCelular } from '../src/main/infra/celular'
import {
  type CertificadoPc,
  certificadoDeLaPc,
  nuevoCertificado,
} from '../src/main/infra/certificado-celular'
import { redFalsa } from '../src/main/infra/red-local'
import { Celular, textoQr } from '../src/main/puente/celular'

describe('el certificado de la PC', () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-cert-'))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  it('es un X.509 v3 firmado por la PC, para servidor, por veinte años, con la huella de su DER', () => {
    const desde = new Date('2026-12-07T12:00:00Z')
    const c = nuevoCertificado(desde)
    const x = new X509Certificate(c.certificado)
    expect(x.verify(x.publicKey)).toBe(true)
    expect(x.subject).toBe('CN=Iridium')
    expect(x.issuer).toBe('CN=Iridium')
    expect(x.ca).toBe(false)
    expect(x.keyUsage).toContain('1.3.6.1.5.5.7.3.1')
    expect(x.publicKey.asymmetricKeyDetails?.namedCurve).toBe('prime256v1')
    expect(new Date(x.validFrom).getTime()).toBeLessThan(desde.getTime())
    expect(new Date(x.validTo).getUTCFullYear()).toBe(2026 + ANOS_CERTIFICADO)
    expect(c.huella).toBe(x.fingerprint256.replace(/:/g, '').toLowerCase())
    expect(c.huella).toBe(huellaDeCertificado(x.raw))
    // Dos certificados nuevos no se parecen.
    expect(nuevoCertificado(desde).huella).not.toBe(c.huella)
  })

  it('se crea la primera vez y después es siempre el mismo', async () => {
    const ruta = join(dir, 'celular-certificado.json')
    const a = await certificadoDeLaPc(ruta)
    expect(JSON.parse(await readFile(ruta, 'utf8'))).toEqual({ clave: a.clave, certificado: a.certificado })
    expect(await certificadoDeLaPc(ruta)).toEqual(a)
  })

  it('si el guardado está roto o no es de su clave, se crea otro y se anota', async () => {
    const ruta = join(dir, 'celular-certificado.json')
    const registro: string[] = []
    await writeFile(ruta, '{ roto')
    const a = await certificadoDeLaPc(ruta, (t) => registro.push(t))
    expect(registro).toHaveLength(1)
    // La clave de otro certificado: tampoco sirve.
    await writeFile(ruta, JSON.stringify({ clave: nuevoCertificado().clave, certificado: a.certificado }))
    const b = await certificadoDeLaPc(ruta, (t) => registro.push(t))
    expect(b.huella).not.toBe(a.huella)
    expect(registro).toHaveLength(2)
  })
})

describe('el QR', () => {
  it('lleva la huella del certificado', () => {
    const h = 'a'.repeat(64)
    expect(textoQr(['192.168.1.34'], 47322, 'K7Q4MZ', 'PC', h)).toBe(
      `iridium://emparejar?pc=192.168.1.34%3A47322&codigo=K7Q4MZ&nombre=PC&cert=${h}`,
    )
    expect(textoQr(['192.168.1.34'], 47322, 'K7Q4MZ', 'PC')).not.toContain('cert=')
  })
})

interface Respuesta {
  estado: number
  cuerpo: Record<string, unknown>
  /** La huella del certificado que presentó la PC (cifrado). */
  huella: string | null
}

/** Un pedido como lo haría la app: cifrado sin autoridad (la app fija la huella) o sin cifrar (una app de antes). */
function pedir(
  cifrado: boolean,
  puerto: number,
  ruta: string,
  o: { clave?: string; cuerpo?: unknown } = {},
): Promise<Respuesta> {
  return new Promise((listo, fallo) => {
    const opciones = {
      host: '127.0.0.1',
      port: puerto,
      path: ruta,
      method: o.cuerpo ? 'POST' : 'GET',
      headers: {
        ...(o.clave ? { Authorization: `Bearer ${o.clave}` } : {}),
        ...(o.cuerpo ? { 'Content-Type': 'application/json' } : {}),
      },
      rejectUnauthorized: false,
      agent: false,
    }
    const r = (cifrado ? pedirHttps : pedirHttp)(opciones, (res) => {
      const partes: Buffer[] = []
      res.on('data', (p: Buffer) => partes.push(p))
      res.on('end', () => {
        const socket = res.socket as TLSSocket
        const cert = cifrado ? socket.getPeerCertificate?.() : null
        listo({
          estado: res.statusCode ?? 0,
          cuerpo: JSON.parse(Buffer.concat(partes).toString('utf8') || '{}'),
          huella: cert?.fingerprint256 ? cert.fingerprint256.replace(/:/g, '').toLowerCase() : null,
        })
      })
    })
    r.on('error', fallo)
    if (o.cuerpo) r.write(JSON.stringify(o.cuerpo))
    r.end()
  })
}

describe('el servidor, cifrado', () => {
  let dir: string
  let celular: Celular
  let cert: CertificadoPc
  let registro: string[]
  let puerto: number

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-cifrado-'))
    cert = nuevoCertificado()
    registro = []
    celular = new Celular({
      archivo: archivoCelular(join(dir, 'celular.json')),
      certificado: async () => cert,
      red: redFalsa('falso'),
      puerto: 0,
      version: '9.9.9',
      proyectos: async () => ({
        tipo: 'lista',
        raiz: 'C:\\Proyectos',
        proyectos: [],
        iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
      }),
      preguntas: async (ruta) => ({ tipo: 'ok', ruta, pendientes: [] }),
      responder: async () => ({ tipo: 'no-esta' }),
      ideas: async () => ({ tipo: 'ok', ideas: [] }),
      anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
      alCambio: (_e: EstadoCelular) => {},
      registrar: (t) => registro.push(t),
    })
  })
  afterEach(async () => {
    await celular.cerrar()
    await rm(dir, { recursive: true, force: true })
  })

  const mostrarCodigo = async () => {
    const e = await celular.emparejar()
    if (e.tipo !== 'emparejando') throw new Error(`no quedó emparejando: ${e.tipo}`)
    puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
    return e
  }
  const emparejarCon = (cifrado: boolean, codigo: string) =>
    pedir(cifrado, puerto, '/api/emparejar', { cuerpo: { codigo, nombre: 'Pixel de prueba' } })
  const guardado = async () => JSON.parse(await readFile(join(dir, 'celular.json'), 'utf8')).celular

  it('empareja cifrado con el certificado de la PC y desde ahí no atiende sin cifrar, sin frenar al cifrado', async () => {
    await mostrarCodigo()
    const r = await emparejarCon(true, (await mostrarCodigo()).codigo)
    expect(r.estado).toBe(200)
    expect(r.huella).toBe(cert.huella)
    const clave = r.cuerpo.clave as string
    expect((await guardado()).cifrado).toBe(true)
    const e = await celular.estado()
    expect(e.tipo === 'emparejado' && e.celular.cifrado).toBe(true)
    expect(registro).toContain('Celular: emparejado Pixel de prueba (cifrado)')

    expect((await pedir(true, puerto, '/api/yo', { clave })).estado).toBe(200)
    // Sin cifrar, ni con la clave: 426. Y muchas veces no frena lo cifrado (no suma al freno).
    for (let i = 0; i < 12; i++) {
      const sin = await pedir(false, puerto, '/api/yo', { clave })
      expect(sin.estado).toBe(426)
      expect(sin.cuerpo).toEqual({ motivo: 'cifrado' })
    }
    expect((await pedir(true, puerto, '/api/yo', { clave })).estado).toBe(200)
  })

  it('una app de antes empareja sin cifrar; cuando habla cifrado una vez, ya no se la atiende sin cifrar', async () => {
    const e = await mostrarCodigo()
    const r = await emparejarCon(false, e.codigo)
    expect(r.estado).toBe(200)
    const clave = r.cuerpo.clave as string
    expect((await guardado()).cifrado).toBe(false)
    expect((await pedir(false, puerto, '/api/yo', { clave })).estado).toBe(200)
    const antes = await celular.estado()
    expect(antes.tipo === 'emparejado' && antes.celular.cifrado).toBe(false)

    // Se puso al día: el primer pedido cifrado lo anota en el acto.
    const cifrado = await pedir(true, puerto, '/api/proyectos', { clave })
    expect(cifrado.estado).toBe(200)
    expect(cifrado.huella).toBe(cert.huella)
    expect((await guardado()).cifrado).toBe(true)
    expect(registro).toContain('Celular: Pixel de prueba habla cifrado; ya no se lo atiende sin cifrar')
    expect((await pedir(false, puerto, '/api/yo', { clave })).estado).toBe(426)

    // Una clave equivocada por el cifrado no lo anota como cifrado (otro celular sin clave no cambia nada).
    await celular.quitar()
    expect((await pedir(true, puerto, '/api/yo', { clave })).estado).toBe(401)
  })

  it('un cifrado que no confía en el certificado corta y el servidor sigue atendiendo', async () => {
    const e = await mostrarCodigo()
    const rechazado = await new Promise<string>((listo) => {
      const r = pedirHttps(
        { host: '127.0.0.1', port: puerto, path: '/api/yo', rejectUnauthorized: true, agent: false },
        () => listo('contestó'),
      )
      r.on('error', (err: NodeJS.ErrnoException) => listo(err.code ?? 'error'))
      r.end()
    })
    expect(rechazado).toBe('DEPTH_ZERO_SELF_SIGNED_CERT')
    // El registro dice que llegó y que cortó el cifrado, una sola vez aunque vuelva a probar (Q-488).
    await new Promise((listo) => setTimeout(listo, 100))
    expect(registro).toContain('Celular: conexión desde 127.0.0.1')
    expect(
      registro.filter((t) => t.startsWith('Celular: 127.0.0.1 cortó la conexión cifrada (')),
    ).toHaveLength(1)
    await new Promise<void>((listo) => {
      const r = pedirHttps({
        host: '127.0.0.1',
        port: puerto,
        path: '/',
        rejectUnauthorized: true,
        agent: false,
      })
      r.on('error', () => listo())
      r.end()
    })
    await new Promise((listo) => setTimeout(listo, 100))
    expect(registro.filter((t) => t.includes('cortó la conexión cifrada'))).toHaveLength(1)
    expect(registro.filter((t) => t.startsWith('Celular: conexión desde'))).toHaveLength(1)
    // Una conexión que manda basura, tampoco.
    await new Promise<void>((listo) => {
      const s = connect(puerto, '127.0.0.1', () => s.write('basura'))
      setTimeout(() => {
        s.destroy()
        listo()
      }, 200)
    })
    expect((await emparejarCon(true, e.codigo)).estado).toBe(200)
  })

  it('el QR de Ajustes lleva la huella del certificado con el que escucha', async () => {
    await mostrarCodigo()
    const qr = textoQr(['127.0.0.1'], puerto, 'AAAAAA', 'PC-PRUEBA', cert.huella)
    expect(qr).toContain(`cert=${cert.huella}`)
    expect((celular as unknown as { huellaCertificado: string }).huellaCertificado).toBe(cert.huella)
  })
})

// El código de Android que fija la huella (`Certificados.java`), con el Java que arma el APK. Sin ese Java (otra PC),
// no se corre.
const JDK = resolve('movil/.herramientas/jdk/bin')
const conJava = existsSync(join(JDK, process.platform === 'win32' ? 'javac.exe' : 'javac'))

describe.skipIf(!conJava)('el celular fija la huella (Certificados.java, contra el servidor real)', () => {
  let dir: string
  let celular: Celular
  let cert: CertificadoPc

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-java-'))
    cert = nuevoCertificado()
    celular = new Celular({
      archivo: archivoCelular(join(dir, 'celular.json')),
      certificado: async () => cert,
      red: redFalsa('falso'),
      puerto: 0,
      version: '9.9.9',
      proyectos: async () => ({
        tipo: 'lista',
        raiz: '',
        proyectos: [],
        iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
      }),
      preguntas: async (ruta) => ({ tipo: 'ok', ruta, pendientes: [] }),
      responder: async () => ({ tipo: 'no-esta' }),
      ideas: async () => ({ tipo: 'ok', ideas: [] }),
      anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
      alCambio: () => {},
      registrar: () => {},
    })
  })
  afterEach(async () => {
    await celular.cerrar()
    await rm(dir, { recursive: true, force: true })
  })

  it('ve la huella de la PC, habla con ella fijada y corta a una con otro certificado', async () => {
    const e = await celular.emparejar()
    if (e.tipo !== 'emparejando') throw new Error(e.tipo)
    const puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
    const r = await pedir(true, puerto, '/api/emparejar', { cuerpo: { codigo: e.codigo, nombre: 'Java' } })
    const clave = r.cuerpo.clave as string

    const fuente = resolve('movil/android/app/src/main/java/ar/iridium/movil/Certificados.java')
    await writeFile(
      join(dir, 'Probar.java'),
      `import ar.iridium.movil.Certificados;
import java.net.URI;
import java.util.Arrays;
import javax.net.ssl.HttpsURLConnection;

public class Probar {
    static int pedir(String url, String huella, String clave) throws Exception {
        HttpsURLConnection c = (HttpsURLConnection) URI.create(url).toURL().openConnection();
        c.setSSLSocketFactory(Certificados.fabricaFijada(huella));
        c.setHostnameVerifier(Certificados.CUALQUIER_NOMBRE);
        c.setRequestProperty("Authorization", "Bearer " + clave);
        c.setConnectTimeout(3000);
        c.setReadTimeout(3000);
        return c.getResponseCode();
    }

    public static void main(String[] a) throws Exception {
        String host = a[0];
        int puerto = Integer.parseInt(a[1]);
        String huella = a[2];
        String clave = a[3];
        String url = "https://" + host + ":" + puerto + "/api/yo";
        System.out.println("vista=" + Certificados.huellaDe(host, puerto, 3000));
        System.out.println("fijada=" + pedir(url, huella, clave));
        try {
            System.out.println("ajena=" + pedir(url, "0".repeat(64), clave));
        } catch (Exception e) {
            System.out.println("ajena=cortada");
        }
        System.out.println("sin-servidor=" + Certificados.huellaDe(host, 1, 1000));
        Certificados.confiar(Arrays.asList(huella.toUpperCase(), "no es una huella"));
        System.out.println("confiable=" + Certificados.esConfiable(huella) + "," + Certificados.esConfiable("1".repeat(64)));
    }
}
`,
    )
    const java = (n: string) => join(JDK, process.platform === 'win32' ? `${n}.exe` : n)
    execFileSync(java('javac'), ['-d', join(dir, 'clases'), fuente, join(dir, 'Probar.java')], {
      windowsHide: true,
    })
    // Sin bloquear: el servidor que contesta corre en este mismo proceso.
    const { stdout: salida } = await promisify(execFile)(
      java('java'),
      ['-cp', join(dir, 'clases'), 'Probar', '127.0.0.1', String(puerto), cert.huella, clave],
      { encoding: 'utf8', windowsHide: true },
    )
    expect(salida.trim().split(/\r?\n/)).toEqual([
      `vista=${cert.huella}`,
      'fijada=200',
      'ajena=cortada',
      'sin-servidor=null',
      'confiable=true,false',
    ])
  }, 60_000)
})
