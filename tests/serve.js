// Локальный сервер для тестов: сайт и серверная часть так же, как на Cloudflare (wrangler dev),
// плюс поддельная база для запросов самого сервера. Настоящая база не затрагивается.
// usage: node tests/serve.js [порт сайта = 8765] [порт поддельной базы = 8766]
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const upstream = require('./upstream');

const port = Number(process.argv[2] || 8765);
const upPort = Number(process.argv[3] || port + 1);
const root = path.join(__dirname, '..');
const bin = path.join(root, 'node_modules', '.bin', 'wrangler');
if (!fs.existsSync(bin)) { console.error('Не найден wrangler. Выполните в корне репозитория: npm install'); process.exit(1); }

const server = upstream.start(upPort);
const child = spawn(bin, ['dev', '--ip', '127.0.0.1', '--port', String(port),
  '--var', `SUPABASE_URL:http://127.0.0.1:${upPort}`, '--var', 'SUPABASE_KEY:test-key'], {
  cwd: root, stdio: 'inherit', env: Object.assign({}, process.env, { WRANGLER_SEND_METRICS: 'false', CI: '1' }),
});
console.log(`сайт: http://127.0.0.1:${port}   поддельная база: http://127.0.0.1:${upPort}`);

let stopping = false;
function stop(code) {
  if (stopping) return; stopping = true;
  try { server.close(); } catch (e) {}
  try { child.kill('SIGTERM'); } catch (e) {}
  setTimeout(() => process.exit(code || 0), 300);
}
process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
child.on('exit', (code) => stop(code || 0));
