/**
 * Lo que la IA dejó corriendo de fondo, dicho corto (R-215).
 *
 * Claude Code nombra cada tarea de fondo con su descripción, y cuando la IA no la da, con el comando entero:
 * un `cd "…"; git commit -F - <<'EOF' …` con el mensaje de commit adentro ocupaba media conversación.
 * Acá queda una línea: sin el `cd` del principio (la carpeta ya es la del proyecto), solo el primer renglón,
 * sin lo que trae un heredoc y cortada con «…». El texto entero va al pasar el mouse.
 */

const LARGO = 90

/** Una tarea de fondo en una línea corta. */
export function tareaCorta(tarea: string, largo = LARGO): string {
  let t = tarea.trim()
  // El `cd` a la carpeta del proyecto, con o sin comillas, seguido de `;` o `&&`.
  t = t.replace(/^cd\s+("[^"]*"|'[^']*'|\S+)\s*(;|&&)\s*/, '')
  // Lo que viene de un heredoc (`<<'EOF'` o `<<EOF`) es el texto que se le pasa, no el comando.
  const heredoc = t.search(/<<-?\s*['"]?\w+['"]?/)
  if (heredoc >= 0) t = t.slice(0, heredoc).trimEnd()
  t = (t.split(/\r?\n/)[0] ?? '').replace(/\s+/g, ' ').trim()
  if (!t) t = tarea.replace(/\s+/g, ' ').trim()
  if (t.length > largo) t = `${t.slice(0, largo - 1).trimEnd()}…`
  return t
}

/** Las tareas de fondo como se leen en la conversación: cortas y separadas por « · ». */
export function fondoCorto(tareas: readonly string[]): string {
  return tareas.map((t) => tareaCorta(t)).join(' · ')
}
