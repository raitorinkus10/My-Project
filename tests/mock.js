// Тестовые данные для проверки дизайна: подменяем ответы Supabase только в тестовом браузере.
const now = Date.now();
const iso = (h) => new Date(now - h * 3600e3).toISOString();
const shopA = { id: "u-shop-a", nickname: "techmarket", display_name: "Андрей", account_type: "business", business_kind: "shop", company_name: "ТехноМаркет", created_at: iso(24 * 200), city: "Кишинёв", avatar: null };
const shopB = { id: "u-shop-b", nickname: "sweetbakery", display_name: "Мария", account_type: "business", business_kind: "manufacturer", company_name: "Сладкая Мастерская", created_at: iso(24 * 90), city: "Бельцы", avatar: null };
const priv = { id: "u-priv", nickname: "ivan.k", display_name: "Иван", account_type: "private", business_kind: null, company_name: null, created_at: iso(24 * 30), city: "Кишинёв", avatar: null };

const L = [
  [1, "Apple AirPods Pro 2, оригинал", 12999, null, "electronics", "audio", "stock", "new", 412, ["🎧", "#e9edf5", "#c9d2e3"], shopA],
  [2, "Samsung Galaxy Watch7 44 мм", 7999, 9999, "electronics", "accessories", "stock", "new", 260, ["⌚", "#1f2430", "#0d1016"], shopA],
  [3, "iPhone 15 128 ГБ, синий", 14999, null, "electronics", "phones", "stock", "new", 180, ["📱", "#dfe7ff", "#a9bdf2"], shopA],
  [4, "Nike Air Force 1, р. 42", 6999, 8199, "clothes", "shoes", "stock", "used", 95, ["👟", "#f4f4f4", "#d9d9d9"], priv],
  [5, "HyperX Cloud III, игровые наушники", 3999, null, "electronics", "gaming", "stock", "new", 140, ["🎧", "#2a2b31", "#121316"], shopA],
  [6, "Торт «Медовик» на заказ, 1,5 кг", 450, null, "bakery", "cakes", "order", null, 55, ["🎂", "#fff1e0", "#f3c99a"], shopB, 2],
  [7, "Серьги из полимерной глины, ягоды", 180, 220, "handmade", "jewelry", "stock", "new", 33, null, priv],
  [8, "Фигурка дракона, 15 см, PLA, покрашена", 350, null, "print3d", "figures", "order", null, 12, ["🐉", "#e3fff4", "#9be0c4"], priv, 4],
  [9, "Платье льняное на заказ по вашим меркам", 1200, null, "sewing", "custom_clothes", "order", null, 22, null, shopB, 7],
  [10, "Комод из дуба, 120 × 45 см", 5500, 6500, "home", "furniture", "stock", "used", 18, ["🗄️", "#f6efe6", "#dccbb3"], priv],
  [11, "Конструктор LEGO City 60337, полный комплект", 900, null, "kids", "kids_toys", "stock", "used", 7, ["🧱", "#fff5d6", "#ffd66b"], priv],
  [12, "Свеча из соевого воска «Лаванда»", 150, null, "handmade", "candles", "stock", "new", 3, ["🕯️", "#f3ecff", "#d4c2f5"], shopB],
  [13, "Ноутбук Lenovo IdeaPad 5, 16 ГБ / 512 ГБ", 11500, 12900, "electronics", "computers", "stock", "used", 77, ["💻", "#e8ecf3", "#bfc8d8"], shopA],
  [14, "Набор капкейков, 6 шт.", 240, null, "bakery", "desserts", null, null, 9, null, shopB, 1]
].map(([id, title, price, old, cat, sub, avail, cond, views, art, seller, days], i) => ({
  id, title, price, old_price: old, currency: "MDL", category: cat, subcategory: sub, availability: avail || "order",
  make_days: days || null, city: i % 3 === 0 ? "Кишинёв" : i % 3 === 1 ? "Бельцы" : "Кагул",
  photos: art ? ["demo/" + id + "-a.webp", "demo/" + id + "-b.webp"].slice(0, 1 + (id % 2)) : [],
  condition: cond, views, created_at: iso(i * 7 + 1), user_id: seller.id, seller, _art: art,
  description: "Отличное состояние, полный комплект. Самовывоз в центре или доставка по городу.\nПроверка при встрече.",
  attrs: { brand: "Apple", model: "Pro 2" }, contact_visibility: "all", seller_name: seller.display_name, updated_at: null
}));

