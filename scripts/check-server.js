// Este script comprueba si el servidor está funcionando correctamente
const http = require('http');

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/status',
  method: 'GET'
};

console.log('Comprobando estado del servidor...');

const req = http.request(options, (res) => {
  console.log(`Estado: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const responseData = JSON.parse(data);
      console.log('\n✅ Servidor funcionando correctamente');
      console.log(`Mensaje: ${responseData.message}`);
      console.log(`Timestamp: ${responseData.timestamp}`);
      console.log('\nLa aplicación debería estar disponible en: http://localhost:5000');
    } catch (e) {
      console.error('❌ Error al analizar la respuesta:', e.message);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Error al conectar con el servidor:', error.message);
  console.log('\nPosibles causas:');
  console.log('1. El servidor no está en ejecución');
  console.log('2. El servidor está ejecutándose en un puerto diferente');
  console.log('3. Hay un firewall bloqueando la conexión');
  console.log('\nSugerencias:');
  console.log('- Ejecuta "npm run dev" para iniciar el servidor');
  console.log('- Comprueba si hay errores en la consola del servidor');
});

req.end();