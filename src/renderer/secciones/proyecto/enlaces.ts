// Lo que comparten las secciones del proyecto: los enlaces del HTML de los documentos y de la conversación (F-4) y
// el aviso de que cambió un documento del proyecto (para releer sin perder la posición).
import { type MouseEvent, useEffect } from 'react'
import { usarEstado } from '../../estado'
import { tocarPlugin } from './plugins'

/** Las rutas de Windows llegan con `\` o `/` y con otra caja: se comparan iguales. */
export function mismaRuta(a: string, b: string): boolean {
  const n = (r: string) =>
    r
      .replace(/[\\/]+/g, '\\')
      .replace(/\\$/, '')
      .toLowerCase()
  return n(a) === n(b)
}

/** La ruta entera de un archivo de una carpeta, como la escribe Windows: se pega en cualquier lado (R-225). */
export function rutaEntera(carpeta: string, archivo: string): string {
  return `${carpeta.replace(/[\\/]+$/, '')}/${archivo.replace(/^[\\/]+/, '')}`.replace(/[\\/]/g, '\\')
}

/**
 * Un clic en un enlace: algo de un plugin lo abre ahí (T-369); el botón de un script lo corre (T-401); un código o una cita abren Docs en su sección (un `T-n`, `trabajo.md` en ese ítem: sin Trabajo, D-112); un archivo del proyecto, Archivos; uno de
 * internet, el navegador. `arriba`: dónde estaba lo que se lee, para volver ahí con Atrás.
 */
export function tocarEnlace(e: MouseEvent, ruta: string, arriba?: () => number): void {
  if (tocarPlugin(e, ruta) || tocarScript(e, ruta)) return
  const a = (e.target as HTMLElement).closest('a')
  if (!a) return
  e.preventDefault()
  const estado = usarEstado.getState()
  const doc = a.getAttribute('data-doc')
  const archivo = a.getAttribute('data-archivo')
  const externo = a.getAttribute('data-externo') ?? a.getAttribute('href')
  if (doc) estado.abrirDoc(ruta, { documento: doc, ancla: a.getAttribute('data-ancla') ?? '' }, arriba?.())
  else if (archivo) estado.abrirArchivo(ruta, archivo)
  else if (externo && /^https?:\/\//i.test(externo)) window.open(externo)
}

/**
 * El botón de un script que nombró la IA en el chat (T-401). true si era eso. Como en `tocarPlugin`, en la conversación de
 * un frente se corre el del proyecto a la vista. Lo que no se pudo correr se dice en un aviso.
 */
function tocarScript(e: MouseEvent, ruta: string): boolean {
  const boton = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-correr]')
  if (!boton) return false
  e.preventDefault()
  const s = usarEstado.getState()
  const donde = (s.seccion === 'proyecto' ? s.proyectoAbierto : null) ?? ruta
  const avisar = (detalle: string) =>
    s.ponerAvisoEjecutar({
      ruta: donde,
      titulo: `No se pudo correr «${boton.textContent?.trim()}»`,
      detalle,
      error: true,
      armar: false,
    })
  boton.disabled = true
  void window.iridium
    .correrScript(donde, boton.dataset.correr ?? '')
    .then((r) => r.tipo === 'error' && avisar(r.mensaje))
    .catch((x: unknown) => avisar(x instanceof Error ? x.message : String(x)))
    .finally(() => {
      boton.disabled = false
    })
  return true
}

/** Llama a `alCambiar` cada vez que cambia un `.md` del proyecto. */
export function useDocsCambian(ruta: string, alCambiar: () => void): void {
  useEffect(() => window.iridium.alCambiarDocs((r) => mismaRuta(r, ruta) && alCambiar()), [ruta, alCambiar])
}

/** El nombre corto de un documento: sin `docs/`. */
export function nombreDoc(documento: string): string {
  return documento.replace(/^docs\//, '')
}
