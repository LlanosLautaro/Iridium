// «Sistema», el plugin de ejemplo de la parte de fondo con Node (frente Plugins, PG-I4, D-373): su parte de fondo lee
// la memoria y el procesador de la PC con `node:os` y se los manda a su pantalla cada 5 s con `$.pantalla`; la pantalla
// (encerrada, sin Node) los muestra con las piezas de Iridium. Es el mismo que enseña `referencias/plugins.md` del
// framework › La parte de fondo. Lo usan las pruebas con la app abierta (`tests/e2e/pg4-fondo.spec.ts`).

export const SISTEMA_FICHA = {
  contrato: 1,
  nombre: 'Sistema',
  descripcion: 'La memoria y el procesador de esta PC, al día',
  icono: 'pc',
  acceso: 'completo',
  fondo: true,
}

/** La pantalla: muestra lo último que mandó su parte de fondo, y le pide una lectura al abrirse. */
export const SISTEMA_PLUGIN_JS = `
let ultimo = null
function panel(d) {
  if (!d) return [{ tipo: 'estado', estado: 'corriendo', texto: 'Midiendo…' }]
  return [
    { tipo: 'titulo', texto: 'Esta PC' },
    { tipo: 'numero', valor: d.memoria, texto: '% de la memoria en uso', estado: d.memoria > 90 ? 'falla' : 'bien' },
    { tipo: 'numero', valor: d.procesador, texto: '% del procesador' },
    { tipo: 'texto', texto: d.nucleos + ' núcleos · ' + d.totalGb + ' GB de memoria' },
    { tipo: 'texto', texto: 'Lectura ' + d.n },
    { tipo: 'hace', fecha: d.fecha },
  ]
}
export default function ($) {
  $.al('mostrar', async () => {
    if (!ultimo) ultimo = await $.fondo('leer')
    await $.mostrar(panel(ultimo))
  })
  $.al('fondo', async (d) => {
    ultimo = d
    await $.mostrar(panel(ultimo))
  })
}
`

/** La parte de fondo: Node entero. Mide cada 5 s y se lo manda a la pantalla; contesta «leer» al momento. */
export const SISTEMA_FONDO_JS = `
import os from 'node:os'

let n = 0
let antes = os.cpus()
function medir() {
  const ahora = os.cpus()
  let usado = 0
  let total = 0
  ahora.forEach((c, i) => {
    const a = antes[i] ? antes[i].times : { user: 0, nice: 0, sys: 0, irq: 0, idle: 0 }
    const t = c.times
    const ocupado = t.user - a.user + (t.nice - a.nice) + (t.sys - a.sys) + (t.irq - a.irq)
    usado += ocupado
    total += ocupado + (t.idle - a.idle)
  })
  antes = ahora
  n++
  return {
    n,
    memoria: Math.round((1 - os.freemem() / os.totalmem()) * 100),
    procesador: total > 0 ? Math.round((usado / total) * 100) : 0,
    nucleos: ahora.length,
    totalGb: Math.round(os.totalmem() / 1024 ** 3),
    fecha: Date.now(),
  }
}

export default function ($) {
  const reloj = setInterval(() => $.pantalla(medir()), 5000)
  $.al('pedido', (que) => (que === 'leer' ? medir() : null))
  $.al('apagar', () => clearInterval(reloj))
}
`
