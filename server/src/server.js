try { process.loadEnvFile && process.loadEnvFile(require('path').join(__dirname, '..', '.env')); } catch (e) { /* .env opsional */ }
const { openDb } = require('./db');
const { createApp } = require('./app');

const PORT = Number(process.env.PORT) || 3000;
const app = createApp(openDb());
app.listen(PORT, () => {
  console.log('');
  console.log('  CatchUp English berjalan di  http://localhost:' + PORT);
  console.log('  Tekan Ctrl + C untuk menghentikan.');
  console.log('');
});
