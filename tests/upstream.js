// Поддельный Supabase для проверки серверной части: отвечает на те запросы, которые делает воркер.
// Его запускает tests/serve.js; отдельно: node upstream.js [порт]. Настоящая база не затрагивается.
const http = require('http');
const GOOD_TOKEN = 'good-token-0123456789abcdefghij';
const DOWN_TOKEN = 'broken-upstream-0123456789abcdef';
const USER = { id: '11111111-2222-3333-4444-555555555555', aud: 'authenticated', email: 'shop@example.com' };

const listings = [
  { id: 1, title: 'Apple AirPods Pro 2, оригинал', description: 'Отличное состояние, полный комплект.\nСамовывоз в центре.', price: 12999, currency: 'MDL', city: 'Кишинёв', photos: ['u-shop-a/aaa-r2.webp', 'u-shop-a/bbb-r2.webp'] },
  { id: 2, title: 'Торт «Медовик» на заказ', description: '', price: null, currency: 'MDL', city: 'Бельцы', photos: [] },
  // Объявление с попыткой вставить разметку: в карточке всё должно остаться текстом
  { id: 3, title: '"><script>alert(1)</script><img src=x onerror=alert(2)>', description: '</title><script>alert(3)</script> \'single\' & "double"', price: 5.5, currency: 'EUR', city: '<b>Город</b>', photos: ['old/photo.jpg'] },
  { id: 4, title: 'Товар с плохим путём к фото', description: 'x', price: 10, currency: 'USD', city: null, photos: ['../../etc/passwd'] },
  { id: 5, title: 'Очень длинное название '.repeat(12), description: 'Слово '.repeat(120), price: 1250000, currency: 'MDL', city: 'Кагул', photos: ['u/x-r2.jpg'] },
];
const profiles = [
  { id: USER.id, nickname: 'techmarket', display_name: 'Андрей', bio: 'Техника с гарантией. Доставка по Молдове.', account_type: 'business', company_name: 'ТехноМаркет', city: 'Кишинёв', avatar: 'u-shop-a/avatar-abc123.webp' },
  { id: 'p2', nickname: 'ivan.k', display_name: 'Иван', bio: null, account_type: 'private', company_name: null, city: null, avatar: 'https://lh3.googleusercontent.com/a/photo' },
  { id: 'p3', nickname: 'evil', display_name: '<svg onload=alert(1)>', bio: '"onmouseover="alert(1)', account_type: 'private', company_name: null, city: null, avatar: null },
];

function start(port) {
  const log = [];
  const send = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
  // Как настоящий PostgREST: в ответе только запрошенные колонки
  const pick = (rows, select) => {
    const cols = (select || '').split(',').filter(Boolean);
    return cols.length ? rows.map((r) => Object.fromEntries(cols.map((c) => [c, r[c] === undefined ? null : r[c]]))) : rows;
  };
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    const q = url.searchParams;
    const eq = (k) => { const v = q.get(k); return v && v.startsWith('eq.') ? v.slice(3) : null; };
    if (url.pathname === '/__log') return send(res, 200, log.splice(0));
    log.push({ method: req.method, path: url.pathname, query: url.search, apikey: req.headers.apikey || null, auth: req.headers.authorization || null });
    if (!req.headers.apikey) return send(res, 401, { message: 'No API key found in request' });
    if (url.pathname === '/rest/v1/listings') {
      const id = eq('id');
      if (id === '500') return send(res, 500, { message: 'boom' });
      if (id === '504') return; // не отвечаем: воркер должен сам прервать ожидание
      return send(res, 200, pick(listings.filter((r) => String(r.id) === id), q.get('select')));
    }
    if (url.pathname === '/rest/v1/profiles') {
      const nick = eq('nickname'), id = eq('id');
      // Профиль по id сервер читает с правами самого посетителя: без его токена строк нет
      if (id && req.headers.authorization !== 'Bearer ' + GOOD_TOKEN) return send(res, 200, []);
      return send(res, 200, pick(profiles.filter((r) => (nick ? r.nickname === nick : r.id === id)), q.get('select')));
    }
    if (url.pathname === '/auth/v1/user') {
      if (req.headers.authorization === 'Bearer ' + GOOD_TOKEN) return send(res, 200, USER);
      if (req.headers.authorization === 'Bearer ' + DOWN_TOKEN) return send(res, 503, { message: 'down' });
      return send(res, 401, { message: 'invalid JWT' });
    }
    send(res, 404, { message: 'not found' });
  });
  server.listen(port, '127.0.0.1');
  return server;
}

module.exports = { start, GOOD_TOKEN, DOWN_TOKEN, USER };
if (require.main === module) { const port = Number(process.argv[2] || 8766); start(port); console.log('поддельная база: http://127.0.0.1:' + port); }
