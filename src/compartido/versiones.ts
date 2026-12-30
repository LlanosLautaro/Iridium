// El número de cada versión armada (Q-269, D-182): `1.0.x`. Los dos primeros son los del `version` del `package.json`
// (el del medio lo sube la IA al cerrar un frente; el primero, solo con el ok del usuario); el último cuenta los commits
// desde que se cambió ese número. Lo calcula `tools/version.ts` para `tools/actualizar.ps1` y lo compara
// electron-updater en las copias instaladas: crece con cada commit y vuelve a 0 cuando sube el del medio.

/** `1.0.12`: los dos primeros números de `base` (el `version` del `package.json`) y los commits desde que cambió. */
export function numeroDeVersion(base: string, cambios: number): string {
  const [mayor = '1', medio = '0'] = base.split('.')
  return `${Number(mayor)}.${Number(medio)}.${Math.max(0, Math.floor(cambios))}`
}

/** La primera frase del mensaje de un commit, para mostrarla sola (T-104): hasta el primer punto seguido y, si es
 * muy larga, cortada en una palabra. El mensaje entero va al pasar el mouse. */
export function primeraFrase(mensaje: string, largo = 140): string {
  // Solo el primer párrafo: un título sin punto final no se pega con el cuerpo del mensaje.
  const parrafo = mensaje.trim().split(/\n\s*\n/)[0] ?? ''
  const texto = parrafo.replace(/\s+/g, ' ')
  const fin = /[.!?](?=\s|$)/.exec(texto)
  const frase = fin ? texto.slice(0, fin.index + 1) : texto
  if (frase.length <= largo) return frase
  const corte = frase.lastIndexOf(' ', largo - 1)
  return `${frase.slice(0, corte > 0 ? corte : largo - 1).replace(/[,;:]$/, '')}…`
}

/**
 * `resources/app-update.yml` de una copia instalada (D-171): de dónde baja sus versiones electron-updater y en qué
 * carpeta las guarda mientras tanto (la misma donde el instalador deja su copia, `<nombre>-updater`).
 */
export function appUpdateYml(repo: string, nombre = 'iridium'): string {
  const [dueño, nombreRepo] = repo.split('/')
  return `owner: ${dueño}\nrepo: ${nombreRepo}\nprovider: github\nupdaterCacheDirName: ${nombre}-updater\n`
}

/** De qué repo de GitHub baja sus versiones una copia instalada, por su `app-update.yml`; null si no lo dice. */
export function repoDeLasVersiones(yml: string): string | null {
  const dato = (k: string) => new RegExp(`^${k}:\\s*([\\w.-]+)\\s*$`, 'm').exec(yml)?.[1]
  const [owner, repo] = [dato('owner'), dato('repo')]
  return owner && repo ? `${owner}/${repo}` : null
}

/** Le suma a `latest.yml` el commit y su primera línea, que la copia instalada muestra en el aviso de versión nueva. */
export function completarLatest(texto: string, commit: string, mensaje: string): string {
  const sin = texto.replace(/^(commit|releaseNotes):.*\n?/gm, '').replace(/\n*$/, '\n')
  return `${sin}commit: ${JSON.stringify(commit)}\nreleaseNotes: ${JSON.stringify(mensaje)}\n`
}

/** Cuántas versiones publicadas quedan en GitHub (Q-290; 5 desde Q-291): cada una ocupa unos 220 MB. */
export const VERSIONES_PUBLICADAS = 5

/**
 * Las versiones de GitHub que sobran: las publicadas que no están entre las `quedan` más nuevas (por cuándo se
 * publicaron: las de antes de D-182 tienen otras etiquetas, y una puesta con `pnpm volver` puede tener un número menor).
 * Los borradores (una que se está subiendo) no se tocan. Las copias instaladas en una versión borrada siguen andando:
 * la próxima la bajan entera en vez de solo lo que cambió.
 */
export function versionesParaBorrar<T extends { draft: boolean; published_at: string | null }>(
  versiones: T[],
  quedan = VERSIONES_PUBLICADAS,
): T[] {
  const cuando = (v: T) => Date.parse(v.published_at ?? '') || 0
  return versiones
    .filter((v) => !v.draft)
    .sort((a, b) => cuando(b) - cuando(a))
    .slice(quedan)
}