function svgFor(id) {
  const it = L.find((x) => String(x.id) === String(id));
  const [emo, c1, c2] = (it && it._art) || ["📦", "#eee", "#ccc"];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <defs><radialGradient id="g" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
  <rect width="800" height="800" fill="url(#g)"/><ellipse cx="400" cy="640" rx="230" ry="40" fill="rgba(0,0,0,.18)"/>
  <text x="400" y="520" font-size="380" text-anchor="middle" font-family="Noto Color Emoji">${emo}</text></svg>`;
}

function strip(x) { const o = Object.assign({}, x); delete o._art; return o; }
const future = (d) => new Date(now + d * 86400e3).toISOString();
L.forEach((x) => { x.promoted_until = x.id === 3 ? future(12) : x.id === 7 ? future(25) : x.id === 5 ? future(-2) : null; });
// Заявки на продвижение (общие для одного запуска теста)
function freshState() { return { reqs: [{ id: 1, created_at: iso(5), listing_id: 2, user_id: "u-shop-a", days: 30, status: "pending" }], seq: 1, log: [] }; }

const fresh = { id: "u-fresh", nickname: "raitorinkus", display_name: "Raitorinkus", account_type: "private", business_kind: null, company_name: null, created_at: iso(24 * 3), city: "Кишинёв", avatar: null };
async function install(page, opts = {}) {
  const empty = !!opts.empty;
  await page.route(/supabase\.co\/storage\/v1\/object\/public\/photos\/demo\/(\d+)/, (route) => {
    const id = route.request().url().match(/demo\/(\d+)/)[1];
    route.fulfill({ status: 200, contentType: "image/svg+xml", body: svgFor(id) });
  });
  const st = freshState();
  page.__promo = st;
  // По умолчанию тесты идут на «новой» базе (обновление №13 применено)
  if (!opts.oldDb) await page.addInitScript(() => { try { if (localStorage.getItem('db13') === null) localStorage.setItem('db13', 'true'); } catch (e) {} });
  const json = (route, body, status = 200) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
  // Загрузка фото в хранилище: запоминаем, что и какого размера отправлено
  await page.route(/supabase\.co\/storage\/v1\/object\/photos\//, (route) => {
    const r = route.request();
    // Хранилище со строгими правилами имён: файлы нового формата не принимает
    if (r.method() === "POST" && opts.strictNames && /-r2t?\./.test(r.url())) return json(route, { message: "new row violates row-level security policy" }, 403);
    if (r.method() === "POST") { st.log.push({ upload: decodeURIComponent(r.url().split("/object/photos/")[1]), bytes: (r.postDataBuffer() || Buffer.alloc(0)).length }); return json(route, { Key: "photos/x" }); }
    if (r.method() === "DELETE") { st.log.push({ remove: (r.postDataJSON() || {}).prefixes }); return json(route, []); }
    return json(route, []);
  });
  await page.route(/supabase\.co\/rest\/v1\/rpc\/(is_admin|promo_decide|promo_grant)/, (route) => {
    const name = route.request().url().match(/rpc\/(\w+)/)[1];
    const body = route.request().postDataJSON() || {};
    if (opts.oldDb) return json(route, { code: "PGRST202", message: "Could not find the function" }, 404);
    if (name === "is_admin") return json(route, !!opts.admin);
    if (!opts.admin) return json(route, { code: "42501", message: "Только для администратора" }, 403);
    if (name === "promo_decide") {
      const r = st.reqs.find((x) => x.id === body.p_id);
      if (!r || r.status !== "pending") return json(route, { message: "Заявка уже рассмотрена" }, 400);
      r.status = body.p_approve ? "active" : "rejected";
      if (body.p_approve) { const l = L.find((x) => x.id === r.listing_id); if (l) l.promoted_until = future(body.p_days || r.days); }
      return json(route, body.p_approve ? future(body.p_days || r.days) : null);
    }
    const l = L.find((x) => x.id === body.p_listing);
    if (!l) return json(route, { message: "Объявление не найдено" }, 400);
    l.promoted_until = body.p_days > 0 ? future(body.p_days) : null;
    return json(route, l.promoted_until);
  });
  await page.route(/supabase\.co\/rest\/v1\/promo_requests/, (route) => {
    const r = route.request(); const q = new URL(r.url()).searchParams;
    if (opts.oldDb) return json(route, { code: "PGRST205", message: "Could not find the table" }, 404);
    const eq = (k) => { const v = q.get(k); return v && v.startsWith("eq.") ? v.slice(3) : null; };
    const me = opts.userId || "u-shop-a";
    if (r.method() === "POST") {
      const b = r.postDataJSON();
      const row = { id: ++st.seq + 100, created_at: new Date().toISOString(), listing_id: b.listing_id, user_id: me, days: b.days || 30, status: "pending" };
      st.reqs.push(row);
      return json(route, row, 201);
    }
    if (r.method() === "DELETE") { st.reqs = st.reqs.filter((x) => String(x.id) !== eq("id")); page.__promo = st; return json(route, []); }
    let rows = st.reqs.slice();
    if (eq("status")) rows = rows.filter((x) => x.status === eq("status"));
    if (eq("user_id")) rows = rows.filter((x) => x.user_id === eq("user_id"));
    if (eq("listing_id")) rows = rows.filter((x) => String(x.listing_id) === eq("listing_id"));
    if (!opts.admin) rows = rows.filter((x) => x.user_id === me);
    rows = rows.map((x) => Object.assign({}, x, { listing: strip(L.find((l) => l.id === x.listing_id) || {}), seller: [shopA, shopB, priv, fresh].find((u) => u.id === x.user_id) || null }));
    return json(route, rows);
  });
  await page.route(/supabase\.co\/rest\/v1\//, (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const table = url.pathname.split("/").pop();
    // Заявки и функции продвижения обрабатывают свои обработчики выше
    if (/\/promo_requests|\/rpc\/(is_admin|promo_decide|promo_grant)/.test(url.pathname)) return route.fallback();
    const q = url.searchParams;
    const single = (req.headers()["accept"] || "").includes("vnd.pgrst.object");
    let rows = [];
    if (table === "listings" && opts.oldDb && /promoted_until/.test(url.search)) {
      return route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ code: "42703", message: "column listings.promoted_until does not exist" }) });
    }
    if (table === "listings" && !empty) {
      rows = L.map(strip);
      // Фото нового формата (два размера) у товара №1
      if (opts.r2) rows = rows.map((r) => (r.id === 1 ? Object.assign({}, r, { photos: ["demo/1-r2.webp"] }) : r));
      if ((q.get("promoted_until") || "").startsWith("gt.")) rows = rows.filter((r) => r.promoted_until && r.promoted_until > q.get("promoted_until").slice(3));
      const eq = (k) => { const v = q.get(k); return v && v.startsWith("eq.") ? v.slice(3) : null; };
      if (eq("id")) rows = rows.filter((r) => String(r.id) === eq("id"));
      if (eq("user_id")) rows = rows.filter((r) => String(r.user_id) === eq("user_id"));
      const inn = q.get("id"); if (inn && inn.startsWith("in.(")) { const ids = inn.slice(4, -1).split(","); rows = rows.filter((r) => ids.includes(String(r.id))); }
      if (eq("category")) rows = rows.filter((r) => r.category === eq("category"));
      if (eq("availability")) rows = rows.filter((r) => r.availability === eq("availability"));
      if (q.get("old_price") === "not.is.null") rows = rows.filter((r) => r.old_price !== null);
      if (q.get("id") && q.get("id").startsWith("neq.")) rows = rows.filter((r) => String(r.id) !== q.get("id").slice(4));
      const ord = q.get("order") || "";
      if (ord.startsWith("views")) rows.sort((a, b) => b.views - a.views);
      if (ord.startsWith("price.asc")) rows.sort((a, b) => (a.price === null) - (b.price === null) || a.price - b.price);
      if (ord.startsWith("price.desc")) rows.sort((a, b) => (a.price === null) - (b.price === null) || b.price - a.price);
      const total = rows.length;
      // Страницы: как в настоящем API, смещение приходит в заголовке Range или в параметре offset
      const range = (req.headers()["range"] || "").match(/^(\d+)-(\d+)$/);
      const off = range ? Number(range[1]) : Number(q.get("offset") || 0);
      const lim = range ? Number(range[2]) - Number(range[1]) + 1 : Number(q.get("limit") || 100);
      rows = rows.slice(off, off + lim);
      const headers = { "content-range": "0-" + Math.max(0, rows.length - 1) + "/" + total, "access-control-expose-headers": "content-range" };
      if (single) return route.fulfill({ status: 200, contentType: "application/json", headers, body: JSON.stringify(rows[0] || null) });
      return route.fulfill({ status: 200, contentType: "application/json", headers, body: JSON.stringify(rows) });
    }
    if (table === "profiles" && !empty) {
      rows = [shopA, shopB, priv, fresh];
      if ((q.get("account_type") || "") === "eq.business") rows = [shopA, shopB];
      if (q.get("nickname")) rows = rows.filter((r) => "eq." + r.nickname === q.get("nickname"));
      if (q.get("id") && q.get("id").startsWith("eq.")) rows = rows.filter((r) => "eq." + r.id === q.get("id"));
    }
    if (table === "rating_summary" && !empty) {
      rows = [{ target_id: shopA.id, role: "seller", avg: 4.8, count: 92 }, { target_id: shopB.id, role: "seller", avg: 4.7, count: 31 }, { target_id: priv.id, role: "seller", avg: 4.5, count: 4 }];
      const tid = q.get("target_id") || "";
      if (tid.startsWith("eq.")) rows = rows.filter((r) => r.target_id === tid.slice(3));
      if (tid.startsWith("in.(")) { const ids = tid.slice(4, -1).split(",").map((x) => x.replace(/"/g, "")); rows = rows.filter((r) => ids.includes(r.target_id)); }
    }
    if (single) return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(rows[0] || null) });
    route.fulfill({ status: 200, contentType: "application/json", headers: { "content-range": "0-0/" + rows.length }, body: JSON.stringify(rows) });
  });
}
const fakeSession = {
  access_token: "test", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: "test",
  user: { id: shopA.id, aud: "authenticated", email: "shop@example.com", app_metadata: { provider: "email" }, user_metadata: { name: "Андрей" } }
};
const freshSession = Object.assign({}, fakeSession, { user: { id: fresh.id, aud: "authenticated", email: "new@example.com", app_metadata: { provider: "email" }, user_metadata: { name: "Raitorinkus" } } });
module.exports = { install, fakeSession, freshSession };
