// Copia el electron.exe de prueba con los fusibles de Iridium (runAsNode y NODE_OPTIONS apagados).
const { flipFuses, FuseVersion, FuseV1Options } = require(process.argv[3])
flipFuses(process.argv[2], { version: FuseVersion.V1, [FuseV1Options.RunAsNode]: false, [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false }).then(() => console.log('fusibles puestos'))
