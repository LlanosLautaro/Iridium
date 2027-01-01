// T-442: si Windows tiene tomado un archivo un instante, guardar espera y prueba de nuevo. Con el reloj falso de Vitest
// esa espera no terminaba nunca y la prueba se colgaba: con esto se espera con el reloj de verdad. En la prueba que usa
// reloj falso y guarda en el disco:
// vi.mock('../src/main/infra/fs-sin-asar', async (original) =>
//   (await import('./preparar/renombrar')).conRelojDeVerdad(await original()))
type Modulo = typeof import('../../src/main/infra/fs-sin-asar')

const esperar = setTimeout

export function conRelojDeVerdad(m: Modulo): Modulo {
  const renombrar: Modulo['renombrar'] = async (de, a) => {
    for (let i = 1; ; i++) {
      try {
        return await m.renombrar(de, a, 1)
      } catch (e) {
        if (i >= 20) throw e
        await new Promise((r) => esperar(r, 20 * i))
      }
    }
  }
  return { ...m, renombrar }
}
