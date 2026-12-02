require('fs').mkdirSync('shots', { recursive: true });
// Сквозная проверка фото (10 штук, два размера), определения версии базы и равенства объявлений в каталоге
const { chromium } = require('playwright');
const zlib = require('zlib');
const { install, fakeSession } = require('./mock');
const URL0 = 'http://127.0.0.1:8765/index.html#';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (cond, name, extra) => { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra)); } };

// PNG без библиотек: шумная картинка, чтобы размеры файлов заметно различались
function png(w, h) {
  const crc = (buf) => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } let x = 0xffffffff; for (const b of buf) x = t[(x ^ b) & 0xff] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; for (let x = 0; x < w * 3; x++) raw[y * (w * 3 + 1) + 1 + x] = (x * 7 + y * 13 + ((x * y) % 97)) & 255; }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

(async () => {
  const b = await chromium.launch();
  const errs = [];
  // db13: что браузер помнит о базе (true, false или null — первое открытие); mock.oldDb — какая база на самом деле
  async function open({ db13 = true, auth = false, mock = {}, width = 1440 } = {}) {
    const c = await b.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await c.addInitScript((flag) => { try { if (flag !== null && localStorage.getItem('db13') === null) localStorage.setItem('db13', JSON.stringify(flag)); } catch (e) {} }, db13);
    if (auth) {
      await c.addInitScript((ss) => { try { localStorage.setItem('sb-kwgtwhonqvnhnhqgpdem-auth-token', JSON.stringify(ss)); } catch (e) {} }, fakeSession);
      await c.route(/supabase\.co\/auth\/v1\/user/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fakeSession.user) }));
    }
    const p = await c.newPage(); await install(p, Object.assign({ oldDb: false }, mock, { keepFlag: true }));
    p.on('pageerror', (e) => errs.push(e.message));
    return [c, p];
  }
  const go = async (p, r, wait = 900) => { await p.goto(URL0 + r, { waitUntil: 'networkidle' }); await sleep(wait); };
  const ids = (p, sel) => p.$$eval(sel, (els) => els.map((e) => (e.getAttribute('href') || '').replace('#/item/', '')));
  const publish = async (p, title) => {
    await p.click('.cat-opt input[value="electronics"]', { force: true });
    await p.fill('input[name=title]', title);
    await p.fill('input[name=price]', '100');
    await p.fill('input[name=contact]', '+373 69 000 000');
    const box = { payload: null };
    p.on('request', (r) => { if (r.method() === 'POST' && /rest\/v1\/listings/.test(r.url())) { try { box.payload = r.postDataJSON(); } catch (e) {} } });
    await p.click('.submit-bar .btn-primary, .submit-bar button[type=submit]');
    await p.waitForFunction(() => /#\/item\//.test(location.hash), null, { timeout: 60000 }).catch(() => {}); await sleep(500);
    return box.payload;
  };

  // ---- 1. Гость: все объявления равны, платного продвижения нет нигде ----
  let [c, p] = await open();
  await go(p, '/');
  ok(await p.$$eval('#view .card:not(.skeleton)', (x) => x.length) > 5, 'главная: объявления грузятся');
  ok(await p.$('.promo-rail') === null && await p.$$eval('.flag.promo', (x) => x.length) === 0, 'главная: ленты «Топ-объявления» и отметок «Топ» нет');
  ok(!/Продвиж|продвиж/.test(await p.textContent('body')), 'на главной и в подвале нет слова «продвижение»');
  await go(p, '/catalog');
  let grid = await ids(p, '.grid .card:not(.skeleton)');
  ok(grid.length === 12 && grid.join() === '1,2,3,4,5,6,7,8,9,10,11,12', 'каталог: порядок по дате, никто не поднят', grid);
  const more = await p.$('.more-wrap:not([hidden]) .btn'); if (more) { await more.click(); await sleep(900); }
  grid = await ids(p, '.grid .card:not(.skeleton)');
  ok(grid.length === 14 && new Set(grid).size === 14, 'каталог: после «Показать ещё» все 14 товаров без повторов', grid.length);
  await go(p, '/catalog?sort=cheap');
  const prices = await p.$$eval('.grid .card:not(.skeleton) .card-price', (els) => els.map((e) => Number(e.textContent.replace(/[^\d]/g, ''))));
  ok(prices.length > 5 && prices.every((v, i, a) => !i || a[i - 1] <= v), 'каталог: сортировка по цене честная', prices.slice(0, 6));
  // Раздел платного продвижения убран совсем; /admin с версии 19 — кабинет администратора (гостя отправляет на вход, см. v19.js)
  await go(p, '/promo', 500);
  ok(await p.$('.promo-hero') === null && /не найден|Страница|404/i.test(await p.textContent('#view')), 'адрес /promo больше не существует');
  await c.close();

  // ---- 2. Продавец: в кабинете и на странице товара нет кнопок продвижения ----
  [c, p] = await open({ auth: true });
  await go(p, '/account');
  ok(await p.$$eval('.my-row', (x) => x.length) === 5, 'кабинет: объявления продавца на месте');
  ok(await p.$('.my-actions .btn-soft, .promo-chip, .acc-nav a[href="#/admin"]:not([hidden])') === null, 'кабинет: нет «Продвинуть» и статусов заявок; ссылки для администрации у обычного продавца нет');
  ok(await p.$$eval('.my-row:first-child .my-actions .btn', (x) => x.length) === 2, 'кабинет: у объявления две кнопки — «Изменить» и «Удалить»');
  await go(p, '/item/1');
  ok(await p.$$eval('.owner-actions .btn', (x) => x.length) === 2, 'страница своего товара: только «Изменить» и «Удалить»');
  await c.close();

  // ---- 3. Старая база (обновление не применено): лимит 8 фото ----
  [c, p] = await open({ db13: false, auth: true, mock: { oldDb: true } });
  await go(p, '/');
  ok(await p.$$eval('#view .card:not(.skeleton)', (x) => x.length) > 5, 'старая база: объявления грузятся');
  ok(await p.evaluate(() => localStorage.getItem('db13')) === 'false', 'старая база: признак остаётся выключенным');
  await go(p, '/new');
  ok(/0 \/ 8/.test(await p.textContent('.ph-add')), 'старая база: лимит фото 8');
  const files9 = Array.from({ length: 9 }, (_, i) => ({ name: `o${i}.png`, mimeType: 'image/png', buffer: png(600 + i, 800) }));
  await p.setInputFiles('input[type=file]', files9); await sleep(900);
  ok(await p.$$eval('.ph-item', (x) => x.length) === 8, 'старая база: из 9 выбранных фото принято 8', await p.$$eval('.ph-item', (x) => x.length));
  await c.close();

  // ---- 4. В браузере запомнено «новая база», а база старая: сайт сам откатывается ----
  [c, p] = await open({ db13: true, mock: { oldDb: true } });
  await go(p, '/', 2200);
  ok(await p.evaluate(() => localStorage.getItem('db13')) === 'false', 'откат: признак сброшен');
  ok(await p.$$eval('#view .card:not(.skeleton)', (x) => x.length) > 5, 'откат: после перезагрузки объявления видны');
  await c.close();

  // ---- 5. Первое открытие после обновления базы: сайт сам включает 10 фото ----
  [c, p] = await open({ db13: null, auth: true });
  await go(p, '/', 2200);
  ok(await p.evaluate(() => localStorage.getItem('db13')) === 'true', 'включение: признак выставлен сам');
  await go(p, '/new');
  ok(/0 \/ 10/.test(await p.textContent('.ph-add')), 'включение: лимит фото стал 10');
  await c.close();

  // ---- 6. Сбой сети при проверке версии ничего не меняет ----
  [c, p] = await open({ db13: true });
  await p.route(/supabase\.co\/rest\/v1\/rpc\/db_version/, (r) => r.abort());
  await go(p, '/', 1500);
  ok(await p.evaluate(() => localStorage.getItem('db13')) === 'true', 'сбой сети: признак «новая база» сохранён');
  await c.close();
  [c, p] = await open({ db13: true });
  await p.route(/supabase\.co\/rest\/v1\/rpc\/db_version/, (r) => r.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ code: 'XX000', message: 'internal error' }) }));
  await go(p, '/', 1500);
  ok(await p.evaluate(() => localStorage.getItem('db13')) === 'true', 'ошибка сервера: признак «новая база» сохранён');
  await c.close();

  // ---- 7. Фото: 10 штук, два размера ----
  [c, p] = await open({ auth: true });
  await go(p, '/new');
  ok(/0 \/ 10/.test(await p.textContent('.ph-add')), 'новая база: лимит фото 10');
  const files = Array.from({ length: 11 }, (_, i) => ({ name: `f${i}.png`, mimeType: 'image/png', buffer: png(900 + i, 1200) }));
  await p.setInputFiles('input[type=file]', files); await sleep(900);
  ok(await p.$$eval('.ph-item', (x) => x.length) === 10, 'из 11 выбранных фото принято 10', await p.$$eval('.ph-item', (x) => x.length));
  const payload = await publish(p, 'Тестовый товар с фото');
  const log = p.__store.log.filter((x) => x.upload);
  const thumbs = log.filter((x) => /-r2t\./.test(x.upload)), fulls = log.filter((x) => /-r2\./.test(x.upload));
  ok(thumbs.length === 10 && fulls.length === 10, 'загружено 10 полных фото и 10 уменьшенных копий', [thumbs.length, fulls.length, await p.textContent('.form-error').catch(() => '')]);
  ok(thumbs.every((t, i) => t.bytes < fulls[i].bytes), 'уменьшенные копии легче полных', [thumbs[0] && thumbs[0].bytes, fulls[0] && fulls[0].bytes]);
  ok(payload && Array.isArray(payload.photos) && payload.photos.length === 10 && payload.photos.every((x) => /-r2\.(webp|jpg)$/.test(x)), 'в объявление записаны 10 путей к полным фото', payload && payload.photos && payload.photos.slice(0, 2));
  ok(payload && !Object.keys(payload).some((k) => /promo/.test(k)), 'в объявлении нет полей продвижения', payload && Object.keys(payload));
  await c.close();

  // ---- 8. Карточка с новым фото берёт размер по экрану ----
  [c, p] = await open({ mock: { r2: true } });
  await go(p, '/catalog');
  const img = await p.$eval('.grid .card[href="#/item/1"] img', (i) => ({ src: i.getAttribute('src'), srcset: i.getAttribute('srcset'), sizes: i.getAttribute('sizes') })).catch(() => null);
  ok(img && /-r2t\.webp$/.test(img.src) && /-r2t\.webp 720w/.test(img.srcset) && /-r2\.webp 1920w/.test(img.srcset) && !!img.sizes, 'у нового фото в карточке два размера на выбор браузера', img);
  await c.close();

  // ---- 9. Хранилище не принимает имена нового формата: фото загружается по-старому ----
  [c, p] = await open({ auth: true, mock: { strictNames: true } });
  await go(p, '/new');
  await p.setInputFiles('input[type=file]', [{ name: 'a.png', mimeType: 'image/png', buffer: png(900, 1200) }, { name: 'b.png', mimeType: 'image/png', buffer: png(901, 1200) }]); await sleep(700);
  const payload2 = await publish(p, 'Товар при строгом хранилище');
  ok(payload2 && payload2.photos.length === 2 && payload2.photos.every((x) => !/-r2/.test(x)), 'строгое хранилище: объявление опубликовано, фото загружены по-старому', payload2 && payload2.photos);
  await c.close();

  // ---- 10. Запросы к базе не упоминают продвижение ----
  [c, p] = await open({ auth: true });
  const bad = [];
  p.on('request', (r) => { if (/supabase\.co\/rest/.test(r.url()) && /promo/.test(r.url())) bad.push(r.url().split('/rest/v1/')[1].slice(0, 80)); });
  for (const r of ['/', '/catalog', '/item/1', '/account', '/u/techmarket']) await go(p, r, 400);
  ok(bad.length === 0, 'сайт не обращается к таблицам и функциям продвижения', bad.slice(0, 3));
  await c.close();

  console.log(`\nитого: PASS=${pass}, FAIL=${fail}; ошибки страницы: ${errs.length ? JSON.stringify(errs.slice(0, 5)) : 'нет'}`);
  await b.close();
  process.exit(fail || errs.length ? 1 : 0);
})();
