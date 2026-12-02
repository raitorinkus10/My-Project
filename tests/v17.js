// Версия 17: варианты товара в одной карточке и выбор количества; корзина по строкам «товар + вариант + количество».
// Нужен запущенный tests/serve.js. usage: node v17.js [адрес сайта]
const { chromium } = require('playwright');
const zlib = require('zlib');
const { install, fakeSession } = require('./mock');
const BASE = (process.argv[2] || 'http://127.0.0.1:8765').replace(/\/$/, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 500)); } };
const num = (s) => Number(String(s).replace(/[^\d]/g, ''));

(async () => {
  const b = await chromium.launch();
  const errs = [];
  async function open({ auth = false, mock = {}, width = 1280, cart } = {}) {
    const c = await b.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', isMobile: width < 500, hasTouch: width < 500 });
    if (cart !== undefined) await c.addInitScript((v) => { try { if (localStorage.getItem('cart') === null) localStorage.setItem('cart', v); } catch (e) {} }, JSON.stringify(cart));
    if (auth) {
      await c.addInitScript((ss) => { try { localStorage.setItem('sb-kwgtwhonqvnhnhqgpdem-auth-token', JSON.stringify(ss)); } catch (e) {} }, fakeSession);
      await c.route(/supabase\.co\/auth\/v1\/user/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fakeSession.user) }));
    }
    const p = await c.newPage(); await install(p, mock);
    p.on('pageerror', (e) => errs.push(e.message));
    return [c, p];
  }
  const go = async (p, r, wait = 900) => { await p.goto(BASE + '/#' + r, { waitUntil: 'networkidle' }); await sleep(wait); };
  const cartLs = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('cart') || '[]'));

  // ---- 1. Страница товара с вариантами ----
  let [c, p] = await open();
  await go(p, '/item/3');
  const chips = await p.$$eval('.var-chip', (x) => x.map((e) => [e.querySelector('span').textContent, e.getAttribute('aria-checked'), (e.querySelector('small') || {}).textContent || '']));
  ok(chips.length === 4 && chips[0][1] === 'true' && chips[1][2].replace(/\s/g, '') === '16999MDL' && chips[0][2].replace(/\s/g, '') === '14999MDL', 'варианты показаны в одной карточке, первый выбран, цена подписана у каждого (без своей цены — цена объявления)', chips);
  ok(num(await p.textContent('.item-price')) === 14999 && /128 ГБ, синий/.test(await p.textContent('.var-label')), 'у первого варианта основная цена');
  await p.click('.var-chip:nth-child(2)'); await sleep(200);
  ok(num(await p.textContent('.item-price')) === 16999 && await p.getAttribute('.var-chip:nth-child(2)', 'aria-checked') === 'true' && await p.getAttribute('.var-chip:nth-child(1)', 'aria-checked') === 'false',
    'выбор варианта меняет цену и отметку', await p.textContent('.item-price'));
  await p.click('.buy-panel .qty-b[aria-label="Больше"]'); await p.click('.buy-panel .qty-b[aria-label="Больше"]'); await sleep(150);
  ok(await p.textContent('.buy-panel .qty-n') === '3' && !(await p.isDisabled('.buy-panel .qty-b[aria-label="Меньше"]')), 'количество увеличивается кнопкой «+»');
  await p.click('.buy-panel .cart-btn'); await sleep(300);
  let ls = await cartLs(p);
  ok(ls.length === 1 && ls[0].id === 3 && ls[0].v === '256 ГБ, синий' && ls[0].q === 3, 'в корзину уходит товар с выбранным вариантом и количеством', ls);
  ok(/В корзине/.test(await p.textContent('.buy-panel .cart-btn')), 'кнопка показывает «В корзине» для выбранного варианта');
  await p.click('.var-chip:nth-child(4)'); await sleep(200);
  ok(/В корзину/.test(await p.textContent('.buy-panel .cart-btn')) && num(await p.textContent('.item-price')) === 19999, 'у другого варианта кнопка снова «В корзину»');
  await p.click('.buy-panel .cart-btn'); await sleep(300);
  ls = await cartLs(p);
  ok(ls.length === 2 && ls[1].v === '512 ГБ, чёрный' && ls[1].q === 3, 'второй вариант того же товара — отдельная строка корзины', ls);
  await c.close();

  // ---- 2. На телефоне цена в нижней панели тоже меняется ----
  [c, p] = await open({ width: 390 });
  await go(p, '/item/3');
  await p.tap('.var-chip:nth-child(3)'); await sleep(200);
  ok(num(await p.textContent('.buy-bar .bar-price')) === 16999, 'телефон: цена в нижней панели соответствует выбранному варианту', await p.textContent('.buy-bar'));
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), 'телефон: варианты не раздвигают страницу');
  await c.close();

  // ---- 3. Корзина: строки, количество, сумма, текст заказа ----
  [c, p] = await open({ cart: [{ id: 3, v: '256 ГБ, синий', q: 3 }, { id: 3, v: '512 ГБ, чёрный', q: 1 }, { id: 1, v: '', q: 2 }] });
  await go(p, '/cart');
  const rows = await p.$$eval('.cart-row', (x) => x.map((r) => ({ title: r.querySelector('.cart-title').textContent, v: (r.querySelector('.cart-var') || {}).textContent || '', q: r.querySelector('.qty-n').textContent, price: r.querySelector('.card-price').textContent })));
  ok(rows.length === 3 && rows[0].v === '256 ГБ, синий' && rows[0].q === '3' && num(rows[0].price) === 16999 && rows[1].v === '512 ГБ, чёрный' && num(rows[1].price) === 19999 && rows[2].v === '' && rows[2].q === '2',
    'в корзине три строки: два варианта одного товара со своими ценами и товар без вариантов', rows);
  const total = () => p.textContent('.sum-total').then(num);
  ok(await total() === 16999 * 3 + 19999 + 12999 * 2, 'итог считает количество и цену варианта', await p.textContent('.sum-total'));
  ok(/6 товаров/.test(await p.textContent('.page-count')), 'счётчик корзины считает штуки', await p.textContent('.page-count'));
  await p.click('.cart-row:nth-child(1) .qty-b[aria-label="Меньше"]'); await sleep(200);
  ls = await cartLs(p);
  ok(await total() === 16999 * 2 + 19999 + 12999 * 2 && ls[0].q === 2, 'изменение количества в корзине пересчитывает итог и запоминается', [await p.textContent('.sum-total'), ls[0]]);
  await p.click('button:has-text("Оформить у продавца")'); await sleep(700);
  const text = await p.$eval('textarea.order-text', (t) => t.value).catch(() => '');
  ok(/\(256 ГБ, синий\) × 2 шт\./.test(text) && /\(512 ГБ, чёрный\) —/.test(text) && /оригинал × 2 шт\./.test(text) && /за штуку/.test(text),
    'в тексте заказа продавцу указаны вариант и количество', text.slice(0, 400));
  await p.click('.cart-row:nth-child(2) .icon-btn[aria-label="Убрать из корзины"]'); await sleep(300);
  ls = await cartLs(p);
  ok(ls.length === 2 && ls.every((l) => l.v !== '512 ГБ, чёрный') && await p.$$eval('.cart-row', (x) => x.length) === 2, 'удаляется только одна строка, второй вариант остаётся', ls);
  await c.close();

  // ---- 4. Старый формат корзины и исчезнувший вариант ----
  [c, p] = await open({ cart: [1, 2] });
  await go(p, '/cart');
  ok(await p.$$eval('.cart-row', (x) => x.length) === 2 && await total() === 12999 + 7999, 'старая корзина (просто номера объявлений) читается как раньше, по одной штуке');
  await c.close();
  [c, p] = await open({ cart: [{ id: 3, v: 'Красный, 1 ТБ', q: 1 }] });
  await go(p, '/cart');
  ok(/больше не продаётся/.test(await p.textContent('.cart-var')) && await total() === 14999, 'если продавец убрал вариант, корзина об этом говорит и берёт основную цену', await p.textContent('.cart-row'));
  await c.close();

  // ---- 5. Каталог: «от …» и кнопка «Выбрать» ----
  [c, p] = await open();
  await go(p, '/catalog?cat=electronics');
  const card3 = p.locator('.grid .card[href="#/item/3"]');
  ok(/от/.test(await card3.locator('.card-price').textContent()) && num(await card3.locator('.card-price').textContent()) === 14999, 'на карточке товара с разными ценами вариантов написано «от 14 999»', await card3.locator('.card-price').textContent());
  ok(/Выбрать/.test(await card3.locator('.card-cart').textContent()), 'у товара с вариантами кнопка на карточке — «Выбрать»');
  await card3.locator('.card-cart').click(); await sleep(700);
  ok(p.url().endsWith('#/item/3') && (await cartLs(p)).length === 0, '«Выбрать» открывает страницу товара и ничего не кладёт в корзину вслепую', p.url());
  await go(p, '/catalog?cat=electronics');
  await p.locator('.grid .card[href="#/item/1"] .card-cart').click(); await sleep(300);
  ls = await cartLs(p);
  ok(ls.length === 1 && ls[0].id === 1 && ls[0].v === '' && ls[0].q === 1, 'товар без вариантов кладётся в корзину прямо с карточки', ls);
  await go(p, '/item/1');
  ok(await p.$('.var-box') === null && await p.$('.buy-panel .qty') !== null, 'у товара без вариантов выбора вариантов нет, количество есть');
  await c.close();

  // ---- 6. Продавец: варианты в форме объявления ----
  [c, p] = await open({ auth: true });
  await go(p, '/new');
  ok(/Варианты товара/.test(await p.textContent('.new-form')), 'в форме объявления есть «Варианты товара»');
  for (const [n, pr] of [['12/512 Black', '14999'], ['12/256 White', ''], ['12/512 black', '']]) {
    await p.click('.var-edit > .btn'); await sleep(100);
    await p.fill('.var-row:last-child .var-name', n);
    if (pr) await p.fill('.var-row:last-child .var-price', pr);
  }
  await p.click('.cat-opt input[value="electronics"]', { force: true });
  await p.fill('input[name=title]', 'Смартфон с вариантами памяти');
  await p.fill('input[name=price]', '13999');
  await p.fill('input[name=contact]', '+373 69 000 000');
  let payload = null;
  p.on('request', (r) => { if (r.method() === 'POST' && /rest\/v1\/listings/.test(r.url())) { try { payload = r.postDataJSON(); } catch (e) {} } });
  await p.click('.submit-bar button[type=submit]'); await sleep(600);
  ok(payload === null && /указан дважды/.test(await p.textContent('.submit-bar')), 'одинаковые варианты (без учёта регистра) не принимаются', await p.textContent('.submit-bar'));
  await p.click('.var-row:last-child .icon-btn'); await sleep(100);
  await p.click('.submit-bar button[type=submit]');
  await p.waitForFunction(() => /#\/item\//.test(location.hash), null, { timeout: 30000 }).catch(() => {}); await sleep(300);
  ok(payload && JSON.stringify(payload.variants) === JSON.stringify([{ n: '12/512 Black', p: 14999 }, { n: '12/256 White' }]), 'объявление сохраняется с вариантами: названием и ценой, если она указана', payload && payload.variants);
  await go(p, '/edit/3');
  const editVars = await p.$$eval('.var-row', (x) => x.map((r) => [r.querySelector('.var-name').value, r.querySelector('.var-price').value]));
  ok(editVars.length === 4 && editVars[1][0] === '256 ГБ, синий' && editVars[1][1] === '16999' && editVars[0][1] === '', 'при редактировании варианты уже подставлены', editVars);
  await go(p, '/item/3');
  ok(await p.$$eval('.var-chip', (x) => x.length) === 4 && await p.$('.buy-panel .cart-btn') === null, 'продавец видит варианты своего товара, но купить у себя не может');
  await c.close();

  // ---- 7. База без обновления №17: всё как раньше ----
  [c, p] = await open({ auth: true, mock: { db: 16 } });
  const asked = [];
  p.on('request', (r) => { if (/rest\/v1\/listings/.test(r.url()) && /variants/.test(decodeURIComponent(r.url()))) asked.push(r.url().slice(-80)); });
  await go(p, '/item/3');
  ok(await p.$('.var-box') === null && num(await p.textContent('.item-price')) === 14999, 'старая база: выбора вариантов нет, цена основная');
  await go(p, '/new');
  ok(!/Варианты товара/.test(await p.textContent('.new-form')), 'старая база: в форме объявления вариантов нет');
  ok(asked.length === 0, 'старая база: сайт не запрашивает колонку вариантов', asked.slice(0, 2));
  await c.close();

  console.log(`\nитого: PASS=${pass}, FAIL=${fail}; ошибки страницы: ${errs.length ? JSON.stringify(errs.slice(0, 5)) : 'нет'}`);
  await b.close();
  process.exit(fail || errs.length ? 1 : 0);
})();
