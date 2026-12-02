// Версия 16: характеристики раскрываются на месте, отзыв без входа, реквизиты продавца, каталог только по кнопке,
// город из списка, вход по SMS только с молдавским номером, номер объявления без пропусков.
// Нужен запущенный tests/serve.js. usage: node v16.js [адрес сайта]
const { chromium } = require('playwright');
const { install, fakeSession } = require('./mock');
const BASE = (process.argv[2] || 'http://127.0.0.1:8765').replace(/\/$/, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 400)); } };

(async () => {
  const b = await chromium.launch();
  const errs = [];
  async function open({ auth = false, mock = {}, width = 1280 } = {}) {
    const c = await b.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', isMobile: width < 500, hasTouch: width < 500 });
    if (auth) {
      await c.addInitScript((ss) => { try { localStorage.setItem('sb-kwgtwhonqvnhnhqgpdem-auth-token', JSON.stringify(ss)); } catch (e) {} }, fakeSession);
      await c.route(/supabase\.co\/auth\/v1\/user/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fakeSession.user) }));
    }
    const p = await c.newPage(); await install(p, mock);
    p.on('pageerror', (e) => errs.push(e.message));
    return [c, p];
  }
  const go = async (p, r, wait = 900) => { await p.goto(BASE + '/#' + r, { waitUntil: 'networkidle' }); await sleep(wait); };

  // ---- 1. «Все характеристики» раскрываются на месте ----
  let [c, p] = await open({ width: 390 });
  await go(p, '/item/1');
  const before = await p.evaluate(() => ({ y: scrollY, rows: document.querySelectorAll('.info-block .specs > div').length, sections: Array.from(document.querySelectorAll('.item-details h2')).map((x) => x.textContent) }));
  const more = p.locator('.info-block button.link');
  ok(await more.count() === 1 && /Все характеристики/.test(await more.textContent()) && await more.getAttribute('aria-expanded') === 'false', 'на странице товара есть свёрнутый список характеристик', before);
  await more.scrollIntoViewIfNeeded(); await sleep(200);
  const y0 = await p.evaluate(() => scrollY);
  await more.click(); await sleep(400);
  const after = await p.evaluate(() => ({ y: scrollY, rows: document.querySelectorAll('.info-block .specs > div').length }));
  ok(after.rows > before.rows && Math.abs(after.y - y0) < 4 && await more.getAttribute('aria-expanded') === 'true' && /Свернуть/.test(await more.textContent()),
    'нажатие раскрывает все характеристики на месте, страница не уезжает', { before: before.rows, after, y0 });
  await more.click(); await sleep(300);
  ok(await p.$$eval('.info-block .specs > div', (x) => x.length) === before.rows && /Все характеристики/.test(await more.textContent()), 'повторное нажатие сворачивает список');
  ok(!before.sections.includes('Характеристики'), 'отдельного блока «Характеристики» внизу больше нет (он не дублируется)', before.sections);
  await c.close();

  // ---- 2. Номер объявления без пропусков ----
  [c, p] = await open({ mock: { removed: [1, 2] } });
  await go(p, '/item/3');
  let nums = await p.evaluate(() => ({ meta: document.querySelector('.item-meta').textContent, url: location.hash }));
  await p.click('.info-block button.link'); await sleep(300);
  const specNo = await p.$$eval('.info-block .specs > div', (rows) => (rows.find((r) => /Номер объявления/.test(r.textContent)) || {}).textContent);
  ok(/№ 1(?!\d)/.test(nums.meta) && /№ 1$/.test(specNo || '') && nums.url === '#/item/3', 'первое из оставшихся объявлений показывает №1, адрес страницы прежний', { nums, specNo });
  await c.close();
  [c, p] = await open({ mock: { db: 13 } });
  await go(p, '/item/3');
  nums = await p.evaluate(() => document.querySelector('.item-meta').textContent);
  ok(/№ 3(?!\d)/.test(nums), 'на базе без обновления №16 номер берётся из адреса, как раньше', nums);
  await c.close();

  // ---- 3. Отзыв без входа со страницы товара ----
  [c, p] = await open();
  await go(p, '/item/1');
  const revBtn = p.locator('.item-reviews > .btn');
  ok(await revBtn.count() === 1 && /Оставить отзыв/.test(await revBtn.textContent()), 'под отзывами о продавце есть кнопка «Оставить отзыв»');
  await revBtn.click(); await sleep(400);
  ok(p.url().endsWith('#/item/1') && await p.$('.modal input[aria-label="Ваше имя"]') !== null && await p.$('.modal input[name="role"]') === null, 'гостю открывается форма с именем, входить не нужно', p.url());
  await p.click('.modal button[type=submit]'); await sleep(300);
  ok(/Поставьте оценку/.test(await p.textContent('#toasts')), 'без оценки отзыв не отправляется');
  await p.click('.modal .star-input button:nth-child(4)');
  await p.click('.modal button[type=submit]'); await sleep(300);
  ok(p.__store.log.filter((x) => x.review).length === 0 && /как вас зовут/.test(await p.textContent('#toasts')), 'без имени отзыв не отправляется');
  await p.fill('.modal input[aria-label="Ваше имя"]', '  Мария  ');
  await p.fill('.modal textarea', 'Наушники как в описании, спасибо!');
  await p.click('.modal button[type=submit]'); await sleep(800);
  const sent = p.__store.log.filter((x) => x.review);
  ok(sent.length === 1 && sent[0].review.guest_name === 'Мария' && sent[0].review.role === 'seller' && sent[0].review.rating === 4 && sent[0].review.target_id === 'u-shop-a' && !('author_id' in sent[0].review),
    'отзыв гостя уходит с именем, оценкой и без автора', sent[0]);
  const shown = await p.textContent('.item-reviews .reviews');
  ok(/Мария/.test(shown) && /без регистрации/.test(shown) && /Наушники как в описании/.test(shown), 'новый отзыв сразу виден на странице с пометкой «без регистрации»', shown.slice(0, 200));
  await c.close();

  // ---- 4. Отзыв без входа со страницы продавца; имя запоминается ----
  [c, p] = await open();
  await p.addInitScript(() => { try { if (localStorage.getItem('guestName') === null) localStorage.setItem('guestName', '"Олег"'); } catch (e) {} });
  await go(p, '/u/techmarket');
  await p.click('.ptab:has-text("Отзывы")'); await sleep(300);
  await p.click('.rev-toolbar .btn'); await sleep(400);
  ok(p.url().endsWith('#/u/techmarket') && await p.inputValue('.modal input[aria-label="Ваше имя"]') === 'Олег', 'на странице продавца гость тоже пишет отзыв без входа, имя подставлено', p.url());
  await c.close();

  // ---- 5. База без обновления №16: отзыв по-прежнему только после входа ----
  [c, p] = await open({ mock: { db: 13 } });
  await go(p, '/u/techmarket');
  await p.click('.ptab:has-text("Отзывы")'); await sleep(300);
  await p.click('.rev-toolbar .btn'); await sleep(600);
  ok(/#\/login\?next=/.test(p.url()), 'старая база: гостя отправляет на вход', p.url());
  await c.close();

  // ---- 6. Вошедший пользователь пишет от своего имени ----
  [c, p] = await open({ auth: true });
  await go(p, '/u/sweetbakery');
  await p.click('.ptab:has-text("Отзывы")'); await sleep(300);
  await p.click('.rev-toolbar .btn'); await sleep(400);
  ok(await p.$('.modal input[aria-label="Ваше имя"]') === null && await p.$('.modal input[name="role"]') !== null, 'вошедшему пользователю имя не нужно, форма прежняя');
  await p.click('.modal .star-input button:nth-child(5)');
  await p.click('.modal button[type=submit]'); await sleep(700);
  const own = p.__store.log.filter((x) => x.review);
  ok(own.length === 1 && !('guest_name' in own[0].review) && own[0].review.target_id === 'u-shop-b', 'его отзыв уходит без имени гостя', own[0]);
  await c.close();

  // ---- 7. Реквизиты продавца ----
  [c, p] = await open();
  await go(p, '/item/1');
  ok(/Реквизиты для оплаты/.test(await p.textContent('.seller-card')) && /Карта MAIB 4356/.test(await p.textContent('.seller-card .pay-text')), 'на странице товара в блоке продавца видны его реквизиты');
  await go(p, '/item/4');
  ok(await p.$('.seller-card .pay-box') === null, 'у продавца без реквизитов блока нет');
  await go(p, '/u/techmarket');
  ok(/Карта MAIB 4356/.test(await p.textContent('.profile-pay')), 'реквизиты видны на странице продавца');
  await p.evaluate(() => localStorage.setItem('cart', '[1]'));
  await p.reload({ waitUntil: 'networkidle' }); await go(p, '/cart');
  await p.click('button:has-text("Оформить у продавца")'); await sleep(700);
  ok(/Карта MAIB 4356/.test(await p.textContent('.cart-contact')), 'при оформлении заказа в корзине показаны реквизиты продавца', (await p.textContent('.cart-contact')).slice(0, 200));
  await c.close();
  [c, p] = await open({ auth: true });
  await go(p, '/account?tab=profile');
  const payVal = await p.inputValue('textarea[name="payment_info"]').catch(() => null);
  ok(payVal !== null && /Карта MAIB 4356/.test(payVal), 'в профиле продавца есть поле «Реквизиты для оплаты» с его данными', payVal);
  let saved = null;
  p.on('request', (r) => { if (r.method() === 'PATCH' && /rest\/v1\/profiles/.test(r.url())) { try { saved = r.postDataJSON(); } catch (e) {} } });
  await p.fill('textarea[name="payment_info"]', 'IBAN MD00 0000, ООО «ТехноМаркет». Рассрочка до 6 месяцев.');
  await p.click('.profile-form button[type=submit]'); await sleep(700);
  ok(saved && saved.payment_info === 'IBAN MD00 0000, ООО «ТехноМаркет». Рассрочка до 6 месяцев.', 'реквизиты сохраняются вместе с профилем', saved);
  await c.close();
  [c, p] = await open({ auth: true, mock: { db: 13 } });
  await go(p, '/account?tab=profile');
  ok(await p.$('textarea[name="payment_info"]') === null, 'старая база: поля реквизитов нет, профиль работает как раньше');
  await c.close();

  // ---- 8. Каталог открывается только кнопкой «Каталог» ----
  [c, p] = await open();
  await go(p, '/');
  const drawerOpen = () => p.evaluate(() => document.querySelector('#catDrawer').classList.contains('open'));
  await p.click('.hero-actions .btn-primary'); await sleep(700);
  ok(p.url().endsWith('#/catalog') && !(await drawerOpen()), 'кнопка на главной ведёт на страницу товаров, панель каталога не выезжает', p.url());
  await go(p, '/');
  await p.click('.hero-cats-head .hi-more'); await sleep(700);
  ok(p.url().endsWith('#/categories') && !(await drawerOpen()), '«Все разделы» ведёт на страницу категорий, панель не выезжает', p.url());
  await p.click('#catBtn'); await sleep(500);
  ok(await drawerOpen(), 'панель каталога открывается кнопкой «Каталог» в шапке');
  await c.close();

  // ---- 9. Город выбирается из списка ----
  [c, p] = await open({ auth: true });
  await go(p, '/new');
  const cityInfo = await p.evaluate(() => { const s = document.querySelector('select[name="city"]'); return s ? { n: s.options.length, has: Array.from(s.options).some((o) => o.value === 'Бельцы'), other: Array.from(s.options).some((o) => o.value === '__other'), free: !!document.querySelector('input[list="cityList"]') } : null; });
  ok(cityInfo && cityInfo.n > 20 && cityInfo.has && cityInfo.other && !cityInfo.free, 'в объявлении город выбирается из выпадающего списка', cityInfo);
  await p.selectOption('select[name="city"]', '__other'); await sleep(200);
  ok(await p.isVisible('.city-pick input'), '«Другой населённый пункт» открывает поле для своего названия');
  await go(p, '/account?tab=profile');
  ok(await p.$('.profile-form select[name="city"]') !== null, 'в профиле город тоже списком');
  await go(p, '/catalog');
  ok(await p.$('.filters-panel select[name="city"], form select[name="city"]') !== null && await p.$('input[name="city"]') === null, 'в фильтрах каталога город списком');
  await c.close();

  // ---- 10. Вход по SMS только с молдавским номером ----
  [c, p] = await open();
  let otp = null;
  await p.route(/supabase\.co\/auth\/v1\/settings/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ external: { email: true, phone: true, google: false }, disable_signup: false }) }));
  await p.route(/supabase\.co\/auth\/v1\/otp/, (r) => { otp = r.request().postDataJSON(); r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); });
  await go(p, '/login', 1200);
  const phoneTab = p.locator('button:has-text("Телефон")').first();
  if (await phoneTab.count()) await phoneTab.click().catch(() => {});
  await sleep(300);
  ok(/Только номера Молдовы/.test(await p.textContent('#view')), 'на странице входа сказано, что подходят только номера Молдовы');
  for (const bad of ['+7 999 123 45 67', '+40 721 234 567', '+380 50 123 4567', '12345']) {
    await p.fill('input[type=tel]', bad);
    await p.click('.auth-form:not([hidden]) button[type=submit]'); await sleep(300);
    ok(otp === null && /молдавский номер/.test(await p.textContent('#view')), `номер ${bad} не принимается`, otp);
  }
  await p.fill('input[type=tel]', '069 123 456');
  await p.click('.auth-form:not([hidden]) button[type=submit]'); await sleep(600);
  ok(otp && otp.phone === '+37369123456', 'молдавский номер 069 123 456 принимается и уходит как +37369123456', otp);
  await c.close();

  console.log(`\nитого: PASS=${pass}, FAIL=${fail}; ошибки страницы: ${errs.length ? JSON.stringify(errs.slice(0, 5)) : 'нет'}`);
  await b.close();
  process.exit(fail || errs.length ? 1 : 0);
})();
