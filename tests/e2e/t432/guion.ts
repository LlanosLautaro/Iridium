// Un guion que abre Iridium dos veces y falla con la segunda, que no terminó de abrir; la primera no se deja cerrar.
// Con «espera», en vez de fallar se queda esperando para siempre: lo corta su tope.
import { alTerminar, conTope, enPaso } from '../../../tools/abiertas.ts'
import { abrir, trabar } from './abrir.ts'

conTope(2)
const terminar = alTerminar(() => console.log('limpio'))
try {
  enPaso('abrir la primera')
  const primera = await abrir('una')
  await primera.firstWindow()
  await trabar(primera)
  enPaso('abrir la segunda')
  const segunda = await abrir('dos')
  enPaso('esperar algo que no llega')
  if (process.argv[2] === 'espera') await new Promise((r) => setInterval(r, 2 ** 30))
  await segunda.waitForEvent('window', { predicate: () => false, timeout: 500 })
} finally {
  await terminar()
}
