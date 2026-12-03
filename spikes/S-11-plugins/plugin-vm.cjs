// Forma «módulo con $»: el código del plugin corre en un contexto vm sin require ni process; solo ve $.
const vm = require('node:vm')
const codigo = `
  const r = {}
  r.require = typeof require; r.process = typeof process
  r.panel = $.leer('plugin.json')
  try { r.fuga = typeof this.constructor.constructor('return process')() } catch (e) { r.fuga = 'bloqueada: ' + e.message }
  try { r.fugaDe$ = typeof $.leer.constructor('return process')() } catch (e) { r.fugaDe$ = 'bloqueada: ' + e.message }
  r
`
const $ = Object.freeze({ leer: (n) => 'leído ' + n })
const ctx = vm.createContext({ $ }, { codeGeneration: { strings: false, wasm: false } })
let resultado
try { resultado = vm.runInContext(codigo, ctx, { timeout: 1000 }) } catch (e) { resultado = { error: e.message } }
let colgado
try { vm.runInContext('for(;;){}', vm.createContext({}), { timeout: 200 }); colgado = 'no cortó' } catch (e) { colgado = e.code || e.message }
process.parentPort.postMessage({ tipo: 'listo', resultado: JSON.parse(JSON.stringify(resultado)), colgado })
