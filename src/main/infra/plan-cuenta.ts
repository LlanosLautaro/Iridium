// El plan de Claude según la cuenta misma (D-366). Claude Code guarda el plan («pro», «max») al iniciar sesión y no lo
// cambia si después la cuenta cambia de plan: con eso el avance solo medía con el plan equivocado. Acá se le pregunta a
// la cuenta, como hace Claude Code al iniciar sesión: con la sesión de Claude Code (su archivo de credenciales, que
// solo se lee) y solo a Anthropic. La clave no se guarda ni se muestra. Si no se puede (sin archivo, sesión vencida,
// sin red, la respuesta cambió), null: manda lo que dice Claude Code, como antes.
import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { planDeLaCuenta } from '../core/tamanos'

const PERFIL = 'https://api.anthropic.com/api/oauth/profile'
const ESPERA_MS = 10_000

/** La clave de la sesión de Claude Code, o null si no hay o venció. */
async function claveDeClaudeCode(): Promise<string | null> {
  const carpeta = process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), '.claude')
  try {
    const d = JSON.parse(await readFile(join(carpeta, '.credentials.json'), 'utf8')) as {
      claudeAiOauth?: { accessToken?: unknown; expiresAt?: unknown }
    }
    const o = d.claudeAiOauth
    if (typeof o?.accessToken !== 'string' || o.accessToken === '') return null
    if (typeof o.expiresAt === 'number' && o.expiresAt < Date.now()) return null
    return o.accessToken
  } catch {
    return null
  }
}

/** El plan de Claude de la cuenta («pro», «max-5x», «max-20x»), o null si no se pudo saber. */
export async function leerPlanDeLaCuenta(): Promise<string | null> {
  const clave = await claveDeClaudeCode()
  if (!clave) return null
  try {
    const r = await fetch(PERFIL, {
      headers: { Authorization: `Bearer ${clave}`, 'anthropic-beta': 'oauth-2025-04-20' },
      signal: AbortSignal.timeout(ESPERA_MS),
    })
    if (!r.ok) return null
    const j = (await r.json()) as {
      organization?: { organization_type?: unknown; rate_limit_tier?: unknown }
    }
    const o = j.organization
    return planDeLaCuenta({
      tipo: typeof o?.organization_type === 'string' ? o.organization_type : null,
      nivel: typeof o?.rate_limit_tier === 'string' ? o.rate_limit_tier : null,
    })
  } catch {
    return null
  }
}
