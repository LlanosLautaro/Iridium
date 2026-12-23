// Lo que pasó en cada momento del arranque (frente Arranque, D-149 › 6): `arranques.json` en la carpeta de datos.
// Se puede rehacer: si falta o está roto, se arranca vacío. Guarda solo hoy y los 7 días anteriores.
import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import { z } from 'zod'
import { comienzoDelDia, DIAS_GUARDADOS } from '../core/arranque'
import { corregirPlanes } from '../core/tamanos'
import { escribirAtomico, leerDatos } from './escritura'

const UsoAnotado = z.object({ periodo: z.number(), semana: z.number() })

const Renglon = z.object({
  cuando: z.number(),
  /** `avance`: lo tomó el avance solo (frente Frentes, D-178 › 6). */
  momento: z.enum(['hora', 'vencimiento', 'avance']),
  resultado: z.enum([
    'arranco',
    'periodo-abierto',
    'nada-listo',
    'semana',
    'sin-uso',
    'sin-sesion',
    'fallo',
    'se-cierra',
  ]),
  /** El proyecto que arrancó: su conversación se encuentra por la marca `arranque` de `sesiones.json` (= `cuando`). */
  proyecto: z.object({ ruta: z.string(), nombre: z.string(), preguntas: z.array(z.string()) }).optional(),
  /** Cuánto llevaba Iridium sin usarse: el aviso al volver muestra solo los de 5 minutos o más (D-149 › 8). */
  sinUsarIridium: z.number(),
  /** El paso que tomó el avance solo; falta en los de la Bandeja y en los del Arranque. */
  paso: z
    .object({
      frente: z.string(),
      carpeta: z.string(),
      texto: z.string(),
      tamano: z.enum(['chico', 'mediano', 'grande']),
      linea: z.number(),
    })
    .optional()
    .catch(undefined),
  /** Lo tomó el avance solo con Codex (D-244): el uso es el de Codex (su ventana, como período). Sin esto, Claude. */
  ia: z.literal('codex').optional().catch(undefined),
  /** El plan de Claude con el que trabajó un paso del avance solo («pro», «max»; T-213): lo medido se guarda por plan. */
  plan: z.string().optional().catch(undefined),
  /** La carpeta de la copia donde trabajó un paso del avance en paralelo (D-274 › 5); `proyecto.ruta` sigue siendo la del proyecto. */
  copia: z.string().optional().catch(undefined),
  /** El uso al empezar y al terminar (% del período y de la semana): lo gastado, para compararlo con el tamaño. */
  uso: z.object({ antes: UsoAnotado, despues: UsoAnotado.nullable() }).optional().catch(undefined),
  /** La sesión del avance solo se quedó sin uso (D-194): no cuenta como tomado y el aviso no la da por fallada. */
  agotado: z.boolean().optional().catch(undefined),
  /** Cuándo terminó la sesión del avance solo (En paralelo, D-229 › 7); falta mientras trabaja y en los de antes. */
  termino: z.number().optional().catch(undefined),
  /**
   * Si el usuario no estaba al empezar y al terminar (`ausente` en `core/avance`): lo del avance que empezó o terminó
   * sin él va al aviso al volver (PA-4). Faltan en los de antes, que entran siempre (FS-5).
   */
  ausente: z.boolean().optional().catch(undefined),
  ausenteAlTerminar: z.boolean().optional().catch(undefined),
})
export type RenglonArranque = z.infer<typeof Renglon>

/** Una app que se armó sola con Iridium sin usar (frente Abrir, T-86): el aviso al volver la cuenta. */
const Armado = z.object({
  cuando: z.number(),
  ruta: z.string(),
  nombre: z.string(),
  resultado: z.enum(['ok', 'falla', 'lista']),
  motivo: z.string().optional().catch(undefined),
})
export type ArmadoSinUsar = z.infer<typeof Armado>

/**
 * Lo que la revisión del avance solo ya miró en un proyecto (Q-419): una idea, un paso sin tamaño, un trabajo sin lugar.
 * No se vuelve a mandar a revisar; `cuando` es el renglón de la revisión (si se quedó sin uso, se olvida).
 */
const Revisado = z.object({ ruta: z.string(), clave: z.string(), cuando: z.number() })
export type Revisado = z.infer<typeof Revisado>

/**
 * Lo que gastó un paso limpio del avance solo, recordado por plan de Claude (T-213): no se recorta a 7 días, así al
 * volver a un plan se usa lo que se midió con él. Se guardan los 10 más nuevos de cada plan y tamaño (`core/tamanos`).
 */
const MedidaTamano = z.object({
  plan: z.string(),
  tamano: z.enum(['chico', 'mediano', 'grande']),
  cuando: z.number(),
  gasto: z.number(),
})
export type MedidaTamano = z.infer<typeof MedidaTamano>

/** Cuántos revisados se guardan, como mucho (los más viejos se van). */
const MAX_REVISADOS = 3000

const Archivo = z.object({
  version: z.literal(1),
  /** Hasta cuándo ya se mostró en el aviso al volver (Listo). */
  vistoHasta: z.number().nullable().catch(null),
  /** El momento que estaba programado: si al abrir pasó hace poco (el reinicio de Actualizar solo), se hace. */
  programado: z.number().nullable().catch(null),
  momentos: z.array(Renglon.catch(() => null as unknown as RenglonArranque)).catch([]),
  /** Lo que se armó solo mientras no estaba el usuario; falta en los archivos de antes. */
  armados: z.array(Armado.catch(() => null as unknown as ArmadoSinUsar)).catch([]),
  /** Lo que ya revisó el avance solo (Q-419); no se recorta a 7 días. Falta en los archivos de antes. */
  revisados: z.array(Revisado.catch(() => null as unknown as Revisado)).catch([]),
  /** Lo medido de cada tamaño por plan (T-213); no se recorta a 7 días. Falta en los archivos de antes. */
  medidas: z.array(MedidaTamano.catch(() => null as unknown as MedidaTamano)).catch([]),
  /**
   * El plan de Claude que dijo la cuenta la última vez (D-366); falta hasta la primera vez. Con él, lo anotado con el
   * plan viejo de Claude Code ya se corrigió y no se vuelve a corregir.
   */
  planCuenta: z.string().optional().catch(undefined),
})
export type DatosArranques = z.infer<typeof Archivo>

