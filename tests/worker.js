// Проверка серверной части и раздачи файлов на Cloudflare Workers (без браузера, обычными запросами).
// Нужен запущенный tests/serve.js. usage: node worker.js [адрес сайта] [адрес поддельной базы]
const fs = require('fs');
const path = require('path');
const { GOOD_TOKEN, DOWN_TOKEN, USER } = require('./upstream');
const BASE = (process.argv[2] || 'http://127.0.0.1:8765').replace(/\/$/, '');
const UP = (process.argv[3] || 'http://127.0.0.1:8766').replace(/\/$/, '');
const ROOT = path.join(__dirname, '..');
const SITE = path.join(ROOT, 'public');
let pass = 0, fail = 0;
const ok = (cond, name, extra) => { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 400)); } };
const get = (p, opts = {}) => fetch(BASE + p, Object.assign({ redirect: 'manual' }, opts));
const upstreamLog = async () => (await fetch(UP + '/__log')).json();

(async () => {
  // ---- 1. Файлы сайта ----
  let r = await get('/');
  let body = await r.text();
  ok(r.status === 200 && /text\/html/.test(r.headers.get('content-type')) && /id="view"/.test(body), 'главная страница отдаётся');
  ok(r.headers.get('x-content-type-options') === 'nosniff' && !!r.headers.get('referrer-policy'), 'у файлов сайта есть заголовки безопасности', Object.fromEntries(r.headers));
  r = await get('/index.html');
  ok([301, 302, 307, 308].includes(r.status) && r.headers.get('location') === '/', '/index.html ведёт на /', [r.status, r.headers.get('location')]);
  // Всё, на что ссылается страница, должно быть опубликовано
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const refs = Array.from(html.matchAll(/(?:href|src)="([^"#]+)"/g)).map((m) => m[1]).filter((u) => !/^(https?:|data:|mailto:|tel:)/.test(u)).map((u) => '/' + u.replace(/^\.?\//, ''));
  const manifest = JSON.parse(fs.readFileSync(path.join(SITE, 'manifest.webmanifest'), 'utf8'));
  const needed = Array.from(new Set(refs.concat(manifest.icons.map((i) => '/' + i.src), ['/link.js'])));
  const missing = [];
  for (const u of needed) { const x = await get(u); if (x.status !== 200) missing.push(u + ' → ' + x.status); await x.arrayBuffer(); }
  ok(needed.length >= 10 && missing.length === 0, `все ${needed.length} файлов страницы опубликованы`, missing);
  r = await get('/manifest.webmanifest'); await r.arrayBuffer();
  ok(/manifest\+json|application\/json/.test(r.headers.get('content-type') || ''), 'у манифеста правильный тип', r.headers.get('content-type'));
  // Служебные файлы репозитория наружу не попадают
  const hidden = ['/CLAUDE.md', '/DESIGN.md', '/wrangler.jsonc', '/package.json', '/package-lock.json', '/worker/index.js', '/worker/supabase.js',
    '/tests/mock.js', '/tests/README.md', '/supabase/update-13-photos.sql', '/.claude/skills/ui-ux-pro-max/SKILL.md', '/.gitignore', '/.git/config', '/.git/HEAD',
    '/node_modules/wrangler/package.json', '/.dev.vars', '/.assetsignore', '/_headers', '/scripts/build.mjs', '/.wrangler/tmp'];
  const leaked = [];
  for (const u of hidden) { const x = await get(u); if (x.status !== 404) leaked.push(u + ' → ' + x.status); await x.arrayBuffer(); }
  ok(leaked.length === 0, `служебные файлы (${hidden.length} адресов) не опубликованы`, leaked);
  r = await get('/net-takoy-stranicy'); body = await r.text();
  ok(r.status === 404, 'несуществующий адрес отвечает 404', r.status);

  // ---- 2. API ----
  r = await get('/api/health'); let j = await r.json();
  ok(r.status === 200 && j.ok === true && j.service === 'yarmarka' && 'version' in j, '/api/health отвечает', j);
  ok(r.headers.get('cache-control') === 'no-store' && r.headers.get('x-content-type-options') === 'nosniff', 'ответы API не кешируются и защищены заголовками');
  r = await get('/api/health', { method: 'HEAD' });
  ok(r.status === 200, 'HEAD /api/health отвечает 200', r.status);
  r = await get('/api/health/'); await r.arrayBuffer();
  ok(r.status === 200, 'косая черта в конце адреса API не мешает', r.status);
  r = await get('/api/health', { method: 'POST' }); await r.arrayBuffer();
  ok(r.status === 405 && /GET/.test(r.headers.get('allow') || ''), 'неподходящий метод → 405', [r.status, r.headers.get('allow')]);
  for (const u of ['/api', '/api/', '/api/nope', '/api/health/extra']) {
    r = await get(u); j = await r.json().catch(() => null);
    ok(r.status === 404 && j && j.ok === false, `неизвестный адрес API ${u} → 404 в виде JSON`, [r.status, j]);
  }
  await upstreamLog();
  r = await get('/api/me'); j = await r.json();
  ok(r.status === 401 && j.error === 'unauthorized', '/api/me без входа → 401', [r.status, j]);
  ok((await upstreamLog()).length === 0, 'без токена сервер базу не беспокоит');
  r = await get('/api/me', { headers: { Authorization: 'Bearer ' + GOOD_TOKEN } }); j = await r.json();
  ok(r.status === 200 && j.user && j.user.id === USER.id && j.profile && j.profile.nickname === 'techmarket', '/api/me с действующим входом возвращает пользователя и профиль', j);
  ok(JSON.stringify(Object.keys(j.user)) === '["id"]' && !('bio' in j.profile) && !/example\.com/.test(JSON.stringify(j)), '/api/me не отдаёт лишнего (почту, служебные поля)', j);
  let log = await upstreamLog();
  ok(log.length === 2 && log.every((x) => x.apikey === 'test-key' && x.auth === 'Bearer ' + GOOD_TOKEN), 'к базе сервер ходит с ключом сайта и токеном посетителя', log);
  r = await get('/api/me', { headers: { Authorization: 'Bearer bad-token-0123456789abcdefghij' } }); await r.arrayBuffer();
  ok(r.status === 401, 'недействительный токен → 401', r.status);
  for (const bad of ['Basic abc', 'Bearer short', 'Bearer ' + 'x'.repeat(5000), 'Bearer has space inside-0123456789']) {
    r = await get('/api/me', { headers: { Authorization: bad } }); await r.arrayBuffer();
    ok(r.status === 401, `кривой заголовок входа (${bad.slice(0, 18)}…) → 401`, r.status);
  }
  r = await get('/api/me', { headers: { Authorization: 'Bearer ' + DOWN_TOKEN } }); j = await r.json();
  ok(r.status === 502 && j.error === 'upstream' && !/down|503|supabase/i.test(JSON.stringify(j)), 'база недоступна → 502 без подробностей наружу', [r.status, j]);

  // ---- 3. Красивые ссылки ----
  r = await get('/item/1'); body = await r.text();
  ok(r.status === 200 && /text\/html/.test(r.headers.get('content-type')), '/item/1 отдаёт страницу-карточку', r.status);
  ok(/<meta property="og:title" content="Apple AirPods Pro 2, оригинал — 12\s999 MDL">/.test(body), 'в карточке название и цена', body.slice(0, 600));
  ok(/<meta property="og:image" content="[^"]+\/storage\/v1\/object\/public\/photos\/u-shop-a\/aaa-r2t\.webp">/.test(body), 'в карточке уменьшенная копия первого фото');
  ok(new RegExp(`<meta property="og:url" content="${BASE}/item/1">`).test(body) && new RegExp(`<link rel="canonical" href="${BASE}/item/1">`).test(body), 'адрес карточки — сама короткая ссылка');
  ok(/<html lang="ru" data-to="\/#\/item\/1">/.test(body) && (body.match(/<script/g) || []).length === 1 && /<script src="\/link\.js"><\/script>/.test(body), 'человека переводит на сайт единственный скрипт link.js');
  ok(/script-src 'self'/.test(r.headers.get('content-security-policy') || '') && r.headers.get('x-frame-options') === 'DENY', 'у карточки строгая политика безопасности', r.headers.get('content-security-policy'));
  r = await get('/item/2'); body = await r.text();
  ok(/— Договорная/.test(body) && !/og:image/.test(body) && /name="description" content="Договорная · Бельцы"/.test(body), 'без цены, фото и описания карточка всё равно осмысленная', body.slice(0, 500));
  r = await get('/item/3'); body = await r.text();
  ok(r.status === 200 && !/<script>alert|<img src=x|<\/title><script>|<b>/.test(body) && (body.match(/<script/g) || []).length === 1 && /&lt;script&gt;alert\(1\)/.test(body), 'разметка в названии и описании остаётся текстом', body.slice(0, 700));
  r = await get('/item/4'); body = await r.text();
  ok(r.status === 200 && !/og:image/.test(body) && !/passwd/.test(body), 'подозрительный путь к фото в карточку не попадает');
  r = await get('/item/5'); body = await r.text();
  const t5 = (body.match(/og:title" content="([^"]*)"/) || [])[1] || '', d5 = (body.match(/og:description" content="([^"]*)"/) || [])[1] || '';
  ok(t5.length <= 110 && d5.length <= 181 && /…/.test(t5) && /…$/.test(d5) && /-r2t\.jpg"/.test(body), 'длинные название и описание обрезаются', [t5.length, d5.length]);
  for (const [u, to] of [['/item/999', '/#/item/999'], ['/item/500', '/#/item/500'], ['/u/nobody', '/#/u/nobody']]) {
    r = await get(u); await r.arrayBuffer();
    ok(r.status === 302 && r.headers.get('location') === to, `${u}: нет данных или база не ответила → человека всё равно ведём на сайт`, [r.status, r.headers.get('location')]);
  }
  const t0 = Date.now(); r = await get('/item/504'); await r.arrayBuffer();
  ok(r.status === 302 && Date.now() - t0 < 9000, 'зависшая база не подвешивает ссылку (ожидание ограничено)', [r.status, Date.now() - t0]);
  r = await get('/u/TechMarket'); body = await r.text();
  ok(r.status === 200 && /data-to="\/#\/u\/techmarket"/.test(body) && /og:title" content="ТехноМаркет"/.test(body) && /og:type" content="profile"/.test(body) && /avatar-abc123\.webp"/.test(body), '/u/ник отдаёт карточку продавца (ник без учёта регистра)', body.slice(0, 700));
  r = await get('/u/ivan.k'); body = await r.text();
  ok(r.status === 200 && !/og:image/.test(body) && !/googleusercontent/.test(body) && /Объявления продавца на площадке/.test(body), 'чужие адреса картинок в карточку не попадают, пустое описание заменяется', body.slice(0, 600));
  r = await get('/u/evil'); body = await r.text();
  ok(r.status === 200 && !/<svg/.test(body) && !/content=""onmouseover/.test(body) && (body.match(/<script/g) || []).length === 1, 'разметка в имени и описании продавца остаётся текстом', body.slice(0, 600));
  r = await get('/item/1', { method: 'POST' }); await r.arrayBuffer();
  ok(r.status === 405, 'POST на короткую ссылку → 405', r.status);
  for (const u of ['/item/abc', '/item/', '/item/1/x', '/item/12345678901234567890', '/u/ab', '/u/' + 'a'.repeat(25), '/u/a%20b', '/item/1%0Ax']) {
    r = await get(u); await r.arrayBuffer();
    ok(r.status === 404, `кривой адрес ${u.slice(0, 26)} → 404`, r.status);
  }
  r = await get('/link.js'); body = await r.text();
  ok(r.status === 200 && /location\.replace/.test(body) && /\\\/#\\\//.test(body), 'link.js опубликован и переходит только на адреса сайта');

  // ---- 4. Настройки сервера и сайта совпадают ----
  const conf = fs.readFileSync(path.join(SITE, 'config.js'), 'utf8');
  const wr = fs.readFileSync(path.join(ROOT, 'wrangler.jsonc'), 'utf8');
  const cv = (k) => (conf.match(new RegExp(k + ':\\s*"([^"]+)"')) || [])[1];
  const wv = (k) => (wr.match(new RegExp('"' + k + '":\\s*"([^"]+)"')) || [])[1];
  ok(!!cv('SUPABASE_URL') && cv('SUPABASE_URL') === wv('SUPABASE_URL') && cv('SUPABASE_KEY') === wv('SUPABASE_KEY') && cv('SITE_NAME') === wv('SITE_NAME'),
    'адрес базы, публичный ключ и название сайта одинаковы в config.js и wrangler.jsonc', [cv('SUPABASE_URL'), wv('SUPABASE_URL'), cv('SITE_NAME'), wv('SITE_NAME')]);
  const twice = (k) => wr.split('"' + k + '": "' + wv(k) + '"').length - 1 === 2;
  ok(twice('SUPABASE_URL') && twice('SUPABASE_KEY') && twice('SITE_NAME'), 'у предпросмотра веток (previews) те же открытые настройки, что у основного сайта');
  ok(!/sb_secret_|service_role|eyJhbGciOi/.test(wr + conf), 'секретных ключей в настройках нет');
  // Библиотека Supabase лежит в репозитории: файл должен совпадать с записанной контрольной суммой
  const note = fs.readFileSync(path.join(SITE, 'vendor', 'supabase-LICENSE.md'), 'utf8');
  const sum = require('crypto').createHash('sha256').update(fs.readFileSync(path.join(SITE, 'vendor', 'supabase.js'))).digest('hex');
  ok(note.includes(sum) && !/cdn\.jsdelivr|unpkg\.com/.test(html), 'библиотека Supabase своя, не с чужого сервера, и совпадает с контрольной суммой', sum);
  const vs = Array.from(html.matchAll(/\?v=(\d+)/g)).map((m) => m[1]);
  const ver = (html.match(/Версия (\d+)/) || [])[1];
  ok(vs.length >= 6 && new Set(vs).size === 1 && vs[0] === ver, 'номер версии у файлов и в подвале один и тот же', [vs, ver]);

  console.log(`\nитого: PASS=${pass}, FAIL=${fail}`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error('ОШИБКА ТЕСТА', e); process.exit(2); });
