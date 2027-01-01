// Los avisos al celular (frente Android, AN-I3, D-360; `diseno-tecnico.md` › Los avisos): qué merece un aviso (una
// pregunta que frena, un paso del avance solo que terminó o se cortó, un APK listo), `GET /api/avisos` en el servidor
// de verdad, y el código de Android que escucha a la PC con la app cerrada (`EscuchaPc.java`) y decide qué avisos son
// nuevos (`Avisador.java`), compilado con el Java de `movil/.herramientas/` y usado contra el servidor real.
import { execFile, execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { request as pedirHttps } from 'node:https'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { AppDeProyecto } from '../src/compartido/celular'
import type {
  PendientesProyecto,
  PendienteVista,
  RenglonArranqueVista,
  TarjetaProyecto,
} from '../src/compartido/puente'
import { AVISOS_PASOS_MS, type AvanceParaCelular, avisosCelular, SIN_AVANCE } from '../src/main/app/celular'
import { idDeProyecto } from '../src/main/core/celular'
import { archivoCelular } from '../src/main/infra/celular'
import { type CertificadoPc, nuevoCertificado } from '../src/main/infra/certificado-celular'
import { redFalsa } from '../src/main/infra/red-local'
import { Celular } from '../src/main/puente/celular'

const ALFA = 'C:\\Proyectos\\Alfa'
const BETA = 'C:\\Proyectos\\Beta'
const AHORA = new Date(2026, 11, 16, 15, 0).getTime()

const tarjeta = (ruta: string, nombre: string, o: Partial<TarjetaProyecto> = {}): TarjetaProyecto => ({
  nombre,
  ruta,
  inicial: nombre.slice(0, 2),
  estado: 'en-desarrollo',
  descripcion: '',
  archivado: false,
  reemplazadoPor: null,
  icono: null,
  problema: null,
  hito: { numero: 7, nombre: 'Construcción', proximoPaso: 'Seguir' },
  preguntas: { sinResponder: 1, frenan: 1, respondidas: 0 },
  revision: 0,
  skills: 0,
  framework: null,
  ultimoCambio: null,
  ...o,
})

const pregunta = (codigo: string, o: Partial<PendienteVista> = {}): PendienteVista =>
  ({
    codigo,
    pregunta: `¿La pregunta ${codigo}?`,
    tipo: 'decisión',
    frena: true,
    estado: 'sin-responder',
    enPausa: false,
    paraProbar: false,
    frente: null,
    ...o,
  }) as PendienteVista

const pendientes = (ruta: string, ps: PendienteVista[]): PendientesProyecto =>
  ({ tipo: 'ok', ruta, pendientes: ps }) as PendientesProyecto

const renglon = (
  cuando: number,
  o: Partial<NonNullable<RenglonArranqueVista['proyecto']>> & { texto?: string; agotado?: boolean } = {},
): RenglonArranqueVista => ({
  cuando,
  resultado: 'arranco',
  proyecto: { ruta: ALFA, nombre: 'Alfa', estado: 'terminada', preguntas: 0, frenan: 0, ...o },
  avance: { frente: 'galeria', texto: o.texto ?? 'Pegar imágenes en una idea' },
  ...(o.agotado ? { agotado: true } : {}),
})

const app = (id: string, nombre: string, codigo: number, version: string): AppDeProyecto => ({
  id,
  nombre,
  inicial: nombre[0] ?? '?',
  icono: null,
  paquete: `ar.${nombre.toLowerCase()}.app`,
  version,
  codigo,
  bytes: 10,
  sha256: 'a'.repeat(64),
})

const lista = (...t: TarjetaProyecto[]) =>
  ({
    tipo: 'lista',
    raiz: '',
    proyectos: t,
    iridium: { carpeta: '', ideas: null, skills: null, mudanza: null },
  }) as const

const base = {
  lista: lista(tarjeta(ALFA, 'Alfa'), tarjeta(BETA, 'Beta')),
  preguntas: new Map<string, PendientesProyecto>(),
  avance: { ...SIN_AVANCE, ahora: AHORA } as AvanceParaCelular,
  apps: [] as AppDeProyecto[],
  appIridium: null,
  instalada: null,
}

describe('qué merece un aviso', () => {
  it('una pregunta que frena y nadie contestó, con su proyecto, y tocarla abre esa pregunta', () => {
    const preguntas = new Map([
      [
        ALFA,
        pendientes(ALFA, [
          pregunta('Q-12'),
          pregunta('Q-13', { frena: false }),
          pregunta('Q-14', { estado: 'respondida' }),
          pregunta('Q-15', { enPausa: true }),
          pregunta('Q-16', { paraProbar: true }),
          pregunta('Q-17', { estado: 'a-medias' }),
        ]),
      ],
    ])
    const avisos = avisosCelular({ ...base, preguntas })
    expect(avisos).toEqual([
      {
        id: `pregunta:${idDeProyecto(ALFA)}:Q-12`,
        tipo: 'pregunta',
        titulo: 'Alfa te espera',
        texto: 'Q-12 — ¿La pregunta Q-12?',
        abre: { tipo: 'pregunta', proyecto: idDeProyecto(ALFA), codigo: 'Q-12' },
      },
      expect.objectContaining({ id: `pregunta:${idDeProyecto(ALFA)}:Q-17` }),
    ])
  })

  it('las de un proyecto archivado, o que no se pudieron leer, no avisan', () => {
    const preguntas = new Map<string, PendientesProyecto>([
      [ALFA, pendientes(ALFA, [pregunta('Q-1')])],
      [BETA, { tipo: 'error', ruta: BETA, mensaje: 'roto' } as unknown as PendientesProyecto],
    ])
    const l = lista(tarjeta(ALFA, 'Alfa', { archivado: true }), tarjeta(BETA, 'Beta'))
    expect(avisosCelular({ ...base, lista: l, preguntas })).toEqual([])
  })

  it('los encargos que frena la papelera de la PC, y otra vez cuando la PC lo recuerda (T-429)', () => {
    const p = { proyecto: ALFA, titulo: 'La papelera frena 2', texto: 'Están frenados.', cuando: AHORA }
    const de = (cuando: number) => avisosCelular({ ...base, papelera: [{ ...p, cuando }] })
    expect(de(AHORA)).toEqual([
      {
        id: `papelera:${idDeProyecto(ALFA)}:${AHORA}`,
        tipo: 'pregunta',
        titulo: 'Alfa te espera en la PC',
        texto: 'La papelera frena 2. Están frenados.',
        abre: { tipo: 'proyecto', proyecto: idDeProyecto(ALFA) },
      },
    ])
    expect(de(AHORA + 1)[0]?.id).not.toBe(de(AHORA)[0]?.id)
    expect(avisosCelular({ ...base, papelera: [{ ...p, proyecto: 'C:\\Otra' }] })).toEqual([])
    // Dos frenos avisados a la vez no se pisan (E-185).
    const juntos = avisosCelular({
      ...base,
      papelera: [p, { ...p, freno: 'proyecto' }, { ...p, freno: 'rama' }],
    })
    expect(new Set(juntos.map((x) => x.id)).size).toBe(3)
  })

  it('un paso del avance solo que terminó (con las preguntas que dejó) o se cortó en el último día; tocarlo abre el proyecto', () => {
    const renglones = [
      renglon(AHORA - 60_000, { preguntas: 2 }),
      renglon(AHORA - 120_000, { estado: 'error', texto: 'Las fuentes' }),
      renglon(AHORA - 180_000, { estado: 'detenida', texto: '' }),
      renglon(AHORA - 30_000, { estado: 'trabajando' }),
      renglon(AHORA - 240_000, { agotado: true }),
      renglon(AHORA - AVISOS_PASOS_MS - 1),
      renglon(AHORA - 300_000, { ruta: 'C:\\Otra', nombre: 'Otra' }),
      { ...renglon(AHORA - 360_000), resultado: 'nada-listo' } as RenglonArranqueVista,
    ]
    const avisos = avisosCelular({ ...base, avance: { ...base.avance, renglones } })
    expect(avisos.map((a) => [a.titulo, a.texto])).toEqual([
      ['Alfa avanzó solo', 'Terminó: Pegar imágenes en una idea · te dejó 2 preguntas'],
      ['Alfa avanzó solo', 'Se cortó: Las fuentes'],
      ['Alfa avanzó solo', 'Se cortó: Procesar tus respuestas'],
    ])
    expect(avisos[0]).toMatchObject({
      id: `paso:${idDeProyecto(ALFA)}:${AHORA - 60_000}`,
      tipo: 'paso',
      abre: { tipo: 'proyecto', proyecto: idDeProyecto(ALFA) },
    })
  })

  it('un APK listo de un proyecto (uno por versión) y una versión de la app más nueva que la instalada', () => {
    const apps = [app('a1', 'Gamma', 10203, '1.2.3')]
    const nueva = { version: '0.16.0', codigo: 1600, bytes: 1, sha256: 'b'.repeat(64) }
    const avisos = avisosCelular({ ...base, apps, appIridium: nueva, instalada: 1500 })
    expect(avisos).toEqual([
      {
        id: 'apk:a1:10203',
        tipo: 'apk',
        titulo: 'Gamma 1.2.3, lista',
        texto: 'Tócalo para instalarla desde Apps.',
        abre: { tipo: 'apps' },
      },
      {
        id: 'app:1600',
        tipo: 'apk',
        titulo: 'Iridium 0.16.0, lista',
        texto: 'Tócalo para actualizar la app.',
        abre: { tipo: 'proyectos' },
      },
    ])
    // La misma versión instalada, o sin saber cuál, no avisa.
    expect(avisosCelular({ ...base, appIridium: nueva, instalada: 1600 })).toEqual([])
    expect(avisosCelular({ ...base, appIridium: nueva, instalada: null })).toEqual([])
  })
})

/** Un pedido cifrado como el de la app (sin autoridad: la app fija la huella). */
function pedir(puerto: number, ruta: string, clave?: string): Promise<{ estado: number; cuerpo: unknown }> {
  return new Promise((listo, fallo) => {
    const r = pedirHttps(
      {
        host: '127.0.0.1',
        port: puerto,
        path: ruta,
        headers: clave ? { Authorization: `Bearer ${clave}` } : {},
        rejectUnauthorized: false,
        agent: false,
      },
      (res) => {
        const partes: Buffer[] = []
        res.on('data', (p: Buffer) => partes.push(p))
        res.on('end', () =>
          listo({
            estado: res.statusCode ?? 0,
            cuerpo: JSON.parse(Buffer.concat(partes).toString('utf8') || '{}'),
          }),
        )
      },
    )
    r.on('error', fallo)
    r.end()
  })
}

describe('el servidor y el servicio de Android', () => {
  let dir: string
  let celular: Celular
  let cert: CertificadoPc
  let puerto: number
  let clave: string
  /** Lo que tiene la PC: cambia en cada prueba. */
  let preguntasAlfa: PendienteVista[]
  let leidas: string[]

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'iridium-avisos-'))
    cert = nuevoCertificado()
    preguntasAlfa = [pregunta('Q-1')]
    leidas = []
    celular = new Celular({
      archivo: archivoCelular(join(dir, 'celular.json')),
      certificado: async () => cert,
      red: redFalsa('falso'),
      puerto: 0,
      version: '9.9.9',
      proyectos: async () =>
        lista(
          tarjeta(ALFA, 'Alfa'),
          tarjeta(BETA, 'Beta', { preguntas: { sinResponder: 1, frenan: 0, respondidas: 0 } }),
        ),
      preguntas: async (ruta) => {
        leidas.push(ruta)
        return pendientes(ruta, ruta === ALFA ? preguntasAlfa : [pregunta('Q-9', { frena: false })])
      },
      responder: async () => ({ tipo: 'no-esta' }),
      ideas: async () => ({ tipo: 'ok', ideas: [] }),
      anotar: async () => ({ tipo: 'error', mensaje: 'sin ideas' }),
      app: {
        leer: async () => ({
          app: { version: '0.16.0', codigo: 1600, bytes: 1, sha256: 'c'.repeat(64) },
          ruta: join(dir, 'Iridium-0.16.0.apk'),
        }),
      },
      alCambio: () => {},
      registrar: () => {},
    })
    const e = await celular.emparejar()
    if (e.tipo !== 'emparejando') throw new Error(e.tipo)
    puerto = (celular as unknown as { servidor: { puerto: number } }).servidor.puerto
    const r = await new Promise<{ clave: string }>((listo, fallo) => {
      const q = pedirHttps(
        {
          host: '127.0.0.1',
          port: puerto,
          path: '/api/emparejar',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          rejectUnauthorized: false,
          agent: false,
        },
        (res) => {
          const partes: Buffer[] = []
          res.on('data', (p: Buffer) => partes.push(p))
          res.on('end', () => listo(JSON.parse(Buffer.concat(partes).toString('utf8'))))
        },
      )
      q.on('error', fallo)
      q.end(JSON.stringify({ codigo: e.codigo, nombre: 'Prueba' }))
    })
    clave = r.clave
  })
  afterEach(async () => {
    await celular.cerrar()
    await rm(dir, { recursive: true, force: true })
  })

  it('GET /api/avisos da lo de hoy, lee solo los proyectos con algo que frena, y pide la clave', async () => {
    expect((await pedir(puerto, '/api/avisos')).estado).toBe(401)
    const r = await pedir(puerto, '/api/avisos?app=1500', clave)
    expect(r.estado).toBe(200)
    expect((r.cuerpo as { avisos: { id: string }[] }).avisos.map((a) => a.id)).toEqual([
      `pregunta:${idDeProyecto(ALFA)}:Q-1`,
      'app:1600',
    ])
    expect(leidas).toEqual([ALFA])
    // Sin decir qué versión tiene, la app no se avisa.
    const sin = await pedir(puerto, '/api/avisos', clave)
    expect((sin.cuerpo as { avisos: unknown[] }).avisos).toHaveLength(1)
  })

  // El código de Android (sin Android): con el Java que arma el APK. Sin ese Java (otra PC), no se corre.
  const JDK = resolve('movil/.herramientas/jdk/bin')
  const conJava = existsSync(join(JDK, process.platform === 'win32' ? 'javac.exe' : 'javac'))

  it.skipIf(!conJava)(
    'el servicio escucha a la PC, pide los avisos con cada cambio, avisa solo lo nuevo y se apaga si lo quitan',
    async () => {
      const fuentes = ['Certificados', 'EscuchaPc', 'Avisador'].map((n) =>
        resolve(`movil/android/app/src/main/java/ar/iridium/movil/${n}.java`),
      )
      await writeFile(
        join(dir, 'Probar.java'),
        `import ar.iridium.movil.Avisador;
import ar.iridium.movil.EscuchaPc;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class Probar {
    static List<String> ids(String json) {
        List<String> r = new ArrayList<>();
        Matcher m = Pattern.compile("\\"id\\":\\"([^\\"]+)\\"").matcher(json);
        while (m.find()) r.add(m.group(1));
        return r;
    }

    public static void main(String[] a) throws Exception {
        // El Avisador, solo: la primera lista no avisa; después, lo nuevo una vez; lo que se va se recuerda unos días.
        Avisador v = new Avisador(null);
        System.out.println("primera=" + v.nuevos(Arrays.asList("x", "y"), 0));
        System.out.println("nuevo=" + v.nuevos(Arrays.asList("x", "y", "z"), 1000));
        v = new Avisador(v.guardar());
        System.out.println("guardado=" + v.nuevos(Arrays.asList("z"), 2000));
        System.out.println("vuelve=" + v.nuevos(Arrays.asList("x"), 3000));
        System.out.println("olvidado=" + v.nuevos(Arrays.asList("y"), 3000 + Avisador.RECORDAR_MS + 1));
        System.out.println("roto=" + new Avisador("v1\\nno es\\n5\\tw\\n").nuevos(Arrays.asList("w", "q"), 10));

        // Contra el servidor: una dirección que no contesta y después la PC; cada cambio pide los avisos.
        EscuchaPc e = new EscuchaPc(new long[] { 200 });
        e.configurar(Arrays.asList("127.0.0.1:1", "127.0.0.1:" + a[0]), a[1], a[2]);
        Avisador av = new Avisador(null);
        BufferedReader entrada = new BufferedReader(new InputStreamReader(System.in));
        Thread hilo = new Thread(() -> e.correr(new EscuchaPc.Oyente() {
            public void conectada(String d) { System.out.println("conectada=" + d); }
            public void cambio() {
                try {
                    List<String> n = av.nuevos(ids(e.pedir("/api/avisos?app=1500")), System.currentTimeMillis());
                    System.out.println("avisos=" + n);
                } catch (Exception x) { System.out.println("fallo=" + x.getMessage()); }
            }
            public void sinPc() { System.out.println("sin-pc"); }
            public void noEmparejado() { System.out.println("no-emparejado"); }
        }));
        hilo.start();
        // La prueba dice cuándo seguir, línea por línea; «fin» espera que la escucha termine.
        String linea;
        while ((linea = entrada.readLine()) != null && !linea.equals("fin")) {}
        hilo.join(10000);
        System.out.println("viva=" + e.viva());
    }
}
`,
      )
      const java = (n: string) => join(JDK, process.platform === 'win32' ? `${n}.exe` : n)
      execFileSync(java('javac'), ['-d', join(dir, 'clases'), ...fuentes, join(dir, 'Probar.java')], {
        windowsHide: true,
      })
      const proceso = execFile(
        java('java'),
        ['-cp', join(dir, 'clases'), 'Probar', String(puerto), clave, cert.huella],
        {
          encoding: 'utf8',
          windowsHide: true,
        },
      )
      let salida = ''
      proceso.stdout?.on('data', (d: string) => {
        salida += d
      })
      const esperar = async (texto: string) => {
        for (let i = 0; i < 200 && !salida.includes(texto); i++) await new Promise((r) => setTimeout(r, 50))
        expect(salida).toContain(texto)
      }
      // Se conecta (la primera dirección no contesta) y la primera lista no avisa.
      await esperar('avisos=[]')
      // Aparece otra pregunta que frena: la PC avisa el cambio y el servicio la ve, una vez.
      preguntasAlfa = [pregunta('Q-1'), pregunta('Q-2')]
      celular.avisar({ que: 'proyectos' })
      await esperar(`avisos=[pregunta:${idDeProyecto(ALFA)}:Q-2]`)
      celular.avisar({ que: 'proyectos' })
      await new Promise((r) => setTimeout(r, 500))
      // Quitado en Ajustes › Celular: la escucha se corta y la clave ya no vale.
      await celular.quitar()
      await esperar('no-emparejado')
      proceso.stdin?.end('fin\n')
      await new Promise((r) => proceso.once('exit', r))
      const lineas = salida.trim().split(/\r?\n/)
      expect(lineas.slice(0, 6)).toEqual([
        'primera=[]',
        'nuevo=[z]',
        'guardado=[]',
        'vuelve=[]',
        'olvidado=[y]',
        'roto=[q]',
      ])
      expect(lineas).toContain(`conectada=127.0.0.1:${puerto}`)
      expect(lineas.filter((l) => l.startsWith('avisos=['))).toEqual([
        'avisos=[]',
        `avisos=[pregunta:${idDeProyecto(ALFA)}:Q-2]`,
        'avisos=[]',
      ])
      expect(lineas.at(-1)).toBe('viva=false')
    },
    60_000,
  )
})
