const { chromium, devices } = require('playwright');
const { install } = require('./mock');
const URL0 = 'http://127.0.0.1:8765/index.html#';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  const errs = [];
  async function open(opts, block) {
    const c = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, ...opts });
    await c.addInitScript(() => {
      window.__vt = 0;
      const orig = document.startViewTransition;
      if (orig) document.startViewTransition = function (cb) { window.__vt++; return orig.call(document, cb); };
    });
    const p = await c.newPage(); await install(p);
    if (block) await p.route(/motion-mini\.js/, (r) => r.abort());
    p.on('pageerror', (e) => errs.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error' && !/fonts|favicon|net::ERR/.test(m.text())) errs.push('console: ' + m.text()); });
    return [c, p];
  }
  const state = (p) => p.evaluate(() => ({
    hash: location.hash, vt: window.__vt, title: (document.querySelector('#view h1') || {}).textContent,
    hiddenInline: Array.from(document.querySelectorAll('#view [style*="opacity: 0"]')).filter((e) => { const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0; }).length,
    imgs: Array.from(document.querySelectorAll('#view .card-media > img')).filter((i) => { const r = i.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0; }).map((i) => getComputedStyle(i).opacity).join(''),
    theme: document.documentElement.dataset.theme, cls: document.documentElement.className,
  }));

  // 1. Компьютер: переходы между страницами
  let [c, p] = await open({});
  await p.goto(URL0 + '/', { waitUntil: 'networkidle' }); await sleep(1800);
  console.log('home', JSON.stringify(await state(p)));
  await p.click('.hl[href="#/catalog?sale=1"]'); await sleep(1200);
  console.log('→ sale', JSON.stringify(await state(p)));
  await p.click('.grid .card:not(.skeleton) .card-title'); await sleep(1200);
  console.log('→ item', JSON.stringify(await state(p)));
  await p.goBack(); await sleep(900);
  console.log('← back', JSON.stringify(await state(p)));

  // 2. Быстрые клики подряд: побеждает последний адрес
  await p.evaluate(() => { location.hash = '#/categories'; });
  await p.evaluate(() => { location.hash = '#/rules'; });
  await p.evaluate(() => { location.hash = '#/cart'; });
  await sleep(1500);
  console.log('rapid', JSON.stringify(await state(p)));

  // 3. Смена темы кругом
  const t0 = (await state(p)).theme;
  await p.click('#themeBtn'); await sleep(300);
  const mid = await state(p);
  await sleep(900);
  const t1 = await state(p);
  console.log('theme', t0, '->', t1.theme, 'during class:', mid.cls, 'after class:', JSON.stringify(t1.cls), 'stored:', await p.evaluate(() => localStorage.getItem('theme')));

  // 4. Клик во время перехода не теряется
  await p.evaluate(() => { location.hash = '#/'; }); await sleep(120);
  await p.click('#catBtn'); await sleep(700);
  console.log('click during transition opens drawer:', await p.$eval('#catDrawer', (d) => d.classList.contains('open')));
  await c.close();

  // 5. Телефон
  [c, p] = await open({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await p.goto(URL0 + '/', { waitUntil: 'networkidle' }); await sleep(1800);
  await p.tap('.bottom-nav [data-nav="cart"]'); await sleep(1200);
  console.log('phone → cart', JSON.stringify(await state(p)));
  await p.tap('.bottom-nav [data-nav="home"]'); await sleep(1800);
  console.log('phone → home', JSON.stringify(await state(p)));
  await c.close();

  // 6. «Уменьшить движение» и отсутствие Motion
  [c, p] = await open({ reducedMotion: 'reduce' });
  await p.goto(URL0 + '/', { waitUntil: 'networkidle' }); await sleep(300);
  await p.click('.hl[href="#/catalog"]'); await sleep(500);
  console.log('reduced', JSON.stringify(await state(p)));
  await c.close();
  [c, p] = await open({}, true);
  await p.goto(URL0 + '/', { waitUntil: 'networkidle' }); await sleep(500);
  console.log('no-motion', JSON.stringify(await state(p)));
  await c.close();

  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
