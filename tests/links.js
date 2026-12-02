// Короткие ссылки (/item/123, /u/ник) и признак серверной части.
// С сервером «Поделиться» даёт короткую ссылку, и она открывает нужную страницу сайта;
// на обычном хостинге без сервера (как GitHub Pages) всё работает по-старому, со ссылками через «#».
// Нужен запущенный tests/serve.js. usage: node links.js [адрес сайта]
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { install } = require('./mock');
const BASE = (process.argv[2] || 'http://127.0.0.1:8765').replace(/\/$/, '');
const PLAIN_PORT = 8767;
const PLAIN = 'http://127.0.0.1:' + PLAIN_PORT;
const SITE = path.join(__dirname, '..', 'public');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra)); } };

// Простой сервер файлов без серверной части: так сайт живёт на GitHub Pages (в подпапке)
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const plain = http.createServer((req, res) => {
  const url = new URL(req.url, PLAIN);
  if (!url.pathname.startsWith('/sub/')) { res.writeHead(404); return res.end('not found'); }
  let rel = decodeURIComponent(url.pathname.slice(5)) || 'index.html';
  const file = path.join(SITE, rel);
  if (!file.startsWith(SITE) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404, { 'Content-Type': 'text/html' }); return res.end('<h1>404</h1>'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  res.end(fs.readFileSync(file));
});

(async () => {
  await new Promise((r) => plain.listen(PLAIN_PORT, '127.0.0.1', r));
  const b = await chromium.launch();
  const errs = [];
  async function open(init) {
    const c = await b.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    await c.addInitScript(() => {
      window.__shared = [];
      navigator.share = async (d) => { window.__shared.push(d); };
    });
    if (init) await c.addInitScript(init);
    const p = await c.newPage(); await install(p);
    p.on('pageerror', (e) => errs.push(e.message));
    return [c, p];
  }
  const lastShared = (p) => p.evaluate(() => window.__shared[window.__shared.length - 1]);

  // ---- 1. Сайт с серверной частью ----
  let [c, p] = await open();
  await p.goto(BASE + '/#/item/1', { waitUntil: 'networkidle' }); await sleep(900);
  ok(await p.evaluate(() => localStorage.getItem('api')) === 'true', 'с сервером: сайт сам увидел серверную часть');
  await p.click('button:has-text("Поделиться")'); await sleep(300);
  let sh = await lastShared(p);
  ok(sh && sh.url === BASE + '/item/1' && /AirPods/.test(sh.title), 'с сервером: «Поделиться» у товара даёт короткую ссылку', sh);
  await p.goto(BASE + '/#/u/techmarket', { waitUntil: 'networkidle' }); await sleep(900);
  await p.click('button:has-text("Поделиться")'); await sleep(300);
  sh = await lastShared(p);
  ok(sh && sh.url === BASE + '/u/techmarket', 'с сервером: ссылка на продавца короткая', sh);
  await p.evaluate(() => localStorage.setItem('cart', '[1,2]'));
  await p.goto(BASE + '/#/cart', { waitUntil: 'networkidle' }); await p.reload({ waitUntil: 'networkidle' }); await sleep(900);
  await p.click('.cart-order, button:has-text("Оформить"), button:has-text("Связаться"), button:has-text("Написать продавцу")').catch(() => {}); await sleep(700);
  const orderText = await p.$eval('textarea.order-text', (t) => t.value).catch(() => '');
  ok(new RegExp(BASE.replace(/[.:/]/g, '\\$&') + '/item/\\d+').test(orderText) && !/#\/item\//.test(orderText),
    'с сервером: в тексте заказа продавцу короткие ссылки на товары', orderText.slice(0, 300));
  // Короткая ссылка открывает страницу сайта и не оставляет промежуточной страницы в истории
  await p.goto(BASE + '/#/catalog', { waitUntil: 'networkidle' }); await sleep(400);
  await p.goto(BASE + '/item/1', { waitUntil: 'networkidle' }); await sleep(1200);
  ok(p.url() === BASE + '/#/item/1' && /AirPods/.test(await p.textContent('#view')), 'короткая ссылка /item/1 открывает объявление', p.url());
  await p.goBack().catch(() => {}); await sleep(700);
  ok(p.url() === BASE + '/#/catalog', '«Назад» возвращает туда, откуда пришли, а не на промежуточную страницу', p.url());
  await p.goto(BASE + '/u/TechMarket', { waitUntil: 'networkidle' }); await sleep(1200);
  ok(p.url() === BASE + '/#/u/techmarket' && /ТехноМаркет/.test(await p.textContent('#view')), 'короткая ссылка /u/ник открывает продавца', p.url());
  await p.goto(BASE + '/item/999', { waitUntil: 'networkidle' }); await sleep(1000);
  ok(p.url() === BASE + '/#/item/999' && /не найден|Не удалось|нет/i.test(await p.textContent('#view')), 'ссылка на несуществующее объявление ведёт на сайт, там своя страница «не найдено»', p.url());
  await c.close();

  // ---- 2. Обычный хостинг без сервера, сайт в подпапке (как на GitHub Pages) ----
  [c, p] = await open(() => { try { if (localStorage.getItem('api') === null) localStorage.setItem('api', 'true'); } catch (e) {} });  // в браузере осталось «сервер есть»
  await p.goto(PLAIN + '/sub/index.html#/item/1', { waitUntil: 'networkidle' }); await sleep(900);
  ok(/AirPods/.test(await p.textContent('#view')), 'без сервера: сайт в подпапке открывается');
  ok(await p.evaluate(() => localStorage.getItem('api')) === 'false', 'без сервера: признак сам сбрасывается', await p.evaluate(() => localStorage.getItem('api')));
  await p.click('button:has-text("Поделиться")'); await sleep(300);
  sh = await lastShared(p);
  ok(sh && sh.url === PLAIN + '/sub/index.html#/item/1', 'без сервера: ссылка прежняя, с «#»', sh);
  await c.close();

  // ---- 3. Сбой сети при проверке сервера ничего не меняет ----
  [c, p] = await open(() => { try { if (localStorage.getItem('api') === null) localStorage.setItem('api', 'true'); } catch (e) {} });
  await p.route(/\/api\/health/, (r) => r.abort());
  await p.goto(BASE + '/#/', { waitUntil: 'networkidle' }); await sleep(700);
  ok(await p.evaluate(() => localStorage.getItem('api')) === 'true', 'сбой сети: признак «сервер есть» сохраняется');
  await c.close();
  [c, p] = await open(() => { try { if (localStorage.getItem('api') === null) localStorage.setItem('api', 'true'); } catch (e) {} });
  await p.route(/\/api\/health/, (r) => r.fulfill({ status: 503, contentType: 'application/json', body: '{"ok":false}' }));
  await p.goto(BASE + '/#/', { waitUntil: 'networkidle' }); await sleep(700);
  ok(await p.evaluate(() => localStorage.getItem('api')) === 'true', 'временная ошибка сервера: признак сохраняется');
  await c.close();

  // ---- 4. Старый адрес на GitHub Pages: страница в корне репозитория передаёт сайту всё из адреса ----
  const stub = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  ok(/location\.replace\("public\/" \+ location\.search \+ location\.hash\)/.test(stub) && /noindex/.test(stub), 'страница в корне репозитория открывает public/ и сохраняет «#…» и данные входа');

  console.log(`\nитого: PASS=${pass}, FAIL=${fail}; ошибки страницы: ${errs.length ? JSON.stringify(errs.slice(0, 5)) : 'нет'}`);
  await b.close(); plain.close();
  process.exit(fail || errs.length ? 1 : 0);
})();
