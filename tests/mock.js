// Тестовые данные для проверки дизайна: подменяем ответы Supabase только в тестовом браузере.
const now = Date.now();
const iso = (h) => new Date(now - h * 3600e3).toISOString();
const shopA = { id: "u-shop-a", nickname: "techmarket", display_name: "Андрей", account_type: "business", business_kind: "shop", company_name: "ТехноМаркет", created_at: iso(24 * 200), city: "Кишинёв", avatar: null,
  payment_info: "Карта MAIB 4356 96** **** 1234, Андрей П.\nВозможна рассрочка на 3 месяца." };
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
// Варианты одного товара (обновление базы №17): у телефона — память и цвет, у платья — размеры без своей цены
L.forEach((x) => { x.variants = x.id === 3 ? [{ n: "128 ГБ, синий" }, { n: "256 ГБ, синий", p: 16999 }, { n: "256 ГБ, чёрный", p: 16999 }, { n: "512 ГБ, чёрный", p: 19999 }] : x.id === 9 ? [{ n: "S" }, { n: "M" }, { n: "L" }] : []; });
// Что тест отправил в хранилище фото (общее для одной страницы)
// Заказы: №501 — новый заказ гостя магазину (shopA), №502 — принятый; №503 — покупка частного лица (fresh) у магазина
const snap = (id, v, q) => { const it = L.find((x) => x.id === id); const vr = (it.variants || []).find((x) => x.n === v); return { id, t: it.title, v: v || "", q, p: vr && vr.p != null ? vr.p : it.price, c: "MDL", ph: it.photos[0] || null }; };
const demoOrders = () => [
  { id: 501, created_at: iso(2), updated_at: null, seller_id: "u-shop-a", buyer_id: null, buyer_name: "Ион Чебан", buyer_phone: "+37369111222", delivery: "delivery", city: "Кишинёв", address: "ул. Штефана чел Маре, 12, кв. 5", comment: "Позвоните после 18:00", items: [snap(3, "256 ГБ, синий", 2), snap(1, "", 1)], status: "new", cancelled_by: null },
  { id: 502, created_at: iso(30), updated_at: iso(28), seller_id: "u-shop-a", buyer_id: "u-priv", buyer_name: "Иван", buyer_phone: "+37360555444", delivery: "pickup", city: "", address: "", comment: "", items: [snap(5, "", 1)], status: "accepted", cancelled_by: null },
  { id: 503, created_at: iso(50), updated_at: null, seller_id: "u-shop-a", buyer_id: "u-fresh", buyer_name: "Raitorinkus", buyer_phone: "+37378000111", delivery: "delivery", city: "Бельцы", address: "ул. Мира, 5", comment: "", items: [snap(2, "", 1)], status: "new", cancelled_by: null },
  { id: 504, created_at: iso(300), updated_at: iso(280), seller_id: "u-shop-a", buyer_id: null, buyer_name: "Ольга", buyer_phone: "+37379123456", delivery: "pickup", city: "", address: "", comment: "", items: [snap(13, "", 1)], status: "done", cancelled_by: null }
];
// Администрация и поддержка (обновление №19): жалобы и переписки для кабинета администратора
const T_USER = "11111111-1111-4111-8111-111111111111", T_GUEST = "22222222-2222-4222-8222-222222222222", T_CLOSED = "33333333-3333-4333-8333-333333333333";
const demoReports = () => [
  { id: 33, created_at: iso(1), reason: "Мошенничество: просит предоплату на карту", closed_at: null, listing_id: 4 },
  { id: 32, created_at: iso(5), reason: "Спам или реклама", closed_at: null, listing_id: 4 },
  { id: 31, created_at: iso(20), reason: "Товар уже продан", closed_at: null, listing_id: 13 },
  { id: 30, created_at: iso(200), reason: "Неверная категория", closed_at: iso(190), listing_id: 7 }
];
const demoThreads = () => [
  { id: T_GUEST, updated_at: iso(1), status: "open", unread_admin: 2, unread_user: 0, user_id: null, guest_name: "Ольга", messages: [
    { id: 11, at: iso(2), admin: false, body: "Здравствуйте! Оплатила заказ, а продавец не отвечает уже два дня." },
    { id: 12, at: iso(1), admin: false, body: "Заказ № 504, телефон продавца не берут." }] },
  { id: T_USER, updated_at: iso(6), status: "open", unread_admin: 0, unread_user: 1, user_id: "u-priv", guest_name: "", messages: [
    { id: 7, at: iso(8), admin: false, body: "Как поменять ник?" },
    { id: 8, at: iso(6), admin: true, body: "Кабинет → Профиль → поле «Ник». Сохраните — ссылка на страницу поменяется." }] },
  { id: T_CLOSED, updated_at: iso(300), status: "closed", unread_admin: 0, unread_user: 0, user_id: null, guest_name: "", messages: [
    { id: 3, at: iso(301), admin: false, body: "Спасибо, всё решилось." }] }
];
const demoLog = () => [
  { id: 2, created_at: iso(3), action: "delete_listing", target: "объявление 77 «Продам аккаунт в игре, срочно, дёшево», продавец 0b1c", note: "Запрещённый товар, три жалобы", admin: "raitorinkus" },
  { id: 1, created_at: iso(50), action: "grant_admin", target: "аккаунт 5f2e", note: "", admin: null }
];
// Заявки продавцов (обновление №20): ждёт решения, одобрен, отклонён
const demoSellers = () => ({
  "u-priv": { status: "pending", about: "Продаю свои вещи и технику: телефон, велосипед, детскую коляску. Живу в Бельцах, отправляю почтой.", phone: "+37369111222", note: "", updated_at: iso(3), decided_at: null },
  "u-shop-b": { status: "approved", about: "Магазин одежды в Кишинёве, свой склад.", phone: "+37360555666", note: "", updated_at: iso(400), decided_at: iso(390) },
  "u-shop-a": { status: "rejected", about: "Продаю всё подряд, пишите.", phone: "+37360777888", note: "Напишите, что именно вы продаёте.", updated_at: iso(30), decided_at: iso(20) }
});
function freshState() { return { log: [], orders: [], buyer: null, reports: [], threads: [], adminLog: [], admins: [], sellers: {}, removed: [], goneUsers: [], reviews: [
  { id: 1, created_at: iso(30), role: "seller", rating: 5, text: "Быстро и вежливо, товар как на фото.", author_id: "u-priv", guest_name: null, target_id: "u-shop-a", author: priv },
] }; }

