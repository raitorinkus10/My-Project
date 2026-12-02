require('fs').mkdirSync('shots', { recursive: true });
// Сквозная проверка продвижения, фото и определения версии базы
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
  async function open({ db13 = true, auth = false, mock = {}, width = 1440 } = {}) {
    const c = await b.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    await c.addInitScript((flag) => { try { if (flag !== null && localStorage.getItem('db13') === null) localStorage.setItem('db13', JSON.stringify(flag)); } catch (e) {} }, db13);
    if (auth) {
      await c.addInitScript((ss) => { try { localStorage.setItem('sb-kwgtwhonqvnhnhqgpdem-auth-token', JSON.stringify(ss)); } catch (e) {} }, fakeSession);
      await c.route(/supabase\.co\/auth\/v1\/user/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fakeSession.user) }));
    }
    const p = await c.newPage(); await install(p, mock);
    p.on('pageerror', (e) => errs.push(e.message));
    return [c, p];
  }
  const go = async (p, r, wait = 900) => { await p.goto(URL0 + r, { waitUntil: 'networkidle' }); await sleep(wait); };
  const ids = (p, sel) => p.$$eval(sel, (els) => els.map((e) => (e.getAttribute('href') || '').replace('#/item/', '')));

  // ---- 1. Гость, новая база ----
  let [c, p] = await open();
  await go(p, '/');
  ok(await p.$('.promo-rail') !== null, 'на главной есть лента «Топ-объявления»');
  const railIds = await ids(p, '.promo-rail .card');
  ok(railIds.length === 2 && railIds.includes('3') && railIds.includes('7'), 'в ленте только действующие продвижения (№3 и №7, без истёкшего №5)', railIds);
  ok(await p.$$eval('.promo-rail .card .flag.promo', (x) => x.length) === 2, 'на карточках отметка «Топ»');
  ok(await p.$eval('[data-promo-link]', (e) => !e.hidden && /20 \$/.test(e.textContent)), 'в подвале ссылка «Продвижение: 20 $ в месяц»');
  await go(p, '/catalog');
  let grid = await ids(p, '.grid .card:not(.skeleton)');
  ok(['3', '7'].includes(grid[0]) && ['3', '7'].includes(grid[1]), 'в каталоге продвигаемые стоят первыми', grid.slice(0, 4));
  ok(new Set(grid).size === grid.length, 'в каталоге нет повторов', grid);
  ok(grid.length === 12, 'на первой странице 12 карточек', grid.length);
  const more = await p.$('.more-wrap:not([hidden]) .btn'); if (more) { await more.click(); await sleep(900); }
  grid = await ids(p, '.grid .card:not(.skeleton)');
  ok(grid.length === 14 && new Set(grid).size === 14, 'после «Показать ещё» все 14 товаров без повторов', grid.length);
  await go(p, '/catalog?sort=cheap');
  grid = await ids(p, '.grid .card:not(.skeleton)');
  const prices = await p.$$eval('.grid .card:not(.skeleton) .card-price', (els) => els.map((e) => Number(e.textContent.replace(/[^\d]/g, ''))));
  ok(prices.slice(0, 6).every((v, i, a) => !i || a[i - 1] <= v), 'при сортировке по цене порядок честный, без поднятия', prices.slice(0, 6));
  await go(p, '/catalog?cat=electronics');
  grid = await ids(p, '.grid .card:not(.skeleton)');
  const flagged = await p.$$eval('.grid .card:not(.skeleton)', (els) => els.map((e) => !!e.querySelector('.flag.promo')));
  ok(flagged.indexOf(false) === -1 || flagged.slice(flagged.indexOf(false)).every((x) => !x), 'в категории продвигаемые идут подряд сверху', flagged);
  await go(p, '/promo');
  ok(/20 \$/.test(await p.textContent('.promo-ticket')), 'страница «Продвижение» показывает цену');
  await p.screenshot({ path: 'shots/p-promo.png' });
  await c.close();

  // ---- 2. Старая база (обновление не применено) ----
  [c, p] = await open({ db13: false, auth: true, mock: { oldDb: true } });
  await go(p, '/');
  ok(await p.$('.promo-rail') === null && await p.$$eval('.flag.promo', (x) => x.length) === 0, 'старая база: ленты и отметок «Топ» нет');
  ok(await p.$eval('[data-promo-link]', (e) => e.hidden), 'старая база: ссылка на продвижение скрыта');
  ok(await p.$$eval('#view .card:not(.skeleton)', (x) => x.length) > 5, 'старая база: объявления грузятся');
  await go(p, '/new');
  ok(/0 \/ 8/.test(await p.textContent('.ph-add')), 'старая база: лимит фото 8');
  await go(p, '/account');
  ok(await p.$('.my-actions .btn-soft') === null, 'старая база: кнопки «Продвинуть» нет');
  await c.close();

  // ---- 3. В браузере запомнено «новая база», а база старая: сайт сам откатывается ----
  [c, p] = await open({ db13: true, mock: { oldDb: true } });
  await go(p, '/', 2200);
  ok(await p.evaluate(() => localStorage.getItem('db13')) === 'false', 'откат: признак сброшен');
  ok(await p.$$eval('#view .card:not(.skeleton)', (x) => x.length) > 5, 'откат: после перезагрузки объявления видны');
  await c.close();

  // ---- 4. Первое открытие после обновления базы: сайт сам включает новое ----
  [c, p] = await open({ db13: false });
  await go(p, '/', 2200);
  ok(await p.evaluate(() => localStorage.getItem('db13')) === 'true' && await p.$('.promo-rail') !== null, 'включение: после автоперезагрузки лента «Топ» появилась');
  await c.close();

  // ---- 5. Продавец ----
  [c, p] = await open({ auth: true });
  await go(p, '/account');
  ok(await p.$$eval('.my-row .my-actions .btn-soft', (x) => x.length) === 5, 'у каждого объявления есть «Продвинуть»');
  const chips = await p.$$eval('.my-row', (rows) => rows.map((r) => { const ch = r.querySelector('.promo-chip'); return [r.querySelector('.my-title').getAttribute('href').replace('#/item/', ''), ch && !ch.hidden ? ch.textContent : '']; }));
  ok(chips.some(([id, t]) => id === '2' && /Заявка/.test(t)), 'у объявления с заявкой виден статус «Заявка на продвижение»', chips);
  ok(chips.some(([id, t]) => id === '3' && /Топ до/.test(t)), 'у продвигаемого виден срок «Топ до …»', chips);
  await p.click('.my-row:has(a[href="#/item/1"]) .my-actions .btn-soft'); await sleep(700);
  ok(/20 \$/.test(await p.textContent('.promo-modal')) && await p.$('.promo-state .btn-primary') !== null, 'окно продвижения: цена и кнопка заявки');
  await p.screenshot({ path: 'shots/p-modal.png' });
  await p.click('.promo-state .btn-primary'); await sleep(700);
  ok(/Заявка отправлена/.test(await p.textContent('.promo-state')), 'заявка отправлена, статус в окне');
  ok(await p.$eval('.my-row:has(a[href="#/item/1"]) .promo-chip', (e) => !e.hidden && /Заявка/.test(e.textContent)), 'статус сразу появился в строке объявления');
  await p.click('.promo-state .btn-ghost'); await sleep(700);
  ok(await p.$eval('.my-row:has(a[href="#/item/1"]) .promo-chip', (e) => e.hidden), 'заявку можно отозвать, статус пропал');
  await p.keyboard.press('Escape');
  ok(await p.$('.acc-nav a[href="#/admin"]') === null, 'обычный продавец не видит «Управление площадкой»');
  await go(p, '/admin');
  ok(/Нет доступа/.test(await p.textContent('#view')), 'страница управления закрыта для обычного продавца');
  await go(p, '/item/1');
  ok(await p.$('.owner-actions .btn-soft') !== null, 'на странице своего товара есть «Продвинуть»');
  await c.close();

  // ---- 6. Администратор ----
  [c, p] = await open({ auth: true, mock: { admin: true } });
  await go(p, '/account');
  ok(await p.$('.acc-nav a[href="#/admin"]') !== null, 'администратор видит «Управление площадкой»');
  await go(p, '/admin');
  ok(await p.$$eval('.admin .panel:nth-child(1) .admin-row', (x) => x.length) === 1, 'видна одна заявка');
  const topBefore = await p.$$eval('.admin .panel:nth-child(2) .admin-row', (x) => x.length);
  await p.screenshot({ path: 'shots/p-admin.png' });
  await p.click('.admin .panel:nth-child(1) .admin-row .btn-primary'); await sleep(900);
  ok(await p.$$eval('.admin .panel:nth-child(1) .admin-row', (x) => x.length) === 0, 'после «Оплачено» заявка ушла из списка');
  ok(await p.$$eval('.admin .panel:nth-child(2) .admin-row', (x) => x.length) === topBefore + 1, 'объявление появилось в «Сейчас в топе»');
  await p.fill('.admin-grant input[placeholder="№ объявления"]', '1');
  await p.click('.admin-grant .btn'); await sleep(900);
  ok(await p.$$eval('.admin .panel:nth-child(2) .admin-row', (x) => x.length) === topBefore + 2, 'ручное включение по номеру работает');
  await c.close();

  // ---- 7. Фото: 10 штук, два размера ----
  [c, p] = await open({ auth: true });
  await go(p, '/new');
  ok(/0 \/ 10/.test(await p.textContent('.ph-add')), 'новая база: лимит фото 10');
  const files = Array.from({ length: 11 }, (_, i) => ({ name: `f${i}.png`, mimeType: 'image/png', buffer: png(900 + i, 1200) }));
  await p.setInputFiles('input[type=file]', files); await sleep(900);
  ok(await p.$$eval('.ph-item', (x) => x.length) === 10, 'из 11 выбранных фото принято 10', await p.$$eval('.ph-item', (x) => x.length));
  await p.click('.cat-opt input[value="electronics"]', { force: true });
  await p.fill('input[name=title]', 'Тестовый товар с фото');
  await p.fill('input[name=price]', '100');
  await p.fill('input[name=contact]', '+373 69 000 000');
  let payload = null;
  p.on('request', (r) => { if (r.method() === 'POST' && /rest\/v1\/listings/.test(r.url())) { try { payload = r.postDataJSON(); } catch (e) {} } });
  await p.click('.submit-bar .btn-primary, .submit-bar button[type=submit]');
  await p.waitForFunction(() => /#\/item\//.test(location.hash), null, { timeout: 60000 }).catch(() => {}); await sleep(500);
  const log = p.__promo.log.filter((x) => x.upload);
  const thumbs = log.filter((x) => /-r2t\./.test(x.upload)), fulls = log.filter((x) => /-r2\./.test(x.upload));
  ok(thumbs.length === 10 && fulls.length === 10, 'загружено 10 полных фото и 10 уменьшенных копий', [thumbs.length, fulls.length, await p.textContent('.form-error').catch(() => '')]);
  ok(thumbs.every((t, i) => t.bytes < fulls[i].bytes), 'уменьшенные копии легче полных', [thumbs[0] && thumbs[0].bytes, fulls[0] && fulls[0].bytes]);
  ok(payload && Array.isArray(payload.photos) && payload.photos.length === 10 && payload.photos.every((x) => /-r2\.(webp|jpg)$/.test(x)), 'в объявление записаны 10 путей к полным фото', payload && payload.photos && payload.photos.slice(0, 2));
  ok(payload && !('promoted_until' in payload), 'продавец не отправляет срок продвижения');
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
  await p.click('.cat-opt input[value="electronics"]', { force: true });
  await p.fill('input[name=title]', 'Товар при строгом хранилище');
  await p.fill('input[name=price]', '100');
  await p.fill('input[name=contact]', '+373 69 000 000');
  let payload2 = null;
  p.on('request', (r) => { if (r.method() === 'POST' && /rest\/v1\/listings/.test(r.url())) { try { payload2 = r.postDataJSON(); } catch (e) {} } });
  await p.click('.submit-bar .btn-primary, .submit-bar button[type=submit]');
  await p.waitForFunction(() => /#\/item\//.test(location.hash), null, { timeout: 60000 }).catch(() => {}); await sleep(400);
  ok(payload2 && payload2.photos.length === 2 && payload2.photos.every((x) => !/-r2/.test(x)), 'строгое хранилище: объявление опубликовано, фото загружены по-старому', payload2 && payload2.photos);
  await c.close();

  console.log(`\nитого: PASS=${pass}, FAIL=${fail}; ошибки страницы: ${errs.length ? JSON.stringify(errs.slice(0, 5)) : 'нет'}`);
  await b.close();
})();
