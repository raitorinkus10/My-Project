// Ищет «артефакты»: текст, который вылезает из своего блока или обрезан краем родителя.
// usage: node clip.js [widths] [users]   напр.: node clip.js 360,390,412 guest,fresh,shop,applicant,waiting
const { chromium } = require('playwright');
const { install, fakeSession, freshSession } = require('./mock');
const widths = (process.argv[2] || '360,390,412').split(',').map(Number);
const users = (process.argv[3] || 'guest,fresh,shop,applicant,waiting').split(',');
const SCALE = Number(process.argv[4] || 1);
const ROUTES = {
  guest: ['/', '/catalog', '/catalog?cat=electronics', '/item/1', '/item/9', '/cart', '/categories', '/login', '/u/techmarket', '/u/ivan.k', '/favorites', '/rules', '/privacy', '/checkout/u-shop-a', '/support'],
  fresh: ['/account', '/account?tab=profile', '/account?tab=security', '/account?tab=orders', '/checkout/u-shop-a', '/new', '/u/raitorinkus', '/favorites', '/cart', '/support', '/admin', '/admin?tab=support', '/admin?tab=support&t=22222222-2222-4222-8222-222222222222', '/admin?tab=sellers', '/admin?tab=users', '/admin?tab=reviews', '/admin?tab=log'],
  shop: ['/account', '/account?tab=orders', '/account?tab=profile', '/new', '/edit/1', '/item/1', '/support'],
  applicant: ['/new', '/account'],
  waiting: ['/new', '/account'],
};

function scan() {
  const out = [];
  const seen = new Set();
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && !el.closest('[inert],[hidden],.sr-only,.drawer:not(.open),.filters-panel:not(.open),.skip,.hp'); };
  const desc = (el) => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const els = new Set();
  while (walker.nextNode()) { const t = walker.currentNode; if (t.textContent.trim() && t.parentElement) els.add(t.parentElement); }
  document.querySelectorAll('button, a.btn, .ic, img, input, select').forEach((e) => els.add(e));
  els.forEach((el) => {
    if (!vis(el)) return;
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > document.documentElement.scrollHeight) return;
    const s = getComputedStyle(el);
    const text = (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 28);
    const push = (kind, extra) => { const k = kind + '|' + desc(el) + '|' + extra; if (!seen.has(k)) { seen.add(k); out.push(`${kind}: ${desc(el)} "${text}" ${extra}`); } };
    // 1. Текст шире собственного блока и не обрезается многоточием
    const padded = getComputedStyle(el, '::after').position === 'absolute' && getComputedStyle(el, '::after').content !== 'none';
    if (!padded && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && s.overflowX === 'visible' && s.display !== 'inline' && !/INPUT|SELECT|TEXTAREA/.test(el.tagName)) {
      push('SPILL', `текст ${el.scrollWidth}px в блоке ${el.clientWidth}px`);
    }
    // 2. Обрезан краем родителя
    let a = el.parentElement, scroller = false;
    while (a && a !== document.documentElement) {
      const as = getComputedStyle(a);
      if (as.overflowX !== 'visible') {
        const ar = a.getBoundingClientRect();
        if (as.overflowX === 'auto' || as.overflowX === 'scroll') { scroller = scroller || a.scrollWidth > a.clientWidth + 1; }
        else if (!scroller && (r.right > ar.right + 1.5 || r.left < ar.left - 1.5) && r.width > 0) {
          // многоточие у самого элемента — это не обрезка родителем
          if (a !== document.body) push('CUT', `обрезан блоком ${desc(a)}`);
        }
      }
      a = a.parentElement;
    }
    // 3. Выходит за экран (не в прокручиваемой ленте)
    if (!scroller && (r.right > innerWidth + 1.5 || r.left < -1.5) && getComputedStyle(el).position !== 'fixed' && !el.closest('.stage-bg')) push('OFFSCREEN', `right=${Math.round(r.right)} экран=${innerWidth}`);
    // 4. Многоточие в важных местах
    if (s.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1 && /H1|H2|BUTTON|DD|DT|B/.test(el.tagName)) push('ELLIPSIS', `${el.scrollWidth}px в ${el.clientWidth}px`);
  });
  // 5. Горизонтальные ленты, обрезанные без затухания
  document.querySelectorAll('*').forEach((el) => {
    const s = getComputedStyle(el);
    if ((s.overflowX === 'auto' || s.overflowX === 'scroll') && el.scrollWidth > el.clientWidth + 4 && vis(el)) {
      const hasMask = s.maskImage !== 'none' || s.webkitMaskImage !== 'none';
      const bleeds = el.getBoundingClientRect().right >= innerWidth - 1;
      if (!hasMask && !bleeds && !el.matches('.g-track, .lb-track')) { const k = 'SCROLLCUT|' + desc(el); if (!seen.has(k)) { seen.add(k); out.push(`SCROLLCUT: ${desc(el)} прокручивается (${el.scrollWidth}>${el.clientWidth}), край внутри экрана без затухания`); } }
    }
  });
  return out;
}

(async () => {
  const b = await chromium.launch();
  const agg = new Map();
  for (const w of widths) for (const u of users) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, colorScheme: 'light', reducedMotion: 'reduce' });
    await ctx.addInitScript(() => { try { localStorage.setItem('theme', 'light'); localStorage.setItem('favs', '[1,3]'); localStorage.setItem('cart', '[1,2,6,9,13]'); } catch (e) {} });
    const sess = u === 'shop' ? fakeSession : u === 'guest' ? null : freshSession;
    if (sess) {
      await ctx.addInitScript((ss) => { try { localStorage.setItem('sb-kwgtwhonqvnhnhqgpdem-auth-token', JSON.stringify(ss)); } catch (e) {} }, sess);
      await ctx.route(/supabase\.co\/auth\/v1\/user/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(sess.user) }));
    }
    const p = await ctx.newPage(); await install(p, { orders: true, threads: true, admin: u === 'fresh', adminLog: true, sellers: u === 'fresh', seller: u === 'applicant' ? 'rejected' : u === 'waiting' ? 'pending' : undefined, userId: sess ? sess.user.id : undefined });
    p.on('pageerror', (e) => console.log('PAGEERROR', u, e.message));
    for (const r of ROUTES[u]) {
      await p.goto('http://127.0.0.1:8765/index.html#' + r, { waitUntil: 'networkidle' });
      await p.waitForTimeout(700);
      if (SCALE !== 1) await p.evaluate((k) => {
        const all = Array.from(document.querySelectorAll('body *'));
        const sizes = all.map((e) => { if (!e.dataset.fs0) e.dataset.fs0 = String(parseFloat(getComputedStyle(e).fontSize)); return Number(e.dataset.fs0); });
        all.forEach((e, i) => { if (sizes[i]) e.style.fontSize = (sizes[i] * k).toFixed(2) + 'px'; });
      }, SCALE);
      const res = await p.evaluate(scan);
      const ox = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (ox > 0) res.push(`PAGE-OVERFLOW: страница шире экрана на ${ox}px`);
      res.forEach((line) => { const k = line; if (!agg.has(k)) agg.set(k, new Set()); agg.get(k).add(`${w}/${u}${r}`); });
    }
    await ctx.close();
  }
  await b.close();
  const lines = Array.from(agg.entries()).sort();
  console.log(lines.length ? lines.map(([k, v]) => k + '\n      где: ' + Array.from(v).slice(0, 4).join(', ') + (v.size > 4 ? ` … (+${v.size - 4})` : '')).join('\n') : 'чисто');
})();
