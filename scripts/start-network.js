// Script para iniciar la aplicación y hacerla accesible desde la red local
import { spawn } from 'child_process';
import os from 'os';
import qrcode from 'qrcode-terminal';
import path from 'path';
import { fileURLToPath } from 'url';

// Obtener el directorio actual en módulos ES
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Función para obtener la dirección IP local
function getLocalIp() {
  const interfaces = os.networkInterfaces();
  
  for (const interfaceName of Object.keys(interfaces)) {
    const interfaceInfo = interfaces[interfaceName];
    
    if (!interfaceInfo) continue;
    
    // Filtramos para obtener solo direcciones IPv4 que no sean localhost
    for (const info of interfaceInfo) {
      if (info.family === 'IPv4' && !info.internal) {
        return info.address;
      }
    }
  }
  
  return '0.0.0.0'; // Fallback si no se encuentra una IP específica
}

// Obtener la IP local
const localIp = getLocalIp();
const url = `http://${localIp}:5000`;

console.log('\n===========================================================');
console.log('   APLICACIÓN DE SEGUIMIENTO DE AGUA - ACCESO EN RED LOCAL');
console.log('===========================================================\n');
console.log('Iniciando servidor...\n');
console.log('La aplicación estará disponible en:\n');
console.log(`🔹 En esta computadora: http://localhost:5000`);
console.log(`🔹 En dispositivos móviles (misma red Wi-Fi): ${url}\n`);
console.log('Escanea este código QR desde tu teléfono:\n');

// Generar código QR
qrcode.generate(url, { small: true });

console.log('\nPara detener el servidor, presiona Ctrl+C\n');
console.log('===========================================================\n');

// Iniciar el servidor
const rootDir = path.resolve(__dirname, '..');
const serverProcess = spawn('npm', ['run', 'dev'], {
  cwd: rootDir,
  stdio: 'inherit',
  env: { ...process.env, HOST: '0.0.0.0' }
});

// Manejar señales para cerrar limpiamente
process.on('SIGINT', () => {
  console.log('\nDeteniendo el servidor...');
  serverProcess.kill('SIGINT');
  process.exit(0);
});

serverProcess.on('close', (code) => {
  console.log(`El servidor se ha detenido con código: ${code}`);
  process.exit(code);
});