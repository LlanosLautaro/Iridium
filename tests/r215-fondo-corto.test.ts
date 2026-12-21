import { describe, expect, it } from 'vitest'
import { fondoCorto, tareaCorta } from '../src/renderer/secciones/proyecto/fondo'

// R-215: lo que la IA deja de fondo se nombraba con el comando entero, con el mensaje de commit adentro.
describe('lo que dejó de fondo, dicho corto (R-215)', () => {
  it('saca el cd, lo del heredoc y corta en una línea', () => {
    const comando = `cd "D:/Carpeta/Alfa"; git commit -q -F - <<'EOF' > /tmp/commit.txt 2>&1; echo "salida=$?" >> /tmp/commit.txt
Un mensaje de commit largo
con varios renglones
EOF
until grep -q "salida=" /tmp/commit.txt; do sleep 5; done`
    expect(tareaCorta(comando)).toBe('git commit -q -F -')
  })

  it('deja como está una descripción corta', () => {
    expect(tareaCorta('Pruebas con la app abierta')).toBe('Pruebas con la app abierta')
  })

  it('corta lo largo con puntos suspensivos', () => {
    const largo = `pnpm vitest run ${'tests/una-prueba-muy-larga.test.ts '.repeat(6)}`
    const corto = tareaCorta(largo)
    expect(corto.length).toBeLessThanOrEqual(90)
    expect(corto.endsWith('…')).toBe(true)
  })

  it('con cd y &&, y varias tareas separadas', () => {
    expect(fondoCorto(['cd app && npm test', 'Armar la versión'])).toBe('npm test · Armar la versión')
  })
})
