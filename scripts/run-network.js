// Script para ejecutar la aplicación accesible desde la red local
import { exec } from 'child_process';
import os from 'os';
import qrcode from 'qrcode-terminal';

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
console.log('La aplicación estará disponible en:\n');
console.log(`🔹 En esta computadora: http://localhost:5000`);
console.log(`🔹 En dispositivos móviles (misma red Wi-Fi): ${url}\n`);
console.log('Escanea este código QR desde tu teléfono:\n');

// Generar código QR
qrcode.generate(url, { small: true });

console.log('\nPara detener el servidor, presiona Ctrl+C\n');
console.log('===========================================================\n');

// Simplemente mostrar las instrucciones, ya que el servidor debe iniciarse por separado
console.log('NOTA: Este script solo muestra las direcciones para acceder a la aplicación.');
console.log('      El servidor ya debe estar en ejecución con "npm run dev".');
console.log('      Si el servidor no está en ejecución, inícelo en otra terminal.');
console.log('      La aplicación ya está configurada para ser accesible desde otros dispositivos.\n');