// Смена темы и переход на другую страницу в любом порядке и с любой паузой не должны ронять вкладку
const { chromium } = require('playwright');
const { install } = require('./mock');
const BASE = (process.argv[2] || 'http://127.0.0.1:8765').replace(/\/$/, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch();
  let pass = 0, fail = 0;
  const T = '#themeBtn, [data-theme-toggle], .theme-btn';
  async function run(name, fn) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 850 } });
    const p = await ctx.newPage(); await install(p);
    let crashed = false; const errs = [];
    p.on('crash', () => { crashed = true; }); p.on('pageerror', (e) => errs.push(e.message));
    let state = null;
    try {
      await p.goto(BASE + '/#/', { waitUntil: 'networkidle' }); await sleep(400);
      await fn(p); await sleep(1200);
      state = await p.evaluate(() => ({ cls: document.documentElement.className, theme: document.documentElement.dataset.theme, route: document.body.dataset.route, hd: getComputedStyle(document.querySelector('.hd')).viewTransitionName, text: document.querySelector('#view').textContent.length }));
    } catch (e) { crashed = crashed || /crash/i.test(e.message); if (!crashed) errs.push(e.message.split('\n')[0]); }
    const good = !crashed && !errs.length && state && !/theme-vt|theme-switching/.test(state.cls) && state.hd === 'hd' && state.text > 50;
    if (good) pass++; else fail++;
    console.log((good ? 'PASS ' : 'FAIL ') + name + (good ? '' : '  ' + JSON.stringify({ crashed, errs: errs.slice(0, 2), state })));
    await ctx.close().catch(() => {});
  }
  const toggle = (p) => p.evaluate((s) => document.querySelector(s).click(), T);
  const nav = (p, r) => p.evaluate((h) => { location.hash = h; }, '#' + r);
  for (const gap of [0, 30, 80, 150, 250, 400, 600]) {
    await run(`тема → через ${gap} мс → /login`, async (p) => { await toggle(p); await sleep(gap); await nav(p, '/login'); });
    await run(`тема → через ${gap} мс → /cart`, async (p) => { await toggle(p); await sleep(gap); await nav(p, '/cart'); });
    await run(`/catalog → через ${gap} мс → тема`, async (p) => { await nav(p, '/catalog'); await sleep(gap); await toggle(p); });
    await run(`тема → через ${gap} мс → тема`, async (p) => { await toggle(p); await sleep(gap); await toggle(p); });
  }
  await run('тема → тема → тема → /login подряд', async (p) => { await toggle(p); await toggle(p); await toggle(p); await nav(p, '/login'); });
  await run('тема → /login → /cart → тема → / подряд', async (p) => { await toggle(p); await nav(p, '/login'); await sleep(40); await nav(p, '/cart'); await toggle(p); await sleep(40); await nav(p, '/'); });
  await run('настоящий клик мышью по теме и сразу по ссылке «Каталог»', async (p) => { await p.click(T); await p.click('a[href="#/catalog"]:visible').catch(() => nav(p, '/catalog')); });
  console.log(`итого: PASS=${pass}, FAIL=${fail}`);
  await b.close();
  process.exit(fail ? 1 : 0);
})();
