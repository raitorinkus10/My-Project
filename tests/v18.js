// Версия 18: заказы — оформление с адресом, раздел «Заказы» в кабинете, сохранённый адрес покупателя.
// Нужен запущенный tests/serve.js. usage: node v18.js [адрес сайта]
const { chromium } = require('playwright');
const { install, fakeSession, freshSession } = require('./mock');
const BASE = (process.argv[2] || 'http://127.0.0.1:8765').replace(/\/$/, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 500)); } };
const num = (s) => Number(String(s).replace(/[^\d]/g, ''));

(async () => {
  const b = await chromium.launch();
  const errs = [];
  // auth: false — гость, 'shop' — магазин (продавец), 'fresh' — частное лицо без объявлений
  async function open({ auth = false, mock = {}, width = 1280, cart, ls = {} } = {}) {
    const c = await b.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', isMobile: width < 500, hasTouch: width < 500 });
    const init = Object.assign({}, ls);
    if (cart !== undefined) init.cart = JSON.stringify(cart);
    await c.addInitScript((kv) => { try { for (const k in kv) if (localStorage.getItem(k) === null) localStorage.setItem(k, kv[k]); } catch (e) {} }, init);
    const sess = auth === 'fresh' ? freshSession : auth ? fakeSession : null;
    if (sess) {
      await c.addInitScript((ss) => { try { localStorage.setItem('sb-kwgtwhonqvnhnhqgpdem-auth-token', JSON.stringify(ss)); } catch (e) {} }, sess);
      await c.route(/supabase\.co\/auth\/v1\/user/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(sess.user) }));
    }
    const p = await c.newPage(); await install(p, Object.assign({ userId: sess ? sess.user.id : undefined }, mock));
    p.on('pageerror', (e) => errs.push(e.message));
    return [c, p];
  }
  const go = async (p, r, wait = 900) => { await p.goto(BASE + '/#' + r, { waitUntil: 'networkidle' }); await sleep(wait); };
  const cartLs = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('cart') || '[]'));
  const logOf = (p, key) => p.__store.log.filter((x) => x[key]).map((x) => x[key]);
  const toastText = (p) => p.$$eval('.toast', (x) => x.map((e) => e.textContent).join(' | ')).catch(() => '');
  const CART = [{ id: 3, v: '256 ГБ, синий', q: 2 }, { id: 1, v: '', q: 1 }, { id: 6, v: '', q: 1 }];

  // ---- 1. Гость: корзина → оформление ----
  let [c, p] = await open({ cart: CART });
  await go(p, '/cart');
  const foot = await p.$$eval('.cart-group', (g) => g.map((x) => Array.from(x.querySelectorAll('.cart-foot-btns .btn')).map((e) => e.textContent.trim() + (e.getAttribute('href') ? '→' + e.getAttribute('href') : ''))));
  ok(foot.length === 2 && foot[0].includes('Оформить заказ→#/checkout/u-shop-a') && foot[0].includes('Написать продавцу') && foot[1].includes('Оформить заказ→#/checkout/u-shop-b'),
    'в корзине у каждого продавца кнопка «Оформить заказ», сообщение продавцу осталось запасным', foot);
  await p.click('.cart-group:first-child a:has-text("Оформить заказ")'); await sleep(900);
  ok(/#\/checkout\/u-shop-a$/.test(p.url()) && /Оформление заказа/.test(await p.textContent('h1')), 'кнопка открывает страницу оформления заказа');
  const sumRows = await p.$$eval('.cart-summary .ord-item', (x) => x.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
  ok(sumRows.length === 2 && /256 ГБ, синий · 2 шт\./.test(sumRows[0]) && /16 999/.test(sumRows[0]) && !sumRows.join().includes('Медовик'),
    'в сводке только товары этого продавца: вариант, количество и цена варианта', sumRows);
  ok(num(await p.textContent('.cart-summary .sum-total')) === 16999 * 2 + 12999, 'итог считает количество', await p.textContent('.cart-summary .sum-total'));
  ok(/Войдите/.test(await p.textContent('.checkout-form')) && /без входа/.test(await p.textContent('.checkout-form')), 'гостю сказано: можно без входа, со входом удобнее');

  // Проверка полей
  await p.click('.checkout-form button[type=submit]'); await sleep(300);
  ok(/Укажите имя/.test(await toastText(p)) && logOf(p, 'place_order').length === 0, 'без имени заказ не отправляется');
  await p.fill('.checkout-form input[name=name]', 'Ион Чебан');
  await p.fill('.checkout-form input[name=phone]', '+7 900 123-45-67');
  await p.click('.checkout-form button[type=submit]'); await sleep(300);
  ok(/Молдовы/.test(await toastText(p)) && logOf(p, 'place_order').length === 0, 'телефон принимается только молдавский');
  await p.fill('.checkout-form input[name=phone]', '069 111 222');
  await p.click('.checkout-form button[type=submit]'); await sleep(300);
  ok(/Выберите город/.test(await toastText(p)) && logOf(p, 'place_order').length === 0, 'при доставке город обязателен');
  await p.selectOption('.checkout-form select[name=city]', 'Кишинёв');
  await p.click('.checkout-form button[type=submit]'); await sleep(300);
  ok(/адрес доставки/.test(await toastText(p)) && logOf(p, 'place_order').length === 0, 'при доставке адрес обязателен');
  // Самовывоз прячет адрес
  await p.click('.checkout-form .seg label:has-text("Самовывоз")'); await sleep(150);
  ok(await p.isHidden('.checkout-form textarea[name=address]'), 'при самовывозе поля адреса скрыты');
  await p.click('.checkout-form .seg label:has-text("Доставка")'); await sleep(150);
  await p.fill('.checkout-form textarea[name=address]', 'ул. Штефана чел Маре, 12, кв. 5');
  await p.fill('.checkout-form textarea[name=comment]', 'Позвоните после 18:00');
  await p.click('.checkout-form button[type=submit]'); await sleep(900);
  const sent = logOf(p, 'place_order')[0] || {};
  ok(sent.p_seller === 'u-shop-a' && sent.p_phone === '+37369111222' && sent.p_name === 'Ион Чебан' && sent.p_delivery === 'delivery' && sent.p_city === 'Кишинёв' &&
    /Штефана/.test(sent.p_address) && sent.p_comment === 'Позвоните после 18:00', 'заказ отправлен с именем, телефоном, городом, адресом и комментарием', sent);
  ok(JSON.stringify(sent.p_items) === JSON.stringify([{ id: 3, v: '256 ГБ, синий', q: 2 }, { id: 1, v: '', q: 1 }]) && !JSON.stringify(sent.p_items).includes('16999'),
    'в заказ уходят только номер объявления, вариант и количество (цену ставит база)', sent.p_items);
  const done = await p.textContent('.order-done');
  ok(/Заказ № 600 отправлен/.test(done) && /ТехноМаркет/.test(done) && /\+373 69 111 222/.test(done) && /Карта MAIB 4356/.test(done), 'после отправки: номер заказа, продавец, телефон покупателя и реквизиты продавца', done.slice(0, 300));
  let cl = await cartLs(p);
  ok(cl.length === 1 && cl[0].id === 6, 'оформленные товары убраны из корзины, товар другого продавца остался', cl);
  ok(await p.$('.order-done a[href="#/cart"]') !== null && await p.$('.order-done a[href="#/account?tab=orders&sub=out"]') === null, 'гостю предложено вернуться в корзину; ссылки на кабинет нет');
  const saved = await p.evaluate(() => JSON.parse(localStorage.getItem('buyer') || 'null'));
  ok(saved && saved.phone === '+37369111222' && saved.city === 'Кишинёв' && /Штефана/.test(saved.address), 'данные гостя запомнены на устройстве', saved);
  // Второй заказ: поля заполнены сами
  await go(p, '/checkout/u-shop-b');
  const pre = await p.evaluate(() => ({ name: document.querySelector('.checkout-form input[name=name]').value, phone: document.querySelector('.checkout-form input[name=phone]').value,
    city: document.querySelector('.checkout-form select[name=city]').value, addr: document.querySelector('.checkout-form textarea[name=address]').value }));
  ok(pre.name === 'Ион Чебан' && pre.phone === '+373 69 111 222' && pre.city === 'Кишинёв' && /Штефана/.test(pre.addr), 'при следующем заказе поля уже заполнены', pre);
  await c.close();

  // ---- 2. Ошибка базы, изменившиеся варианты, чужой продавец ----
  [c, p] = await open({ cart: [{ id: 1, v: '', q: 1 }], mock: { orderError: 'Этому продавцу сейчас приходит слишком много заказов. Попробуйте через час или войдите в аккаунт.' }, ls: { buyer: JSON.stringify({ name: 'Ион', phone: '+37369111222', delivery: 'pickup' }) } });
  await go(p, '/checkout/u-shop-a');
  ok(await p.isHidden('.checkout-form textarea[name=address]'), 'запомнен и способ получения (самовывоз)');
  await p.click('.checkout-form button[type=submit]'); await sleep(700);
  ok(/слишком много заказов/.test(await toastText(p)) && await p.$('.order-done') === null && (await cartLs(p)).length === 1 && !(await p.isDisabled('.checkout-form button[type=submit]')),
    'отказ базы показан покупателю, корзина цела, можно попробовать ещё раз', await toastText(p));
  await c.close();
  [c, p] = await open({ cart: [{ id: 3, v: 'Золотой', q: 1 }] });
  await go(p, '/checkout/u-shop-a');
  ok(/Выберите вариант заново/.test(await p.textContent('#view')) && await p.$('.checkout-form') === null, 'если продавец изменил варианты, вместо формы — просьба выбрать вариант заново');
  await go(p, '/checkout/u-shop-b');
  ok(/в корзине ничего нет/.test(await p.textContent('#view')), 'оформление у продавца, чьих товаров в корзине нет, не открывается');
  await c.close();

  // ---- 3. Вошедший покупатель: адрес из кабинета, заказ в «Моих покупках» ----
  [c, p] = await open({ auth: 'fresh', cart: [{ id: 1, v: '', q: 3 }], mock: { orders: true, buyer: { full_name: 'Анна', phone: '+37378000111', city: 'Бельцы', address: 'ул. Мира, 5' } } });
  await go(p, '/checkout/u-shop-a');
  const pre2 = await p.evaluate(() => ({ name: document.querySelector('.checkout-form input[name=name]').value, phone: document.querySelector('.checkout-form input[name=phone]').value,
    city: document.querySelector('.checkout-form select[name=city]').value, addr: document.querySelector('.checkout-form textarea[name=address]').value }));
  ok(pre2.name === 'Анна' && pre2.phone === '+373 78 000 111' && pre2.city === 'Бельцы' && pre2.addr === 'ул. Мира, 5', 'вошедшему покупателю адрес и телефон подставлены из кабинета', pre2);
  ok(!/Войдите/.test(await p.textContent('.checkout-form')), 'вошедшему не предлагают войти');
  await p.fill('.checkout-form textarea[name=address]', 'ул. Мира, 7');
  await p.click('.checkout-form button[type=submit]'); await sleep(900);
  const bi = logOf(p, 'buyer_info')[0] || {};
  ok(bi.user_id === 'u-fresh' && bi.address === 'ул. Мира, 7' && bi.phone === '+37378000111' && await p.evaluate(() => localStorage.getItem('buyer')) === null,
    'новый адрес сохранён в кабинете (в базе), а не в браузере', bi);
  ok(await p.$('.order-done a[href="#/account?tab=orders&sub=out"]') !== null, 'после заказа — ссылка «Мои заказы»');
  await p.click('.order-done a[href="#/account?tab=orders&sub=out"]'); await sleep(1100);
  let cards = await p.$$eval('.ord-card', (x) => x.map((e) => [e.dataset.order, e.dataset.status, e.textContent.replace(/\s+/g, ' ')]));
  ok(cards.length === 2 && cards[0][0] === '604' && cards[1][0] === '503' && /Продавец\s*ТехноМаркет/.test(cards[0][2]) && /3 шт\./.test(cards[0][2]) && !/Покупатель/.test(cards[0][2]),
    'в «Моих покупках» — новый заказ и прежний, виден продавец', cards.map((x) => x.slice(0, 2)));
  ok(/Карта MAIB 4356/.test(cards[0][2]), 'в текущем заказе покупателю показаны реквизиты продавца');
  ok(await p.$('[data-order-count]:not([hidden]), [data-acc-count]:not([hidden])') === null, 'у покупателя без входящих заказов значка нет');
  // Отмена нового заказа
  await p.click('.ord-card[data-order="503"] button:has-text("Отменить заказ")'); await sleep(300);
  ok(/Отменить заказ № 503/.test(await p.textContent('.modal')), 'отмена заказа — через подтверждение');
  await p.click('.modal .btn-danger'); await sleep(700);
  ok(logOf(p, 'set_order_status').some((x) => x.p_id === 503 && x.p_status === 'cancelled') && await p.$('.ord-card[data-order="503"]') === null, 'отменённый заказ уходит из текущих');
  await p.click('.ord-filters .seg label:has-text("Завершённые")'); await sleep(300);
  const closed = await p.$$eval('.ord-card', (x) => x.map((e) => [e.dataset.order, e.querySelector('.ord-st').textContent, e.textContent.replace(/\s+/g, ' ')]));
  ok(closed.length === 1 && closed[0][0] === '503' && closed[0][1] === 'Отменён' && /отменил покупатель/.test(closed[0][2]), 'он виден в завершённых: «Отменён», отменил покупатель', closed.map((x) => x.slice(0, 2)));
  await c.close();

  // ---- 4. Продавец: входящие заказы ----
  [c, p] = await open({ auth: 'shop', mock: { orders: true } });
  await go(p, '/');
  const badge = await p.$$eval('[data-order-count]:not([hidden]), [data-acc-count]:not([hidden])', (x) => x.map((e) => e.textContent));
  ok(badge.length >= 1 && badge.every((t) => t === '2'), 'у продавца на значке «Кабинет» — число новых заказов', badge);
  await go(p, '/account?tab=orders', 1100);
  ok(/Заказы/.test(await p.textContent('.acc-title h1')) && (await p.textContent('.acc-tab.on')).replace(/\s+/g, '') === 'Заказы2', 'в кабинете появилась вкладка «Заказы» со счётчиком', await p.textContent('.acc-tab.on'));
  cards = await p.$$eval('.ord-card', (x) => x.map((e) => [e.dataset.order, e.dataset.status, e.textContent.replace(/\s+/g, ' ')]));
  ok(cards.length === 3 && cards.map((x) => x[0]).join() === '501,502,503', 'продавец видит текущие заказы на свои товары', cards.map((x) => x.slice(0, 2)));
  ok(/Покупатель\s*Ион Чебан/.test(cards[0][2]) && /\+373 69 111 222/.test(cards[0][2]) && /Доставка: Кишинёв, ул\. Штефана чел Маре, 12, кв\. 5/.test(cards[0][2]) && /Позвоните после 18:00/.test(cards[0][2]),
    'в заказе — имя, телефон, адрес и комментарий покупателя', cards[0][2].slice(0, 400));
  ok(/256 ГБ, синий · 2 шт\./.test(cards[0][2]) && num((cards[0][2].match(/Итого\s*([\d\s]+)MDL/) || [])[1]) === 16999 * 2 + 12999, 'состав заказа: вариант, количество, итог', cards[0][2].slice(0, 300));
  ok(await p.$eval('.ord-card[data-order="501"] .ord-who a[href^="tel:"]', (a) => a.getAttribute('href')) === 'tel:+37369111222', 'телефон покупателя — ссылка для звонка');
  ok(/Самовывоз/.test(cards[1][2]) && await p.$('.ord-card[data-order="502"] .pay-box') === null, 'самовывоз подписан; продавцу свои реквизиты в заказе не показываются');
  // Ведём заказ по шагам
  await p.click('.ord-card[data-order="501"] button:has-text("Принять заказ")'); await sleep(600);
  ok(await p.$eval('.ord-card[data-order="501"] .ord-st', (e) => e.textContent) === 'Принят' && (await p.$$eval('[data-order-count]:not([hidden]), [data-acc-count]:not([hidden])', (x) => x.map((e) => e.textContent))).every((t) => t === '1'),
    'заказ принят, счётчик новых уменьшился');
  const acts = await p.$$eval('.ord-card[data-order="501"] .ord-acts .btn', (x) => x.map((e) => e.textContent.trim()));
  ok(acts.join() === 'Отправлен,Выполнен,Отменить', 'у принятого заказа кнопки следующих шагов', acts);
  await p.click('.ord-card[data-order="501"] button:has-text("Отправлен")'); await sleep(600);
  await p.click('.ord-card[data-order="501"] button:has-text("Выполнен")'); await sleep(600);
  ok(await p.$('.ord-card[data-order="501"]') === null && logOf(p, 'set_order_status').map((x) => x.p_status).join() === 'accepted,sent,done', 'отправлен → выполнен: заказ ушёл в завершённые');
  await p.click('.ord-card[data-order="503"] button:has-text("Отклонить")'); await sleep(300);
  await p.click('.modal .btn-danger'); await sleep(700);
  await p.click('.ord-filters .seg label:has-text("Завершённые")'); await sleep(300);
  const fin = await p.$$eval('.ord-card', (x) => x.map((e) => [e.dataset.order, e.querySelector('.ord-st').textContent, e.querySelectorAll('.ord-acts .btn').length, /отменил продавец/.test(e.textContent)]));
  ok(fin.length === 3 && fin.find((x) => x[0] === '501')[1] === 'Выполнен' && fin.find((x) => x[0] === '503')[3] && fin.every((x) => x[2] === 0), 'в завершённых: выполненный, отклонённый и старый заказ, кнопок у них нет', fin);
  ok(await p.$('[data-order-count]:not([hidden]), [data-acc-count]:not([hidden])') === null, 'новых заказов не осталось — значок исчез');
  // Мои покупки у продавца пусты
  await p.click('.ord-filters .seg label:has-text("Мои покупки")'); await sleep(300);
  await p.click('.ord-filters .seg label:has-text("Текущие")'); await sleep(300);
  ok(/пока ничего не заказывали/.test(await p.textContent('.ord-list')), 'пустые «Мои покупки» объяснены');
  // Свои товары в корзине оформить нельзя
  await p.evaluate(() => localStorage.setItem('cart', JSON.stringify([{ id: 1, v: '', q: 1 }])));
  await p.reload({ waitUntil: 'networkidle' }); await go(p, '/cart');
  ok(await p.$('.cart-foot-btns a[href^="#/checkout"]') === null, 'у своих объявлений кнопки «Оформить заказ» нет');
  await go(p, '/checkout/u-shop-a');
  ok(/у самого себя нельзя/.test(await p.textContent('#view')), 'оформить заказ у самого себя нельзя');
  await c.close();

  // ---- 5. Адрес в кабинете ----
  [c, p] = await open({ auth: 'fresh' });
  await go(p, '/account?tab=profile', 1100);
  ok(/Адрес для заказов/.test(await p.textContent('.acc-content')) && /видите только вы/.test(await p.textContent('.buyer-form')), 'в кабинете есть «Адрес для заказов» с пояснением, что его видит только владелец');
  await p.fill('.buyer-form input[type=tel]', '12345');
  await p.click('.buyer-form button[type=submit]'); await sleep(300);
  ok(/Молдовы/.test(await toastText(p)) && logOf(p, 'buyer_info').length === 0, 'в адресе телефон тоже только молдавский');
  await p.fill('.buyer-form input[autocomplete=name]', 'Анна');
  await p.fill('.buyer-form input[type=tel]', '078 000 111');
  await p.selectOption('.buyer-form select', 'Бельцы');
  await p.fill('.buyer-form textarea', 'ул. Мира, 5');
  await p.click('.buyer-form button[type=submit]'); await sleep(600);
  const bi2 = logOf(p, 'buyer_info')[0] || {};
  ok(bi2.user_id === 'u-fresh' && bi2.full_name === 'Анна' && bi2.phone === '+37378000111' && bi2.city === 'Бельцы' && bi2.address === 'ул. Мира, 5', 'адрес сохраняется в кабинете', bi2);
  await p.reload({ waitUntil: 'networkidle' }); await sleep(1100);
  ok(await p.$eval('.buyer-form textarea', (t) => t.value) === 'ул. Мира, 5' && await p.$eval('.buyer-form select', (t) => t.value) === 'Бельцы', 'и показывается при следующем открытии');
  await c.close();

  // ---- 6. Телефон 375 px, тёмная тема: ничего не вылезает ----
  for (const theme of ['light', 'dark']) {
    [c, p] = await open({ auth: 'shop', width: 375, mock: { orders: true }, ls: { theme } });
    await go(p, '/account?tab=orders', 1100);
    const over = await p.evaluate(() => ({ page: document.documentElement.scrollWidth - innerWidth,
      cut: Array.from(document.querySelectorAll('.ord-card .btn, .ord-st, .ord-who dd, .ord-item-price')).filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.slice(0, 30)) }));
    ok(over.page <= 0 && over.cut.length === 0, 'телефон 375 px, тема ' + theme + ': заказы без горизонтальной прокрутки и обрезанных надписей', over);
    await c.close();
  }
  [c, p] = await open({ width: 375, cart: CART });
  await go(p, '/checkout/u-shop-a');
  const over2 = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(over2 <= 0, 'телефон 375 px: оформление заказа без горизонтальной прокрутки', over2);
  await c.close();

  // ---- 7. База без обновления №18: всё по-старому ----
  [c, p] = await open({ auth: 'shop', mock: { db: 17 }, cart: [{ id: 6, v: '', q: 1 }] });
  const asked = [];
  p.on('request', (r) => { if (/rest\/v1\/(orders|buyer_info|rpc\/place_order)/.test(r.url())) asked.push(r.url().slice(-60)); });
  await go(p, '/cart');
  ok(await p.$('a[href^="#/checkout"]') === null && await p.$('button:has-text("Оформить у продавца")') !== null, 'старая база: в корзине прежняя кнопка «Оформить у продавца»');
  await go(p, '/account', 1100);
  ok(!/Заказы/.test(await p.textContent('.acc-nav')), 'старая база: вкладки «Заказы» в кабинете нет');
  await go(p, '/account?tab=profile', 1100);
  ok(!/Адрес для заказов/.test(await p.textContent('.acc-content')), 'старая база: блока «Адрес для заказов» нет');
  await go(p, '/checkout/u-shop-b');
  ok(/пока недоступно/.test(await p.textContent('#view')), 'старая база: страница оформления объясняет, что делать');
  ok(asked.length === 0, 'старая база: сайт не обращается к заказам', asked.slice(0, 3));
  await c.close();

  console.log(`\nитого: PASS=${pass}, FAIL=${fail}; ошибки страницы: ${errs.length ? JSON.stringify(errs.slice(0, 5)) : 'нет'}`);
  await b.close();
  process.exit(fail || errs.length ? 1 : 0);
})();
