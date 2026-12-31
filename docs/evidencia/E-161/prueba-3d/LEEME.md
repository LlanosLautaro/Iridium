# La prueba del modelo 3D y de la página aislada (E-161)

Fuera de la app, con el Electron del proyecto. Las ventanas no se muestran ni toman el foco. Nada sale de la PC.

- `pieza.js`: lo que dibuja (three.js 0.188.0 y su lector de `.glb`). Se arma con esbuild en un solo archivo: `esbuild pieza.js --bundle --minify --format=iife --outfile=<carpeta temporal>/pieza.js`, con `three` instalado en esa carpeta y no en el proyecto.
- `medir.cjs`: `electron medir.cjs <uno|tres|vueltas> <pieza.js armada> <salida.json> <modelo.glb>…`. Con `LIMPIO=1` suelta el modelo antes de cerrar. Cada parte tarda menos de un minuto; van una detrás de otra, porque a la vez se cambian los tiempos entre ellas.
- `jaula.cjs`: `electron jaula.cjs`. La pieza maliciosa, sin barreras y con ellas.
- `resultados.json`: los números. En `veinticuatroVeces`, primero sin soltar el modelo y después soltándolo.

`total` es la suma de los bytes privados de todos los procesos, en MB. `hastaVerlo`, en milisegundos, va desde que se pide la página hasta el primer cuadro terminado; `cuadro`, 60 cuadros seguidos esperando a la placa en cada uno.
