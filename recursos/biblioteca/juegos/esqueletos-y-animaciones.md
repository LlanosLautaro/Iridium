# Esqueletos y animaciones: qué se decide y en qué orden

**Resumen:** esqueletos y animaciones de personas y de brazos en primera persona: qué huesos hacen falta, qué es caro cambiar después, probar las posturas antes de la ropa, y si manda el arma o la mano. Antes del primer personaje y cuando un modelo se deforma. Juego · escritorio.
**Clase:** guía
**Para:** juego · escritorio
**Se aplica:** antes de hacer o elegir el primer personaje, o los brazos en primera persona, y antes de sumarle ropa, armas o animaciones; también al revisar un modelo que se deforma.
**Fuente:** propia, una investigación (T-364), con el enlace de cada dato al lado, en nuestras palabras; la revisó otra IA. Lo que no abrió va marcado [B]
**Revisada:** 2026-12-26

**Para cuáles sirve:** cualquier juego en 3D con personas o con brazos en primera persona. Los ejemplos de motor son de Unreal 5; el orden vale para otros. De dónde salen personas y animaciones gratis, en `juegos/arte.md`; cómo se ven y se mueven unas manos con un arma, en `juegos/manos-y-armas.md`.

## En corto
1. **Un modelo se mueve porque tiene huesos adentro.** Cada pedazo de piel sigue a uno o a varios. Si faltan huesos o están mal puestos, ninguna animación lo arregla: se retuerce la piel, la mano no llega al arma o los codos doblan para un lado raro.
2. **Lo caro se decide al principio:** qué huesos hay, cómo se llaman, de quién cuelga cada uno y en qué postura está el modelo quieto. Cambiarlo tarde obliga a repasar la ropa, los guantes y las animaciones ya hechas.
3. **Conviene copiar los nombres de un esqueleto conocido,** el del motor. Así se aprovechan animaciones de otros.
4. **El hueso que casi siempre se olvida es el de giro del antebrazo.** Al dar vuelta la palma, tu antebrazo gira de a poco; sin ese hueso gira todo en la muñeca y la piel se afina como el papel de un caramelo.
5. **Con un arma, mandan el arma o la mano, nunca las dos.** En primera persona suele mandar el arma y las manos la siguen.
6. **Antes de hacer la ropa se prueba el esqueleto** en las posturas más forzadas que va a tener el juego. Es la prueba más barata y la que más se saltea.

**Cuánto confiar en cada regla:** **[O]** documentación oficial, leída · **[P]** alguien del oficio, leído · **[B]** solo el resumen del buscador, sin abrir la página · **[D]** deducción de esta guía, sin fuente.

## El orden
| Paso | Qué se decide o se hace | Cambiarlo después |
|---|---|---|
| 1 | Qué se va a ver: cuerpo entero, brazos solos, qué armas, qué tan cerca | caro |
| 2 | Esqueleto estándar o propio, y sus nombres | **muy caro** |
| 3 | Qué huesos lleva | caro: hay que repasar la piel |
| 4 | Escala, ejes y pose de reposo | **muy caro** |
| 5 | Repartir la piel entre los huesos | medio, prenda por prenda |
| 6 | **Probar las posturas extremas, antes de seguir** | — |
| 7 | De dónde salen las animaciones y cómo se pasan | medio |
| 8 | Quién manda, el arma o la mano, y dónde se engancha | caro si hay muchas armas |
| 9 | Capas y mezclas | medio |
| 10 | Que la mano llegue: el ajuste mientras se juega | barato |

## 1. Qué se va a ver
- **Brazos solos o cuerpo entero.** Los brazos solos alcanzan si nunca se ve de dónde salen: el hombro puede ir a cualquier lado. Si después se agrega el pecho o la sombra del cuerpo, esos hombros se tienen que creer. Conviene saberlo antes [D].
- **Los brazos pueden dibujarse con otro ángulo de cámara y otra escala** que el mundo, para que no atraviesen paredes. En Unreal eso trae otra consecuencia: lo marcado como primera persona no hace sombra sobre la escena, y hace falta otro cuerpo que la haga [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/first-person-rendering).
- **Cuanto más cerca se ve, más huesos se justifican** (paso 3).

