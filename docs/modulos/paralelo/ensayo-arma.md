# El ensayo a mano: una pistola de Blender a Unreal

**Fecha:** 2026-12-24
> La etapa 2 de `director.md` › El orden para construirlo. La eligió el usuario en Q-574: en su juego, con Unreal cerrado por él, y con una Colt 1911 en lugar de la pistola que ya hay. Se hizo en el chat del juego (Q-577); lo que dejó y qué cambió en el diseño, en `encargos.md` › Lo que dejó el ensayo.

## El pedido
Va tal cual al chat del juego, con Unreal cerrado:

```text
Haz una Colt 1911 en Blender y ponla en el juego de Unreal en lugar de la pistola que hay ahora. Es la única arma, así que tiene que quedar bien. Es también un ensayo: quiero saber qué pasos cuesta hacer cuando un arma se prepara aparte y después entra al juego. No abras otros frentes para esto y no dejes nada a medias en la carpeta del juego.

Antes de empezar, mira si Unreal está cerrado. Si está abierto, haz solo la parte 1 y dímelo.

Parte 1, preparar, sin abrir Unreal ni cambiar el proyecto de Unreal:
- Trabaja en una carpeta de trabajo aparte, fuera de la del juego.
- Haz el modelo en Blender sin ventana, con medidas reales de una 1911 y sin marcas ni textos de fábrica. Separa las piezas que se mueven: corredera, gatillo, martillo y cargador.
- Si partes de un modelo ajeno, solo con licencia que permita usarlo en un juego, y anota cuál es.
- Saca imágenes de los dos lados y de cerca, míralas y corrige antes de seguir.
- Anota qué archivos entregas y cuánto pesan.

Parte 2, meterla en el juego:
- Antes de cambiar algo, copia aparte los archivos del proyecto de Unreal que vas a tocar: git no los guarda. Dime dónde quedó la copia.
- Lleva los archivos, impórtala y reemplaza la pistola sin cambiar cómo funciona: las teclas, las balas y el daño siguen igual.
- Arregla lo que estaba flojo: que la mano izquierda la sostenga y que al recargar se vea el cargador.
- Comprueba en el juego, sin ocupar mi pantalla, que se saca, se guarda, apunta, tira y recarga, con una captura de cada cosa. Comprueba que la persona armada también se ve bien.
- Cierra el Unreal que abriste.

Al terminar, escribe `docs/research/ensayo-arma.md` con lo que pasó de verdad:
- cuánto llevó cada parte y cuánto tiempo estuvo Unreal ocupado;
- cada archivo que hubo que llevar a mano, de dónde a dónde, y cuáles git no guarda;
- qué hubo que volver a hacer y por qué;
- qué te faltó saber al empezar la parte 2 que solo se sabía en la parte 1;
- qué pasos convendría que Iridium hiciera solo.
```

## Qué se mira al terminar
- La pistola está en el juego y se usa como antes.
- Se sabe qué pasos conviene automatizar: es lo que decide el diseño técnico de los encargos y los turnos (T-339).
