// Forma «comando»: Iridium lo corre y lee qué mostrar por la salida.
process.stdout.write(JSON.stringify({ piezas: [{ pieza: 'estado', valor: 'ok', texto: '42 pruebas pasan' }] }))