## 2. Estándar o propio
- **Por defecto, los nombres y el orden del esqueleto del motor,** aunque el modelo sea propio. Varios modelos comparten esqueleto solo si los nombres y el orden de los huesos coinciden. Insertar uno en el medio sin cambiar el orden se puede, pero puede correr las animaciones y conviene evitarlo; renombrar o reordenar, no [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/skeletons-in-unreal-engine).
- **Si no coinciden, se puede igual,** con un paso más: Unreal pasa animaciones entre esqueletos con otra cantidad de huesos, otros nombres y otros ejes [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/ik-rig-animation-retargeting-in-unreal-engine). Cada paso puede traer errores chicos (paso 7).
- **Uno propio se justifica** para lo que no es una persona, o si nunca se van a usar animaciones ajenas [D].
- **Un esqueleto por especie, no por persona.** La gente de distinto alto puede compartirlo: el motor usa el giro de la animación y el largo de hueso de cada uno [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-retargeting-in-unreal-engine). Si cada persona trae el suyo, cada movimiento se guarda una vez por persona.
- **Anota la decisión.** Es de las que nadie recuerda haber tomado [D].

## 3. Qué huesos lleva
**Un cuerpo:** raíz en el piso, cadera, tres a cinco de espalda, cuello, cabeza; de cada lado clavícula, brazo, antebrazo, mano, tres por dedo, muslo, pierna, pie y punta. Como referencia, el muñeco de Unreal 5 tiene 89 y una persona de MetaHuman 342 [[P]](https://manual.reallusion.com/Metahuman-Interoperability/Content/MetaHuman-Interoperability/17-Metahuman-Interoperability/Skeleton-between-CC-and-UE-Characters.htm): la diferencia son sobre todo huesos que ayudan a la piel [D].

**Unos brazos en primera persona:** lo mismo desde la clavícula. Más estos:

| Hueso | Para qué | Cuándo hace falta |
|---|---|---|
| **De giro del antebrazo** | Repartir el giro de la mano a lo largo del antebrazo | Casi siempre. Uno suele alcanzar; en primera persona, si se ve mucho brazo, a veces dos o tres [[P]](https://forums.polycount.com/discussion/comment/1407456). El muñeco de Unreal 5 trae dos [[P]](https://forums.unrealengine.com/t/twist-bones-wont-work-correctly/428659) |
| **De giro del brazo** | Lo mismo en el hombro | Si se ve el hombro, sobre todo con abrigo [D] |
| **Clavícula** | Que el hombro suba y avance | Si se ve el torso. Con brazos sueltos no se nota [D] |
| **De la palma** (metacarpos) | Que la palma se ahueque | Manos desnudas muy de cerca. No es lo primero [D] |
| **De enganche** | Un punto fijo donde cuelga el arma | Siempre que se sostenga algo. Puede ser un hueso o un punto propio del motor (*socket*), que se corre sin tocar el modelo [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/skeletal-mesh-sockets-in-unreal-engine) |
| **De la cámara** | Que la animación mueva la vista | Si las animaciones se hacen a mano. Cuelga de la raíz [[P]](https://xandev133.github.io/2024/10/19/rigging-fps-arms.html) |
| **De corrección** | Que codo, hombro y rodilla no pierdan forma | Al final, si algo se ve mal [D] |

- **Cómo se pone el de giro:** cuelga del antebrazo y la mano **no** cuelga de él; así lo cuenta un artista sobre un modelo de Paragon [[P]](https://forums.polycount.com/discussion/comment/2681297). Copia una parte del giro de la mano. Con dos, por ejemplo, el de más cerca de la muñeca copia más [[P]](https://forums.unrealengine.com/t/twist-bones-wont-work-correctly/428659).
- **Puesto y sin nadie que lo mueva no hace nada.** Son dos trabajos: el hueso con su piel, y la cuenta que lo gira [D].
- **Agregar huesos en la punta es barato; en el medio, no.** Uno que no tiene hijos no cambia a los demás. Uno metido entre dos (la clavícula, la palma) cambia de quién cuelga el siguiente, y todo lo guardado «respecto del anterior» se convierte con una cuenta [D].

## 4. Escala, ejes y pose de reposo
- **Medidas reales y escala 1 en todo.** Unreal trabaja en centímetros y Blender en metros. El error típico es una raíz de más con escala 100: el modelo se ve bien, y después la animación queda corrida unos milímetros [[P]](https://forums.unrealengine.com/t/blender-to-ue-5-8-extra-root-bone-at-scale-100-is-renaming-the-armature-enough/2886290) o fallan otras cosas.
- **La raíz, en el piso, entre los pies** [D]. El modelo se ubica siempre por ella [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/fbx-skeletal-mesh-pipeline-in-unreal-engine).
- **Los ejes de cada hueso:** el muñeco de Unreal los tiene a lo largo de X y Blender los hace a lo largo de Y [[B]](https://forums.unrealengine.com/t/best-practices-for-creating-characters-in-blender-and-exporting-to-unreal/2662405). No molesta si las animaciones se pasan con la herramienta del motor, que admite otros ejes. Sí, si se pretende usar el mismo esqueleto. Lo que importa: elegir uno, anotarlo y no cambiarlo [D].
- **Los dedos, y sobre todo el pulgar, no doblan sobre el eje de la palma.** Hay que mirar el eje de cada uno con una mano de verdad al lado [D].
- **La pose de reposo** es la postura en la que se pega la piel. Ahí todo se ve perfecto, y cuanto más lejos se mueve, peor. Por eso conviene **cerca de lo que más se va a usar**:
  - Brazos a 45 grados hacia abajo (en A): mejor el hombro para gente que camina o sostiene armas. En cruz (en T): más fácil de armar y de copiar de un lado al otro [[B]](https://polycount.com/discussion/comment/2582806/).
  - Codos y rodillas **un poco doblados,** para que quien calcula el brazo sepa hacia dónde doblan [D].
  - El antebrazo a mitad de giro, con el pulgar hacia adelante, para tener el mismo margen hacia cada lado [D].

## 5. Repartir la piel
- **El problema de fondo:** el método común promedia los huesos, y la malla pierde volumen cuando uno gira sobre su largo. Le dicen «envoltorio de caramelo». Hay otro método, de cuaterniones duales, que lo conserva mejor [[O]](https://help.autodesk.com/cloudhelp/ENU/MayaCRE-CharacterAnimation/files/GUID-630C335C-B63E-4F2E-A4A4-AEA1DD00B0D6.htm), pero en los codos hace un bulto [[B]](https://la.disneyresearch.com/wp-content/uploads/Real-time-Skeletal-Skinning-with-Optimized-Centers-of-Rotation-Paper.pdf). Un usuario cuenta que Unreal lo tuvo y lo sacó en la versión 4 [[P]](https://forums.unrealengine.com/t/twist-bones-wont-work-correctly/428659): averigua qué usa tu motor antes de contar con él.
- **Cuánto se afina**, en el peor punto (mitad y mitad), sale de una cuenta: queda el coseno de medio giro [D].

| Giro en una sola articulación | 30° | 60° | 90° | 120° |
|---|---|---|---|---|
| Queda del grosor | 97 % | 87 % | 71 % | 50 % |

- **Repartir el giro es la cura:** 90 grados entre tres tramos son 30 en cada uno, y queda el 97 % [D].
- **Cuántos huesos por punto:** hasta 4 u 8 es lo normal en Unreal; el tope es 12 [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/skeletal-mesh-rendering-paths-in-unreal-engine). Cuatro alcanzan para casi todo [D].
- **La ropa se pega con el mismo reparto que la piel de abajo,** o la piel la atraviesa al moverse [D].
- **Una arruga modelada en el codo queda donde se la hizo.** Si el codo dobla para otro lado, la arruga queda de costado [D].

## 6. Probar antes de seguir
Con el modelo todavía feo y **antes** de la ropa, los guantes y las animaciones, una serie de posturas quietas: palma arriba y abajo hasta el tope, codo cerrado, brazo arriba y cruzado al pecho, puño, arma en la cadera y al hombro. Se miran en imagen y se miden dos cosas:
- **El giro de cada articulación sobre su largo.** En una persona, el antebrazo da unos 80 a 90 grados para cada lado, y casi todo lo cotidiano usa hasta 50 [[B]](https://www.physio-pedia.com/Goniometry:_Forearm_Supination). Pasarse quiere decir que el codo o el hombro están mal, aunque la mano se vea bien.
- **Cuánto queda del grosor** en la muñeca, el codo y el hombro.

## 7. De dónde salen las animaciones y cómo se pasan
- **Tres orígenes:** compradas o gratis, grabadas de una persona, o hechas a mano. Para caminar, charlar o caer conviene lo ya hecho; para las recargas en primera persona, a mano, porque cada arma es distinta [D].
- **Pasarlas de un esqueleto a otro** (*retargeting*): se dice qué cadena corresponde a cuál y se **igualan las poses de reposo**. Si uno está en T y el otro en A, hay que igualarlas antes; cuanto más se parecen, más exacto sale [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/ik-rig-animation-retargeting-in-unreal-engine).
- **Usa la herramienta del motor antes que una cuenta propia.** Si al igualar las poses se hace coincidir hacia dónde apunta cada hueso y no cuánto está girado sobre su largo, queda un corrimiento fijo: en un caso medido, 23 grados en las muñecas, que en unos movimientos suman y en otros restan [D].
- **Con objetos en la mano** se rompe lo que más importa, que la mano toque. Los huesos del arma y de las manos guía se tratan aparte [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-retargeting-in-unreal-engine), y un hueso puede atarse a otro después del pase [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/retargeting-operation-stack-in-unreal-engine-5-8).
- **Se comprueba** comparando, cuadro por cuadro, el giro de cada articulación en el original y en el tuyo. Y con los ojos: pies que patinan, manos en el aire, hombros [D].

## 8. Quién manda: el arma o la mano
| | Manda el arma | Manda la mano |
|---|---|---|
| Cómo es | El arma se mueve y las manos la siguen | El arma cuelga de la mano derecha; la izquierda la alcanza |
| Ventaja | Retroceso, apuntar y balanceo se hacen una vez y las dos manos acompañan | Sirve cualquier animación de cuerpo entero |
| Desventaja | El brazo puede quedar en una postura imposible y hay que vigilarlo | La mira tiembla con el brazo; soltar la derecha es incómodo |
| Conviene | **Primera persona** | **Los demás personajes** |

- Que en primera persona mande el arma lo cuentan [un animador](https://80.lv/articles/002mrs-004adk-studying-realistic-fps-animation-in-maya-toolbag) y [un paquete comercial](https://kinemation.gitbook.io/fps-animation-pack-unreal/animations/character), que la mueve con un hueso propio para que no cuelgue de ninguna mano [P]. [Otro tutorial](https://80.lv/articles/complete-fps-arms-rig-and-animation-tutorial-from-3ds-max-to-ue4) la cuelga de la derecha [P]: se puede, y es más simple.
- **En la recarga las cosas cambian de dueño:** el cargador es del arma, después de la mano, después del arma. Cada cambio se hace en un cuadro donde los dos coinciden, o salta [D].
- **Guarda cada agarre en dos partes:** la mano respecto del arma, y los dedos respecto de la mano. Así el agarre no depende del brazo, del abrigo ni de la persona [D].
- **El arma lleva sus puntos marcados** (palmas, gatillo, boca, por dónde sale la vaina) y sus piezas móviles separadas, con el eje en su lugar. Que las piezas sean huesos o partes sueltas da lo mismo mientras se muevan pocas [D].

## 9. Capas y mezclas
- **Piernas por un lado, brazos por el otro.** El personaje camina con un movimiento y dispara con otro, que se aplica de la espalda para arriba [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-layered-animations-in-unreal-engine). Sin esto hay que elegir: o camina, o apunta.
- **Apuntar arriba y abajo** es una capa que se **suma** al movimiento de base, calculada respecto del cuerpo entero para que no se tuerza si la persona se inclina [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/aim-offset-in-unreal-engine).
- **Mezclar dos agarres** pasa por el medio, y en el medio un dedo puede atravesar el arma aunque los dos extremos estén bien. Se miran también los cuadros intermedios [D].
- **Interrumpir** (disparar a mitad de una recarga) se piensa al diseñar la animación, no después [D].

## 10. Que la mano llegue
- **El ajuste** (*IK*): se le dice a la mano dónde va y el motor calcula codo y hombro. Sirve para corregir la mano cuando la animación viene de alguien de otras proporciones; se elige cuál de las dos manos manda [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-hand-ik-retargeting-in-unreal-engine).
- **Tres datos, no uno:** dónde va la mano, **hacia dónde apunta el codo** y qué pasa si no alcanza (se corre el hombro o la mano queda corta) [D].
- **Dónde termina el giro que sobra.** Calcular dónde va el codo no dice cuánto gira cada hueso sobre su largo. Si nadie lo decide, se acumula en la muñeca (se afina) o sube por el brazo (el codo dobla de costado) [D]. Para medirlo, el modelo quieto y la animación tienen que mirar para el mismo lado: si no, aparece un giro que no existe.
- **Un arma guiada por la mirada** conserva la distancia entre las manos si las dos siguen al mismo punto; en Unreal eso se resuelve con un hueso virtual [[O]](https://dev.epicgames.com/documentation/en-us/unreal-engine/virtual-bones-in-unreal-engine).

## Los errores que salen caros
| Error | Cuándo se descubre | Cuándo se evitaba |
|---|---|---|
| Sin huesos de giro | Con la ropa y los guantes terminados | Paso 3 |
| Poses de reposo distintas, sin igualar | Con todos los movimientos ya pasados | Paso 7 |
| Raíz con escala 100 | Con la física o las animaciones | Paso 4, abriendo el archivo |
| Eje del pulgar mal puesto | Con las posturas de mano hechas | Paso 4 |
| Un esqueleto por persona | Con la quinta persona | Paso 2 |
| Agarre guardado junto con el brazo | Con la segunda arma o el segundo abrigo | Paso 8 |
| Codos u hombros mal puestos que no se veían | Al agregar el cuerpo, su sombra o una manga con arrugas | Pasos 1 y 6 |
| Animaciones de cuerpo entero sin capas | Cuando alguien tiene que caminar y apuntar | Paso 9 |

## Lista para revisar un proyecto
- [ ] Está escrito qué esqueleto se usa y por qué
- [ ] Los nombres coinciden con los del motor
- [ ] Escala 1 en todos los huesos; raíz en el piso
- [ ] Todos los personajes de la misma especie comparten esqueleto
- [ ] El antebrazo tiene hueso de giro, y algo que lo mueve
- [ ] Se midieron el giro y el grosor en las posturas extremas, antes de hacer la ropa
- [ ] Las animaciones pasadas se compararon con las originales
- [ ] El agarre se guarda aparte del brazo
- [ ] El codo dobla para su lado, también con el arma en la mano
- [ ] Se puede caminar y apuntar a la vez

## Lo que no se pudo confirmar
- El manual de Blender sobre huesos y las tablas médicas del giro del antebrazo no abrieron: esos datos son del resumen del buscador.
- No apareció un documento oficial de Epic que explique los huesos auxiliares de su muñeco: lo que se dice de ellos sale de foros.
- No hay una cantidad oficial de huesos de giro.

## Dónde buscar más
- Los esqueletos en Unreal: https://dev.epicgames.com/documentation/en-us/unreal-engine/skeletons-in-unreal-engine
- Pasar animaciones de un esqueleto a otro en Unreal: https://dev.epicgames.com/documentation/en-us/unreal-engine/ik-rig-animation-retargeting-in-unreal-engine
- Unos brazos en primera persona, paso a paso: https://xandev133.github.io/2024/10/19/rigging-fps-arms.html
