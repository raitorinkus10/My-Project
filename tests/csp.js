// Политика безопасности страницы (Content-Security-Policy из public/_headers): сайт обязан работать, не нарушая её.
// Открывает все страницы для гостя, нового пользователя и магазина, нажимает основные кнопки и собирает нарушения.
// Нужен запущенный tests/serve.js. usage: node csp.js [адрес сайта]
const { chromium } = require('playwright');
const zlib = require('zlib');
const { install, fakeSession, freshSession } = require('./mock');
const BASE = (process.argv[2] || 'http://127.0.0.1:8765').replace(/\/$/, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ROUTES = {
  guest: ['/', '/catalog', '/catalog?cat=electronics', '/item/1', '/item/9', '/cart', '/categories', '/login', '/u/techmarket', '/u/ivan.k', '/favorites', '/rules', '/privacy', '/checkout/u-shop-a', '/support', '/net-takoy'],
  fresh: ['/account', '/account?tab=profile', '/account?tab=security', '/account?tab=orders', '/checkout/u-shop-a', '/new', '/u/raitorinkus', '/welcome', '/support', '/admin', '/admin?tab=support', '/admin?tab=support&t=22222222-2222-4222-8222-222222222222', '/admin?tab=sellers', '/admin?tab=users', '/admin?tab=reviews', '/admin?tab=log'],
  shop: ['/account', '/account?tab=orders', '/account?tab=profile', '/new', '/edit/1', '/item/1', '/support'],
  applicant: ['/new', '/account'],
  waiting: ['/new', '/account'],
};
function png(w, h) {
  const crc = (buf) => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } let x = 0xffffffff; for (const b of buf) x = t[(x ^ b) & 0xff] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w * 3; x++) raw[y * (w * 3 + 1) + 1 + x] = (x * 7 + y * 13) & 255;
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

(async () => {
  const b = await chromium.launch();
  const found = new Map();   // нарушение → где замечено
  const errors = [];
  let pages = 0, cspSeen = 0;
  const note = (text, where) => { if (!found.has(text)) found.set(text, new Set()); found.get(text).add(where); };
  // QUICK=1 — только гость на компьютере (быстрая проверка после правки заголовков)
  const SIZES = process.env.QUICK ? [[1440, 'light']] : [[1440, 'light'], [390, 'dark']];
  const USERS = process.env.QUICK ? ['guest'] : Object.keys(ROUTES);
  for (const [w, scheme] of SIZES) for (const u of USERS) {
    const ctx = await b.newContext({ viewport: { width: w, height: 850 }, colorScheme: scheme, isMobile: w < 500, hasTouch: w < 500 });
    await ctx.addInitScript(() => {
      try { localStorage.setItem('favs', '[1,3]'); localStorage.setItem('cart', '[1,2,6]'); } catch (e) {}
      window.__csp = [];
      document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ← ' + (e.blockedURI || 'inline') + (e.sourceFile ? ' @ ' + e.sourceFile.split('/').pop() + ':' + e.lineNumber : '')));
    });
    const sess = u === 'shop' ? fakeSession : u === 'guest' ? null : freshSession;
    if (sess) {
      await ctx.addInitScript((ss) => { try { localStorage.setItem('sb-kwgtwhonqvnhnhqgpdem-auth-token', JSON.stringify(ss)); } catch (e) {} }, sess);
      await ctx.route(/supabase\.co\/auth\/v1\/user/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(sess.user) }));
    }
    const p = await ctx.newPage(); await install(p, { orders: true, threads: true, admin: u === 'fresh', adminLog: true, sellers: u === 'fresh', seller: u === 'applicant' ? 'rejected' : u === 'waiting' ? 'pending' : undefined, userId: sess ? sess.user.id : undefined });
    let where = '';
    p.on('console', (m) => { if (/Content Security Policy|Refused to (load|execute|apply|connect|frame)/i.test(m.text())) note(m.text().replace(/\s+/g, ' ').slice(0, 230), where); });
    p.on('pageerror', (e) => errors.push(where + ': ' + e.message));
    p.on('response', (r) => { if (r.url() === BASE + '/' && (r.headers()['content-security-policy'] || '').includes("script-src 'self'")) cspSeen++; });
    const drain = async () => { for (const v of await p.evaluate(() => window.__csp.splice(0)).catch(() => [])) note(v, where); };
    for (const r of ROUTES[u]) {
      where = `${w}/${u}${r}`;
      await p.goto(BASE + '/#' + r, { waitUntil: 'networkidle' }); await sleep(500); pages++;
      // Основные действия на странице: тема, каталог-панель, фильтры, галерея, кнопки карточек
      for (const sel of ['#themeBtn, [data-theme-toggle], .theme-btn', '.g-main img, .g-main', '.lb-close, .lightbox .close', '.cart-btn', '.fav-btn', '.filters-open, .btn-filters', '.acc-tab']) {
        const el = await p.$(sel).catch(() => null);
        if (el && await el.isVisible().catch(() => false)) { await el.click({ timeout: 1500 }).catch(() => {}); await sleep(250); await p.keyboard.press('Escape').catch(() => {}); }
      }
      if (/\/new$|\/edit\//.test(r)) {
        const input = await p.$('input[type=file]');
        if (input) { await input.setInputFiles([{ name: 'a.png', mimeType: 'image/png', buffer: png(640, 800) }]); await sleep(900); }
      }
      await drain();
    }
    // Короткая ссылка: страница-карточка и переход на сайт
    where = `${w}/${u}/item/1 (короткая ссылка)`;
    await p.goto(BASE + '/item/1', { waitUntil: 'networkidle' }); await sleep(700); await drain();
    where = `${w}/${u}/404.html`;
    await p.goto(BASE + '/takoy/stranicy/net', { waitUntil: 'networkidle' }); await sleep(300); await drain();
    await ctx.close();
  }
  await b.close();
  for (const [text, set] of found) console.log('НАРУШЕНИЕ:', text, '\n      где:', Array.from(set).slice(0, 4).join(', ') + (set.size > 4 ? ` … (+${set.size - 4})` : ''));
  if (errors.length) console.log('ошибки страницы:', JSON.stringify(Array.from(new Set(errors)).slice(0, 6)));
  const okHeader = cspSeen > 0;
  if (!okHeader) console.log('FAIL: у главной страницы нет заголовка Content-Security-Policy — проверять нечего');
  console.log(`\nстраниц открыто: ${pages}; нарушений политики: ${found.size}; ошибок страницы: ${new Set(errors).size}`);
  process.exit(found.size || errors.length || !okHeader ? 1 : 0);
})();
