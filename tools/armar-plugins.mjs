// Arma en `out/plugins/` el complemento que Iridium carga en sus conversaciones (D-086): `iridium`, con el framework
// (`recursos/plugins/iridium/skills/iridium`, D-092) y la puerta de la biblioteca (`skills/biblioteca`). Y en
// `out/biblioteca/`, la biblioteca con la que Iridium crea y pone al día la carpeta Biblioteca de cada PC (D-429): la
// última publicada, tal cual, con su ficha (T-372). Está en los datos de Iridium de esta PC; si acá nunca se publicó ni
// se bajó ninguna, se baja la de GitHub. Sin ninguna, el armado falla y lo dice.
// Lo corre `pnpm build` (y `pnpm dist`, `pnpm e2e`); electron-builder lleva las dos a los recursos de la app.
import { execFileSync } from 'node:child_process'
import { cp, mkdir, rm } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { paraElArmado } from '../src/main/infra/biblioteca-del-armado.ts'
import {
  CARPETA_PUBLICADA,
  entradasDelFramework,
  ponerEnLaApp,
} from '../src/main/infra/biblioteca-guardada.ts'
import { datosDeLaPC, nombresDeProyectos } from '../src/main/infra/privado-de-la-pc.ts'

const salida = join('out', 'plugins')
await rm(salida, { recursive: true, force: true })
await mkdir(salida, { recursive: true })
await cp(join('recursos', 'plugins', 'iridium'), join(salida, 'iridium'), { recursive: true })

const datos =
  process.env.IRIDIUM_DATOS ??
  join(process.env.APPDATA ?? join(homedir(), 'AppData', 'Roaming'), 'Centro de Desarrollo')

/** `dueño/repo` de Iridium, por el `origin` de git. */
function repoDeOrigin() {
  const url = execFileSync('git', ['remote', 'get-url', 'origin'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    windowsHide: true,
  }).trim()
  const repo = /github\.com[/:]([\w.-]+\/[\w.-]+?)(\.git)?$/.exec(url)?.[1]
  if (!repo) throw new Error('origin no es un repositorio de GitHub')
  return repo
}

try {
  const { publicada, de } = await paraElArmado({
    carpeta: join(datos, CARPETA_PUBLICADA),
    repo: repoDeOrigin,
    privado: { ...datosDeLaPC(process.cwd()), proyectos: nombresDeProyectos(process.cwd()) },
    fijas: await entradasDelFramework(join(salida, 'iridium', 'skills')),
    registrar: console.log,
  })
  await ponerEnLaApp(join('out', 'biblioteca'), publicada)
  console.log(
    `Complementos: el framework de Iridium. Biblioteca: ${publicada.archivos.size} archivos, la publicada el ${publicada.ficha.publicada} (de ${de}).`,
  )
} catch (e) {
  console.error(e instanceof Error ? e.message : e)
  process.exitCode = 1
}
