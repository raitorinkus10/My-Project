// Версия 20: одобрение продавцов. Заявка вместо формы объявления, плашка в кабинете, вкладка «Продавцы» у администратора.
// Нужен запущенный tests/serve.js. usage: node v20.js [адрес сайта]
const { chromium } = require('playwright');
const { install, fakeSession, freshSession } = require('./mock');
const BASE = (process.argv[2] || 'http://127.0.0.1:8765').replace(/\/$/, '');
const SHOTS = process.env.SHOTS || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 600)); } };

(async () => {
  const b = await chromium.launch();
  const errs = [];
  // auth: false — гость, 'shop' — магазин с объявлениями, 'fresh' — частное лицо без объявлений
  // mock.seller — кем база считает вошедшего: none (заявки нет), pending, rejected, open (нет администраторов); по умолчанию одобрен
  async function open({ auth = false, mock = {}, width = 1280, ls = {}, theme, prep } = {}) {
    const c = await b.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', isMobile: width < 500, hasTouch: width < 500 });
    await c.addInitScript((kv) => { try { for (const k in kv) if (localStorage.getItem(k) === null) localStorage.setItem(k, kv[k]); } catch (e) {} }, ls);
    if (theme) await c.addInitScript((t) => { try { localStorage.setItem('theme', t); } catch (e) {} }, theme);
    const sess = auth === 'fresh' ? freshSession : auth ? fakeSession : null;
    if (sess) {
      await c.addInitScript((ss) => { try { localStorage.setItem('sb-kwgtwhonqvnhnhqgpdem-auth-token', JSON.stringify(ss)); } catch (e) {} }, sess);
      await c.route(/supabase\.co\/auth\/v1\/user/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(sess.user) }));
    }
    const p = await c.newPage(); await install(p, Object.assign({ userId: sess ? sess.user.id : undefined }, mock));
    if (prep) prep(p.__store);
    p.on('pageerror', (e) => errs.push(e.message));
    return [c, p];
  }
  const go = async (p, r, wait = 900) => { await p.goto(BASE + '/#' + r, { waitUntil: 'networkidle' }); await sleep(wait); };
  const logOf = (p, key) => p.__store.log.filter((x) => x[key]).map((x) => x[key]);
  const toastText = (p) => p.$$eval('.toast', (x) => x.map((e) => e.textContent).join(' | ')).catch(() => '');
  const texts = (p, sel) => p.$$eval(sel, (x) => x.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
  const noScroll = (p) => p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: SHOTS + '/' + name + '.png', fullPage: true }); };
  const seen = (p) => p.evaluate(() => { try { return JSON.parse(localStorage.getItem('sellerSeen')); } catch (e) { return null; } });

  // ---- 1. Новый человек хочет продавать: вместо формы объявления — заявка ----
  let [c, p] = await open({ auth: 'fresh', mock: { seller: 'none' } });
  await go(p, '/new');
  ok(/Заявка продавца/.test(await p.textContent('h1')) && await p.$('.sell-gate') !== null && await p.$('.form-layout') === null, 'вместо формы объявления открылась заявка продавца');
  ok(/Сначала — заявка продавца/.test(await p.textContent('.sell-head')) && /Покупать можно и без заявки/.test(await p.textContent('.sell-head')), 'объяснено, зачем заявка и что покупать можно без неё');
  await p.click('.sell-form button[type=submit]'); await sleep(300);
  ok(logOf(p, 'seller_apply').length === 0 && /подробнее/.test(await toastText(p)), 'пустая заявка не отправляется', await toastText(p));
  await p.fill('.sell-form textarea', '  Продаю мёд со своей пасеки в Оргееве, около 40 банок в сезон.  ');
  await p.fill('.sell-form input[type=tel]', '12345');
  await p.click('.sell-form button[type=submit]'); await sleep(300);
  ok(logOf(p, 'seller_apply').length === 0 && /телефон Молдовы/.test(await toastText(p)), 'с неверным телефоном заявка не отправляется');
  await p.fill('.sell-form input[type=tel]', '060 123 456');
  await shot(p, 'v20-gate-form');
  await p.click('.sell-form button[type=submit]'); await sleep(900);
  let sent = logOf(p, 'seller_apply');
  ok(sent.length === 1 && sent[0].p_about === 'Продаю мёд со своей пасеки в Оргееве, около 40 банок в сезон.' && sent[0].p_phone === '+37360123456', 'заявка ушла в базу: текст без лишних пробелов, телефон в виде +373…', sent);
  ok(/Заявка на рассмотрении/.test(await p.textContent('.sell-head')) && /Заявка отправлена/.test(await toastText(p)), 'после отправки — «Заявка на рассмотрении»');
  let sentBox = await p.textContent('.sell-sent');
  ok(/\+373 60 123 456/.test(sentBox) && /Продаю мёд со своей пасеки/.test(sentBox), 'человек видит, что отправил: телефон и текст', sentBox);
  ok(await seen(p) === 'u-fresh:pending', 'статус запомнен в браузере — чтобы потом сообщить о решении', await seen(p));
  await shot(p, 'v20-gate-pending');
  // Изменить заявку
  await p.click('.sell-acts button:has-text("Изменить заявку")'); await sleep(200);
  ok(await p.inputValue('.sell-form textarea') === 'Продаю мёд со своей пасеки в Оргееве, около 40 банок в сезон.' && await p.inputValue('.sell-form input[type=tel]') === '+373 60 123 456', 'при изменении заявки поля заполнены прежними данными');
  await p.click('.sell-form button:has-text("Отмена")'); await sleep(200);
  ok(await p.$('.sell-form') === null && await p.$('.sell-sent') !== null, '«Отмена» возвращает к отправленной заявке');
  await p.click('.sell-acts button:has-text("Изменить заявку")'); await sleep(200);
  await p.fill('.sell-form textarea', 'Продаю мёд и воск со своей пасеки в Оргееве.');
  await p.click('.sell-form button[type=submit]'); await sleep(900);
  sent = logOf(p, 'seller_apply');
  ok(sent.length === 2 && sent[1].p_about === 'Продаю мёд и воск со своей пасеки в Оргееве.' && /мёд и воск/.test(await p.textContent('.sell-sent')), 'исправленная заявка отправлена и показана');
  ok(logOf(p, 'listing_write').length === 0, 'объявление в базу не писалось');
  // Кабинет: плашка о заявке
  await go(p, '/account');
  let banner = await p.$('[data-seller-banner="pending"]');
  ok(banner !== null && /на рассмотрении/.test(await banner.textContent()) && await banner.getAttribute('href') === '#/new', 'в кабинете плашка «Заявка на рассмотрении» со ссылкой на заявку');
  await c.close();

  // ---- 2. Кабинет без заявки, телефон ----
  [c, p] = await open({ auth: 'fresh', mock: { seller: 'none' }, width: 360 });
  await go(p, '/account');
  banner = await p.$('[data-seller-banner="none"]');
  ok(banner !== null && /подайте заявку/.test(await banner.textContent()), 'в кабинете новичка плашка «Чтобы продавать, подайте заявку»');
  ok(await noScroll(p), 'телефон 360: кабинет с плашкой без горизонтальной прокрутки');
  await shot(p, 'v20-account-banner-360');
  await banner.click(); await sleep(900);
  ok(/Заявка продавца/.test(await p.textContent('h1')) && await p.$('.sell-form') !== null, 'плашка ведёт на заявку');
  ok(await noScroll(p), 'телефон 360: заявка без горизонтальной прокрутки');
  const fit = await p.$$eval('.sell-gate .btn', (x) => x.every((e) => e.scrollWidth <= e.clientWidth + 1));
  ok(fit, 'телефон 360: надписи на кнопках заявки помещаются');
  await shot(p, 'v20-gate-360');
  await c.close();

  // ---- 3. База отклонила заявку (например, слишком много попыток) ----
  [c, p] = await open({ auth: 'fresh', mock: { seller: 'none', sellerError: 'Заявку отклоняли несколько раз. Напишите в поддержку — разберёмся вместе.' } });
  await go(p, '/new');
  await p.fill('.sell-form textarea', 'Продаю мёд со своей пасеки в Оргееве.');
  await p.fill('.sell-form input[type=tel]', '+373 60 123 456');
  await p.click('.sell-form button[type=submit]'); await sleep(700);
  ok(/Напишите в поддержку/.test(await toastText(p)) && await p.$('.sell-form') !== null && !(await p.$eval('.sell-form button[type=submit]', (e) => e.disabled)), 'ответ базы показан человеку, форму можно отправить снова', await toastText(p));
  await c.close();

  // ---- 4. Заявка уже ждёт решения ----
  [c, p] = await open({ auth: 'fresh', mock: { seller: 'pending' } });
  await go(p, '/new');
  ok(/Заявка на рассмотрении/.test(await p.textContent('.sell-head')) && /\+373 60 123 456/.test(await p.textContent('.sell-sent')) && await p.$('.form-layout') === null, 'пока заявка ждёт, формы объявления нет');
  ok(await p.$('.sell-acts a[href="#/support"]') !== null, 'рядом — ссылка на поддержку');
  ok(await toastText(p) === '', 'лишних уведомлений нет');
  await c.close();
  // Пока человек ждал на странице, администратор одобрил: страница сама показывает форму (сайт перепроверяет раз в две минуты)
  [c, p] = await open({ auth: 'fresh', mock: { seller: 'pending' } });
  await p.clock.install();
  await go(p, '/new');
  ok(await p.$('.sell-gate') !== null, 'человек ждёт на странице заявки');
  p.__store.sellers['u-fresh'].status = 'approved';
  await p.clock.fastForward(121000); await sleep(1200);
  ok(await p.$('.form-layout') !== null && await p.$('.sell-gate') === null && /Новое объявление/.test(await p.textContent('h1')), 'заявку одобрили — форма объявления открылась сама, без перезагрузки');
  ok(await seen(p) === 'u-fresh:approved', 'статус обновлён');
  await c.close();

  // ---- 5. Администрация одобрила — человек узнаёт об этом ----
  [c, p] = await open({ auth: 'fresh', ls: { sellerSeen: JSON.stringify('u-fresh:pending') } });
  await go(p, '/');
  let t = await toastText(p);
  ok(/Заявку одобрили/.test(t) && await p.$('.toast a[href="#/new"]') !== null, 'уведомление «Заявку одобрили» со ссылкой на новое объявление', t);
  ok(await seen(p) === 'u-fresh:approved', 'новый статус запомнен');
  await go(p, '/new');
  ok(/Новое объявление/.test(await p.textContent('h1')) && await p.$('.form-layout') !== null && await p.$('.sell-gate') === null, 'одобренному открыта форма объявления');
  await go(p, '/account');
  ok(await p.$('[data-seller-banner]') === null, 'плашки о заявке в кабинете больше нет');
  await p.reload({ waitUntil: 'networkidle' }); await sleep(900);
  ok(!/Заявку одобрили/.test(await toastText(p)), 'второй раз об одобрении не сообщаем');
  await c.close();

  // ---- 6. Отказ: причина и повторная заявка ----
  [c, p] = await open({ auth: 'fresh', mock: { seller: 'rejected' }, ls: { sellerSeen: JSON.stringify('u-fresh:pending') } });
  await go(p, '/');
  t = await toastText(p);
  ok(/Заявку продавца отклонили/.test(t) && await p.$('.toast a[href="#/new"]') !== null, 'уведомление об отказе со ссылкой «Подробнее»', t);
  await go(p, '/new');
  ok(/Заявку отклонили/.test(await p.textContent('.sell-head')) && /Причина: Напишите, что именно вы продаёте и в каком городе\./.test(await p.textContent('.sell-note')), 'человек видит отказ и причину', await p.textContent('.sell-gate'));
  ok(await p.inputValue('.sell-form textarea') === 'Продаю разное.' && /Отправить снова/.test(await p.textContent('.sell-form button[type=submit]')), 'форма заполнена прежней заявкой, кнопка «Отправить снова»');
  await shot(p, 'v20-gate-rejected');
  await p.fill('.sell-form textarea', 'Продаю домашние заготовки и мёд, город Оргеев.');
  await p.click('.sell-form button[type=submit]'); await sleep(900);
  ok(logOf(p, 'seller_apply').length === 1 && /Заявка на рассмотрении/.test(await p.textContent('.sell-head')), 'повторная заявка отправлена');
  await go(p, '/account');
  ok(await p.$('[data-seller-banner="pending"]') !== null, 'в кабинете теперь «на рассмотрении»');
  await c.close();
  [c, p] = await open({ auth: 'fresh', mock: { seller: 'rejected' }, width: 390 });
  await go(p, '/account');
  banner = await p.$('[data-seller-banner="rejected"]');
  ok(banner !== null && /Причина: Напишите/.test(await banner.textContent()) && await noScroll(p), 'телефон 390: плашка об отказе с причиной, без горизонтальной прокрутки');
  await c.close();

  // ---- 7. Разрешение отозвали у действующего продавца ----
  [c, p] = await open({ auth: 'shop', mock: { seller: 'rejected' }, ls: { sellerSeen: JSON.stringify('u-shop-a:approved') } });
  await go(p, '/');
  ok(/отозвала разрешение продавать/.test(await toastText(p)), 'продавцу сообщили, что разрешение отозвано', await toastText(p));
  await go(p, '/edit/1');
  ok(await p.$('.sell-gate') !== null && await p.$('.form-layout') === null && /Заявку отклонили/.test(await p.textContent('.sell-head')), 'редактирование объявления закрыто: показана заявка с причиной');
  await go(p, '/account');
  ok((await p.$$('.my-row')).length > 0 && await p.$('[data-seller-banner="rejected"]') !== null, 'свои объявления в кабинете видны (их можно удалить), сверху плашка об отказе');
  await c.close();

  // ---- 8. На сайте ещё нет администраторов: одобрение не требуется ----
  [c, p] = await open({ auth: 'fresh', mock: { seller: 'open' } });
  await go(p, '/new');
  ok(await p.$('.form-layout') !== null && await p.$('.sell-gate') === null, 'пока администраторов нет, объявления размещают все');
  await go(p, '/account');
  ok(await p.$('[data-seller-banner]') === null, 'плашки о заявке нет');
  await c.close();

  // ---- 9. Одобренный магазин работает как раньше ----
  [c, p] = await open({ auth: 'shop' });
  await go(p, '/new');
  ok(await p.$('.form-layout') !== null && /Размещение бесплатное/.test(await p.textContent('.page-head')), 'одобренный продавец видит обычную форму объявления');
  await go(p, '/edit/1');
  ok(await p.$('.form-layout') !== null, 'и редактирует свои объявления');
  ok(logOf(p, 'seller_apply').length === 0 && await toastText(p) === '', 'заявок и уведомлений нет');
  await c.close();

  // ---- 10. Гость ----
  [c, p] = await open();
  await go(p, '/new');
  ok(/Войдите, чтобы подать объявление/.test(await p.textContent('#view')) && await p.$('.sell-gate') === null, 'гостю сначала предлагают войти');
  ok(p.__store.log.every((x) => !x.seller_apply), 'гость заявку не отправляет');
  await go(p, '/rules');
  ok(/подайте заявку — продавцов проверяет администрация/.test(await p.textContent('.rules')), 'в правилах сказано про проверку продавцов');
  await c.close();

  // ---- 11. База без обновления №20: всё как в версии 19 ----
  let calls = [];
  [c, p] = await open({ auth: 'fresh', mock: { db: 19, seller: 'none' } });
  p.on('request', (r) => { if (/rpc\/seller_/.test(r.url())) calls.push(r.url()); });
  await go(p, '/new');
  ok(await p.$('.form-layout') !== null && await p.$('.sell-gate') === null, 'без обновления №20 форма объявления открыта, как раньше');
  await go(p, '/account');
  ok(await p.$('[data-seller-banner]') === null && calls.length === 0, 'плашки нет, к функциям заявок сайт не обращается', calls);
  await go(p, '/rules');
  ok(/а подавать — после входа в аккаунт/.test(await p.textContent('.rules')), 'правила — в прежней редакции');
  await c.close();
  [c, p] = await open({ auth: 'fresh', mock: { db: 19, admin: true } });
  await go(p, '/admin');
  ok(!(await texts(p, '.acc-nav .acc-tab')).some((x) => /Продавцы/.test(x)), 'без обновления №20 у администратора нет вкладки «Продавцы»');
  await go(p, '/admin?tab=sellers');
  ok(/Жалобы/.test(await p.textContent('.acc-title h1')), 'адрес вкладки открывает «Жалобы»');
  await c.close();

  // ---- 12. Администратор: заявки ----
  [c, p] = await open({ auth: 'fresh', mock: { admin: true, sellers: true } });
  await go(p, '/account');
  const withSellers = Number(await p.textContent('[data-admin-count]'));
  await c.close();
  [c, p] = await open({ auth: 'fresh', mock: { admin: true } });
  await go(p, '/account');
  const without = Number(await p.textContent('[data-admin-count]'));
  ok(withSellers === without + 1, 'значок «Администрация» учитывает заявку, которая ждёт решения', [withSellers, without]);
  await go(p, '/new');
  ok(await p.$('.form-layout') !== null, 'сам администратор продаёт без заявки');
  await c.close();

  [c, p] = await open({ auth: 'fresh', mock: { admin: true, sellers: true, adminLog: true } });
  await go(p, '/admin');
  let tabs = await texts(p, '.acc-nav .acc-tab');
  ok(tabs.some((x) => /^Продавцы\s*1$/.test(x)), 'у администратора вкладка «Продавцы» со счётчиком 1', tabs);
  await p.click('.acc-nav .acc-tab:has-text("Продавцы")'); await sleep(900);
  let rows = await texts(p, '[data-seller]');
  ok(rows.length === 1 && /@ivan\.k|Иван/.test(rows[0]) && /Продаю свои вещи и технику/.test(rows[0]) && /\+373 69 111 222/.test(rows[0]), 'новая заявка: кто, что пишет, телефон', rows);
  ok(await p.$('[data-seller] a[href="tel:+37369111222"]') !== null && await p.$('[data-seller] a.adm-title[href^="#/u/"]') !== null, 'телефон — ссылкой для звонка, имя ведёт на страницу человека');
  ok((await texts(p, '[data-seller] .adm-acts .btn')).join('|') === 'Одобрить|Отклонить', 'кнопки «Одобрить» и «Отклонить»');
  await shot(p, 'v20-admin-sellers');
  // Отклонить: причина обязательна
  await p.click('[data-seller] .adm-acts .btn:has-text("Отклонить")'); await sleep(300);
  ok(/Отклонить заявку\?/.test(await p.textContent('.modal')) && /её увидит человек/.test(await p.textContent('.modal .field-label')), 'окно отказа просит причину, которую увидит человек');
  await p.click('.modal button[type=submit]'); await sleep(300);
  ok(logOf(p, 'admin_seller_decide').length === 0 && /причину/.test(await toastText(p)), 'без причины отказ не отправляется');
  await p.fill('.modal textarea', 'Напишите, в каком городе вы находитесь.');
  await p.click('.modal button[type=submit]'); await sleep(900);
  let dec = logOf(p, 'admin_seller_decide');
  ok(dec.length === 1 && dec[0].p_user === 'u-priv' && dec[0].p_ok === false && dec[0].p_note === 'Напишите, в каком городе вы находитесь.', 'отказ ушёл в базу с причиной', dec);
  ok(/Новых заявок нет/.test(await p.textContent('.adm-list')) && !(await texts(p, '.acc-nav .acc-tab')).some((x) => /^Продавцы\s*\d/.test(x)), 'заявка ушла из новых, счётчик погас');
  // Отклонённые: можно одобрить
  await p.click('.seg label:has-text("Отклонённые")'); await sleep(900);
  rows = await texts(p, '[data-seller]');
  ok(rows.length === 2 && rows.some((x) => /Причина отказа: Напишите, в каком городе/.test(x)), 'в отклонённых видна причина отказа', rows);
  ok((await texts(p, '[data-seller="u-priv"] .adm-acts .btn')).join('|') === 'Одобрить', 'у отклонённой заявки — только «Одобрить»');
  await p.click('[data-seller="u-priv"] .adm-acts .btn:has-text("Одобрить")'); await sleep(900);
  dec = logOf(p, 'admin_seller_decide');
  ok(dec.length === 2 && dec[1].p_ok === true && /Продавец одобрен/.test(await toastText(p)), 'администратор одобрил человека', dec[1]);
  // Одобренные: отозвать разрешение
  await p.click('.seg label:has-text("Одобренные")'); await sleep(900);
  rows = await texts(p, '[data-seller]');
  ok(rows.length === 2 && (await texts(p, '[data-seller="u-priv"] .adm-acts .btn')).join('|') === 'Отозвать разрешение', 'в одобренных — два продавца, у каждого «Отозвать разрешение»', rows);
  await p.click('[data-seller="u-shop-b"] .adm-acts .btn'); await sleep(300);
  ok(/Отозвать разрешение продавать\?/.test(await p.textContent('.modal')) && /останутся на сайте/.test(await p.textContent('.modal')), 'окно отзыва объясняет, что объявления останутся');
  await p.fill('.modal textarea', 'Жалобы покупателей');
  await p.click('.modal button[type=submit]'); await sleep(900);
  dec = logOf(p, 'admin_seller_decide');
  ok(dec.length === 3 && dec[2].p_user === 'u-shop-b' && dec[2].p_ok === false && (await texts(p, '[data-seller]')).length === 1, 'разрешение отозвано, продавец ушёл из одобренных', dec[2]);
  // Журнал
  await p.click('.acc-nav .acc-tab:has-text("Журнал")'); await sleep(900);
  const log = await texts(p, '[data-log] .adm-title');
  ok(log.slice(0, 3).join('|') === 'Отозвано разрешение продавать|Одобрен продавец|Отклонена заявка продавца', 'все три решения записаны в журнал понятными словами', log);
  await c.close();

  // ---- 13. Администратор на телефоне и в тёмной теме ----
  [c, p] = await open({ auth: 'fresh', mock: { admin: true, sellers: true }, width: 375, theme: 'dark' });
  await go(p, '/admin?tab=sellers');
  ok((await texts(p, '[data-seller]')).length === 1 && await noScroll(p), 'телефон 375, тёмная тема: вкладка «Продавцы» без горизонтальной прокрутки');
  await shot(p, 'v20-admin-sellers-375-dark');
  await c.close();

  // ---- 14. Обычный пользователь не видит чужие заявки ----
  [c, p] = await open({ auth: 'shop', mock: { sellers: true } });
  await go(p, '/admin?tab=sellers');
  ok(/только для администрации/.test(await p.textContent('#view')) && logOf(p, 'admin_seller_requests').length === 0, 'обычному пользователю кабинет администратора закрыт, заявки не запрашиваются');
  await c.close();

  console.log(`\nитого: PASS=${pass}, FAIL=${fail}; ошибки страницы: ${errs.length ? errs.join(' | ') : 'нет'}`);
  await b.close();
  process.exit(fail || errs.length ? 1 : 0);
})();
