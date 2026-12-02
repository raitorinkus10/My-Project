require('fs').mkdirSync('shots', { recursive: true });
const { chromium, devices } = require('playwright');
const { install } = require('./mock');
const URL0 = 'http://127.0.0.1:8765/index.html#';
(async () => {
  const b = await chromium.launch();
  const errs = [];
  async function ctxFor(opts) {
    const c = await b.newContext(opts);
    const p = await c.newPage();
    await install(p);
    p.on('pageerror', (e) => errs.push(e.message));
    return [c, p];
  }
  const isOpen = (p) => p.$eval('#catDrawer', (d) => d.classList.contains('open') + '/' + (d.classList.contains('lvl2') ? 'lvl2' : 'lvl1'));

  // --- Компьютер ---
  let [c, p] = await ctxFor({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  await p.goto(URL0 + '/', { waitUntil: 'networkidle' });
  await p.click('#catBtn'); await p.waitForTimeout(400);
  console.log('desk open:', await isOpen(p));
  await p.screenshot({ path: 'shots/i9-desk-drawer.png' });
  await p.click('#drawerMain [data-cat="bakery"]'); await p.waitForTimeout(400);
  console.log('desk after category:', await isOpen(p));
  await p.screenshot({ path: 'shots/i9-desk-drawer-sub.png' });
  await p.click('#drawerSub a[href*="sub=cakes"]'); await p.waitForTimeout(700);
  console.log('desk navigated:', await p.evaluate(() => location.hash), 'drawer:', await isOpen(p));
  await p.keyboard.press('Escape');
  // Escape закрывает
  await p.click('#catBtn'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  console.log('desk escape closes:', await isOpen(p));

  // --- «Назад» возвращает каталог как был ---
  await p.goto(URL0 + '/catalog', { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
  const before = await p.$$eval('.grid .card:not(.skeleton)', (x) => x.length);
  const more = await p.$('.more-wrap:not([hidden]) .btn');
  if (more) { await more.click(); await p.waitForTimeout(700); }
  const afterMore = await p.$$eval('.grid .card:not(.skeleton)', (x) => x.length);
  await p.evaluate(() => window.scrollTo(0, 1600)); await p.waitForTimeout(300);
  const y1 = await p.evaluate(() => window.scrollY);
  await p.click('.grid .card:nth-child(9) .card-title'); await p.waitForTimeout(900);
  const itemHash = await p.evaluate(() => location.hash);
  await p.goBack(); await p.waitForTimeout(700);
  const restored = await p.$$eval('.grid .card:not(.skeleton)', (x) => x.length);
  const y2 = await p.evaluate(() => window.scrollY);
  console.log('back: cards', before, '->', afterMore, 'opened', itemHash, '-> back cards', restored, 'scroll', y1, '->', y2, 'hash', await p.evaluate(() => location.hash));
  // кнопки на восстановленной странице работают
  await p.click('.grid .card:nth-child(2) .card-cart'); await p.waitForTimeout(300);
  console.log('cart button after back works:', await p.evaluate(() => localStorage.getItem('cart')));
  await p.goForward(); await p.waitForTimeout(700);
  console.log('forward ->', await p.evaluate(() => location.hash), 'title:', (await p.textContent('.item-title').catch(() => 'NONE')));
  await c.close();

  // --- Телефон ---
  [c, p] = await ctxFor({ ...devices['iPhone 13'], deviceScaleFactor: 1, colorScheme: 'dark' });
  await p.goto(URL0 + '/', { waitUntil: 'networkidle' });
  await p.click('#bnCatalog'); await p.waitForTimeout(400);
  console.log('phone bottom-nav catalog:', await isOpen(p));
  await p.screenshot({ path: 'shots/i9-mob-drawer.png' });
  await p.tap('#drawerMain [data-cat="electronics"]'); await p.waitForTimeout(400);
  console.log('phone tap category:', await isOpen(p));
  await p.screenshot({ path: 'shots/i9-mob-drawer-sub.png' });
  await p.tap('#drawerSub .dr-back'); await p.waitForTimeout(400);
  console.log('phone back to list:', await isOpen(p));
  await p.tap('#drawerClose'); await p.waitForTimeout(400);
  console.log('phone: header catalog button hidden (only the bottom one):', !(await p.isVisible('#catBtn')) && await p.isVisible('#bnCatalog'));
  await c.close();

  // --- Планшет с пальцем (iPad Pro, альбомная) ---
  [c, p] = await ctxFor({ viewport: { width: 1194, height: 834 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await p.goto(URL0 + '/', { waitUntil: 'networkidle' });
  await p.tap('#catBtn'); await p.waitForTimeout(400);
  await p.tap('#drawerMain [data-cat="handmade"]'); await p.waitForTimeout(400);
  console.log('tablet tap category:', await isOpen(p), 'subs:', await p.$$eval('#drawerSub .dr-link', (x) => x.length));
  await p.screenshot({ path: 'shots/i9-tab-drawer-sub.png' });
  await c.close();
  console.log('errors:', errs.length ? errs : 'none');
  await b.close();
})();
