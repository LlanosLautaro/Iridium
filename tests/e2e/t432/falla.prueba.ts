// Una prueba que abre Iridium dos veces y falla con la segunda, como el guion de al lado.
import { test } from '@playwright/test'
import { cerrarAbiertas } from '../../../tools/abiertas'
import { abrir, trabar } from './abrir'

test.afterEach(cerrarAbiertas)

test('falla con la segunda app abierta', async () => {
  const primera = await abrir('una')
  await primera.firstWindow()
  await trabar(primera)
  const segunda = await abrir('dos')
  await segunda.waitForEvent('window', { predicate: () => false, timeout: 500 })
})
