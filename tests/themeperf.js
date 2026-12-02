// Замер смены темы: телефон, процессор замедлен (как средний Android)
// usage: node themeperf.js [rate=4] [route=/]
const { chromium, devices } = require('playwright');
const { install } = require('./mock');
const rate = Number(process.argv[2] || 4), route = process.argv[3] || '/';
(async () => {
  const b = await chromium.launch();
  for (const [name, opts] of [['телефон', { ...devices['Pixel 7'], deviceScaleFactor: 2 }], ['компьютер', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }]]) {
    const c = await b.newContext({ ...opts, colorScheme: 'light' });
    await c.addInitScript(() => { try { localStorage.setItem('theme', 'light'); } catch (e) {} });
    const p = await c.newPage(); await install(p);
    p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
    await p.goto('http://127.0.0.1:8765/index.html#' + route, { waitUntil: 'networkidle' });
    await p.waitForTimeout(2500);
    const cdp = await c.newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate });
    const runs = [];
    for (let i = 0; i < 4; i++) {
      const r = await p.evaluate(() => new Promise((resolve) => {
        const frames = []; let last = performance.now(); let stop = false;
        const longs = [];
        let po; try { po = new PerformanceObserver((l) => l.getEntries().forEach((e) => longs.push(Math.round(e.duration)))); po.observe({ entryTypes: ['longtask'] }); } catch (e) {}
        const tick = (t) => { frames.push(t - last); last = t; if (!stop) requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
        const before = document.documentElement.dataset.theme;
        const t0 = performance.now();
        document.getElementById('themeBtn').click();
        let switchedAt = null;
        const watch = () => { if (switchedAt === null && document.documentElement.dataset.theme !== before) switchedAt = performance.now() - t0; if (!stop) requestAnimationFrame(watch); };
        requestAnimationFrame(watch);
        setTimeout(() => {
          stop = true; if (po) po.disconnect();
          const f = frames.slice(1);
          resolve({ switchMs: switchedAt === null ? null : Math.round(switchedAt), worstFrame: Math.round(Math.max(...f)), over50: f.filter((x) => x > 50).length, frames: f.length, longTotal: longs.reduce((a, x) => a + x, 0), vt: document.documentElement.classList.contains('theme-vt') });
        }, 1400);
      }));
      runs.push(r);
      await p.waitForTimeout(500);
    }
    const avg = (k) => Math.round(runs.reduce((a, r) => a + (r[k] || 0), 0) / runs.length);
    console.log(`${name} ×${rate}: тема сменилась через ${avg('switchMs')} мс, худший кадр ${avg('worstFrame')} мс, кадров дольше 50 мс: ${avg('over50')}, кадров за 1,4 с: ${avg('frames')}, долгие задачи суммарно ${avg('longTotal')} мс`);
    await c.close();
  }
  await b.close();
})();