const fresh = { id: "u-fresh", nickname: "raitorinkus", display_name: "Raitorinkus", account_type: "private", business_kind: null, company_name: null, created_at: iso(24 * 3), city: "Кишинёв", avatar: null };
async function install(page, opts = {}) {
  const empty = !!opts.empty;
  await page.route(/supabase\.co\/storage\/v1\/object\/public\/photos\/demo\/(\d+)/, (route) => {
    const id = route.request().url().match(/demo\/(\d+)/)[1];
    route.fulfill({ status: 200, contentType: "image/svg+xml", body: svgFor(id) });
  });
  const st = freshState();
  page.__store = st;
  // По умолчанию тесты идут на «новой» базе (обновление №13 применено); keepFlag — признак в браузере задаёт сам тест
  // opts.db — номер обновления базы (по умолчанию 16, самое новое); opts.oldDb — база вообще без обновлений
  const dbv = opts.oldDb ? 0 : (opts.db || 20);
  // opts.admin — вошедший пользователь администратор, в базе есть жалобы и обращения в поддержку;
  // opts.threads — переписки с поддержкой без прав администратора; opts.supportError — база отклоняет сообщение
  if (opts.admin) { st.reports = demoReports(); st.admins = [opts.userId || "u-shop-a"]; }
  if (opts.admin || opts.threads) st.threads = demoThreads();
  if (opts.adminLog) st.adminLog = demoLog();
  // opts.seller — статус вошедшего как продавца: none, pending, rejected, open (на сайте нет администраторов);
  // по умолчанию он одобрен. opts.sellers — в базе есть чужие заявки (см. demoSellers)
  if (opts.sellers) st.sellers = demoSellers();
  const sellerDefault = opts.seller || "approved";
  if (sellerDefault === "pending") st.sellers[opts.userId || "u-shop-a"] = { status: "pending", about: "Продаю мёд со своей пасеки в Оргееве, около 40 банок в сезон.", phone: "+37360123456", note: "", updated_at: iso(2), decided_at: null };
  if (sellerDefault === "rejected") st.sellers[opts.userId || "u-shop-a"] = { status: "rejected", about: "Продаю разное.", phone: "+37360123456", note: "Напишите, что именно вы продаёте и в каком городе.", updated_at: iso(20), decided_at: iso(5) };
  if (opts.removed) st.removed = opts.removed.slice();
  // opts.orders — в базе уже есть заказы (см. demoOrders); opts.buyer — сохранённый адрес покупателя
  if (opts.orders) st.orders = demoOrders();
  if (opts.buyer) st.buyer = Object.assign({ user_id: opts.userId || "u-shop-a" }, opts.buyer);
  const me = () => opts.userId || "u-shop-a";
  if (!opts.oldDb && !opts.keepFlag) await page.addInitScript((v) => { try {
    if (localStorage.getItem('db13') === null) localStorage.setItem('db13', 'true');
    if (v >= 16 && localStorage.getItem('db16') === null) localStorage.setItem('db16', 'true');
    if (v >= 17 && localStorage.getItem('db17') === null) localStorage.setItem('db17', 'true');
    if (v >= 18 && localStorage.getItem('db18') === null) localStorage.setItem('db18', 'true');
    if (v >= 19 && localStorage.getItem('db19') === null) localStorage.setItem('db19', 'true');
    if (v >= 20 && localStorage.getItem('db20') === null) localStorage.setItem('db20', 'true');
  } catch (e) {} }, dbv);
  const json = (route, body, status = 200) => route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
  // Загрузка фото в хранилище: запоминаем, что и какого размера отправлено
  await page.route(/supabase\.co\/storage\/v1\/object\/photos(\/|\?|$)/, (route) => {
    const r = route.request();
    // Хранилище со строгими правилами имён: файлы нового формата не принимает
    if (r.method() === "POST" && opts.strictNames && /-r2t?\./.test(r.url())) return json(route, { message: "new row violates row-level security policy" }, 403);
    if (r.method() === "POST") { st.log.push({ upload: decodeURIComponent(r.url().split("/object/photos/")[1]), bytes: (r.postDataBuffer() || Buffer.alloc(0)).length }); return json(route, { Key: "photos/x" }); }
    if (r.method() === "DELETE") { st.log.push({ remove: (r.postDataJSON() || {}).prefixes }); return json(route, []); }
    return json(route, []);
  });
  await page.route(/supabase\.co\/rest\/v1\//, (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const table = url.pathname.split("/").pop();
    // Номер обновления базы: по нему сайт понимает, что можно загружать 10 фото
    if (/\/rpc\/db_version$/.test(url.pathname)) {
      if (opts.oldDb) return route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ code: "PGRST202", message: "Could not find the function public.db_version without parameters in the schema cache" }) });
      return route.fulfill({ status: 200, contentType: "application/json", body: String(dbv) });
    }
    // Номер объявления без пропусков: opts.removed — номера «удалённых» объявлений
    const gone = st.removed;
    if (/\/rpc\/listing_no$/.test(url.pathname)) {
      const id = Number((req.postDataJSON() || {}).p_id);
      const alive = L.filter((x) => !gone.includes(x.id));
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(alive.some((x) => x.id === id) ? alive.filter((x) => x.id <= id).length : null) });
    }
    // Заказы (обновление №18): оформление, список в кабинете, смена статуса, сохранённый адрес покупателя
    const authed = /^Bearer test$/.test(req.headers()["authorization"] || "");
    const noFn = (name) => route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ code: "PGRST202", message: "Could not find the function public." + name + " in the schema cache" }) });
    const noTable = (name) => route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ code: "PGRST205", message: "Could not find the table 'public." + name + "' in the schema cache" }) });
    const raise = (message) => route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ code: "P0001", message }) });
    if (/\/rpc\/place_order$/.test(url.pathname)) {
      if (dbv < 18) return noFn("place_order");
      const b = req.postDataJSON() || {};
      st.log.push({ place_order: b, auth: authed });
      if (opts.orderError) return raise(opts.orderError);
      if (!/^\+373\d{8}$/.test(b.p_phone || "")) return raise("Укажите номер телефона Молдовы: +373 и 8 цифр.");
      const id = 600 + st.orders.length;
      st.orders.unshift({ id, created_at: new Date().toISOString(), updated_at: null, seller_id: b.p_seller, buyer_id: authed ? me() : null, buyer_name: b.p_name, buyer_phone: b.p_phone,
        delivery: b.p_delivery, city: b.p_city, address: b.p_address, comment: b.p_comment, items: (b.p_items || []).map((x) => snap(x.id, x.v, x.q)), status: "new", cancelled_by: null });
      return json(route, id);
    }
    if (/\/rpc\/set_order_status$/.test(url.pathname)) {
      if (dbv < 18) return noFn("set_order_status");
      const b = req.postDataJSON() || {};
      const o = st.orders.find((x) => x.id === Number(b.p_id));
      st.log.push({ set_order_status: b });
      if (!o) return raise("Заказ не найден.");
      o.status = b.p_status; o.updated_at = new Date().toISOString();
      if (b.p_status === "cancelled") o.cancelled_by = o.seller_id === me() ? "seller" : "buyer";
      return json(route, b.p_status);
    }
    if (table === "orders") {
      if (dbv < 18) return noTable("orders");
      const eqv = (k) => { const v = url.searchParams.get(k); return v && v.startsWith("eq.") ? v.slice(3) : null; };
      let out = authed ? st.orders.filter((o) => o.seller_id === me() || o.buyer_id === me()) : [];
      if (eqv("seller_id")) out = out.filter((o) => o.seller_id === eqv("seller_id"));
      if (eqv("buyer_id")) out = out.filter((o) => o.buyer_id === eqv("buyer_id"));
      if (eqv("status")) out = out.filter((o) => o.status === eqv("status"));
      const headers = { "content-range": (out.length ? "0-" + (out.length - 1) : "*") + "/" + out.length, "access-control-expose-headers": "content-range" };
      if (req.method() === "HEAD") return route.fulfill({ status: 200, headers, body: "" });
      return route.fulfill({ status: 200, contentType: "application/json", headers, body: JSON.stringify(out) });
    }
    if (table === "buyer_info") {
      if (dbv < 18) return noTable("buyer_info");
      if (req.method() === "POST") {
        const b = req.postDataJSON() || {};
        st.log.push({ buyer_info: b, auth: authed });
        st.buyer = Object.assign({ full_name: "", phone: "", city: "", address: "" }, st.buyer || {}, b);
        return route.fulfill({ status: 201, contentType: "application/json", body: "" });
      }
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(authed && st.buyer ? st.buyer : null) });
    }
    // Одобрение продавцов (обновление №20): можно ли вошедшему продавать
    const sellerOf = (id) => {
      if (st.admins.includes(id)) return { status: "approved" };
      if (st.sellers[id]) return st.sellers[id];
      return { status: sellerDefault === "pending" || sellerDefault === "rejected" ? "none" : sellerDefault };
    };
    const sellerOk = () => dbv < 20 || (authed && ["approved", "open"].includes(sellerOf(me()).status));
    if (table === "listings" && ["POST", "PATCH"].includes(req.method())) {
      st.log.push({ listing_write: req.method(), ok: sellerOk() });
      if (!sellerOk()) return route.fulfill({ status: 403, contentType: "application/json", body: JSON.stringify({ code: "42501", message: 'new row violates row-level security policy for table "listings"' }) });
    }
    // Администрация и поддержка (обновление №19)
    const fn = (url.pathname.match(/\/rpc\/((?:admin|support|seller)_[a-z_]+|is_admin)$/) || [])[1];
    if (fn) {
      if (dbv < 19 || (dbv < 20 && /seller/.test(fn))) return noFn(fn);
      const b = req.postDataJSON() || {};
      const admin = authed && st.admins.includes(me());
      const people = [shopA, shopB, priv, fresh].filter((r) => !st.goneUsers.includes(r.id));
      const byId = (id) => people.find((r) => r.id === id) || null;
      const live = L.filter((x) => !st.removed.includes(x.id) && !st.goneUsers.includes(x.user_id));
      const openReports = () => st.reports.filter((r) => !r.closed_at && live.some((x) => x.id === r.listing_id));
      if (fn === "is_admin") return json(route, admin);
      // --- посетитель ---
      const mine = () => (authed ? st.threads.find((t) => t.user_id === me()) : st.threads.find((t) => t.id === b.p_thread && !t.user_id)) || null;
      if (fn === "support_unread") { const t = mine(); return json(route, t ? t.unread_user : 0); }
      if (fn === "support_read") {
        const t = mine();
        if (!t) return json(route, { thread: null, messages: [] });
        t.unread_user = 0;
        return json(route, { thread: t.id, status: t.status, messages: t.messages });
      }
      if (fn === "support_send") {
        st.log.push({ support_send: b, auth: authed });
        if (opts.supportError) return raise(opts.supportError);
        let t = mine();
        if (!t) {
          t = { id: authed ? "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1" : "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1", updated_at: new Date().toISOString(), status: "open",
            unread_admin: 0, unread_user: 0, user_id: authed ? me() : null, guest_name: authed ? "" : (b.p_name || ""), messages: [] };
          st.threads.unshift(t);
        }
        t.messages.push({ id: 900 + st.log.length, at: new Date().toISOString(), admin: false, body: String(b.p_body || "").trim() });
        t.status = "open"; t.unread_admin += 1; t.updated_at = new Date().toISOString();
        return json(route, t.id);
      }
      // --- заявка продавца ---
      if (fn === "seller_status") {
        if (!authed) return json(route, { status: "none" });
        const r = sellerOf(me());
        return json(route, r.status === "approved" || r.status === "open" || r.status === "none" ? { status: r.status }
          : { status: r.status, about: r.about, phone: r.phone, note: r.note, at: r.updated_at });
      }
      if (fn === "seller_apply") {
        st.log.push({ seller_apply: b, auth: authed });
        if (!authed) return route.fulfill({ status: 403, contentType: "application/json", body: JSON.stringify({ code: "42501", message: "Войдите в аккаунт, чтобы подать заявку." }) });
        if (opts.sellerError) return raise(opts.sellerError);
        const about = String(b.p_about || "").trim();
        if (about.length < 20 || about.length > 1000) return raise("Расскажите о себе и товарах подробнее: от 20 до 1000 знаков.");
        if (!/^\+373\d{8}$/.test(String(b.p_phone || ""))) return raise("Укажите телефон Молдовы: +373 и 8 цифр.");
        st.sellers[me()] = { status: "pending", about, phone: b.p_phone, note: "", updated_at: new Date().toISOString(), decided_at: null };
        return json(route, "pending");
      }
      // --- администрация ---
      st.log.push({ [fn]: b });
      if (!admin) return route.fulfill({ status: 403, contentType: "application/json", body: JSON.stringify({ code: "42501", message: "Это действие доступно только администрации сайта." }) });
      const note = (action, target) => st.adminLog.unshift({ id: 1 + st.adminLog.length, created_at: new Date().toISOString(), action, target, note: b.p_reason || "", admin: (byId(me()) || {}).nickname || null });
      if (fn === "admin_stats") return json(route, { users: people.length, listings: live.length, reviews: st.reviews.length, orders: st.orders.length,
        reports: openReports().length, support: st.threads.filter((t) => t.status === "open" && t.unread_admin > 0).length,
        sellers: dbv < 20 ? undefined : Object.keys(st.sellers).filter((id) => st.sellers[id].status === "pending" && byId(id)).length });
      if (fn === "admin_seller_requests") {
        const want = ["pending", "approved", "rejected"].includes(b.p_status) ? b.p_status : "pending";
        return json(route, Object.keys(st.sellers).filter((id) => st.sellers[id].status === want && byId(id)).map((id) => { const u = byId(id), r = st.sellers[id];
          return { user_id: id, status: r.status, about: r.about, phone: r.phone, note: r.note, updated_at: r.updated_at, decided_at: r.decided_at,
            nickname: u.nickname, display_name: u.display_name, company_name: u.company_name, account_type: u.account_type, business_kind: u.business_kind, avatar: u.avatar, since: u.created_at,
            listings: live.filter((x) => x.user_id === id).length }; }));
      }
      if (fn === "admin_seller_decide") {
        const u = byId(b.p_user);
        if (!u) return raise("Пользователь не найден.");
        const was = (st.sellers[u.id] || {}).status;
        if (!b.p_ok && String(b.p_note || "").trim().length < 3) return raise("Напишите причину — её увидит человек.");
        st.sellers[u.id] = Object.assign({ about: "", phone: "" }, st.sellers[u.id], { status: b.p_ok ? "approved" : "rejected", note: b.p_ok ? "" : String(b.p_note).trim(), decided_at: new Date().toISOString() });
        st.adminLog.unshift({ id: 1 + st.adminLog.length, created_at: new Date().toISOString(), action: b.p_ok ? "approve_seller" : was === "approved" ? "revoke_seller" : "reject_seller",
          target: "аккаунт " + u.id + " @" + u.nickname, note: b.p_ok ? "" : String(b.p_note).trim(), admin: (byId(me()) || {}).nickname || null });
        return json(route, b.p_ok ? "approved" : "rejected");
      }
      if (fn === "admin_reports") {
        const open = b.p_open !== false;
        return json(route, st.reports.filter((r) => !r.closed_at === open && live.some((x) => x.id === r.listing_id)).map((r) => {
          const l = live.find((x) => x.id === r.listing_id);
          return Object.assign({}, r, { title: l.title, photo: l.photos[0] || null, user_id: l.user_id, nickname: l.seller.nickname,
            open_count: st.reports.filter((x) => x.listing_id === r.listing_id && !x.closed_at).length });
        }));
      }
      if (fn === "admin_close_report") { const r = st.reports.find((x) => x.id === Number(b.p_id)); if (r) r.closed_at = new Date().toISOString(); return json(route, r ? 1 : 0); }
      if (fn === "admin_delete_listing") {
        const l = live.find((x) => x.id === Number(b.p_id));
        if (!l) return raise("Объявление не найдено.");
        st.removed.push(l.id);
        note("delete_listing", "объявление " + l.id + " «" + l.title + "», продавец " + l.user_id);
        return json(route, l.photos);
      }
      if (fn === "admin_delete_review") {
        const i = st.reviews.findIndex((r) => r.id === Number(b.p_id));
        if (i < 0) return raise("Отзыв не найден.");
        const r = st.reviews.splice(i, 1)[0];
        note("delete_review", "отзыв " + r.id + " о " + r.target_id + " (" + r.rating + "★): " + (r.text || ""));
        return json(route, null);
      }
      if (fn === "admin_delete_user") {
        if (b.p_user === me()) return raise("Свой аккаунт удаляют в кабинете, вкладка «Вход и безопасность».");
        if (st.admins.includes(b.p_user)) return raise("Сначала снимите с этого человека права администратора.");
        const u = byId(b.p_user);
        if (!u) return raise("Пользователь не найден.");
        const files = live.filter((x) => x.user_id === u.id).reduce((a, x) => a.concat(x.photos), []);
        st.goneUsers.push(u.id);
        note("delete_user", "аккаунт " + u.id + " @" + u.nickname);
        return json(route, files);
      }
      if (fn === "admin_users") {
        const s = String(b.p_q || "").trim().toLowerCase();
        return json(route, people.filter((u) => !s || [u.nickname, u.display_name, u.company_name || ""].some((x) => x.toLowerCase().includes(s))).map((u) => ({
          id: u.id, nickname: u.nickname, display_name: u.display_name, company_name: u.company_name, account_type: u.account_type, avatar: u.avatar, created_at: u.created_at,
          listings: live.filter((x) => x.user_id === u.id).length, reports: openReports().filter((r) => live.find((x) => x.id === r.listing_id).user_id === u.id).length,
          is_admin: st.admins.includes(u.id) })));
      }
      if (fn === "admin_reviews") {
        const s = String(b.p_q || "").trim().toLowerCase();
        return json(route, st.reviews.map((r) => { const a = byId(r.author_id), t = byId(r.target_id); return { id: r.id, created_at: r.created_at, role: r.role, rating: r.rating, text: r.text, guest_name: r.guest_name,
          author: a ? a.nickname : null, target: t ? t.nickname : null, target_name: t ? (t.company_name || t.display_name) : null }; })
          .filter((r) => !s || [r.text, r.guest_name, r.author, r.target].some((x) => String(x || "").toLowerCase().includes(s))));
      }
      if (fn === "admin_set_admin") {
        if (!b.p_on && b.p_user === me()) return raise("Снять права с самого себя нельзя. Попросите другого администратора.");
        st.admins = st.admins.filter((x) => x !== b.p_user);
        if (b.p_on) st.admins.push(b.p_user);
        note(b.p_on ? "grant_admin" : "revoke_admin", "аккаунт " + b.p_user);
        return json(route, !!b.p_on);
      }
      if (fn === "admin_log_list") return json(route, st.adminLog);
      if (fn === "support_admin_threads") {
        const open = b.p_open !== false;
        return json(route, st.threads.filter((t) => (t.status === "open") === open).map((t) => { const u = byId(t.user_id); return { id: t.id, updated_at: t.updated_at, status: t.status, unread_admin: t.unread_admin,
          user_id: t.user_id, nickname: u ? u.nickname : null, name: u ? u.display_name : (t.guest_name || null), last: (t.messages[t.messages.length - 1] || {}).body || null }; }));
      }
      const th = st.threads.find((t) => t.id === b.p_thread);
      if (fn === "support_admin_read") { if (th) th.unread_admin = 0; return json(route, th ? th.messages : []); }
      if (fn === "support_admin_reply") {
        if (!th) return raise("Переписка не найдена.");
        th.messages.push({ id: 900 + st.log.length, at: new Date().toISOString(), admin: true, body: String(b.p_body || "").trim() });
        th.unread_user += 1; th.unread_admin = 0; th.updated_at = new Date().toISOString();
        return json(route, th.messages[th.messages.length - 1].id);
      }
      if (fn === "support_admin_close") { if (th) { th.status = b.p_open ? "open" : "closed"; th.unread_admin = 0; } return json(route, b.p_open ? "open" : "closed"); }
      return noFn(fn);
    }
    // Отзывы: читаем и добавляем (в том числе без входа — с именем гостя)
    if (table === "reviews") {
      if (req.method() === "POST") {
        const b = req.postDataJSON() || {};
        if (dbv < 16 && (b.guest_name || !req.headers()["authorization"])) return route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ code: "42501", message: "new row violates row-level security policy" }) });
        st.log.push({ review: b, auth: req.headers()["authorization"] || "" });
        st.reviews.unshift(Object.assign({ id: 100 + st.reviews.length, created_at: new Date().toISOString(), author_id: b.guest_name ? null : (opts.userId || "u-shop-a"), author: null, guest_name: null }, b));
        return route.fulfill({ status: 201, contentType: "application/json", body: "[]" });
      }
      const tid = (url.searchParams.get("target_id") || "").replace(/^eq\./, "");
      const role = (url.searchParams.get("role") || "").replace(/^eq\./, "");
      const out = st.reviews.filter((r) => (!tid || r.target_id === tid) && (!role || r.role === role));
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(out) });
    }
    const q = url.searchParams;
    const single = (req.headers()["accept"] || "").includes("vnd.pgrst.object");
    let rows = [];
    if (table === "listings" && !empty) {
      rows = L.filter((x) => !st.removed.includes(x.id) && !st.goneUsers.includes(x.user_id)).map(strip);
      if (dbv < 17) rows.forEach((r) => { delete r.variants; });
      // Фото нового формата (два размера) у товара №1
      if (opts.r2) rows = rows.map((r) => (r.id === 1 ? Object.assign({}, r, { photos: ["demo/1-r2.webp"] }) : r));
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
      rows = [shopA, shopB, priv, fresh].filter((r) => !st.goneUsers.includes(r.id));
      if ((q.get("account_type") || "") === "eq.business") rows = rows.filter((r) => r.account_type === "business");
      if (q.get("nickname")) rows = rows.filter((r) => "eq." + r.nickname === q.get("nickname"));
      if (q.get("id") && q.get("id").startsWith("eq.")) rows = rows.filter((r) => "eq." + r.id === q.get("id"));
      if (q.get("id") && q.get("id").startsWith("in.(")) { const ids = q.get("id").slice(4, -1).split(",").map((x) => x.replace(/"/g, "")); rows = rows.filter((r) => ids.includes(r.id)); }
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
module.exports = { install, fakeSession, freshSession, T_USER, T_GUEST, T_CLOSED };