const VACIO: DatosArranques = {
  version: 1,
  vistoHasta: null,
  programado: null,
  momentos: [],
  armados: [],
  revisados: [],
  medidas: [],
}

export class ArchivoArranques {
  private actual: DatosArranques | null = null
  private escribiendo: Promise<void> = Promise.resolve()

  constructor(private readonly archivo: string) {}

  async leer(): Promise<DatosArranques> {
    if (this.actual) return this.actual
    const leido = await leerDatos(this.archivo, (t) => Archivo.parse(JSON.parse(t)))
    this.actual = leido
      ? {
          ...leido,
          momentos: leido.momentos.filter(Boolean),
          armados: leido.armados.filter(Boolean),
          revisados: leido.revisados.filter(Boolean),
          medidas: leido.medidas.filter(Boolean),
        }
      : { ...VACIO }
    return this.actual
  }

  /** Suma un renglón y deja solo los de hoy y los 7 días anteriores, enteros. */
  async anotar(r: RenglonArranque): Promise<void> {
    const d = await this.leer()
    const desde = comienzoDelDia(r.cuando, DIAS_GUARDADOS)
    await this.guardar({ momentos: [...d.momentos.filter((m) => m.cuando >= desde), r] })
  }

  /** Suma un armado hecho sin el usuario y deja solo los de hoy y los 7 días anteriores, enteros. */
  async anotarArmado(a: ArmadoSinUsar): Promise<void> {
    const d = await this.leer()
    const desde = comienzoDelDia(a.cuando, DIAS_GUARDADOS)
    await this.guardar({ armados: [...d.armados.filter((m) => m.cuando >= desde), a] })
  }

  /** Anota lo que mandó a revisar la revisión del renglón `cuando` (Q-419). */
  async anotarRevisados(ruta: string, claves: readonly string[], cuando: number): Promise<void> {
    if (claves.length === 0) return
    const d = await this.leer()
    const nuevos = claves.map((clave) => ({ ruta, clave, cuando }))
    await this.guardar({ revisados: [...d.revisados, ...nuevos].slice(-MAX_REVISADOS) })
  }

  /** Olvida lo de la revisión del renglón `cuando`: se cortó sin uso y no llegó a mirarlo. */
  async olvidarRevisados(cuando: number): Promise<void> {
    const d = await this.leer()
    if (!d.revisados.some((r) => r.cuando === cuando)) return
    await this.guardar({ revisados: d.revisados.filter((r) => r.cuando !== cuando) })
  }

  /**
   * El plan de la cuenta, recién leído (D-366): la primera vez, lo anotado con el plan viejo que guardaba Claude Code
   * pasa al de la cuenta (`core/tamanos` › `corregirPlanes`). Sin el de Claude Code no hace nada: lo hace la próxima.
   * Devuelve cuántos renglones y medidas cambió.
   */
  async alPlanDeLaCuenta(deLaCuenta: string, deClaudeCode: string | null): Promise<number> {
    const d = await this.leer()
    if (d.planCuenta === deLaCuenta) return 0
    if (d.planCuenta === undefined && !deClaudeCode) return 0
    const c = corregirPlanes(
      { momentos: d.momentos, medidas: d.medidas, yaCorregido: d.planCuenta !== undefined },
      deLaCuenta,
      deClaudeCode,
    )
    const cuantos = c
      ? c.momentos.filter((m, i) => m !== d.momentos[i]).length +
        c.medidas.filter((m, i) => m !== d.medidas[i]).length
      : 0
    await this.guardar({ ...(c ?? {}), planCuenta: deLaCuenta })
    return cuantos
  }

  /** Cambia el renglón de `cuando` (lo gastado, al terminar la sesión del avance solo). */
  async cambiar(cuando: number, cambio: Partial<RenglonArranque>): Promise<void> {
    const d = await this.leer()
    if (!d.momentos.some((m) => m.cuando === cuando)) return
    await this.guardar({ momentos: d.momentos.map((m) => (m.cuando === cuando ? { ...m, ...cambio } : m)) })
  }

  /** Saca el renglón de `cuando`: no llegó a empezar porque la IA del proyecto ya trabajaba. */
  async quitar(cuando: number): Promise<void> {
    const d = await this.leer()
    if (!d.momentos.some((m) => m.cuando === cuando)) return
    await this.guardar({ momentos: d.momentos.filter((m) => m.cuando !== cuando) })
  }

  async guardar(cambio: Partial<Omit<DatosArranques, 'version'>>): Promise<void> {
    const nuevo = { ...(await this.leer()), ...cambio }
    this.actual = nuevo
    const texto = `${JSON.stringify(nuevo, null, 2)}\n`
    // Una escritura detrás de la otra, como `sesiones.json`.
    this.escribiendo = this.escribiendo
      .catch(() => {})
      .then(async () => {
        await mkdir(dirname(this.archivo), { recursive: true })
        await escribirAtomico(this.archivo, texto)
      })
    await this.escribiendo
  }
}
