// Версия 19: чат с поддержкой и кабинет администратора (жалобы, обращения, люди, отзывы, журнал).
// Нужен запущенный tests/serve.js. usage: node v19.js [адрес сайта]
const { chromium } = require('playwright');
const { install, fakeSession, freshSession, T_USER, T_GUEST } = require('./mock');
const BASE = (process.argv[2] || 'http://127.0.0.1:8765').replace(/\/$/, '');
const SHOTS = process.env.SHOTS || '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 600)); } };

(async () => {
  const b = await chromium.launch();
  const errs = [];
  // auth: false — гость, 'shop' — магазин, 'fresh' — частное лицо (в проверках администратора — он администратор)
  // prep(store) — поправить поддельную базу до открытия страницы
  async function open({ auth = false, mock = {}, width = 1280, ls = {}, theme, prep } = {}) {
    const c = await b.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', isMobile: width < 500, hasTouch: width < 500 });
    const init = Object.assign({}, ls);
    await c.addInitScript((kv) => { try { for (const k in kv) if (localStorage.getItem(k) === null) localStorage.setItem(k, kv[k]); } catch (e) {} }, init);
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

  // ---- 1. Гость пишет в поддержку ----
  let [c, p] = await open({ ls: { buyer: JSON.stringify({ name: 'Ирина', phone: '+37369000111' }) } });
  await go(p, '/');
  ok(await p.$('footer [data-db19]:not([hidden]) a[href="#/support"]') !== null, 'в подвале появилась ссылка «Поддержка»');
  await p.click('footer a[href="#/support"]'); await sleep(900);
  ok(/Поддержка/.test(await p.textContent('h1')) && /Опишите вопрос/.test(await p.textContent('.chat-log')), 'страница поддержки: пустая переписка с подсказкой');
  ok(await p.inputValue('.chat-form input') === 'Ирина' && /войдите в аккаунт/.test(await p.textContent('.chat-hint')), 'гостю предложено представиться (имя подставлено из заказа) и сказано про вход');
  await p.click('.chat-form button[type=submit]'); await sleep(300);
  ok(logOf(p, 'support_send').length === 0, 'пустое сообщение не отправляется');
  await p.fill('.chat-form textarea', '  Продавец не отвечает уже два дня  ');
  await p.click('.chat-form button[type=submit]'); await sleep(900);
  let sent = logOf(p, 'support_send');
  ok(sent.length === 1 && sent[0].p_body === 'Продавец не отвечает уже два дня' && sent[0].p_thread === null && sent[0].p_name === 'Ирина', 'сообщение ушло в базу с именем гостя', sent);
  let msgs = await texts(p, '.chat-log .msg');
  ok(msgs.length === 1 && /Продавец не отвечает/.test(msgs[0]) && await p.$('.chat-log .msg.mine') !== null && await p.inputValue('.chat-form textarea') === '', 'оно появилось в переписке, поле очистилось', msgs);
  const key = await p.evaluate(() => JSON.parse(localStorage.getItem('supportThread')));
  ok(/^bbbbbbbb-/.test(key) && await p.$eval('.chat-form .field', (e) => e.hidden), 'код переписки сохранён в браузере, имя больше не спрашивают', key);
  await p.fill('.chat-form textarea', 'Заказ № 600');
  await p.keyboard.press('Control+Enter'); await sleep(900);
  sent = logOf(p, 'support_send');
  ok(sent.length === 2 && sent[1].p_thread === key && (await texts(p, '.chat-log .msg')).length === 2, 'второе сообщение (Ctrl+Enter) идёт в ту же переписку', sent[1]);
  // Ответ администратора подтягивается сам
  p.__store.threads[0].messages.push({ id: 990, at: new Date().toISOString(), admin: true, body: 'Здравствуйте! Написали продавцу, ответит сегодня.' });
  p.__store.threads[0].unread_user = 1;
  await sleep(9000);
  msgs = await texts(p, '.chat-log .msg');
  ok(msgs.length === 3 && /^Поддержка/.test(msgs[2]) && /Написали продавцу/.test(msgs[2]) && p.__store.threads[0].unread_user === 0, 'ответ поддержки появился без перезагрузки и отмечен прочитанным', msgs);
  ok(await noScroll(p), 'страница поддержки без горизонтальной прокрутки');
  await c.close();

  // База отклонила сообщение — текст остаётся
  [c, p] = await open({ mock: { supportError: 'Слишком много сообщений подряд. Подождите несколько минут.' } });
  await go(p, '/support');
  await p.fill('.chat-form textarea', 'Ещё раз');
  await p.click('.chat-form button[type=submit]'); await sleep(600);
  ok(/Слишком много сообщений/.test(await toastText(p)) && await p.inputValue('.chat-form textarea') === 'Ещё раз', 'ошибка базы показана, набранный текст не потерян', await toastText(p));
  await c.close();

  // ---- 2. Гость возвращается: поддержка ответила ----
  const reply = (st) => { const t = st.threads.find((x) => x.id === T_GUEST); t.unread_user = 1; t.messages.push({ id: 13, at: new Date().toISOString(), admin: true, body: 'Разобрались, продавец вам позвонит.' }); };
  [c, p] = await open({ mock: { threads: true }, ls: { supportThread: JSON.stringify(T_GUEST) }, prep: reply });
  await go(p, '/', 600);
  ok(/Поддержка ответила вам/.test(await toastText(p)) && await p.$('.toast a.toast-act[href="#/support"]') !== null, 'на главной — уведомление «Поддержка ответила вам» со ссылкой', await toastText(p));
  ok((await texts(p, 'footer [data-support-count]:not([hidden])')).join() === '1', 'у ссылки в подвале значок с числом ответов');
  await p.click('.toast a.toast-act'); await sleep(1000);
  msgs = await texts(p, '.chat-log .msg');
  ok(/#\/support$/.test(p.url()) && msgs.length === 3 && /Разобрались/.test(msgs[2]), 'ссылка открывает переписку с ответом', msgs);
  ok(await p.$('[data-support-count]:not([hidden])') === null, 'после чтения значок исчез');
  await c.close();
  // Чужой код переписки ничего не открывает
  [c, p] = await open({ mock: { threads: true }, ls: { supportThread: JSON.stringify(T_USER) } });
  await go(p, '/support');
  ok((await texts(p, '.chat-log .msg')).length === 0, 'по коду переписки вошедшего человека гость ничего не видит');
  await c.close();

  // ---- 3. Вошедший пользователь ----
  const mineThread = (st) => { st.threads.find((x) => x.id === T_USER).user_id = 'u-fresh'; };
  [c, p] = await open({ auth: 'fresh', mock: { threads: true }, prep: mineThread });
  await go(p, '/', 700);
  ok((await texts(p, '[data-acc-count]:not([hidden])')).every((t) => t === '1') && (await texts(p, '[data-acc-count]:not([hidden])')).length >= 1, 'у вошедшего ответ поддержки виден на значке «Кабинет»', await texts(p, '[data-acc-count]'));
  await go(p, '/account');
  const nav = await texts(p, '.acc-nav .acc-tab:not([hidden])');
  ok(nav.includes('Поддержка1') || nav.includes('Поддержка 1'), 'в кабинете ссылка «Поддержка» со значком', nav);
  ok(!nav.some((t) => /Администрация/.test(t)), 'ссылки «Администрация» у обычного пользователя нет', nav);
  await p.click('.acc-nav a[href="#/support"]'); await sleep(1000);
  ok((await texts(p, '.chat-log .msg')).length === 2 && await p.$('.chat-form input') === null && await p.$('.chat-hint') === null, 'переписка привязана к аккаунту: имя не спрашивают');
  await p.fill('.chat-form textarea', 'Спасибо, получилось');
  await p.click('.chat-form button[type=submit]'); await sleep(900);
  sent = logOf(p, 'support_send');
  ok(sent.length === 1 && sent[0].p_thread === null && p.__store.log.find((x) => x.support_send).auth === true && (await texts(p, '.chat-log .msg')).length === 3, 'сообщение отправлено от имени аккаунта');
  await go(p, '/admin');
  ok(/только для администрации/.test(await p.textContent('#view')) && await p.$('.acc-layout') === null, 'обычному пользователю кабинет администратора закрыт');
  await go(p, '/item/2');
  ok(!/администрация/i.test(await p.textContent('.item-buy')), 'на странице товара у него нет кнопок администратора');
  await c.close();
  [c, p] = await open();
  await go(p, '/admin');
  ok(/#\/login\?next=admin/.test(p.url()), 'гостя кабинет администратора отправляет на вход', p.url());
  await c.close();

  // ---- 4. Администратор: жалобы ----
  [c, p] = await open({ auth: 'fresh', mock: { admin: true, orders: true } });
  await go(p, '/', 800);
  ok((await texts(p, '[data-acc-count]:not([hidden])')).every((t) => t === '4'), 'у администратора на значке «Кабинет» — жалобы и обращения (3 + 1)', await texts(p, '[data-acc-count]'));
  await go(p, '/account');
  ok((await texts(p, '.acc-nav a[href="#/admin"]:not([hidden])')).join().replace(/\s+/g, '') === 'Администрация4', 'в кабинете ссылка «Администрация» со значком', await texts(p, '.acc-nav a[href="#/admin"]'));
  await p.click('.acc-nav a[href="#/admin"]'); await sleep(1100);
  ok(/Жалобы/.test(await p.textContent('.acc-title h1')) && (await texts(p, '.acc-stats dd')).join() === '4,14,4', 'кабинет администратора: сводка — люди, объявления, заказы', await texts(p, '.acc-stats dd'));
  ok((await texts(p, '.acc-nav button.acc-tab')).join('|').replace(/\s+/g, '') === 'Жалобы3|Поддержка1|Продавцы|Люди|Отзывы|Журнал', 'разделы: жалобы, поддержка, продавцы, люди, отзывы, журнал', await texts(p, '.acc-nav button.acc-tab'));
  let rows = await texts(p, '.adm-row');
  ok(rows.length === 3 && /Nike Air Force/.test(rows[0]) && /Мошенничество: просит предоплату/.test(rows[0]) && /@ivan\.k/.test(rows[0]) && /жалоб на это объявление: 2/.test(rows[0]),
    'жалоба: товар, продавец, причина, сколько жалоб на объявление', rows[0]);
  await p.click('.adm-row[data-report="31"] button:has-text("Отклонить жалобу")'); await sleep(800);
  ok(logOf(p, 'admin_close_report')[0].p_id === 31 && await p.$('.adm-row[data-report="31"]') === null && (await texts(p, '.acc-nav button.acc-tab .badge:not([hidden])')).join() === '2,1', 'отклонённая жалоба ушла из новых, счётчик уменьшился');
  await p.click('.adm-row[data-report="33"] button:has-text("Удалить объявление")'); await sleep(300);
  ok(/Удалить объявление\?/.test(await p.textContent('.modal')) && /Nike Air Force/.test(await p.textContent('.modal .confirm-title')) && /Мошенничество/.test(await p.inputValue('.modal textarea')), 'удаление — через подтверждение, причина подставлена из жалобы');
  await p.fill('.modal textarea', ' ');
  await p.click('.modal button[type=submit]'); await sleep(300);
  ok(/Напишите причину/.test(await toastText(p)) && logOf(p, 'admin_delete_listing').length === 0, 'без причины удалить нельзя');
  await p.fill('.modal textarea', 'Мошенничество, две жалобы');
  await p.click('.modal button[type=submit]'); await sleep(1000);
  const del = logOf(p, 'admin_delete_listing');
  ok(del.length === 1 && del[0].p_id === 4 && del[0].p_reason === 'Мошенничество, две жалобы', 'объявление удалено функцией администрации с причиной', del);
  ok(logOf(p, 'remove').some((x) => x.includes('demo/4-a.webp')), 'фото удалённого объявления убраны из хранилища', logOf(p, 'remove'));
  ok(/Новых жалоб нет/.test(await p.textContent('.adm-list')) && (await texts(p, '.acc-stats dd')).join() === '4,13,4', 'обе жалобы на него исчезли, объявлений стало меньше', await texts(p, '.acc-stats dd'));
  await p.click('.ord-filters .seg label:has-text("Разобранные")'); await sleep(700);
  rows = await texts(p, '.adm-row');
  ok(rows.length === 2 && rows.every((r) => !/Отклонить/.test(r)), 'в разобранных — закрытые жалобы без кнопок', rows);
  await shot(p, 'v19-admin-reports-1280');

  // ---- 5. Администратор: поддержка ----
  await p.click('.acc-nav button.acc-tab:has-text("Поддержка")'); await sleep(1000);
  rows = await texts(p, '.adm-thread');
  ok(rows.length === 2 && /^О\s*Ольга\s*2/.test(rows[0]) && /без регистрации/.test(rows[0]) && /телефон продавца не берут/.test(rows[0]) && /@ivan\.k/.test(rows[1]),
    'обращения: имя, число непрочитанных, последнее сообщение', rows);
  await p.click('.adm-thread[data-thread="' + T_GUEST + '"]'); await sleep(1100);
  msgs = await texts(p, '.chat-log .msg');
  ok(msgs.length === 2 && /^Ольга/.test(msgs[0]) && /Открыто/.test(await p.textContent('.adm-head')) && await p.$('.chat-log .msg.mine') === null, 'переписка открыта: сообщения посетителя подписаны его именем', msgs);
  await p.fill('.chat-form textarea', 'Здравствуйте! Свяжемся с продавцом и напишем вам.');
  await p.click('.chat-form button[type=submit]'); await sleep(900);
  const rep = logOf(p, 'support_admin_reply');
  ok(rep.length === 1 && rep[0].p_thread === T_GUEST && (await texts(p, '.chat-log .msg.mine')).length === 1 && p.__store.threads.find((t) => t.id === T_GUEST).unread_user === 1, 'ответ отправлен, посетитель увидит значок', rep);
  await p.click('.adm-head button:has-text("Закрыть обращение")'); await sleep(700);
  ok(/Закрыто/.test(await p.textContent('.adm-head')) && /Открыть снова/.test(await p.textContent('.adm-head')) && logOf(p, 'support_admin_close')[0].p_open === false, 'обращение закрыто, его можно открыть снова');
  await shot(p, 'v19-admin-thread-1280');
  await p.click('a.adm-back'); await sleep(1000);
  rows = await texts(p, '.adm-thread');
  ok(rows.length === 1 && /Иван/.test(rows[0]) && await p.$('.acc-nav button.acc-tab:has-text("Поддержка") .badge:not([hidden])') === null, 'закрытое обращение ушло из открытых, счётчик пуст', rows);

  // ---- 6. Администратор: люди ----
  await p.click('.acc-nav button.acc-tab:has-text("Люди")'); await sleep(1000);
  rows = await texts(p, '.adm-row');
  ok(rows.length === 4 && rows.some((r) => /Raitorinkus/.test(r) && /Администратор/.test(r) && /Это вы/.test(r) && !/Удалить аккаунт/.test(r)), 'список людей; у себя нет кнопок удаления и снятия прав', rows);
  await p.fill('.adm-search input', 'tech'); await sleep(1100);
  rows = await texts(p, '.adm-row');
  ok(rows.length === 1 && /ТехноМаркет/.test(rows[0]) && /@techmarket/.test(rows[0]) && /5 объявлений/.test(rows[0]), 'поиск по нику; видно число объявлений', rows);
  await p.click('.adm-row button:has-text("Сделать администратором")'); await sleep(300);
  ok(await p.$('.modal textarea') === null && /сможет удалять любые объявления/.test(await p.textContent('.modal')), 'назначение администратора — с предупреждением, без причины');
  await p.click('.modal button[type=submit]'); await sleep(900);
  rows = await texts(p, '.adm-row');
  ok(logOf(p, 'admin_set_admin')[0].p_on === true && /Администратор/.test(rows[0]) && /Снять права/.test(rows[0]) && !/Удалить аккаунт/.test(rows[0]), 'администратор назначен: удалить его аккаунт нельзя, можно снять права', rows);
  await p.fill('.adm-search input', 'ivan'); await sleep(1100);
  await p.click('.adm-row button:has-text("Удалить аккаунт")'); await sleep(300);
  await p.fill('.modal textarea', 'Спам');
  await p.click('.modal button[type=submit]'); await sleep(1000);
  const du = logOf(p, 'admin_delete_user');
  ok(du.length === 1 && du[0].p_user === 'u-priv' && du[0].p_reason === 'Спам' && /Никого не нашлось/.test(await p.textContent('.adm-list')), 'аккаунт удалён с причиной и пропал из списка', du);
  ok(logOf(p, 'remove').some((x) => x.includes('demo/8-a.webp')) && (await texts(p, '.acc-stats dd'))[0] === '3', 'фото его объявлений убраны из хранилища, людей стало меньше', logOf(p, 'remove'));
  await shot(p, 'v19-admin-users-1280');

  // ---- 7. Администратор: отзывы и журнал ----
  await p.click('.acc-nav button.acc-tab:has-text("Отзывы")'); await sleep(1000);
  rows = await texts(p, '.adm-row');
  ok(rows.length === 1 && /★★★★★/.test(rows[0]) && /Быстро и вежливо/.test(rows[0]) && /о ТехноМаркет/.test(rows[0]), 'последние отзывы: оценка, текст, о ком', rows);
  await p.click('.adm-row button:has-text("Удалить отзыв")'); await sleep(300);
  await p.fill('.modal textarea', 'Накрутка');
  await p.click('.modal button[type=submit]'); await sleep(900);
  ok(logOf(p, 'admin_delete_review')[0].p_reason === 'Накрутка' && /Отзывов пока нет/.test(await p.textContent('.adm-list')), 'отзыв удалён с причиной');
  await p.click('.acc-nav button.acc-tab:has-text("Журнал")'); await sleep(1000);
  rows = await texts(p, '.adm-row');
  ok(rows.length === 4 && /^Удалён отзыв/.test(rows[0]) && /Причина: Накрутка/.test(rows[0]) && /^Удалён аккаунт/.test(rows[1]) && /^Назначен администратор/.test(rows[2])
    && /^Удалено объявление/.test(rows[3]) && /Nike Air Force/.test(rows[3]) && /@raitorinkus/.test(rows[3]) && /Причина: Мошенничество, две жалобы/.test(rows[3]),
    'журнал: все действия по порядку — что, кто, почему', rows);
  await c.close();

  // ---- 8. Администратор на обычных страницах ----
  [c, p] = await open({ auth: 'fresh', mock: { admin: true } });
  await go(p, '/item/2', 1100);
  ok(await p.$('.item-buy .adm-inline:not([hidden]) button') !== null, 'на странице чужого товара у администратора кнопка удаления');
  await p.click('.item-buy .adm-inline button'); await sleep(300);
  await p.fill('.modal textarea', 'Запрещённый товар');
  await p.click('.modal button[type=submit]'); await sleep(1100);
  ok(logOf(p, 'admin_delete_listing')[0].p_id === 2 && /#\/catalog/.test(p.url()) && !(await texts(p, '.card')).some((t) => /Galaxy Watch7/.test(t)), 'объявление удалено, открыт каталог уже без него', p.url());
  await go(p, '/u/techmarket', 1100);
  ok(await p.$eval('.profile-actions a[href^="#/admin"]', (a) => a.getAttribute('href')) === '#/admin?tab=users&q=techmarket', 'на странице продавца — ссылка «Управление» в кабинет администратора');
  await p.click('.ptab:has-text("Отзывы")'); await sleep(400);
  ok(/Удалить \(администрация\)/.test(await p.textContent('.review')), 'у чужого отзыва администратор видит «Удалить»');
  await p.click('.review button:has-text("Удалить (администрация)")'); await sleep(300);
  await p.fill('.modal textarea', 'Оскорбление');
  await p.click('.modal button[type=submit]'); await sleep(1000);
  ok(logOf(p, 'admin_delete_review')[0].p_id === 1 && await p.$('.review') === null, 'отзыв удалён прямо со страницы продавца');
  await p.click('.profile-actions a[href^="#/admin"]'); await sleep(1200);
  rows = await texts(p, '.adm-row');
  ok(/Люди/.test(await p.textContent('.acc-title h1')) && await p.inputValue('.adm-search input') === 'techmarket' && rows.length === 1, '«Управление» открывает этого человека в списке людей', rows);
  await c.close();
  // Обычный вошедший пользователь кнопок администратора не видит
  [c, p] = await open({ auth: 'shop' });
  await go(p, '/u/ivan.k', 1100);
  ok(await p.$('.profile-actions a[href^="#/admin"]') === null, 'у обычного пользователя ссылки «Управление» нет');
  await c.close();

  // ---- 9. Телефон, светлая и тёмная тема ----
  for (const theme of ['light', 'dark']) {
    [c, p] = await open({ auth: 'fresh', mock: { admin: true, orders: true }, width: 375, theme, prep: mineThread });
    await go(p, '/admin', 1200);
    ok(await noScroll(p) && (await texts(p, '.adm-row')).length === 3, '375 px, ' + theme + ': жалобы без горизонтальной прокрутки');
    await shot(p, 'v19-admin-375-' + theme);
    await go(p, '/admin?tab=users', 1200);
    ok(await noScroll(p), '375 px, ' + theme + ': люди без горизонтальной прокрутки');
    await shot(p, 'v19-users-375-' + theme);
    await go(p, '/admin?tab=support&t=' + T_GUEST, 1200);
    ok(await noScroll(p) && (await texts(p, '.chat-log .msg')).length === 2, '375 px, ' + theme + ': переписка без горизонтальной прокрутки');
    await shot(p, 'v19-thread-375-' + theme);
    await go(p, '/support', 1200);
    ok(await noScroll(p) && (await texts(p, '.chat-log .msg')).length === 2, '375 px, ' + theme + ': чат поддержки без горизонтальной прокрутки');
    await shot(p, 'v19-support-375-' + theme);
    await c.close();
  }

  // ---- 10. База без обновления №19: всё по-старому ----
  [c, p] = await open({ auth: 'shop', mock: { db: 18, orders: true } });
  await go(p, '/account');
  ok(await p.$('footer [data-db19]:not([hidden])') === null && await p.$('.acc-nav a[href="#/support"]') === null && await p.$('.acc-nav a[href="#/admin"]:not([hidden])') === null,
    'без обновления базы №19 ссылок на поддержку и администрацию нет');
  ok((await texts(p, '[data-acc-count]:not([hidden])')).every((t) => t === '2'), 'значок новых заказов работает как прежде', await texts(p, '[data-acc-count]'));
  await go(p, '/support');
  ok(/скоро заработает/.test(await p.textContent('#view')) && await p.$('.chat-form') === null, 'страница поддержки честно говорит, что чат ещё не включён');
  await go(p, '/admin');
  ok(/только для администрации/.test(await p.textContent('#view')), 'кабинет администратора без обновления закрыт');
  await go(p, '/item/4', 1000);
  ok(await p.$('.item-buy .adm-inline:not([hidden])') === null && await p.$('.report-link') !== null, 'страница товара без обновления — как раньше');
  await c.close();

  await b.close();
  console.log('итого: PASS=' + pass + ', FAIL=' + fail + '; ошибки страницы: ' + (errs.length ? errs.join(' | ') : 'нет'));
  process.exit(fail || errs.length ? 1 : 0);
})();
