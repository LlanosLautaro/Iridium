// La última lista de proyectos (T-196): `lista-recordada.json` en la carpeta de datos de Iridium. Al abrir, leer la
// lista entera tarda de 5 a 20 segundos (el control y git de cada proyecto); la ventana muestra la recordada al instante,
// con el nombre de la ficha, su ícono y su lugar, y la reemplaza cuando llega la nueva. Solo sirve para la misma carpeta
// de proyectos; si falta o está rota, la ventana espera la lista como antes.
import { mkdir } from 'node:fs/promises'
import { dirname, normalize } from 'node:path'
import type { ListaProyectos } from '../../compartido/puente'
import { escribirAtomico, leerDatos } from './escritura'

type Lista = Extract<ListaProyectos, { tipo: 'lista' }>

/** La lista guardada si tiene la forma de una lista; si no, null (la ventana la descarta y espera la de verdad). */
export function interpretarListaRecordada(texto: string): Lista | null {
  const o = JSON.parse(texto) as { version?: unknown; lista?: Partial<Lista> } | null
  const l = o?.lista
  if (o?.version !== 1 || !l || l.tipo !== 'lista' || typeof l.raiz !== 'string') return null
  if (!Array.isArray(l.proyectos) || !l.iridium || typeof l.iridium !== 'object') return null
  const tarjetaValida = (t: unknown) =>
    typeof t === 'object' &&
    t !== null &&
    typeof (t as { ruta?: unknown }).ruta === 'string' &&
    typeof (t as { nombre?: unknown }).nombre === 'string'
  if (!l.proyectos.every(tarjetaValida)) return null
  return l as Lista
}

/** La ruta para comparar: Windows no distingue mayúsculas ni la barra del final. */
const igual = (ruta: string) =>
  normalize(ruta)
    .replace(/[\\/]+$/, '')
    .toLowerCase()

export class ArchivoListaRecordada {
  private ultima = ''
  private escribiendo: Promise<void> = Promise.resolve()

  constructor(private readonly archivo: string) {}

  /** La recordada de esa carpeta de proyectos, o null. */
  async leer(raiz: string): Promise<Lista | null> {
    const lista = await leerDatos(this.archivo, interpretarListaRecordada)
    if (!lista || igual(lista.raiz) !== igual(raiz)) return null
    return lista
  }

  /** Guarda la lista si cambió (una a la vez; un error al guardar no frena nada: es solo para el próximo arranque). */
  guardar(lista: ListaProyectos): Promise<void> {
    if (lista.tipo !== 'lista') return this.escribiendo
    const texto = JSON.stringify({ version: 1, lista })
    if (texto === this.ultima) return this.escribiendo
    this.ultima = texto
    this.escribiendo = this.escribiendo
      .then(async () => {
        await mkdir(dirname(this.archivo), { recursive: true })
        await escribirAtomico(this.archivo, texto)
      })
      .catch(() => {})
    return this.escribiendo
  }
}
