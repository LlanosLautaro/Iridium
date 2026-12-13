// Lo corre `repaso-instalador.test.ts` con el Electron del repo como Node (ELECTRON_RUN_AS_NODE): ahí `node:fs` lee
// cada `.asar` como una carpeta, igual que en la app. Repasa el instalador que se le pasa y dice el resultado en JSON.
import { repasarInstalador } from '../../src/main/infra/repaso-instalador'

const [instalador, sieteZip] = process.argv.slice(2)
repasarInstalador({
  instalador: instalador!,
  sieteZip: sieteZip!,
  privado: { carpetaProyectos: 'D:\Datos\Mis proyectos', usuario: 'ana', correo: 'ana@ejemplo.com' },
  proyectos: ['Alfa Studio'],
}).then(
  (r) => console.log(JSON.stringify({ ok: true, electron: process.versions.electron, ...r })),
  (e: unknown) => console.log(JSON.stringify({ ok: false, error: String(e) })),
)
