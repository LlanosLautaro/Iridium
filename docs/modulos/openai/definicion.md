# Definición del módulo: OpenAI

**Fecha:** 2026-12-02 · **Estado:** espera Q-363 y Q-364

## Qué se puede hacer
1. **Elegir Codex en un chat de proyecto.** El selector de modelo de la conversación muestra los modelos de Claude y los de OpenAI, separados (Q-364). Una conversación sigue con la IA con la que empezó; se ve con cuál se habla.
2. **Trabajar igual que con Claude:** mandar texto y fotos, ver lo que hace (comandos, archivos, conectores) y frenar. La IA recibe la instrucción de Iridium y las skills `iridium` y `biblioteca`, deja sus `Q-n` y el control le devuelve lo mal escrito al terminar el turno.
3. **Las conversaciones de Codex** del proyecto en la lista de conversaciones, con su historial.
4. **El uso y el contexto** de Codex donde hoy se ven los de Claude.
5. **El avance solo y En paralelo** con Codex, si el usuario lo elige para eso.
6. **Las capacidades:** los conectores y el uso de la PC de Codex; iniciar sesión con ChatGPT desde Iridium.

## MVP (para mañana)
1, 2 y 3, con el uso (4). Lo demás en las iteraciones siguientes.

## Fuera de alcance
- La API de OpenAI con clave (Q-363 › B).
- Pasar una conversación de Claude a Codex o al revés (cada una guarda su historial en su lugar).
- Los comandos con «/» y los estilos de respuesta en Codex: no tienen equivalente; esos botones no aparecen con Codex (ya previsto, PA-6).

## Términos nuevos para el glosario
- **Motor:** la IA con la que trabaja una conversación (Claude o Codex). Va al glosario al aprobar.

## Perfil
No cambia: P2. Codex corre en la PC con la cuenta del usuario, como Claude.
