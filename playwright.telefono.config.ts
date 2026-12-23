import { defineConfig } from '@playwright/test'
import base from './playwright.config'

// La app del celular instalada en el teléfono emulado (`tools/telefono.ts`), contra la Iridium de `out/`. Aparte de
// `pnpm e2e` porque pide el emulador. Antes: `pnpm build` y, si cambió `movil/`, `node movil/armar-apk.mjs`.
export default defineConfig(base, { testDir: 'tests/telefono', timeout: 120_000 })
