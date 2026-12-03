/* ===== Доска объявлений: логика сайта ===== */
(() => {
  "use strict";

  const C = window.APP_CONFIG;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const view = $("#view");

  /* ---------- Иконки (свои SVG, без внешних библиотек) ---------- */
  const ICONS = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    filter: '<path d="M3 5h18M6 12h12M10 19h4"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    flag: '<path d="M4 22V4m0 0h13l-2 4 2 4H4"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 8.6 8.6 0 0 1-3.8-.9L3 20l1.1-4.6A8.4 8.4 0 1 1 21 11.5z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    up: '<path d="m18 15-6-6-6 6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    pencil: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>',
    c_phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    c_scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
    c_cake: '<path d="M4 21h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z"/><path d="M4 16.5c1.3 0 2-.9 4-.9s2.7.9 4 .9 2-.9 4-.9 2.7.9 4 .9"/><path d="M12 12V8"/><path d="M12 8a1.5 1.5 0 0 1-1.5-1.5C10.5 5.5 12 4 12 4s1.5 1.5 1.5 2.5A1.5 1.5 0 0 1 12 8z"/>',
    c_cube: '<path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
    c_spool: '<path d="M6 3h12M6 21h12"/><rect x="8" y="5" width="8" height="14" rx="1"/><path d="M8 9h8M8 13h8"/>',
    c_shirt: '<path d="M20.4 6.6 16 4a4 4 0 0 1-8 0L3.6 6.6a1 1 0 0 0-.5 1.2l1.2 3.3a1 1 0 0 0 1.2.6L7 11v9a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-9l1.5.7a1 1 0 0 0 1.2-.6l1.2-3.3a1 1 0 0 0-.5-1.2z"/>',
    c_sofa: '<path d="M20 9V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v2"/><path d="M2 11a2 2 0 0 1 4 0v3h12v-3a2 2 0 0 1 4 0v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z"/><path d="M6 18v2M18 18v2"/>',
    c_blocks: '<rect x="3" y="12" width="8" height="8" rx="1"/><rect x="13" y="12" width="8" height="8" rx="1"/><rect x="8" y="3" width="8" height="8" rx="1"/>',
    c_palette: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16a6 6 0 0 0 6-6c0-4.9-4.5-8.6-10-8.6z"/>',
    c_spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z"/>',
    c_box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    bag: '<path d="M5 8h14l-1.2 12.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    fire: '<path d="M12 22c4.4 0 7-2.9 7-6.6 0-3.4-2.3-5.6-4-7.4-.4 2-1.4 3.2-2.6 3.8.3-3.5-1.4-6.6-4.4-8.8.2 3.4-2.1 5.6-3.4 7.6A7.7 7.7 0 0 0 5 15.4C5 19.1 7.6 22 12 22z"/>',
    shop: '<path d="M3 9 4.5 4h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 6h.01M15 6h.01M9 10h.01M15 10h.01M9 14h.01M15 14h.01M10 22v-4h4v4"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    devices: '<rect x="2" y="4" width="14" height="10" rx="2"/><path d="M6 18h6M9 14v4"/><rect x="17" y="8" width="5" height="12" rx="1.5"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-1.8 10.5a1 1 0 0 1-1 .8H5.8a1 1 0 0 1-1-.8z"/><path d="M7 22h10"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/>',
    truck: '<path d="M1 4h14v12H1zM15 9h4l4 4v3h-8z"/><circle cx="6" cy="18.5" r="2"/><circle cx="18" cy="18.5" r="2"/>',
    wallet: '<rect x="2" y="5" width="20" height="15" rx="2.5"/><path d="M2 10h20M16 15h2"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M1.5 21a7.5 7.5 0 0 1 15 0"/><path d="M16 3.2a4 4 0 0 1 0 7.6M22.5 21a7.5 7.5 0 0 0-4.5-6.9"/>',
    cart: '<circle cx="9.5" cy="20" r="1.6"/><circle cx="17.5" cy="20" r="1.6"/><path d="M2.5 3.5h2.6l2.4 11.6a1.8 1.8 0 0 0 1.8 1.4h8.4a1.8 1.8 0 0 0 1.8-1.4L21 7.5H6"/>',
    catalog: '<rect x="3" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2.2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2"/><circle cx="17.25" cy="17.25" r="3.9"/>',
    sell: '<rect x="3" y="3" width="18" height="18" rx="6"/><path d="M12 8v8M8 12h8"/>'
  };
  function svg(name) {
    const fill = name === "heartFill" ? "currentColor" : "none";
    const body = ICONS[name === "heartFill" ? "heart" : name] || "";
    return '<svg viewBox="0 0 24 24" fill="' + fill + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  }
  function icon(name, cls) {
    const s = document.createElement("span");
    s.className = "ic" + (cls ? " " + cls : "");
    s.innerHTML = svg(name); // только наши константы, не данные пользователей
    return s;
  }


  /* ---------- Создание элементов: тексты всегда как текст, не HTML ---------- */
  const PROPS = ["value", "checked", "disabled", "hidden", "selected"];
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    const add = (k) => {
      if (k === null || k === undefined || k === false) return;
      if (Array.isArray(k)) { k.forEach(add); return; }
      el.append(k instanceof Node ? k : document.createTextNode(String(k)));
    };
    kids.forEach(add);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === "class") el.className = v;
        else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
        else if (PROPS.includes(k)) el[k] = v;
        else if (k === "style") el.style.cssText = String(v);
        else el.setAttribute(k, v === true ? "" : String(v));
      }
    }
    return el;
  }

  /* ---------- Хранилище браузера ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* ---------- Если библиотека не загрузилась ---------- */
  if (!C || !window.supabase) {
    view.replaceChildren(h("div", { class: "state" },
      h("div", { class: "state-ico" }, "⚠️"),
      h("h2", null, "Не удалось загрузить сайт"),
      h("p", null, "Проверьте интернет и обновите страницу.")));
    return;
  }
  // «Запомнить меня»: сессия в localStorage (остаётся) или в sessionStorage (до закрытия браузера)
  const REMEMBER_KEY = "rememberMe";
  const remembered = () => { try { return localStorage.getItem(REMEMBER_KEY) !== "0"; } catch (e) { return true; } };
  function setRemember(on) { try { localStorage.setItem(REMEMBER_KEY, on ? "1" : "0"); } catch (e) {} }
  const authStorage = {
    getItem(k) { try { return (remembered() ? localStorage : sessionStorage).getItem(k); } catch (e) { return null; } },
    setItem(k, v) { try { (remembered() ? localStorage : sessionStorage).setItem(k, v); } catch (e) {} },
    removeItem(k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} }
  };
  const db = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, {
    auth: { storage: authStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  const CAT = new Map(C.CATEGORIES.map((c) => [c.id, c]));
  const OTHER = { id: "other", name: "Другое", icon: "📦", color: "#64748b" };
  const PHOTO_BASE = C.SUPABASE_URL.replace(/\/$/, "") + "/storage/v1/object/public/photos/";
  // Обновление базы №13 (до 10 фото в объявлении, файл supabase/update-13-photos.sql).
  // Сайт сам замечает, применено ли оно: признак хранится в браузере и перепроверяется при каждом открытии.
  const DB13 = store.get("db13", false) === true;
  // Обновление базы №16 (supabase/update-16-reviews-payments.sql): отзывы без входа, реквизиты продавца,
  // номер объявления без пропусков. Без него сайт работает по-старому.
  const DB16 = store.get("db16", false) === true;
  // Обновление базы №17 (supabase/update-17-variants.sql): варианты товара в одном объявлении.
  const DB17 = store.get("db17", false) === true;
  // Обновление базы №18 (supabase/update-18-orders.sql): заказы с адресом, раздел «Заказы» в кабинете,
  // сохранённый адрес покупателя. Без него корзина только составляет сообщение продавцу.
  const DB18 = store.get("db18", false) === true;
  // Обновление базы №19 (supabase/update-19-admin-support.sql): кабинет администратора и чат с поддержкой.
  // Без него ссылки на поддержку и раздел администрации скрыты.
  const DB19 = store.get("db19", false) === true;
  // Обновление базы №20 (supabase/update-20-seller-approval.sql): продавать может только тот, чью заявку
  // одобрила администрация. Без него объявления размещает любой вошедший, как раньше.
  const DB20 = store.get("db20", false) === true;
  const maxPhotos = () => (DB13 ? C.MAX_PHOTOS : Math.min(C.MAX_PHOTOS, 8));
  // Серверная часть сайта (Cloudflare Workers, папка worker/). Есть не на каждом адресе: на GitHub Pages её нет.
  // Сайт сам проверяет это при открытии и запоминает ответ; всё, что зависит от сервера, без него работает по-старому.
  let API = store.get("api", false) === true;
  const LIST_FIELDS = "id,created_at,user_id,title,price,old_price,currency,category,subcategory,availability,make_days,city,photos,condition,views" + (DB17 ? ",variants" : "");
  const SELLER_COLS = "nickname,display_name,account_type,business_kind,company_name";
  const PAY_COL = DB16 ? ",payment_info" : "";
  const LIST_SELECT = LIST_FIELDS + ",seller:profiles(" + SELLER_COLS + ")";
  const ITEM_SELECT = "id,created_at,updated_at,user_id,title,description,price,old_price,currency,category,subcategory,availability,make_days,attrs,city,photos,views,condition,seller_name,contact_visibility," + (DB17 ? "variants," : "") +
    "seller:profiles(id,created_at,avatar,city," + SELLER_COLS + PAY_COL + ")";
  const PROFILE_FIELDS = "id,created_at,nickname,display_name,bio,account_type,business_kind,company_name,city,avatar,contact_visibility" + PAY_COL;
  const KIND = { shop: "Магазин", company: "Компания", manufacturer: "Производитель" };
  const CUR = { MDL: "MDL", EUR: "€", USD: "$" };
  const COOLDOWN_MS = 60 * 1000;

  /* ---------- Аккаунт ---------- */
  let session = null;
  const user = () => (session && session.user) || null;
  function userIdent(u) { return (u && (u.email || (u.phone ? "+" + String(u.phone).replace(/^\+/, "") : ""))) || "Пользователь"; }
  function userName(u) {
    const m = (u && u.user_metadata) || {};
    return m.name || m.full_name || m.user_name || (u && u.email ? u.email.split("@")[0] : userIdent(u));
  }
  // Профиль текущего пользователя (публичная карточка продавца)
  let myProfile = null;
  const profileReady = () => !!(user() && myProfile && myProfile.id === user().id);
  async function loadMyProfile() {
    const u = user();
    if (!u) { myProfile = null; paintAuth(); return null; }
    const { data } = await db.from("profiles").select(PROFILE_FIELDS).eq("id", u.id).maybeSingle();
    myProfile = data || null;
    paintAuth();
    loadNewOrders();
    adminReady = loadAdmin().catch(() => {});
    sellerReady = loadSeller().catch(() => {});
    loadSupportUnread();
    return myProfile;
  }
  // Сколько новых заказов ждёт продавца: число на вкладке «Заказы». На значке «Кабинет» в шапке — всё,
  // что ждёт человека: новые заказы, ответы поддержки, а у администратора ещё жалобы и обращения.
  let newOrders = 0;
  let isAdmin = false, adminTodo = 0, supportUnread = 0;
  let adminReady = Promise.resolve();
  // Одобрение продавцов (обновление №20). status: open — проверка не включена (на сайте ещё нет администраторов),
  // none — заявки нет, pending — ждёт решения, approved — можно продавать, rejected — отказ (причина в note).
  let seller = { status: "open" };
  let sellerReady = Promise.resolve();
  const canSell = () => !DB20 || seller.status === "approved" || seller.status === "open";
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function paintOrderBadges() {
    paintBadge("[data-order-count]", newOrders);
    paintBadge("[data-support-count]", supportUnread);
    paintBadge("[data-admin-count]", isAdmin ? adminTodo : 0);
    paintBadge("[data-acc-count]", user() ? newOrders + supportUnread + (isAdmin ? adminTodo : 0) : 0);
  }
  // У гостя переписка с поддержкой привязана к браузеру: её код лежит здесь и служит ключом
  function supportKey() {
    if (user()) return null;
    const t = store.get("supportThread", "");
    return UUID.test(t) ? t : null;
  }
  async function loadAdminTodo() {
    const { data, error } = await db.rpc("admin_stats");
    if (error || !data) return null;
    adminTodo = (Number(data.reports) || 0) + (Number(data.support) || 0) + (Number(data.sellers) || 0);
    paintOrderBadges();
    return data;
  }
  async function loadAdmin() {
    if (!DB19 || !user()) { isAdmin = false; adminTodo = 0; paintOrderBadges(); return; }
    const me = user().id;
    const { data, error } = await db.rpc("is_admin");
    if (!user() || user().id !== me) return;
    isAdmin = !error && data === true;
    adminTodo = 0;
    paintOrderBadges();
    if (isAdmin) await loadAdminTodo();
  }
  async function loadSeller(rerender) {
    if (!DB20 || !user()) { seller = { status: "open" }; return; }
    const me = user().id;
    const { data, error } = await db.rpc("seller_status");
    if (!user() || user().id !== me) return;
    // При сбое сети форму не прячем: решает всё равно база
    if (error || !data || !data.status) return;
    seller = data;
    // Сообщаем о решении администрации один раз — когда статус изменился с прошлого захода
    const key = me + ":" + data.status, was = store.get("sellerSeen", "");
    if (was !== key && !/^#\/new(\?|$)/.test(location.hash)) {
      if (data.status === "approved" && was === me + ":pending")
        toast("Заявку одобрили — можно размещать объявления", "success", { href: "#/new", label: "Разместить" });
      else if (data.status === "rejected" && (was === me + ":pending" || was === me + ":approved"))
        toast(was === me + ":approved" ? "Администрация отозвала разрешение продавать" : "Заявку продавца отклонили", "error", { href: "#/new", label: "Подробнее" });
    }
    store.set("sellerSeen", key);
    // Человек ждал на странице заявки — показываем ему форму объявления (или отказ) сразу
    if (rerender && was !== key && /^#\/(new|edit\/)/.test(location.hash)) router();
  }
  async function loadSupportUnread() {
    if (!DB19) return;
    const key = supportKey();
    if (!user() && !key) { if (supportUnread) { supportUnread = 0; paintOrderBadges(); } return; }
    const { data, error } = await db.rpc("support_unread", { p_thread: key });
    if (error) return;
    const was = supportUnread;
    supportUnread = Number(data) || 0;
    paintOrderBadges();
    // Уведомление — один раз на каждый новый ответ, а не при каждом открытии сайта
    let told = 0;
    try { told = Number(sessionStorage.getItem("supportTold")) || 0; } catch (e) {}
    if (supportUnread > was && supportUnread > told && !/^#\/support(\?|$)/.test(location.hash))
      toast("Поддержка ответила вам", "success", { href: "#/support", label: "Открыть" });
    try { sessionStorage.setItem("supportTold", String(supportUnread)); } catch (e) {}
  }
  async function loadNewOrders() {
    if (!DB18 || !user()) { newOrders = 0; paintOrderBadges(); return; }
    const { count, error } = await db.from("orders").select("id", { count: "exact", head: true }).eq("seller_id", user().id).eq("status", "new");
    if (error) return;
    newOrders = count || 0;
    paintOrderBadges();
  }
  function sellerTitle(p) {
    if (!p) return "Продавец";
    if (p.account_type === "business" && p.company_name) return p.company_name;
    return p.display_name || p.nickname || "Продавец";
  }
  function sellerBadge(p) {
    if (!p || !p.account_type) return "";
    return p.account_type === "business" ? (KIND[p.business_kind] || "Компания") : "Частное лицо";
  }
  function avatarSrc(p) {
    if (!p || !p.avatar) return "";
    return /^https:\/\//.test(p.avatar) ? p.avatar : photoUrl(p.avatar);
  }
  function avatarNode(p, cls) {
    const name = sellerTitle(p);
    const el = h("div", { class: "avatar " + (cls || "") + (p && p.account_type === "business" ? " biz" : "") });
    const src = avatarSrc(p);
    if (src) {
      const img = h("img", { src, alt: "", referrerpolicy: "no-referrer", loading: "lazy" });
      img.addEventListener("error", () => { el.replaceChildren(name.charAt(0).toUpperCase()); });
      el.append(img);
    } else el.append(name.charAt(0).toUpperCase());
    return el;
  }
  function badgeNode(p) {
    const b = sellerBadge(p);
    if (!b) return null;
    return h("span", { class: "acc-badge " + (p.account_type === "business" ? "biz" : "") }, p.account_type === "business" ? icon("shop") : icon("user"), b);
  }
  function starsNode(avg, count, label) {
    const pct = Math.max(0, Math.min(100, (Number(avg) || 0) / 5 * 100));
    return h("span", { class: "stars-line" },
      h("span", { class: "stars", "aria-label": "Рейтинг " + (avg || 0) + " из 5" },
        h("span", { class: "stars-bg" }, "★★★★★"), h("span", { class: "stars-fg", style: "width:" + pct + "%" }, "★★★★★")),
      count ? h("b", null, Number(avg).toFixed(1).replace(".", ",")) : null,
      h("small", null, count ? count + " " + plural(count, "отзыв", "отзыва", "отзывов") : "нет отзывов"),
      label ? h("small", { class: "muted" }, label) : null);
  }
  async function loadRatings(userId) {
    const out = { seller: { avg: 0, count: 0 }, buyer: { avg: 0, count: 0 } };
    const { data } = await db.from("rating_summary").select("role,avg,count").eq("target_id", userId);
    (data || []).forEach((r) => { if (out[r.role]) out[r.role] = { avg: Number(r.avg) || 0, count: r.count || 0 }; });
    return out;
  }
  function paintAuth() {
    const u = user();
    $$("[data-auth-label]").forEach((el) => { el.textContent = u ? "Кабинет" : "Войти"; });
    const hu = $("#hdUser .hd-ava");
    if (hu) hu.replaceChildren(u && myProfile ? avatarNode(myProfile) : icon("user"));
    if (!u) { seller = { status: "open" }; sellerReady = Promise.resolve(); }
    if (!u && (newOrders || isAdmin || adminTodo || supportUnread)) {
      newOrders = 0; isAdmin = false; adminTodo = 0; supportUnread = 0; adminReady = Promise.resolve();
      paintOrderBadges();
    }
  }
  async function logout() {
    try { await db.auth.signOut(); } catch (e) {}
    session = null;
    myProfile = null;
    paintAuth();
    toast("Вы вышли из аккаунта");
    location.hash = "#/";
  }

  /* ---------- Форматирование ---------- */
  function plural(n, one, few, many) {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }
  function fmtNum(n) { return Number(n).toLocaleString("ru-RU", { maximumFractionDigits: 2 }); }
  function fmtPrice(it) {
    if (it.price === null || it.price === undefined) return "Договорная";
    return fmtNum(it.price) + " " + (CUR[it.currency] || it.currency);
  }
  function relDate(iso) {
    const d = new Date(iso), now = new Date();
    const time = d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (d.getTime() >= today) return "Сегодня, " + time;
    if (d.getTime() >= today - 86400000) return "Вчера, " + time;
    const opts = { day: "numeric", month: "long" };
    if (d.getFullYear() !== now.getFullYear()) opts.year = "numeric";
    return d.toLocaleDateString("ru-RU", opts);
  }
  const MONTHS_GEN = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  function sinceDate(iso) { const d = new Date(iso); return MONTHS_GEN[d.getMonth()] + " " + d.getFullYear(); }
  function fullDate(iso) {
    return new Date(iso).toLocaleString("ru-RU", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }
  function photoUrl(path) { return PHOTO_BASE + String(path).split("/").map(encodeURIComponent).join("/"); }
  // Новые фото хранятся в двух размерах: «имя-r2.webp» (до 1920 px) и «имя-r2t.webp» (до 720 px).
  // В карточках браузер сам берёт нужный размер по плотности экрана (srcset), старые фото показываются как раньше.
  const R2 = /-r2\.(webp|jpe?g)$/i;
  function thumbPath(path) { return R2.test(String(path)) ? String(path).replace(R2, "-r2t.$1") : null; }
  function withThumbs(paths) { return paths.concat(paths.map(thumbPath).filter(Boolean)); }
  function imgSrc(path, sizes) {
    const t = thumbPath(path);
    if (!t) return { src: photoUrl(path) };
    return sizes ? { src: photoUrl(t), srcset: photoUrl(t) + " 720w, " + photoUrl(path) + " 1920w", sizes } : { src: photoUrl(t) };
  }
  function catOf(id) { return CAT.get(id) || OTHER; }
  const CAT_ICO = { electronics: "c_phone", handmade: "c_scissors", bakery: "c_cake", print3d: "c_cube", sewing: "c_spool",
    clothes: "c_shirt", home: "c_sofa", kids: "c_blocks", hobby: "c_palette", beauty: "c_spark", other: "c_box" };
  function catIcon(c, cls) { return icon(CAT_ICO[c && c.id] || "c_box", cls); }
  function subName(catId, subId) {
    const c = CAT.get(catId);
    const s = c && (c.subs || []).find((x) => x[0] === subId);
    return s ? s[1] : "";
  }
  function discountOf(it) {
    if (it.old_price === null || it.old_price === undefined || it.price === null || it.price === undefined) return 0;
    const o = Number(it.old_price), p = Number(it.price);
    return o > p && o > 0 ? Math.round((1 - p / o) * 100) : 0;
  }
  function fmtMoney(v, cur) { return fmtNum(v) + " " + (CUR[cur] || cur); }
  // Цена: число крупно, валюта мельче
  function priceNode(it, cls, from) {
    if (it.price === null || it.price === undefined || !isFinite(it.price)) return h("span", { class: cls + " soft" }, "Договорная");
    return h("span", { class: cls + (discountOf(it) > 0 ? " sale" : "") }, from ? h("small", { class: "price-from" }, "от") : null,
      fmtNum(it.price), h("small", null, CUR[it.currency] || it.currency));
  }
  // Варианты одного товара (цвет, память, размер…): [{ n: "12/512 Black", p: 14999 }]. p — своя цена, если она отличается.
  const hasPrice = (v) => !!v && v.p !== null && v.p !== undefined && v.p !== "" && isFinite(Number(v.p));
  function variantsOf(it) {
    return Array.isArray(it && it.variants) ? it.variants.filter((v) => v && typeof v.n === "string" && v.n.trim()) : [];
  }
  // Объявление «глазами» выбранного варианта: со своей ценой, если она у варианта есть
  function withVariant(it, name) {
    const v = variantsOf(it).find((x) => x.n === name);
    if (!hasPrice(v) || Number(v.p) === Number(it.price)) return it;
    return Object.assign({}, it, { price: Number(v.p), old_price: null });
  }
  // Самая низкая цена среди вариантов, если цены разные (для подписи «от …» на карточке); иначе null
  function minVariantPrice(it) {
    const ps = variantsOf(it).filter(hasPrice).map((v) => Number(v.p));
    if (!ps.length) return null;
    const all = it.price === null || it.price === undefined ? ps : ps.concat(Number(it.price));
    const mn = Math.min(...all);
    return Math.max(...all) > mn ? mn : null;
  }
  const clampQty = (n) => Math.min(99, Math.max(1, Math.round(Number(n)) || 1));
  // Счётчик количества: − 1 +
  function qtyStepper(value, onChange) {
    let q = clampQty(value);
    const out = h("output", { class: "qty-n", "aria-live": "polite" }, String(q));
    const dec = h("button", { type: "button", class: "qty-b", "aria-label": "Меньше" }, "−");
    const inc = h("button", { type: "button", class: "qty-b", "aria-label": "Больше" }, "+");
    const set = (n) => { q = clampQty(n); out.textContent = String(q); dec.disabled = q <= 1; inc.disabled = q >= 99; onChange(q); };
    dec.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); set(q - 1); });
    inc.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); set(q + 1); });
    dec.disabled = q <= 1;
    return h("div", { class: "qty", role: "group", "aria-label": "Количество" }, dec, out, inc);
  }
  function clean(s, max) { return String(s || "").replace(/[%,()*\\:"'.]/g, " ").replace(/\s+/g, " ").trim().slice(0, max || 60); }
  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  /* ---------- Уведомления ---------- */
  // act — необязательная ссылка в уведомлении: { href, label }
  function toast(msg, type, act) {
    const el = h("div", { class: "toast " + (type || "") + (act ? " has-act" : "") },
      icon(type === "error" ? "alert" : "check"), h("span", null, msg),
      act ? h("a", { class: "toast-act", href: act.href }, act.label) : null);
    $("#toasts").append(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => { el.classList.remove("show"); setTimeout(() => el.remove(), 300); }, act ? 8000 : 2800);
  }

  /* ---------- Плавное появление при прокрутке (Motion, vendor/motion-mini.js) ----------
     Без Motion или при «уменьшить движение» в системе всё просто видно сразу. */
  const calm = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  const EASE = [0.22, 1, 0.36, 1];
  const canAnimate = () => !!(window.Motion && !calm.matches);
  let rvQueue = [], rvFrame = 0;
  function settle(els) { els.forEach((el) => { el.style.opacity = ""; el.style.transform = ""; }); }
  function rvFlush() {
    rvFrame = 0;
    const batch = rvQueue; rvQueue = [];
    const M = window.Motion;
    M.animate(batch, { opacity: [0, 1], transform: ["translateY(22px) scale(0.98)", "none"] },
      { duration: 0.7, ease: EASE, delay: M.stagger(Math.min(0.06, 0.36 / batch.length)) })
      .finished.then(() => settle(batch), () => settle(batch));
  }
  function reveal(root) {
    rateCards();
    sweepImages(root);
    const els = $$(".reveal:not(.in)", root);
    els.forEach((el) => el.classList.add("in"));
    if (!els.length || !canAnimate()) return;
    els.forEach((el) => { el.style.opacity = "0"; });
    window.Motion.inView(els, (el) => {
      rvQueue.push(el);
      if (!rvFrame) rvFrame = requestAnimationFrame(rvFlush);
    }, { margin: "0px 0px -30px 0px" });
  }
  // Запускает появление группы элементов и убирает служебные стили после него
  function playIn(els, frames, opts) {
    if (!els.length) return;
    els.forEach((el) => { el.style.opacity = "0"; });
    window.Motion.animate(els, frames, opts).finished.then(() => settle(els), () => settle(els));
  }
  // Первый экран главной: слоган поднимается построчно, затем текст, кнопки и стеклянная панель категорий
  function introHero(hero) {
    if (!canAnimate()) return;
    const st = window.Motion.stagger;
    const rise = (px) => ({ opacity: [0, 1], transform: ["translateY(" + px + "px)", "none"] });
    playIn($$(".hero-chip", hero), rise(12), { duration: 0.6, ease: EASE });
    playIn($$(".hero-title > span", hero), { opacity: [0, 1], transform: ["translateY(0.45em) rotate(1.5deg)", "none"] }, { duration: 0.9, ease: EASE, delay: st(0.1, { startDelay: 0.08 }) });
    playIn($$(".hero-text, .hero-actions, .hero-tags", hero), rise(18), { duration: 0.7, ease: EASE, delay: st(0.09, { startDelay: 0.38 }) });
    playIn($$(".hero-cats", hero), { opacity: [0, 1], transform: ["translateY(36px) scale(0.96)", "none"] }, { duration: 1, ease: EASE, delay: 0.2 });
    playIn($$(".hc", hero), { opacity: [0, 1], transform: ["translateY(10px)", "none"] }, { duration: 0.5, ease: EASE, delay: st(0.035, { startDelay: 0.45 }) });
    playIn($$(".float", hero), { opacity: [0, 1] }, { duration: 0.6, ease: "ease-out", delay: st(0.15, { startDelay: 0.85 }) });
  }
  // Крупный заголовок подгоняется под ширину: если строка шире блока, шрифт уменьшается
  function fitTitle(el) {
    if (!el || !el.isConnected) return;
    // Без переходов: иначе при «уменьшить движение» замер сразу после смены размера видит старую ширину
    [el].concat(Array.from(el.children)).forEach((n) => n.style.setProperty("transition", "none", "important"));
    el.style.fontSize = "";
    const room = (el.parentElement || el).clientWidth;
    if (!room) return;
    const widthNow = () => Math.max.apply(null, Array.from(el.children).map((s) => s.scrollWidth).concat(el.scrollWidth));
    let size = parseFloat(getComputedStyle(el).fontSize);
    // Ширина строки пропорциональна размеру шрифта, поэтому хватает одного-двух шагов
    for (let i = 0; i < 3; i++) {
      const widest = widthNow();
      if (widest <= room + 1 || size <= 22) break;
      size = Math.max(22, Math.floor(size * (room / widest) * 0.985));
      el.style.fontSize = size + "px";
    }
  }
  // Перемеряем при повороте экрана и после загрузки шрифтов: запасной шрифт у́же фирменного
  const fitHeroTitle = () => fitTitle($(".hero-title", view));
  let fitTimer = 0;
  window.addEventListener("resize", () => { clearTimeout(fitTimer); fitTimer = setTimeout(fitHeroTitle, 120); });
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", fitHeroTitle);
  // Лёгкий параллакс первого экрана за курсором (только мышь)
  function heroParallax(hero) {
    if (!canAnimate() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0, x = 0, y = 0;
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; hero.style.setProperty("--px", x.toFixed(3)); hero.style.setProperty("--py", y.toFixed(3)); });
    });
    hero.addEventListener("pointerleave", () => { hero.style.setProperty("--px", "0"); hero.style.setProperty("--py", "0"); });
  }
  // Фото проявляются, когда загрузились (класс .loaded); без скрипта они видны сразу
  document.documentElement.classList.add("js-img");
  document.addEventListener("load", (e) => { const t = e.target; if (t && t.tagName === "IMG") t.classList.add("loaded"); }, true);
  function sweepImages(root) {
    $$("img:not(.loaded)", root || document).forEach((i) => { if (i.complete && i.naturalWidth) i.classList.add("loaded"); });
  }
  // Плавная смена содержимого: старый экран растворяется, новый поднимается (View Transitions API).
  // Без поддержки в браузере или при «уменьшить движение» — обычная отрисовка.
  // themeBusy: идёт смена темы с эффектом круга. Новый переход поверх этой анимации роняет вкладку в Chromium,
  // поэтому, пока она не закончилась, страница и тема меняются сразу, без перехода.
  let themeBusy = false, themeTurn = 0, themeVt = null;
  function swapPage(apply, plain) {
    const soft = () => { apply(); view.classList.remove("page-in"); void view.offsetWidth; view.classList.add("page-in"); return Promise.resolve(); };
    if (plain || themeBusy || !document.startViewTransition || calm.matches || document.visibilityState !== "visible") return soft();
    let vt;
    try { vt = document.startViewTransition(apply); } catch (e) { return soft(); }
    vt.ready.catch(() => {});
    vt.finished.catch(() => {});
    return vt.updateCallbackDone.catch(() => {});
  }
  // Счётчик в шапке «подпрыгивает», когда число меняется
  function paintBadge(sel, n) {
    $$(sel).forEach((b) => {
      const t = n ? (n > 99 ? "99+" : String(n)) : "";
      if (n && b.textContent !== t) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
      b.textContent = t; b.hidden = !n;
    });
  }

  /* ---------- Избранное ---------- */
  let favs = new Set(store.get("favs", []).map(Number));
  function saveFavs() { store.set("favs", Array.from(favs)); updateFavBadges(); }
  function toggleFav(id) { if (favs.has(id)) favs.delete(id); else favs.add(id); saveFavs(); return favs.has(id); }
  function updateFavBadges() {
    paintBadge("[data-fav-count]", favs.size);
  }
  function favButton(id, labelled) {
    const b = h("button", { type: "button", class: labelled ? "btn btn-ghost fav-wide" : "fav-btn" });
    const paint = () => {
      const on = favs.has(id);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("aria-label", on ? "Убрать из избранного" : "В избранное");
      b.replaceChildren(...[icon(on ? "heartFill" : "heart"), labelled ? (on ? "В избранном" : "В избранное") : null].filter(Boolean));
    };
    paint();
    b.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      const on = toggleFav(id);
      paint();
      b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
      toast(on ? "Добавлено в избранное" : "Убрано из избранного");
    });
    return b;
  }

  /* ---------- Корзина: хранится в браузере, заказ оформляется напрямую у продавца ---------- */
  // Корзина — список строк: объявление, выбранный вариант и количество.
  // Старый формат (просто номера объявлений) читается как «без варианта, 1 шт.».
  let cart = (Array.isArray(store.get("cart", [])) ? store.get("cart", []) : [])
    .map((x) => (x && typeof x === "object" ? { id: Number(x.id), v: String(x.v || ""), q: Math.min(99, Math.max(1, Math.round(Number(x.q)) || 1)) } : { id: Number(x), v: "", q: 1 }))
    .filter((l) => l.id > 0);
  function saveCart() { store.set("cart", cart); updateCartBadges(); }
  const cartLine = (id, v) => cart.find((l) => l.id === id && l.v === (v || ""));
  // Без варианта — «есть ли это объявление в корзине вообще»; с вариантом — именно эта строка
  function inCart(id, v) { return v === undefined ? cart.some((l) => l.id === id) : !!cartLine(id, v); }
  function addToCart(id, v, q) {
    const l = cartLine(id, v);
    if (l) l.q = Math.min(99, Math.max(1, Math.round(Number(q)) || l.q)); else cart.push({ id, v: v || "", q: Math.min(99, Math.max(1, Math.round(Number(q)) || 1)) });
    saveCart();
  }
  function removeFromCart(id, v) { cart = cart.filter((l) => !(l.id === id && (v === undefined || l.v === v))); saveCart(); }
  function updateCartBadges() {
    paintBadge("[data-cart-count]", cart.reduce((n, l) => n + l.q, 0));
  }
  // pick() — выбранные вариант и количество (на странице товара). На карточках в каталоге выбора нет:
  // если у товара есть варианты, кнопка ведёт на его страницу.
  function cartButton(it, cls, pick) {
    const b = h("button", { type: "button", class: cls || "card-cart" });
    const choose = !pick && variantsOf(it).length > 0;
    const sel = () => (pick ? pick() : { v: "", q: 1 });
    const paint = () => {
      const on = pick ? inCart(it.id, sel().v) : inCart(it.id);
      b.classList.toggle("on", on);
      if (choose && !on) {
        b.replaceChildren(icon("grid"), h("span", null, "Выбрать"));
        b.setAttribute("aria-label", "Выбрать вариант товара");
        return;
      }
      b.replaceChildren(icon(on ? "check" : "cart"), h("span", null, on ? "В корзине" : "В корзину"));
      b.setAttribute("aria-label", on ? "Товар в корзине, открыть корзину" : "Добавить в корзину");
    };
    paint();
    b.repaint = paint;
    b.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      if (pick ? inCart(it.id, sel().v) : inCart(it.id)) { location.hash = "#/cart"; return; }
      if (choose) { location.hash = "#/item/" + it.id; return; }
      addToCart(it.id, sel().v, sel().q);
      paint();
      b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
      toast("Товар в корзине. Оформите его у продавца", "success");
    });
    return b;
  }

  /* ---------- Общие блоки ---------- */
  // Сколько просмотров нужно, чтобы товар получил метку «Хит»
  const HIT_VIEWS = 100;
  function shortDate(iso) {
    const d = new Date(iso), now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    if (d.getTime() >= today) return "сегодня";
    if (d.getTime() >= today - 86400000) return "вчера";
    return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" }).replace(".", "");
  }
  // Фон тёмной «витрины»: три размытых пятна света и тонкая сетка
  function stageBg() {
    return h("div", { class: "stage-bg", "aria-hidden": "true" },
      h("i", { class: "aur a1" }), h("i", { class: "aur a2" }), h("i", { class: "aur a3" }), h("i", { class: "stage-grid" }));
  }
  // Заглушка вместо фото: значок категории и её название
  function phNode(c, big) {
    return h("div", { class: "media-ph" + (big ? " big" : "") }, catIcon(c), h("span", { class: "ph-cat" }, c.name));
  }
  function card(it, opts) {
    const o = opts || {};
    const c = catOf(it.category);
    const photos = it.photos || [];
    const media = h("div", { class: "card-media" });
    if (photos.length) {
      const img = h("img", Object.assign({ alt: "", loading: "lazy", decoding: "async" }, imgSrc(photos[0], "(max-width: 759px) 46vw, 260px")));
      img.addEventListener("error", () => img.replaceWith(phNode(c)));
      media.append(img);
      if (photos.length > 1) media.append(h("span", { class: "media-count" }, icon("camera"), String(photos.length)));
    } else media.append(phNode(c));
    const disc = discountOf(it);
    const flags = [];
    if (disc > 0) flags.push(["sale", "−" + disc + "%"]);
    if ((it.views || 0) >= HIT_VIEWS) flags.push(["top", "Хит"]);
    if (it.availability === "order") flags.push(["order", "На заказ"]);
    else if (it.condition === "new") flags.push(["new", "Новое"]);
    if (flags.length) media.append(h("div", { class: "flags" }, flags.slice(0, 2).map(([k, t]) => h("span", { class: "flag " + k }, t))));
    media.append(favButton(it.id));
    const biz = it.seller && it.seller.account_type === "business";
    const days = it.make_days ? it.make_days + " " + plural(it.make_days, "день", "дня", "дней") : "";
    return h("a", { class: "card reveal", href: "#/item/" + it.id }, media,
      h("div", { class: "card-body" },
        h("div", { class: "card-price-row" }, minVariantPrice(it) === null ? priceNode(it, "card-price")
          : priceNode(Object.assign({}, it, { price: minVariantPrice(it), old_price: null }), "card-price", true),
          disc > 0 ? h("s", { class: "card-old" }, fmtMoney(it.old_price, it.currency)) : null),
        h("div", { class: "card-title" }, it.title),
        h("div", { class: "card-meta" },
          h("span", { class: "card-ship" + (it.availability === "order" ? " order" : "") },
            it.availability === "order" ? (days ? "На заказ · " + days : "На заказ") : "В наличии"),
          it.user_id ? h("span", { class: "card-rating", "data-uid": it.user_id }) : null),
        h("div", { class: "card-where" }, (biz ? sellerTitle(it.seller) + " · " : "") + (it.city || "Молдова") + " · " + shortDate(it.created_at)),
        o.noCart ? null : cartButton(it)));
  }

  // Рейтинг продавцов на карточках: один запрос на все видимые карточки
  let rateTimer = null;
  function rateCards() {
    clearTimeout(rateTimer);
    rateTimer = setTimeout(async () => {
      const els = $$(".card-rating:not(.done)");
      if (!els.length) return;
      els.forEach((e) => e.classList.add("done"));
      const ids = Array.from(new Set(els.map((e) => e.dataset.uid))).slice(0, 100);
      const { data } = await db.from("rating_summary").select("target_id,avg,count").eq("role", "seller").in("target_id", ids);
      const map = new Map((data || []).map((r) => [r.target_id, r]));
      els.forEach((e) => {
        const r = map.get(e.dataset.uid);
        if (!r || !r.count) { e.remove(); return; }
        e.replaceChildren(h("span", { class: "star" }, "★"), h("b", null, Number(r.avg).toFixed(1).replace(".", ",")),
          h("small", null, "(" + r.count + ")"));
        e.title = "Рейтинг продавца: " + r.count + " " + plural(r.count, "отзыв", "отзыва", "отзывов");
      });
    }, 60);
  }
  function skeletons(n) {
    return Array.from({ length: n }, () => h("div", { class: "card skeleton" },
      h("div", { class: "card-media sk" }),
      h("div", { class: "card-body" }, h("div", { class: "sk sk-line w40 tall" }), h("div", { class: "sk sk-line" }), h("div", { class: "sk sk-line w60" }))));
  }
  const STATE_ICO = { "😕": "alert", "🛍️": "bag", "🔍": "search", "🔎": "search", "🗑️": "trash", "🔐": "lock", "⛔": "lock",
    "💬": "chat", "📭": "c_box", "💚": "heart", "🧭": "info", "⚠️": "alert" };
  function stateBox(emoji, title, text, action) {
    return h("div", { class: "state reveal" },
      h("div", { class: "state-ico" }, icon(STATE_ICO[emoji] || emoji || "info")),
      h("h2", null, title), text ? h("p", null, text) : null, action || null);
  }
  function errorState(msg, retry) {
    return stateBox("😕", "Не удалось загрузить", msg,
      retry ? h("button", { type: "button", class: "btn btn-primary", onclick: retry }, "Попробовать снова") : null);
  }
  function section(title, body, more, cls) {
    return h("section", { class: "section " + (cls || "") },
      h("div", { class: "section-head" }, h("h2", null, title), more || null), body);
  }
  function field(label, control, hint, cls) {
    return h("div", { class: "field " + (cls || "") },
      h("span", { class: "field-label" }, label), control, hint ? h("small", { class: "hint" }, hint) : null);
  }
  function seg(name, options, value) {
    return h("div", { class: "seg", role: "radiogroup" }, options.map(([v, l]) =>
      h("label", null, h("input", { type: "radio", name, value: v, checked: v === value }), h("span", null, l))));
  }
  function selectEl(name, options, value, label) {
    return h("select", { name, value: value || "", "aria-label": label || name }, options.map(([v, l]) => h("option", { value: v }, l)));
  }
  // Город выбирают из списка. «Другой населённый пункт…» открывает поле для своего варианта.
  // У результата есть .value, как у обычного поля.
  function cityPicker(name, value, emptyLabel) {
    const v = String(value || "").trim();
    const known = C.CITIES.includes(v);
    const sel = selectEl(name, [["", emptyLabel]].concat(C.CITIES.map((c) => [c, c]), [["__other", "Другой населённый пункт…"]]), v && !known ? "__other" : v, "Город");
    const other = h("input", { maxlength: 60, placeholder: "Название населённого пункта", "aria-label": "Название населённого пункта", value: known ? "" : v, hidden: !(v && !known) });
    sel.addEventListener("change", () => { other.hidden = sel.value !== "__other"; if (!other.hidden) other.focus(); });
    const box = h("div", { class: "city-pick" }, sel, other);
    Object.defineProperty(box, "value", { get: () => (sel.value === "__other" ? other.value.trim() : sel.value) });
    box.focus = () => sel.focus();
    return box;
  }
  // Реквизиты продавца для оплаты (из его профиля). Сайт деньги не принимает: покупатель платит продавцу сам.
  function payBox(p) {
    const info = p && typeof p.payment_info === "string" ? p.payment_info.trim() : "";
    if (!info) return null;
    const copy = h("button", { type: "button", class: "btn btn-ghost btn-sm" }, icon("copy"), "Скопировать");
    copy.addEventListener("click", () => {
      const done = () => toast("Реквизиты скопированы", "success");
      if (navigator.clipboard) navigator.clipboard.writeText(info).then(done, () => toast("Выделите текст и скопируйте вручную"));
      else toast("Выделите текст и скопируйте вручную");
    });
    return h("div", { class: "pay-box" },
      h("div", { class: "pay-head" }, h("span", { class: "pay-ic" }, icon("wallet")), h("b", null, "Реквизиты для оплаты"), copy),
      h("p", { class: "pay-text" }, info),
      h("small", { class: "muted" }, "Оплата идёт напрямую продавцу. Сумму и условия (полностью, частями, в рассрочку) уточняйте у него."));
  }
  function counter(input, max) {
    const el = h("small", { class: "counter" });
    const upd = () => { el.textContent = input.value.length + " / " + max; };
    input.addEventListener("input", upd); upd();
    return el;
  }
  function animateNumber(el, to) {
    const dur = 900, start = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - start) / dur);
      el.textContent = fmtNum(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Фильтры каталога ---------- */
  const SORTS = [["new", "Сначала новые"], ["cheap", "Сначала дешёвые"], ["expensive", "Сначала дорогие"], ["popular", "Популярные"]]; // eslint-disable-line no-unused-vars
  function readFilters(p) {
    return {
      q: p.get("q") || "", cat: p.get("cat") || "", city: p.get("city") || "",
      cond: p.get("cond") || "", cur: p.get("cur") || "",
      min: p.get("min") || "", max: p.get("max") || "",
      photo: p.get("photo") === "1", sort: p.get("sort") || "new",
      seller: p.get("seller") === "private" || p.get("seller") === "business" ? p.get("seller") : "",
      sub: p.get("sub") || "", sale: p.get("sale") === "1",
      avail: p.get("avail") === "stock" || p.get("avail") === "order" ? p.get("avail") : ""
    };
  }
  function filtersHash(f) {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(f)) {
      if (k === "photo" || k === "sale") { if (v) p.set(k, "1"); }
      else if (v && !(k === "sort" && v === "new")) p.set(k, v);
    }
    const s = p.toString();
    return "#/catalog" + (s ? "?" + s : "");
  }
  function buildQuery(f) {
    let q = f.seller
      ? db.from("listings").select(LIST_FIELDS + ",seller:profiles!inner(" + SELLER_COLS + ")", { count: "exact" }).eq("seller.account_type", f.seller)
      : db.from("listings").select(LIST_SELECT, { count: "exact" });
    if (f.cat) q = q.eq("category", f.cat);
    if (f.cat && f.sub) q = q.eq("subcategory", f.sub);
    if (f.avail) q = q.eq("availability", f.avail);
    const text = clean(f.q);
    if (text) q = q.or("title.ilike.%" + text + "%,description.ilike.%" + text + "%");
    const city = clean(f.city, 40);
    if (city) q = q.ilike("city", "%" + city + "%");
    if (f.cond === "new" || f.cond === "used") q = q.eq("condition", f.cond);
    if (CUR[f.cur]) q = q.eq("currency", f.cur);
    if (f.min !== "" && isFinite(Number(f.min))) q = q.gte("price", Number(f.min));
    if (f.max !== "" && isFinite(Number(f.max))) q = q.lte("price", Number(f.max));
    if (f.photo) q = q.neq("photos", "{}");
    if (f.sale) q = q.not("old_price", "is", null);
    if (f.sort === "cheap") q = q.order("price", { ascending: true, nullsFirst: false });
    else if (f.sort === "expensive") q = q.order("price", { ascending: false, nullsFirst: false });
    else if (f.sort === "popular") q = q.order("views", { ascending: false });
    return q.order("created_at", { ascending: false });
  }

  /* ================= СТРАНИЦЫ ================= */

  /* ----- Главная ----- */
  function shopRow(p) {
    return h("a", { class: "shop-row reveal", href: "#/u/" + p.nickname },
      avatarNode(p, "avatar-md"),
      h("span", { class: "shop-name" }, h("b", null, sellerTitle(p)), h("small", null, KIND[p.business_kind] || "Компания")),
      h("span", { class: "shop-city" }, p.city || ""),
      h("span", { class: "shop-rate", "data-uid": p.id }),
      icon("arrow", "shop-go"));
  }

  // Стрелки для горизонтальной ленты
  function railArrows(body) {
    const go = (dir) => body.scrollBy({ left: dir * body.clientWidth * 0.85, behavior: "smooth" });
    const prev = h("button", { type: "button", class: "rail-btn", "aria-label": "Прокрутить назад", onclick: () => go(-1) }, icon("left"));
    const next = h("button", { type: "button", class: "rail-btn", "aria-label": "Прокрутить вперёд", onclick: () => go(1) }, icon("right"));
    const box = h("div", { class: "rail-arrows", hidden: true }, prev, next);
    const paint = () => {
      const max = body.scrollWidth - body.clientWidth - 2;
      box.hidden = max <= 0;
      prev.disabled = body.scrollLeft <= 2;
      next.disabled = body.scrollLeft >= max;
    };
    body.addEventListener("scroll", paint, { passive: true });
    if ("ResizeObserver" in window) new ResizeObserver(paint).observe(body);
    box.paint = () => requestAnimationFrame(paint);
    return box;
  }
  function railSection(title, href, body) {
    const arrows = railArrows(body);
    const sec = h("section", { class: "section" },
      h("div", { class: "section-head" }, h("h2", null, title),
        h("div", { class: "section-tools" }, h("a", { class: "link", href }, "Смотреть все", icon("arrow")), arrows)),
      body);
    sec.paintArrows = arrows.paint;
    return sec;
  }

  async function pageHome(alive) {
    document.title = C.SITE_NAME + " — электроника, ручная работа и выпечка в Молдове";
    const visibleCats = C.CATEGORIES.filter((c) => !c.hidden);

    // 1. Первый экран: слоган, кнопки, быстрые разделы и стеклянная панель категорий
    const lines = (String(C.SLOGAN || "Покупай. Продавай. Развивайся.").match(/[^.!?]+[.!?]?/g) || []).map((x) => x.trim()).filter(Boolean);
    const quick = visibleCats.slice(0, 5).map((c) => (c.subs && c.subs[0] ? [c.id, c.subs[0][0], c.subs[0][1]] : null)).filter(Boolean);
    const hero = h("section", { class: "hero stage" },
      stageBg(),
      h("div", { class: "hero-main" },
        h("span", { class: "hero-chip" }, h("i", { class: "dot" }), "Площадка покупателей и мастеров Молдовы"),
        h("h1", { class: "hero-title" }, lines.map((l, i) => h("span", { class: i === lines.length - 1 && lines.length > 1 ? "accent" : null }, l))),
        h("p", { class: "hero-text" }, "Электроника, ручная работа, выпечка и вещи на заказ. Размещение бесплатное, с продавцом вы договариваетесь напрямую."),
        h("div", { class: "hero-actions" },
          h("a", { class: "btn btn-primary btn-lg", href: "#/catalog" }, icon("grid"), "Смотреть товары"),
          h("a", { class: "btn btn-line-invert btn-lg", href: "#/new" }, icon("plus"), "Разместить бесплатно")),
        quick.length ? h("div", { class: "hero-tags" },
          h("span", { class: "hero-tags-l" }, "Быстрые разделы"),
          quick.map(([cat, sub, label]) => h("a", { class: "hero-tag", href: "#/catalog?cat=" + cat + "&sub=" + sub }, label))) : null),
      h("div", { class: "hero-side" },
        h("nav", { class: "hero-cats", "aria-label": "Категории" },
          h("div", { class: "hero-cats-head" }, h("span", null, "Категории"),
            h("a", { class: "hi-more", href: "#/categories" }, "Все разделы", icon("arrow"))),
          h("div", { class: "hero-cats-grid" },
            visibleCats.map((c) => h("a", { class: "hc", href: "#/catalog?cat=" + c.id }, catIcon(c), h("span", null, c.name))))),
        h("div", { class: "float f1", "aria-hidden": "true" }, icon("shield"), h("div", null, h("b", null, "Оплата продавцу"), h("small", null, "напрямую, без посредников"))),
        h("div", { class: "float f2", "aria-hidden": "true" }, icon("wallet"), h("div", null, h("b", null, "0 % комиссии"), h("small", null, "размещение бесплатное")))));

    // 2. Преимущества площадки
    const perks = h("ul", { class: "perks" }, [
      ["shield", "Оплата напрямую", "Продавцу, по его реквизитам"],
      ["chat", "Связь напрямую", "Звонок, Viber, WhatsApp, Telegram"],
      ["wallet", "0 % комиссии", "Размещение бесплатное"],
      ["star", "Отзывы и рейтинг", "Выбирайте надёжных продавцов"]
    ].map(([ic, t, d]) => h("li", { class: "perk reveal" }, h("span", { class: "perk-ic" }, icon(ic)), h("div", null, h("b", null, t), h("small", null, d)))));

    // 3. Подборки
    const sales = h("div", { class: "rail" }, skeletons(5));
    const salesSec = railSection("Со скидкой", "#/catalog?sale=1", sales);
    const ordered = h("div", { class: "rail" }, skeletons(5));
    const orderedSec = railSection("Сделано на заказ", "#/catalog?avail=order", ordered);

    // 4. Лента: новинки или популярное, догружается кнопкой
    const FEED = 20;
    let feedSort = "new", feedPage = 0, feedTotal = 0;
    const feedGrid = h("div", { class: "grid" }, skeletons(10));
    const feedMore = h("button", { type: "button", class: "btn btn-line btn-lg" }, "Показать ещё");
    const feedMoreWrap = h("div", { class: "more-wrap", hidden: true }, feedMore);
    const tabBar = h("div", { class: "seg-tabs", role: "tablist", "aria-label": "Сортировка ленты" },
      [["new", "Новинки"], ["popular", "Популярное"]].map(([k, l]) => h("button", {
        type: "button", role: "tab", class: "seg-tab" + (k === feedSort ? " on" : ""), "data-k": k, "aria-selected": k === feedSort ? "true" : "false",
        onclick: () => {
          if (feedSort === k) return;
          feedSort = k; feedPage = 0;
          $$(".seg-tab", tabBar).forEach((b) => { const on = b.dataset.k === k; b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); });
          loadFeed();
        } }, l)));
    const feedSec = h("section", { class: "section feed" },
      h("div", { class: "section-head" }, h("h2", null, "Новые поступления"), tabBar), feedGrid, feedMoreWrap);
    feedMore.addEventListener("click", () => loadFeed());
    async function loadFeed() {
      const from = feedPage * FEED;
      if (!feedPage) feedGrid.replaceChildren(...skeletons(10));
      feedMore.disabled = true; feedMore.textContent = "Загрузка…";
      let q = db.from("listings").select(LIST_SELECT, { count: "exact" });
      q = feedSort === "popular" ? q.order("views", { ascending: false }).order("created_at", { ascending: false }) : q.order("created_at", { ascending: false });
      const { data, error, count } = await q.range(from, from + FEED - 1);
      if (!alive()) return;
      feedMore.disabled = false; feedMore.textContent = "Показать ещё";
      if (error) {
        if (!feedPage) feedGrid.replaceChildren(errorState(error.message, () => loadFeed()));
        else toast("Ошибка: " + error.message, "error");
        return;
      }
      feedTotal = count || 0;
      if (!feedPage) feedGrid.replaceChildren();
      if (!feedPage && !data.length) {
        tabBar.hidden = true;
        feedGrid.replaceChildren(stateBox("🛍️", "Объявлений пока нет", "Станьте первым продавцом: размещение бесплатное и занимает пару минут.",
          h("a", { class: "btn btn-primary", href: "#/new" }, icon("plus"), "Разместить объявление")));
        feedMoreWrap.hidden = true;
        return;
      }
      data.forEach((it) => feedGrid.append(card(it)));
      feedPage++;
      feedMoreWrap.hidden = feedGrid.querySelectorAll(".card:not(.skeleton)").length >= feedTotal;
      reveal(feedGrid);
    }

    // 5. Блок для продавцов
    const cta = h("section", { class: "sell-cta stage reveal" },
      stageBg(),
      h("div", { class: "sell-copy" },
        h("span", { class: "eyebrow" }, "Для продавцов и мастеров"),
        h("h2", null, "Продавайте ", h("em", null, "без комиссий")),
        h("p", null, "Разместите объявление с фото за пару минут. Покупатели пишут и звонят вам напрямую."),
        h("div", { class: "sell-actions" },
          h("a", { class: "btn btn-invert btn-lg", href: "#/new" }, icon("plus"), "Разместить объявление"),
          h("a", { class: "btn btn-line-invert btn-lg", href: "#/rules" }, "Правила площадки"))),
      h("ul", { class: "sell-facts" }, [
        ["0 MDL", "стоимость размещения"],
        ["0 %", "комиссия с продажи"],
[maxPhotos() + " фото", "в одном объявлении"]
      ].map(([n, t]) => h("li", null, h("b", null, n), h("span", null, t)))));

    // 6. Магазины
    const shops = h("div", { class: "shop-list" });
    const shopsSec = h("section", { class: "section" },
      h("div", { class: "section-head" }, h("h2", null, "Магазины и мастерские"),
        h("a", { class: "link", href: "#/catalog?seller=business" }, "Все товары магазинов", icon("arrow"))),
      shops);

    // 7. Как это работает
    const steps = h("section", { class: "section" },
      h("div", { class: "section-head" }, h("h2", null, "Как это работает")),
      h("ol", { class: "steps" }, [
        ["Найдите товар", "Каталог, поиск и фильтры по цене, городу и состоянию."],
        ["Соберите корзину", DB18 ? "Добавьте товары и оформите заказ: продавец получит его с вашим адресом и телефоном." : "Добавьте товары и отправьте продавцу готовый текст заказа."],
        ["Оплатите продавцу", "Напрямую: при встрече или переводом по реквизитам из его профиля."],
        ["Оставьте отзыв", "Оценка помогает другим выбрать надёжного продавца."]
      ].map(([t, d], i) => h("li", { class: "step reveal" }, h("span", { class: "step-n" }, String(i + 1).padStart(2, "0")), h("b", null, t), h("p", null, d)))));

    view.append(hero, perks, salesSec, orderedSec, feedSec, cta, shopsSec, steps);
    fitHeroTitle();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeroTitle);
    introHero(hero);
    heroParallax(hero);
    reveal(view);

    const fill = (res, body, sec) => {
      if (res.error || !res.data || !res.data.length) { sec.remove(); return; }
      body.replaceChildren(...res.data.map((it) => card(it)));
      if (sec.paintArrows) sec.paintArrows();
    };
    const [saleRes, ordRes, shopRes] = await Promise.all([
      db.from("listings").select(LIST_SELECT).not("old_price", "is", null).order("created_at", { ascending: false }).limit(12),
      db.from("listings").select(LIST_SELECT).eq("availability", "order").order("created_at", { ascending: false }).limit(12),
      db.from("profiles").select(PROFILE_FIELDS).eq("account_type", "business").order("created_at", { ascending: false }).limit(8),
      loadFeed()
    ]);
    if (!alive()) return;
    fill(saleRes, sales, salesSec);
    fill(ordRes, ordered, orderedSec);
    if (shopRes.error || !shopRes.data || !shopRes.data.length) shopsSec.remove();
    else {
      shops.replaceChildren(...shopRes.data.map(shopRow));
      const ids = shopRes.data.map((p) => p.id);
      const { data } = await db.from("rating_summary").select("target_id,avg,count").eq("role", "seller").in("target_id", ids);
      if (!alive()) return;
      const m = new Map((data || []).map((r) => [r.target_id, r]));
      $$(".shop-rate", shops).forEach((el) => {
        const r = m.get(el.dataset.uid);
        el.replaceChildren(...(r && r.count
          ? [h("span", { class: "star" }, "★"), h("b", null, Number(r.avg).toFixed(1).replace(".", ",")), h("small", null, "(" + r.count + ")")]
          : [h("small", null, "Без отзывов")]));
      });
    }
    reveal(view);
  }

  /* ----- Каталог ----- */
  let wantFilters = false; // кнопка «Фильтры» в строке поиска
  async function pageCatalog(alive, m, params) {
    const f = readFilters(params);
    $("#searchInput").value = f.q;
    const cat = f.cat ? catOf(f.cat) : null;
    const sub = cat ? subName(f.cat, f.sub) : "";
    if (!sub) f.sub = "";
    const title = f.q ? "Поиск: «" + f.q + "»" : sub ? sub : cat ? cat.name : f.avail === "order" ? "Товары на заказ"
      : f.sale ? "Товары со скидкой" : f.seller === "business" ? "Товары магазинов и мастерских" : "Все товары";
    document.title = f.q ? "«" + f.q + "» — поиск | " + C.SITE_NAME
      : sub ? sub + " — " + cat.name + " | " + C.SITE_NAME
      : cat ? cat.name + " в Молдове: купить, продать — " + C.SITE_NAME
      : title + " в Молдове — " + C.SITE_NAME;

    // Форма фильтров
    const priceMin = h("input", { name: "min", type: "number", min: "0", inputmode: "decimal", placeholder: "от", value: f.min, "aria-label": "Цена от" });
    const priceMax = h("input", { name: "max", type: "number", min: "0", inputmode: "decimal", placeholder: "до", value: f.max, "aria-label": "Цена до" });
    const catSel = selectEl("cat", [["", "Все категории"]].concat(C.CATEGORIES.map((c) => [c.id, c.name])), f.cat, "Категория");
    const subSel = h("select", { name: "sub", "aria-label": "Подкатегория" });
    const subField = field("Подкатегория", subSel);
    const fillSubs = () => {
      const c = CAT.get(catSel.value);
      const subs = (c && c.subs) || [];
      subSel.replaceChildren(h("option", { value: "" }, "Все"), ...subs.map(([v, l]) => h("option", { value: v }, l)));
      subSel.value = catSel.value === f.cat ? f.sub : "";
      subField.hidden = !subs.length;
    };
    catSel.addEventListener("change", fillSubs);
    fillSubs();
    const form = h("form", { class: "filters-form" },
      field("Категория", catSel),
      subField,
      field("Наличие", seg("avail", [["", "Любое"], ["stock", "В наличии"], ["order", "На заказ"]], f.avail)),
      field("Цена", h("div", { class: "range" }, priceMin, h("span", null, "—"), priceMax)),
      field("Валюта", seg("cur", [["", "Любая"], ["MDL", "MDL"], ["EUR", "€"], ["USD", "$"]], f.cur)),
      field("Город", selectEl("city", [["", "Любой"]].concat((f.city && !C.CITIES.includes(f.city) ? [f.city] : []).concat(C.CITIES).map((c) => [c, c])), f.city, "Город")),
      field("Состояние", seg("cond", [["", "Любое"], ["new", "Новое"], ["used", "Б/у"]], f.cond)),
      field("Продавец", seg("seller", [["", "Любой"], ["private", "Частные"], ["business", "Компании"]], f.seller)),
      h("div", { class: "field" },
        h("label", { class: "check" }, h("input", { type: "checkbox", name: "photo", checked: f.photo }), h("span", null, "Только с фото")),
        h("label", { class: "check" }, h("input", { type: "checkbox", name: "sale", checked: f.sale }), h("span", null, "Только со скидкой"))),
      h("div", { class: "filters-actions" },
        h("button", { type: "submit", class: "btn btn-primary btn-block" }, "Показать"),
        h("button", { type: "button", class: "btn btn-ghost btn-block", onclick: () => { location.hash = filtersHash({ q: f.q, sort: f.sort }); } }, "Сбросить")));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      location.hash = filtersHash({
        q: f.q, sort: f.sort,
        cat: fd.get("cat") || "", sub: fd.get("sub") || "", avail: fd.get("avail") || "",
        cur: fd.get("cur") || "", city: String(fd.get("city") || "").trim(),
        cond: fd.get("cond") || "", min: fd.get("min") || "", max: fd.get("max") || "", photo: fd.get("photo") === "on", sale: fd.get("sale") === "on",
        seller: fd.get("seller") || ""
      });
    });
    const panel = h("aside", { class: "filters-panel" },
      h("div", { class: "sheet-head" }, h("h3", null, "Фильтры"),
        h("button", { type: "button", class: "icon-btn", "aria-label": "Закрыть", onclick: closeLayers }, icon("close"))),
      form);

    // Активные фильтры
    const chips = [];
    if (f.q) chips.push(["q", "«" + f.q + "»"]);
    if (f.cat) chips.push(["cat", catOf(f.cat).name]);
    if (f.sub) chips.push(["sub", sub]);
    if (f.avail) chips.push(["avail", f.avail === "order" ? "На заказ" : "В наличии"]);
    if (f.min || f.max) chips.push(["price", (f.min ? "от " + fmtNum(f.min) : "") + (f.min && f.max ? " " : "") + (f.max ? "до " + fmtNum(f.max) : "")]);
    if (f.cur) chips.push(["cur", CUR[f.cur] || f.cur]);
    if (f.city) chips.push(["city", f.city]);
    if (f.cond) chips.push(["cond", f.cond === "new" ? "Новое" : "Б/у"]);
    if (f.photo) chips.push(["photo", "С фото"]);
    if (f.sale) chips.push(["sale", "Со скидкой"]);
    if (f.seller) chips.push(["seller", f.seller === "business" ? "Компании и магазины" : "Частные лица"]);
    const activeCount = chips.filter((c) => c[0] !== "q").length;
    const chipRow = chips.length ? h("div", { class: "chips" }, h("span", { class: "chips-label" }, "Выбрано:"), chips.map(([key, label]) =>
      h("button", { type: "button", class: "chip", onclick: () => {
        const nf = Object.assign({}, f);
        if (key === "price") { nf.min = ""; nf.max = ""; } else nf[key] = key === "photo" || key === "sale" ? false : "";
        if (key === "cat") nf.sub = "";
        location.hash = filtersHash(nf);
      } }, label, icon("close")))) : null;

    // Панель инструментов
    let mode = store.get("viewMode", "grid");
    const grid = h("div", { class: "grid" + (mode === "list" ? " list" : "") });
    const countEl = h("span", { class: "page-count" }, "Загрузка…");
    // Сортировка выпадающим списком
    const SORT_OPTS = [["new", "Сначала новые"], ["popular", "Популярные"], ["cheap", "Сначала дешевле"], ["expensive", "Сначала дороже"]];
    const sortSelect = selectEl("sort", SORT_OPTS, f.sort, "Сортировка");
    sortSelect.addEventListener("change", () => { location.hash = filtersHash(Object.assign({}, f, { sort: sortSelect.value })); });
    const sortSel = h("label", { class: "sort" }, h("span", null, "Сортировка"), sortSelect);
    const sortTabs = h("nav", { class: "sort-tabs", "aria-label": "Сортировка" }, SORT_OPTS.map(([v, l]) =>
      h("a", { class: "sort-tab" + (f.sort === v ? " on" : ""), href: filtersHash(Object.assign({}, f, { sort: v })) }, l)));
    const modeBtns = ["grid", "list"].map((md) => h("button", {
      type: "button", class: "icon-btn" + (mode === md ? " active" : ""), "aria-label": md === "grid" ? "Плиткой" : "Списком",
      onclick: (e) => {
        mode = md; store.set("viewMode", md); grid.classList.toggle("list", md === "list");
        modeBtns.forEach((b) => b.classList.toggle("active", b === e.currentTarget));
      } }, icon(md)));
    const filterBtn = h("button", { type: "button", class: "btn btn-ghost only-mobile", onclick: () => openSheet(panel) },
      icon("filter"), "Фильтры", activeCount ? h("span", { class: "badge" }, String(activeCount)) : null);

    const moreBtn = h("button", { type: "button", class: "btn btn-ghost btn-lg" }, "Показать ещё");
    const moreWrap = h("div", { class: "more-wrap", hidden: true }, moreBtn);

    // Вкладки: внутри категории — подкатегории, иначе — категории
    const tab = (href, label, on) => h("a", { href, class: "subnav-a" + (on ? " on" : "") }, label);
    const quick = cat && (cat.subs || []).length
      ? h("nav", { class: "subnav", "aria-label": "Подкатегории" },
          tab(filtersHash(Object.assign({}, f, { sub: "" })), "Все", !f.sub),
          cat.subs.map(([v, l]) => tab(filtersHash(Object.assign({}, f, { sub: v })), l, f.sub === v)))
      : cat ? null
      : h("nav", { class: "subnav", "aria-label": "Категории" },
          tab(filtersHash(Object.assign({}, f, { cat: "", sub: "" })), "Все", !f.cat),
          C.CATEGORIES.filter((c) => !c.hidden).map((c) => tab(filtersHash(Object.assign({}, f, { cat: c.id, sub: "" })), c.name, false)));

    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"),
        h("a", { href: "#/catalog" }, "Каталог"),
        cat ? [icon("right"), sub ? h("a", { href: filtersHash({ cat: f.cat }) }, cat.name) : h("span", null, cat.name)] : null,
        sub ? [icon("right"), h("span", null, sub)] : null),
      h("div", { class: "page-head" }, h("h1", null, title), countEl),
      quick,
      h("div", { class: "catalog-layout" }, panel,
        h("div", { class: "catalog-main" },
          h("div", { class: "toolbar" }, filterBtn, sortTabs, sortSel, h("div", { class: "mode" }, modeBtns)),
          chipRow, grid, moreWrap)));
    if (wantFilters) {
      wantFilters = false;
      if (window.matchMedia && matchMedia("(max-width: 899px)").matches) openSheet(panel);
      else { const first = $("select, input", form); if (first) first.focus(); }
    }
    const activeQuick = quick && $(".subnav-a.on", quick);
    if (activeQuick && activeQuick.scrollIntoView) activeQuick.scrollIntoView({ block: "nearest", inline: "center" });

    let page = 0, loaded = 0;
    async function loadPage() {
      const from = page * C.PAGE_SIZE, to = from + C.PAGE_SIZE - 1;
      if (page === 0) grid.replaceChildren(...skeletons(6));
      moreBtn.disabled = true; moreBtn.textContent = "Загрузка…";
      const { data, error, count } = await buildQuery(f).range(from, to);
      if (!alive()) return;
      moreBtn.disabled = false; moreBtn.textContent = "Показать ещё";
      if (error) {
        if (page === 0) grid.replaceChildren(errorState(error.message, loadPage));
        else toast("Ошибка: " + error.message, "error");
        return;
      }
      if (page === 0) grid.replaceChildren();
      data.forEach((it) => grid.append(card(it)));
      loaded += data.length; page++;
      const total = count || 0;
      countEl.textContent = total + " " + plural(total, "товар", "товара", "товаров");
      if (f.q) document.title = "«" + f.q + "» — " + total + " " + plural(total, "товар", "товара", "товаров") + " | " + C.SITE_NAME;
      if (!loaded) {
        grid.replaceChildren(stateBox("🔍", "Ничего не найдено", "Попробуйте изменить запрос или убрать часть фильтров.",
          h("a", { class: "btn btn-primary", href: "#/catalog" }, "Сбросить всё")));
      }
      moreWrap.hidden = loaded >= total;
      reveal(grid);
    }
    moreBtn.addEventListener("click", loadPage);
    await loadPage();
  }

  /* ----- Страница объявления ----- */
  function gallery(photos, c) {
    if (!photos.length) {
      return h("div", { class: "gallery" }, h("div", { class: "g-main g-empty", style: "--c:" + c.color },
        phNode(c, true), h("span", { class: "g-empty-t" }, "Продавец не добавил фото")));
    }
    let cur = 0;
    const track = h("div", { class: "g-track" }, photos.map((p, i) => h("div", { class: "g-slide" },
      h("img", { src: photoUrl(p), alt: "Фото " + (i + 1), loading: i ? "lazy" : "eager", onclick: () => openLightbox(photos, i) }))));
    const go = (i) => track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
    const counterEl = h("span", { class: "g-counter" }, "1 / " + photos.length);
    const dots = h("div", { class: "g-dots" }, photos.map((_, i) => h("button", { type: "button", class: i ? "" : "on", "aria-label": "Фото " + (i + 1), onclick: () => go(i) })));
    const thumbs = photos.length > 1 ? h("div", { class: "g-thumbs" }, photos.map((p, i) =>
      h("button", { type: "button", class: i ? "" : "on", "aria-label": "Фото " + (i + 1), onclick: () => go(i), onmouseenter: () => go(i) },
        h("img", Object.assign({ alt: "", loading: "lazy", decoding: "async" }, imgSrc(p)))))) : null;
    track.addEventListener("scroll", () => {
      const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      if (i === cur) return;
      cur = i;
      counterEl.textContent = (i + 1) + " / " + photos.length;
      Array.from(dots.children).forEach((d, j) => d.classList.toggle("on", j === i));
      if (thumbs) Array.from(thumbs.children).forEach((d, j) => d.classList.toggle("on", j === i));
    }, { passive: true });
    const nav = photos.length > 1 ? [
      h("button", { type: "button", class: "g-nav prev", "aria-label": "Предыдущее фото", onclick: () => go(Math.max(0, cur - 1)) }, icon("left")),
      h("button", { type: "button", class: "g-nav next", "aria-label": "Следующее фото", onclick: () => go(Math.min(photos.length - 1, cur + 1)) }, icon("right")),
      dots
    ] : null;
    return h("div", { class: "gallery" + (thumbs ? " has-thumbs" : "") }, thumbs, h("div", { class: "g-main" }, track, nav, counterEl));
  }

  // Кнопки связи: телефон, Viber, WhatsApp, Telegram. text — готовое сообщение для WhatsApp.
  function contactActions(contact, text) {
    let phone = contact.replace(/[\s()\-.]/g, "");
    const isPhone = /^\+?\d{6,15}$/.test(phone);
    // Местные номера Молдовы: 069123456 → +37369123456
    if (/^0\d{8}$/.test(phone)) phone = "+373" + phone.slice(1);
    else if (/^373\d{8}$/.test(phone)) phone = "+" + phone;
    const tg = contact.match(/^(?:@|(?:https?:\/\/)?t\.me\/)([A-Za-z][A-Za-z0-9_]{3,31})$/i);
    const copyBtn = h("button", { type: "button", class: "icon-btn", "aria-label": "Скопировать контакт", onclick: () => {
      if (navigator.clipboard) navigator.clipboard.writeText(contact).then(() => toast("Контакт скопирован"), () => toast("Не удалось скопировать", "error"));
    } }, icon("copy"));
    const wrap = h("div", { class: "contact-reveal" }, h("div", { class: "contact-value" }, h("span", null, contact), copyBtn));
    const btns = h("div", { class: "contact-btns" });
    if (isPhone) {
      const digits = phone.replace(/^\+/, "");
      btns.append(
        h("a", { class: "btn btn-primary btn-block", href: "tel:" + phone }, icon("phone"), "Позвонить"),
        h("a", { class: "btn btn-viber btn-block", href: "viber://chat?number=" + encodeURIComponent(phone.startsWith("+") ? phone : "+" + digits) }, icon("chat"), "Viber"),
        h("a", { class: "btn btn-wa btn-block", href: "https://wa.me/" + digits + (text ? "?text=" + encodeURIComponent(text) : ""), target: "_blank", rel: "noopener noreferrer" }, icon("chat"), "WhatsApp"));
    }
    if (tg) {
      btns.append(h("a", { class: "btn btn-tg btn-block", href: "https://t.me/" + tg[1], target: "_blank", rel: "noopener noreferrer" }, icon("send"), "Telegram"));
    }
    if (btns.children.length) wrap.append(btns);
    return wrap;
  }

  // Ссылка на страницу сайта для отправки другим людям. С серверной частью она короткая (/item/123, /u/ник):
  // по такой ссылке мессенджеры показывают карточку с названием, ценой и фото. Без сервера — обычный адрес с «#».
  function shareUrl(path) {
    return API ? location.origin + "/" + path : location.origin + location.pathname + "#/" + path;
  }
  async function share(it, path) {
    const url = path ? shareUrl(path) : location.href;
    try {
      if (navigator.share) { await navigator.share({ title: it.title, text: it.text || (it.title + " — " + fmtPrice(it)), url }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); toast("Ссылка скопирована"); }
    catch (e) { toast("Скопируйте ссылку из адресной строки"); }
  }

  const REVIEW_SELECT = "id,created_at,role,rating,text,author_id," + (DB16 ? "guest_name," : "") + "author:profiles!reviews_author_id_fkey(nickname,avatar," + SELLER_COLS + ")";

  async function pageItem(alive, m) {
    const id = Number(m[1]);
    view.append(h("div", { class: "item-skel" }, h("div", { class: "sk sk-gallery" }),
      h("div", null, h("div", { class: "sk sk-line w40 tall" }), h("div", { class: "sk sk-line" }), h("div", { class: "sk sk-line w60" }))));
    const { data: it, error } = await db.from("listings").select(ITEM_SELECT).eq("id", id).maybeSingle();
    if (!alive()) return;
    if (error) { view.replaceChildren(errorState(error.message, () => router())); return; }
    if (!it) {
      view.replaceChildren(stateBox("🗑️", "Объявление не найдено", "Возможно, его уже удалили.",
        h("a", { class: "btn btn-primary", href: "#/catalog" }, "Перейти в каталог")));
      return;
    }
    const seller = it.seller || null;
    const c = catOf(it.category);
    const photos = it.photos || [];
    document.title = it.title.slice(0, 60) + " — " + (it.price === null ? "договорная" : fmtPrice(it)) +
      (it.availability === "order" ? ", на заказ" : "") + " — " + (it.city || "Молдова") + " | " + C.SITE_NAME;

    // Просмотры: считаем один раз за сессию
    let views = it.views || 0;
    let seen = [];
    try { seen = JSON.parse(sessionStorage.getItem("seen") || "[]"); } catch (e) {}
    if (!seen.includes(id)) {
      views++;
      seen.push(id);
      try { sessionStorage.setItem("seen", JSON.stringify(seen.slice(-200))); } catch (e) {}
      db.rpc("add_view", { listing_id: id }).then(() => {}, () => {});
    }

    // Контакт не приходит вместе с объявлением: база отдаёт его отдельно и только тем, кому разрешено
    const contactBox = h("div", { class: "contact-box" });
    const membersOnly = it.contact_visibility === "members";
    const showBtn = h("button", { type: "button", class: "btn btn-line btn-block btn-lg show-contact" },
      icon("phone"), h("span", null, "Показать контакт",
        h("small", null, membersOnly ? "Только для зарегистрированных" : "Телефон или мессенджер")));
    async function revealContact() {
      if (membersOnly && !user()) {
        contactBox.replaceChildren(h("div", { class: "contact-locked" },
          icon("lock"), h("p", null, "Продавец показывает контакт только зарегистрированным пользователям."),
          h("a", { class: "btn btn-primary btn-block", href: "#/login?next=" + encodeURIComponent("item/" + it.id) }, "Войти и посмотреть")));
        return;
      }
      showBtn.disabled = true;
      const { data: contact, error: cErr } = await db.rpc("get_contact", { p_listing: it.id });
      showBtn.disabled = false;
      if (cErr || !contact) { toast("Контакт недоступен" + (cErr ? ": " + cErr.message : ""), "error"); return; }
      contactBox.replaceChildren(contactActions(String(contact)));
    }
    showBtn.addEventListener("click", revealContact);
    contactBox.append(showBtn);

    const specs = [
      ["Категория", c.name + (subName(it.category, it.subcategory) ? " / " + subName(it.category, it.subcategory) : "")],
      ["Наличие", it.availability === "order" ? "На заказ" + (it.make_days ? ", изготовление " + it.make_days + " " + plural(it.make_days, "день", "дня", "дней") : "") : "В наличии"],
      ["Состояние", it.condition === "new" ? "Новое" : it.condition === "used" ? "Б/у" : "Не указано"]
    ];
    const attrs = it.attrs && typeof it.attrs === "object" ? it.attrs : {};
    (c.fields || []).forEach((fd) => {
      const v = attrs[fd.k];
      if (typeof v === "string" && v.trim()) specs.push([fd.label, v.trim()]);
    });
    specs.push(["Город", it.city || "Не указан"], ["Опубликовано", fullDate(it.created_at)]);
    if (it.updated_at) specs.push(["Изменено", fullDate(it.updated_at)]);
    // Номер без пропусков приходит отдельным запросом; пока его нет (или база старая), показываем номер из адреса
    const noSpec = h("span", null, "№ " + it.id), noMeta = h("span", null, "№ " + it.id);
    if (DB16) db.rpc("listing_no", { p_id: it.id }).then(({ data }) => {
      if (alive() && Number(data) > 0) { noSpec.textContent = "№ " + data; noMeta.textContent = "№ " + data; }
    }, () => {});
    specs.push(["Номер объявления", noSpec]);
    const specList = (rows, cls) => h("dl", { class: "specs " + (cls || "") }, rows.map(([k, v]) => h("div", null, h("dt", null, h("span", null, k)), h("dd", null, v))));

    const mine = !!user() && it.user_id === user().id;
    const ownerBar = mine ? h("div", { class: "panel owner-bar" },
      h("div", { class: "owner-label" }, icon("user"), h("b", null, "Это ваше объявление")),
      h("div", { class: "owner-actions" },
        h("a", { class: "btn btn-primary btn-sm", href: "#/edit/" + it.id }, icon("pencil"), "Изменить"),
        h("button", { type: "button", class: "btn btn-ghost btn-sm danger-text", onclick: () => confirmDelete(it, () => { location.hash = "#/account"; }) },
          icon("trash"), "Удалить"))) : null;
    const ratingSlot = h("div", { class: "seller-rating" });
    const headRating = h("span", { class: "item-rating", hidden: true });
    const sellerLink = seller ? "#/u/" + seller.nickname : null;
    const scrollTo = (el) => () => el.scrollIntoView({ behavior: "smooth", block: "start" });

    const descSec = h("section", { class: "item-sec" }, h("h2", null, "Описание"),
      it.description ? h("p", { class: "desc" }, it.description) : h("p", { class: "muted" }, "Продавец не добавил описание."));
    const reviewsBox = h("div", { class: "reviews" });
    // Отзыв можно оставить прямо со страницы товара; покупателю вход для этого не нужен
    const reviewBtn = seller && !mine ? h("button", { type: "button", class: "btn btn-soft" }, icon("star"), "Оставить отзыв") : null;
    const reviewsSec = seller ? h("section", { class: "item-sec item-reviews", hidden: true },
      h("div", { class: "item-sec-head" }, h("h2", null, "Отзывы о продавце"), h("a", { class: "link", href: sellerLink }, "Все отзывы", icon("arrow"))),
      reviewsBox, reviewBtn) : null;

    // Вариант и количество. У варианта может быть своя цена: тогда она показывается вместо основной.
    const vars = variantsOf(it);
    let pickV = vars.length ? vars[0].n : "", pickQ = 1;
    const pick = () => ({ v: pickV, q: pickQ });
    const priceRow = h("div", { class: "item-price-row" });
    const barPrice = h("div", { class: "buy-bar-price" });
    const cartBtns = [];
    const paintPrice = () => {
      const x = withVariant(it, pickV), d = discountOf(x);
      priceRow.replaceChildren(...[priceNode(x, "item-price"),
        d > 0 ? h("s", { class: "item-old" }, fmtMoney(x.old_price, x.currency)) : null,
        d > 0 ? h("span", { class: "card-disc big" }, "−" + d + "%") : null].filter(Boolean));
      barPrice.replaceChildren(...[priceNode(x, "bar-price"), d > 0 ? h("s", null, fmtMoney(x.old_price, x.currency)) : null].filter(Boolean));
    };
    paintPrice();
    const varName = h("b", null, pickV);
    // Если хоть у одного варианта своя цена, цену показывают все плитки (у остальных — цена объявления)
    const anyVarPrice = vars.some(hasPrice);
    const chipPrice = (v) => (hasPrice(v) ? v.p : hasPrice({ p: it.price }) ? it.price : null);
    const varChips = vars.map((v) => {
      const cp = anyVarPrice ? chipPrice(v) : null;
      const b = h("button", { type: "button", class: "var-chip", role: "radio", "aria-checked": v.n === pickV ? "true" : "false" },
        h("span", null, v.n), cp !== null ? h("small", null, fmtMoney(cp, it.currency)) : null);
      b.addEventListener("click", () => {
        pickV = v.n;
        varChips.forEach((x) => x.setAttribute("aria-checked", x === b ? "true" : "false"));
        varName.textContent = pickV;
        paintPrice();
        cartBtns.forEach((x) => x.repaint());
      });
      return b;
    });
    const varBox = vars.length ? h("div", { class: "var-box" },
      h("div", { class: "var-label" }, "Вариант: ", varName),
      h("div", { class: "var-list", role: "radiogroup", "aria-label": "Вариант товара" }, varChips)) : null;
    const qtyBox = mine ? null : h("div", { class: "qty-row" }, h("span", null, "Количество"), qtyStepper(1, (n) => { pickQ = n; }));
    const mkCart = (cls) => { const b = cartButton(it, cls, pick); cartBtns.push(b); return b; };

    const buyPanel = h("div", { class: "panel buy-panel" },
      priceRow,
      h("div", { class: "item-tags" },
        it.availability === "order"
          ? h("span", { class: "tag tag-order" }, icon("clock"), "На заказ" + (it.make_days ? ", " + it.make_days + " " + plural(it.make_days, "день", "дня", "дней") : ""))
          : h("span", { class: "tag tag-stock" }, icon("check"), "В наличии"),
        it.condition ? h("span", { class: "tag" }, it.condition === "new" ? "Новое" : "Б/у") : null,
        it.city ? h("span", { class: "tag" }, icon("pin"), it.city) : null),
      varBox, qtyBox,
      mine ? null : mkCart("btn btn-primary btn-lg btn-block cart-btn"),
      contactBox,
      h("div", { class: "row-actions" },
        favButton(it.id, true),
        h("button", { type: "button", class: "btn btn-ghost", onclick: () => share(it, "item/" + it.id) }, icon("share"), "Поделиться")),
      h("p", { class: "buy-note" }, icon("shield"), "Оплата и получение — напрямую у продавца. Сайт деньги не принимает."));

    const sellerCard = h("div", { class: "panel seller-card" },
      h(sellerLink ? "a" : "div", { class: "seller", href: sellerLink },
        avatarNode(seller, "avatar-md"),
        h("div", { class: "seller-info" },
          h("b", null, seller ? sellerTitle(seller) : (it.seller_name || "Продавец")),
          h("span", { class: "seller-sub" }, seller ? "@" + seller.nickname : null, badgeNode(seller))),
        sellerLink ? icon("right", "seller-go") : null),
      ratingSlot,
      seller ? h("small", { class: "muted" }, "На сайте с " + sinceDate(seller.created_at)) : null,
      sellerLink ? h("a", { class: "btn btn-ghost btn-block", href: sellerLink }, seller.account_type === "business" ? "Все товары магазина" : "Все объявления продавца") : null,
      payBox(seller));

    // «Все характеристики» раскрывает полный список прямо здесь, страница никуда не уезжает
    const short = specs.slice(0, 5);
    const infoSpecs = h("div", { class: "info-specs" }, specList(short, "specs-short"));
    const moreSpecs = specs.length > short.length
      ? h("button", { type: "button", class: "link", "aria-expanded": "false" }, "Все характеристики", icon("down")) : null;
    if (moreSpecs) moreSpecs.addEventListener("click", () => {
      const open = moreSpecs.getAttribute("aria-expanded") !== "true";
      moreSpecs.setAttribute("aria-expanded", open ? "true" : "false");
      infoSpecs.replaceChildren(specList(open ? specs : short, open ? "" : "specs-short"));
      moreSpecs.replaceChildren(open ? "Свернуть" : "Все характеристики", icon(open ? "up" : "down"));
    });
    const adminBox = h("div", { class: "adm-inline", hidden: true });
    const layout = h("div", { class: "item-layout" },
      h("div", { class: "item-gallery" }, gallery(photos, c)),
      h("div", { class: "item-info" },
        h("section", { class: "info-block" }, h("h2", null, "О товаре"), infoSpecs, moreSpecs),
        sellerCard,
        h("div", { class: "tip" }, icon("shield"),
          h("p", null, h("b", null, "Платите только продавцу. "), "Переводите деньги по реквизитам из его профиля или платите при встрече. " + C.SITE_NAME +
            " не занимается доставкой и не принимает оплату: ссылки «получить деньги» или «оформить доставку» присылают мошенники."))),
      h("aside", { class: "item-buy" }, ownerBar, buyPanel,
        h("button", { type: "button", class: "link report-link", onclick: () => openReport(it.id) }, icon("flag"), "Пожаловаться на объявление"),
        adminBox));
    if (DB19 && !mine) adminReady.then(() => {
      if (!alive() || !isAdmin) return;
      adminBox.append(h("button", { type: "button", class: "link report-link danger-text",
        onclick: () => adminDeleteListing({ id: it.id, title: it.title }, () => { location.hash = "#/catalog"; }) }, icon("shield"), "Удалить объявление (администрация)"));
      adminBox.hidden = false;
    });

    // Панель покупки внизу экрана на телефоне
    const buyBar = mine ? null : h("div", { class: "buy-bar" },
      barPrice,
      h("button", { type: "button", class: "btn btn-line buy-bar-call", "aria-label": "Показать контакт", onclick: () => { scrollTo(buyPanel)(); revealContact(); } }, icon("phone")),
      mkCart("btn btn-primary buy-bar-cart"));

    const similar = h("div", { class: "rail" }, skeletons(6));
    const similarArrows = railArrows(similar);
    const similarSec = h("section", { class: "section" },
      h("div", { class: "section-head" }, h("h2", null, "Похожие товары"),
        h("div", { class: "section-tools" }, h("a", { href: "#/catalog?cat=" + c.id, class: "link" }, "Все в категории", icon("arrow")), similarArrows)),
      similar);

    view.replaceChildren(
      h("nav", { class: "crumbs" },
        h("a", { href: "#/" }, "Главная"), icon("right"),
        h("a", { href: "#/catalog?cat=" + c.id }, c.name),
        subName(it.category, it.subcategory) ? [icon("right"), h("a", { href: "#/catalog?cat=" + c.id + "&sub=" + it.subcategory }, subName(it.category, it.subcategory))] : null),
      h("div", { class: "item-head" },
        h("h1", { class: "item-title" }, it.title),
        h("div", { class: "item-meta" },
          headRating,
          h("span", null, icon("eye"), views + " " + plural(views, "просмотр", "просмотра", "просмотров")),
          h("span", null, icon("clock"), relDate(it.created_at)),
          it.city ? h("span", null, icon("pin"), it.city) : null,
          noMeta)),
      layout,
      h("div", { class: "item-details" }, descSec, reviewsSec),
      ...[similarSec, buyBar].filter(Boolean));
    reveal(view);

    if (seller) {
      loadRatings(seller.id).then((r) => {
        if (!alive()) return;
        ratingSlot.replaceChildren(starsNode(r.seller.avg, r.seller.count, "как продавец"));
        if (r.seller.count) {
          headRating.hidden = false;
          headRating.replaceChildren(h("span", { class: "star" }, "★"), h("b", null, r.seller.avg.toFixed(1).replace(".", ",")),
            h("button", { type: "button", class: "link", onclick: scrollTo(reviewsSec) }, r.seller.count + " " + plural(r.seller.count, "отзыв", "отзыва", "отзывов") + " о продавце"));
        }
      });
      const loadRev = () => db.from("reviews").select(REVIEW_SELECT).eq("target_id", seller.id).eq("role", "seller")
        .order("created_at", { ascending: false }).limit(3).then(({ data }) => {
          if (!alive()) return;
          const list = data || [];
          reviewsSec.hidden = !list.length && !reviewBtn;
          reviewsBox.replaceChildren(...(list.length ? list.map((r) => reviewNode(r, loadRev, seller))
            : [h("p", { class: "muted" }, "Отзывов пока нет. Купили у этого продавца? Расскажите, как всё прошло.")]));
          reveal(reviewsBox);
        });
      loadRev();
      if (reviewBtn) reviewBtn.addEventListener("click", () => startReview(seller, null, loadRev));
    }
    const { data: sim, error: simErr } = await db.from("listings").select(LIST_SELECT)
      .eq("category", it.category).neq("id", it.id).order("created_at", { ascending: false }).limit(12);
    if (!alive()) return;
    if (simErr || !sim || !sim.length) { similarSec.remove(); return; }
    similar.replaceChildren(...sim.map((x) => card(x)));
    similarArrows.paint();
    reveal(similar);
  }

  /* ----- Подать объявление ----- */
  function loadImg(file) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => { URL.revokeObjectURL(url); res(img); };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("файл не похож на изображение")); };
      img.src = url;
    });
  }
  // Готовит фото к загрузке: полный размер и уменьшенная копия для карточек
  async function prepareImage(file) {
    let src;
    try { src = await createImageBitmap(file, { imageOrientation: "from-image" }); }
    catch (e) { src = await loadImg(file); }
    const make = async (max, quality) => {
      const k = Math.min(1, max / Math.max(src.width, src.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(src.width * k)); canvas.height = Math.max(1, Math.round(src.height * k));
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
      const toBlob = (type) => new Promise((r) => canvas.toBlob(r, type, quality));
      let blob = await toBlob("image/webp");
      if (!blob || blob.type !== "image/webp") blob = await toBlob("image/jpeg");
      if (!blob) throw new Error("не удалось обработать фото");
      return blob;
    };
    try { return { full: await make(1920, 0.82), thumb: await make(720, 0.78) }; }
    finally { if (src.close) src.close(); }
  }
  async function compressImage(file, max = 1600, quality = 0.82) {
    let src;
    try { src = await createImageBitmap(file, { imageOrientation: "from-image" }); }
    catch (e) { src = await loadImg(file); }
    const w0 = src.width, h0 = src.height;
    const k = Math.min(1, max / Math.max(w0, h0));
    const w = Math.round(w0 * k), hh = Math.round(h0 * k);
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = hh;
    canvas.getContext("2d").drawImage(src, 0, 0, w, hh);
    if (src.close) src.close();
    const toBlob = (type) => new Promise((r) => canvas.toBlob(r, type, quality));
    let blob = await toBlob("image/webp");
    if (!blob || blob.type !== "image/webp") blob = await toBlob("image/jpeg");
    if (!blob) throw new Error("не удалось обработать фото");
    return blob;
  }

  /* ----- Форма объявления: новое и редактирование ----- */
  function loginPrompt(title, text, next) {
    return stateBox("🔐", title, text, h("div", { class: "state-actions" },
      h("a", { class: "btn btn-primary", href: "#/login?next=" + encodeURIComponent(next) }, "Войти"),
      h("a", { class: "btn btn-ghost", href: "#/login?mode=signup&next=" + encodeURIComponent(next) }, "Зарегистрироваться")));
  }

  function listingForm(existing) {
    const isEdit = !!existing;
    const meta = (user() && user().user_metadata) || {};
    let init;
    if (isEdit) {
      init = {
        title: existing.title, category: existing.category, condition: existing.condition || "",
        price: existing.price === null ? "" : String(existing.price), currency: existing.currency,
        negotiable: existing.price === null, description: existing.description || "",
        contact: existing.contact || "", city: existing.city || "",
        contact_visibility: existing.contact_visibility || "all",
        subcategory: existing.subcategory || "", availability: existing.availability || "stock",
        make_days: existing.make_days ? String(existing.make_days) : "",
        old_price: existing.old_price === null || existing.old_price === undefined ? "" : String(existing.old_price),
        attrs: existing.attrs && typeof existing.attrs === "object" ? existing.attrs : {},
        variants: variantsOf(existing)
      };
    } else {
      const u0 = user();
      init = {
        contact: meta.phone || (u0 && u0.phone ? "+" + String(u0.phone).replace(/^\+/, "") : ""),
        city: (myProfile && myProfile.city) || meta.city || "", currency: "MDL",
        contact_visibility: (myProfile && myProfile.contact_visibility) || "all"
      };
      const draft = store.get("draft", {});
      for (const [k, v] of Object.entries(draft)) if (v !== "" && v !== null && v !== undefined) init[k] = v;
    }
    // Фото: уже загруженные {path} и новые {file}
    let items = isEdit ? (existing.photos || []).map((p) => ({ path: p, url: imgSrc(p).src })) : [];

    const fileInput = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true });
    const photoGrid = h("div", { class: "ph-grid" });
    function addFiles(list) {
      const picked = Array.from(list).filter((f) => f.type.startsWith("image/"));
      const room = maxPhotos() - items.length;
      if (picked.length > room) toast("Можно добавить не больше " + maxPhotos() + " фото", "error");
      picked.slice(0, Math.max(0, room)).forEach((file) => items.push({ file, url: URL.createObjectURL(file) }));
      renderPhotos();
    }
    function renderPhotos() {
      photoGrid.replaceChildren(
        ...items.map((f, i) => h("div", { class: "ph-item" + (i === 0 ? " main" : "") },
          h("img", { src: f.url, alt: "" }),
          i === 0 ? h("span", { class: "ph-badge" }, "Главное")
            : h("button", { type: "button", class: "ph-star", "aria-label": "Сделать главным", onclick: () => { items.unshift(items.splice(i, 1)[0]); renderPhotos(); } }, icon("star")),
          h("button", { type: "button", class: "ph-del", "aria-label": "Удалить фото", onclick: () => {
            if (f.file) URL.revokeObjectURL(f.url);
            items.splice(i, 1); renderPhotos();
          } }, icon("close")))),
        items.length < maxPhotos() ? h("button", { type: "button", class: "ph-add", onclick: () => fileInput.click() },
          icon("camera"), h("span", null, items.length ? "Ещё фото" : "Добавить фото"), h("small", null, items.length + " / " + maxPhotos())) : "");
      paintPreview();
    }
    let paintPreview = () => {};
    fileInput.addEventListener("change", () => { addFiles(fileInput.files); fileInput.value = ""; });
    photoGrid.addEventListener("dragover", (e) => { e.preventDefault(); photoGrid.classList.add("drag"); });
    photoGrid.addEventListener("dragleave", () => photoGrid.classList.remove("drag"));
    photoGrid.addEventListener("drop", (e) => { e.preventDefault(); photoGrid.classList.remove("drag"); if (e.dataTransfer) addFiles(e.dataTransfer.files); });
    renderPhotos();

    // Поля
    const title = h("input", { name: "title", maxlength: 60, placeholder: "Сначала выберите категорию — подскажем, как назвать товар", value: init.title || "", "aria-label": "Название" });
    const titleTips = h("div", { class: "title-tips" });
    const catPick = h("div", { class: "cat-pick" }, C.CATEGORIES.map((c) => h("label", { class: "cat-opt", style: "--c:" + c.color },
      h("input", { type: "radio", name: "category", value: c.id, checked: init.category === c.id }),
      h("span", null, h("b", null, catIcon(c)), c.name))));
    const subSel = h("select", { name: "subcategory", "aria-label": "Подкатегория" });
    const subField = field("Подкатегория", subSel);
    const attrsBox = h("div", { class: "attrs-grid" });
    const attrsField = field("Характеристики", attrsBox, "Необязательно, но так товар легче найти и сравнить.");
    let curCat = init.category || "";
    let attrVals = Object.assign({}, init.attrs || {});
    function paintCategory() {
      const c = CAT.get(curCat);
      const subs = (c && c.subs) || [];
      subSel.replaceChildren(h("option", { value: "" }, subs.length ? "Выберите подкатегорию" : "—"), ...subs.map(([v, l]) => h("option", { value: v }, l)));
      subSel.value = subs.some((s) => s[0] === init.subcategory) && c.id === (init.category || "") ? init.subcategory : "";
      subField.hidden = !subs.length;
      title.placeholder = c ? c.title : "Сначала выберите категорию — подскажем, как назвать товар";
      desc.placeholder = c ? c.desc : "Состояние, размеры, комплект, как получить товар";
      attrsBox.replaceChildren(...((c && c.fields) || []).map((fd) => {
        const val = typeof attrVals[fd.k] === "string" ? attrVals[fd.k] : "";
        const ctl = fd.opts
          ? h("select", { "data-attr": fd.k, "aria-label": fd.label }, h("option", { value: "" }, "—"), fd.opts.map((o) => h("option", { value: o }, o)))
          : h("input", { "data-attr": fd.k, maxlength: 60, placeholder: fd.ph || "", "aria-label": fd.label });
        ctl.value = val;
        ctl.addEventListener("input", () => { attrVals[fd.k] = ctl.value; });
        ctl.addEventListener("change", () => { attrVals[fd.k] = ctl.value; });
        return h("label", { class: "attr" }, h("span", null, fd.label), ctl);
      }));
      attrsField.hidden = !attrsBox.children.length;
    }
    catPick.addEventListener("change", (e) => {
      if (e.target.name !== "category") return;
      if (curCat !== e.target.value) { curCat = e.target.value; attrVals = {}; init.subcategory = ""; }
      paintCategory();
    });

    // Подсказки к названию (мягкие, кроме телефона и ссылок)
    const STOP = /(^|[\s!,.])(продам|продаю|продается|продаётся|срочно|дёшево|дешево|торг)(?=$|[\s!,.])/i;
    function titleIssues(t) {
      const out = [];
      const letters = t.replace(/[^A-Za-zА-Яа-яЁё]/g, "");
      if (letters.length >= 6 && letters === letters.toUpperCase()) out.push(["warn", "Пишите обычными буквами, а не ЗАГЛАВНЫМИ — так объявление выглядит надёжнее."]);
      if (STOP.test(t) || /!{2,}/.test(t)) out.push(["warn", "Слова «продам», «срочно» и «!!!» не помогают поиску. Лучше укажите модель, размер или материал."]);
      if (/\+\d[\d\s()-]{8,}|(^|\D)0[2-9]\d[\s-]?\d{3}[\s-]?\d{3}(\D|$)|(^|\D)373\d{8}|https?:\/\/|www\.|t\.me\/|@[A-Za-z][A-Za-z0-9_]{4,}/i.test(t)) out.push(["block", "Телефон и ссылки указывайте в поле «Контакты», а не в названии."]);
      if (t.trim() && t.trim().split(/\s+/).length < 2) out.push(["warn", "Добавьте характеристику: например, «iPhone 13 128 ГБ», а не просто «Телефон»."]);
      return out;
    }
    const paintTips = () => {
      titleTips.replaceChildren(...titleIssues(title.value).map(([k, t]) => h("p", { class: "tip-" + k }, icon(k === "block" ? "alert" : "info"), t)));
    };
    title.addEventListener("input", paintTips);
    const price = h("input", { name: "price", type: "number", min: "0", step: "any", inputmode: "decimal", placeholder: "0", value: init.price || "", "aria-label": "Цена" });
    const negotiable = h("input", { type: "checkbox", name: "negotiable", checked: !!init.negotiable });
    const syncPrice = () => { price.disabled = negotiable.checked; if (negotiable.checked) price.value = ""; };
    negotiable.addEventListener("change", syncPrice); syncPrice();
    const desc = h("textarea", { name: "description", maxlength: 2000, rows: 6, placeholder: "Состояние, размеры, комплект, как получить товар", value: init.description || "", "aria-label": "Описание" });
    const oldPrice = h("input", { name: "old_price", type: "number", min: "0", step: "any", inputmode: "decimal", placeholder: "Необязательно", value: init.old_price || "", "aria-label": "Старая цена" });
    const makeDays = h("input", { name: "make_days", type: "number", min: "1", max: "90", inputmode: "numeric", placeholder: "Например: 3", value: init.make_days || "", "aria-label": "Срок изготовления" });
    const makeField = field("Срок изготовления, дней", makeDays, "Сколько дней нужно, чтобы сделать товар после заказа.");
    const availSeg = seg("availability", [["stock", "В наличии"], ["order", "Сделаю на заказ"]], init.availability || "stock");
    const syncAvail = () => { makeField.hidden = (availSeg.querySelector("input:checked") || {}).value !== "order"; };
    availSeg.addEventListener("change", syncAvail);
    const contact = h("input", { name: "contact", maxlength: 100, placeholder: "+373 69 123 456 или @username", value: init.contact || "", "aria-label": "Контакт" });
    const city = cityPicker("city", init.city, "Не указан");
    const hp = h("input", { name: "website", tabindex: "-1", autocomplete: "off" });

    const errBox = h("div", { class: "form-error", role: "alert" });
    const progress = h("div", { class: "progress", hidden: true }, h("div", { class: "progress-bar" }), h("span", null, ""));
    // Варианты одного товара: каждая строка — название и, если нужно, своя цена
    const varRows = h("div", { class: "var-rows" });
    const addVar = h("button", { type: "button", class: "btn btn-soft btn-sm" }, icon("plus"), "Добавить вариант");
    const varRow = (v) => {
      const n = h("input", { class: "var-name", maxlength: 40, placeholder: "Например: 12/512 Black", value: (v && v.n) || "", "aria-label": "Название варианта" });
      const pr = h("input", { class: "var-price", inputmode: "decimal", placeholder: "Цена, если другая", value: hasPrice(v) ? String(v.p) : "", "aria-label": "Цена варианта" });
      const del = h("button", { type: "button", class: "icon-btn", "aria-label": "Убрать вариант", title: "Убрать вариант" }, icon("trash"));
      const row = h("div", { class: "var-row" }, n, pr, del);
      del.addEventListener("click", () => { row.remove(); addVar.hidden = false; form.dispatchEvent(new Event("input", { bubbles: true })); });
      return row;
    };
    const readVars = () => $$(".var-row", varRows).map((r) => ({ n: $(".var-name", r).value.trim(), p: $(".var-price", r).value.trim() })).filter((v) => v.n);
    (Array.isArray(init.variants) ? init.variants : []).slice(0, 30).forEach((v) => varRows.append(varRow(v)));
    addVar.addEventListener("click", () => {
      if (varRows.children.length >= 30) return;
      const r = varRow(); varRows.append(r); $(".var-name", r).focus();
      addVar.hidden = varRows.children.length >= 30;
    });
    const varsField = DB17 ? field("Варианты товара", h("div", { class: "var-edit" }, varRows, addVar),
      "Несколько цветов, размеров или комплектаций? Перечислите их здесь, а не отдельными объявлениями: покупатель выберет нужный на странице товара.") : null;
    const submitBtn = h("button", { type: "submit", class: "btn btn-accent btn-lg btn-block" }, isEdit ? "Сохранить изменения" : "Опубликовать объявление");

    const step = (n, t, ...body) => h("section", { class: "form-step reveal" },
      h("h2", null, h("span", { class: "step-badge" }, String(n)), t), ...body);

    const form = h("form", { class: "new-form", novalidate: true },
      step(1, "Фотографии",
        h("p", { class: "muted small" }, "Первое фото будет на обложке. Нажмите ★, чтобы сделать фото главным."),
        photoGrid, fileInput),
      step(2, "Что продаёте",
        field("Категория *", catPick),
        subField,
        field("Название *", title, "Формула: что это + модель или материал + 1–2 характеристики. До 60 символов.", "with-counter"),
        titleTips,
        field("Наличие", availSeg),
        makeField,
        field("Состояние", seg("condition", [["", "Не указано"], ["new", "Новое"], ["used", "Б/у"]], init.condition || "")),
        attrsField),
      step(3, "Цена",
        h("div", { class: "price-row" }, price, seg("currency", [["MDL", "MDL"], ["EUR", "€"], ["USD", "$"]], init.currency || "MDL")),
        h("label", { class: "check" }, negotiable, h("span", null, "Договорная цена")),
        field("Старая цена", oldPrice, "Если цена снижена, укажите прежнюю — на карточке появится скидка «−20%»."),
        varsField),
      step(4, "Описание", desc),
      step(5, "Контакты",
        field("Телефон или Telegram *", contact, "Покупатели увидят его после нажатия «Показать контакт»."),
        field("Кто видит контакт", seg("contact_visibility", [["all", "Все посетители"], ["members", "Только вошедшие"]], init.contact_visibility || "all"),
          "Контакт открывается кнопкой «Показать контакт». Почта аккаунта не показывается никому."),
        field("Город", city)),
      h("div", { class: "hp", "aria-hidden": "true" }, hp),
      h("div", { class: "submit-bar" }, errBox, progress,
        isEdit ? h("div", { class: "submit-row" },
          h("a", { class: "btn btn-ghost btn-lg", href: "#/item/" + existing.id }, "Отмена"), submitBtn) : submitBtn,
        isEdit ? null : h("small", { class: "muted" }, "Публикуя объявление, вы соглашаетесь с ", h("a", { href: "#/rules" }, "правилами"), ".")));
    $(".field.with-counter", form).append(counter(title, 60));
    paintCategory(); paintTips(); syncAvail();
    desc.after(counter(desc, 2000));

    // Предпросмотр карточки: так объявление увидят в каталоге
    const preview = h("div", { class: "preview-slot", "aria-hidden": "true" });
    paintPreview = () => {
      const fd = new FormData(form);
      const pr = price.value.trim() === "" || negotiable.checked ? null : Number(price.value.replace(",", "."));
      const op = oldPrice.value.trim() === "" ? null : Number(oldPrice.value.replace(",", "."));
      const el = card({
        id: 0, title: title.value.trim() || "Название товара", price: isFinite(pr) ? pr : null, old_price: isFinite(op) ? op : null,
        currency: String(fd.get("currency") || "MDL"), category: String(fd.get("category") || "other"),
        availability: fd.get("availability") === "order" ? "order" : "stock", make_days: Number(makeDays.value) || null,
        condition: fd.get("condition") || null, city: city.value.trim(), created_at: new Date().toISOString(),
        photos: [], seller: myProfile, user_id: null
      });
      el.removeAttribute("href");
      el.classList.add("in");
      $$("button", el).forEach((b) => { b.disabled = true; b.tabIndex = -1; });
      if (items.length) { const ph = $(".media-ph", el); if (ph) ph.replaceWith(h("img", { src: items[0].url, alt: "" })); }
      preview.replaceChildren(el);
    };
    form.addEventListener("input", () => paintPreview());
    form.addEventListener("change", () => paintPreview());
    paintPreview();
    const aside = h("aside", { class: "form-aside" },
      h("div", { class: "aside-box" }, h("h3", null, "Так объявление увидят в каталоге"), preview),
      h("div", { class: "aside-box" }, h("h3", null, "Чтобы продать быстрее"),
        h("ul", { class: "ticks" },
          h("li", null, "Снимайте при дневном свете, на однотонном фоне."),
          h("li", null, "В названии укажите модель, размер или материал."),
          h("li", null, "Опишите состояние честно, с дефектами."),
          h("li", null, "Для товаров на заказ укажите срок изготовления."))));

    // Черновик (только для нового объявления)
    if (!isEdit) {
      form.addEventListener("input", () => {
        const fd = new FormData(form);
        store.set("draft", {
          title: title.value, category: fd.get("category") || "", condition: fd.get("condition") || "",
          price: price.value, currency: fd.get("currency") || "MDL", negotiable: negotiable.checked,
          description: desc.value, contact: contact.value, city: city.value, contact_visibility: fd.get("contact_visibility") || "all",
          subcategory: subSel.value, availability: fd.get("availability") || "stock", make_days: makeDays.value,
          old_price: oldPrice.value, attrs: attrVals, variants: readVars()
        });
      });
    }

    const fail = (msg, el) => {
      errBox.textContent = msg;
      errBox.classList.remove("shake"); void errBox.offsetWidth; errBox.classList.add("shake");
      if (el) { el.focus(); el.scrollIntoView({ behavior: "smooth", block: "center" }); }
    };
    const setProgress = (text, p) => {
      progress.hidden = false;
      progress.lastChild.textContent = text;
      progress.firstChild.style.width = Math.round(p * 100) + "%";
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      errBox.textContent = "";
      if (hp.value) return;
      const u = user();
      if (!u) return fail("Сначала войдите в аккаунт.");
      const fd = new FormData(form);
      const data = {
        title: title.value.trim(),
        category: String(fd.get("category") || ""),
        condition: fd.get("condition") || null,
        currency: String(fd.get("currency") || "MDL"),
        description: desc.value.trim(),
        seller_name: sellerTitle(myProfile).slice(0, 50),
        contact_visibility: fd.get("contact_visibility") === "members" ? "members" : "all",
        contact: contact.value.trim(),
        city: city.value.trim() || null,
        price: null
      };
      if (!CAT.has(data.category)) return fail("Выберите категорию.", catPick);
      if (data.title.length < 3) return fail("Название должно быть не короче 3 символов.", title);
      const blockTip = titleIssues(data.title).find((x) => x[0] === "block");
      if (blockTip) return fail(blockTip[1], title);
      const cat0 = CAT.get(data.category);
      data.subcategory = (cat0.subs || []).some((s) => s[0] === subSel.value) ? subSel.value : null;
      data.availability = fd.get("availability") === "order" ? "order" : "stock";
      data.make_days = null;
      if (data.availability === "order" && makeDays.value.trim() !== "") {
        const d = Math.round(Number(makeDays.value));
        if (!(d >= 1 && d <= 90)) return fail("Срок изготовления: от 1 до 90 дней.", makeDays);
        data.make_days = d;
      }
      const attrsOut = {};
      (cat0.fields || []).forEach((fdef) => {
        const v = typeof attrVals[fdef.k] === "string" ? attrVals[fdef.k].trim().slice(0, 60) : "";
        if (v) attrsOut[fdef.k] = v;
      });
      data.attrs = attrsOut;
      if (!negotiable.checked && price.value.trim() !== "") {
        const p = Number(price.value.replace(",", "."));
        if (!isFinite(p) || p < 0) return fail("Цена должна быть положительным числом.", price);
        data.price = p;
      }
      data.old_price = null;
      if (oldPrice.value.trim() !== "") {
        const op = Number(oldPrice.value.replace(",", "."));
        if (!isFinite(op) || op < 0) return fail("Старая цена должна быть положительным числом.", oldPrice);
        if (data.price === null || op <= data.price) return fail("Старая цена должна быть больше новой. Или оставьте поле пустым.", oldPrice);
        data.old_price = op;
      }
      if (DB17) {
        const out = [], seen = new Set();
        for (const v of readVars()) {
          const key = v.n.toLowerCase();
          if (seen.has(key)) return fail("Варианты не должны повторяться: «" + v.n + "» указан дважды.", varRows);
          seen.add(key);
          const o = { n: v.n.slice(0, 40) };
          if (v.p !== "") {
            const vp = Number(v.p.replace(",", "."));
            if (!isFinite(vp) || vp < 0) return fail("Цена варианта «" + v.n + "» должна быть положительным числом.", varRows);
            o.p = vp;
          }
          out.push(o);
        }
        data.variants = out;
      }
      if (data.contact.length < 3) return fail("Укажите телефон или Telegram.", contact);
      if (!isEdit) {
        const wait = COOLDOWN_MS - (Date.now() - Number(store.get("lastPost", 0)));
        if (wait > 0) return fail("Подождите " + Math.ceil(wait / 1000) + " с перед следующим объявлением.");
      }

      submitBtn.disabled = true;
      const uploaded = [];
      try {
        const newCount = items.filter((x) => x.file).length;
        const total = newCount + 1;
        const paths = [];
        for (const it of items) {
          if (it.path) { paths.push(it.path); continue; }
          const done = paths.filter((p) => uploaded.includes(p)).length;
          setProgress("Загружаем фото " + (done + 1) + " из " + newCount + "…", done / total);
          const img = await prepareImage(it.file);
          const ext = img.full.type === "image/webp" ? "webp" : "jpg";
          const base = u.id + "/" + uid();
          const put = (p, blob) => db.storage.from("photos").upload(p, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
          let path = base + "-r2." + ext;
          const small = base + "-r2t." + ext;
          // Сначала уменьшенная копия, затем полный размер: объявление никогда не ссылается на фото без копии.
          // Если хранилище не приняло копию, фото загружается по-старому, одним файлом: публикация не должна срываться.
          const first = await put(small, img.thumb);
          if (first.error) path = base + "." + ext; else uploaded.push(small);
          const up = await put(path, img.full);
          if (up.error) throw new Error("фото не загрузилось (" + up.error.message + ")");
          uploaded.push(path);
          paths.push(path);
        }
        setProgress(isEdit ? "Сохраняем изменения…" : "Публикуем объявление…", newCount / total);
        data.photos = paths;
        let id;
        if (isEdit) {
          const { data: rows, error } = await db.from("listings").update(data).eq("id", existing.id).select("id");
          if (error) throw new Error(error.message);
          if (!rows || !rows.length) throw new Error("нет доступа к этому объявлению");
          id = existing.id;
          const removed = (existing.photos || []).filter((p) => !paths.includes(p));
          if (removed.length) db.storage.from("photos").remove(withThumbs(removed)).then(() => {}, () => {});
        } else {
          const { data: row, error } = await db.from("listings").insert(data).select("id").single();
          if (error) throw new Error(error.message);
          id = row.id;
          store.set("lastPost", Date.now());
          store.del("draft");
        }
        setProgress("Готово!", 1);
        items.forEach((f) => { if (f.file) URL.revokeObjectURL(f.url); });
        toast(isEdit ? "Изменения сохранены" : "Объявление опубликовано!", "success");
        location.hash = "#/item/" + id;
      } catch (err) {
        if (uploaded.length) db.storage.from("photos").remove(uploaded).then(() => {}, () => {});
        progress.hidden = true;
        submitBtn.disabled = false;
        fail((isEdit ? "Не удалось сохранить: " : "Не удалось опубликовать: ") + err.message);
      }
    });
    return h("div", { class: "form-layout" }, form, aside);
  }

  // Заявка продавца (обновление №20): показывается вместо формы объявления, пока администрация не одобрила человека.
  function sellerPanel() {
    const box = h("section", { class: "panel sell-gate reveal" });
    const form = () => {
      const own = user() && user().phone ? normPhone(user().phone) : null;
      const about = h("textarea", { rows: 5, maxlength: 1000, required: true, name: "about",
        placeholder: "Например: продаю мёд со своей пасеки в Оргееве, около 40 банок в сезон. Отправляю почтой по Молдове.", value: seller.about || "" });
      const phone = h("input", { type: "tel", inputmode: "tel", autocomplete: "tel", required: true, name: "phone", maxlength: 20,
        placeholder: "+373 60 000 000", value: fmtPhone(seller.phone || own || "") });
      const btn = h("button", { type: "submit", class: "btn btn-primary" }, icon("send"), seller.status === "none" ? "Отправить заявку" : "Отправить снова");
      const f = h("form", { class: "sell-form", novalidate: true },
        field("Кто вы и что будете продавать", about, "От 20 знаков. Чем понятнее заявка, тем быстрее её одобрят."),
        field("Телефон для связи", phone, "Номер Молдовы. Его видит только администрация, на сайте он не показывается."),
        h("div", { class: "sell-acts" }, btn,
          seller.status === "pending" ? h("button", { type: "button", class: "btn btn-ghost", onclick: () => paint(false) }, "Отмена") : null));
      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        const text = about.value.trim(), tel = normPhone(phone.value);
        if (text.length < 20) { toast("Расскажите чуть подробнее — хотя бы 20 знаков", "error"); about.focus(); return; }
        if (!tel) { toast("Укажите телефон Молдовы, например +373 60 000 000", "error"); phone.focus(); return; }
        btn.disabled = true;
        const { data, error } = await db.rpc("seller_apply", { p_about: text, p_phone: tel });
        if (error) { btn.disabled = false; toast(error.message, "error"); return; }
        seller = { status: data === "approved" ? "approved" : "pending", about: text, phone: tel, note: "", at: new Date().toISOString() };
        if (user()) store.set("sellerSeen", user().id + ":" + seller.status);
        if (seller.status === "approved") { router(); return; }
        toast("Заявка отправлена", "success");
        paint(false);
      });
      return f;
    };
    const paint = (editing) => {
      const st = seller.status;
      const head = st === "pending" ? ["clock", "Заявка на рассмотрении", "Администрация проверит её и ответит — обычно в течение дня. Как только заявку одобрят, здесь откроется форма объявления."]
        : st === "rejected" ? ["alert", "Заявку отклонили", "Поправьте заявку и отправьте её снова."]
        : ["shield", "Сначала — заявка продавца", "Продавать на сайте могут только проверенные продавцы. Расскажите, кто вы и что собираетесь продавать: администрация посмотрит заявку и откроет размещение объявлений. Покупать можно и без заявки."];
      const kids = [h("div", { class: "sell-head" }, h("div", { class: "sell-ico st-" + st, "aria-hidden": "true" }, icon(head[0])),
        h("div", { class: "sell-head-text" }, h("h2", null, head[1]), h("p", { class: "muted" }, head[2])))];
      if (st === "rejected" && seller.note) kids.push(h("p", { class: "sell-note" }, h("b", null, "Причина: "), seller.note));
      if (st === "pending" && !editing) {
        kids.push(h("dl", { class: "sell-sent" },
            h("div", null, h("dt", null, "Отправлена"), h("dd", null, seller.at ? fullDate(seller.at) : "только что")),
            h("div", null, h("dt", null, "Телефон"), h("dd", null, fmtPhone(seller.phone))),
            h("div", { class: "wide" }, h("dt", null, "Что вы написали"), h("dd", null, seller.about || ""))),
          h("div", { class: "sell-acts" },
            h("button", { type: "button", class: "btn btn-ghost", onclick: () => paint(true) }, icon("pencil"), "Изменить заявку"),
            DB19 ? h("a", { class: "btn btn-ghost", href: "#/support" }, icon("chat"), "Написать в поддержку") : null));
      } else kids.push(form());
      box.replaceChildren(...kids);
    };
    paint(false);
    return box;
  }
  // Ждём ответа базы, можно ли этому человеку продавать. true — показана заявка вместо формы.
  async function sellerGate(alive) {
    if (!DB20 || !user()) return false;
    const wait = h("div", { class: "state" }, h("div", { class: "spinner" }));
    view.append(wait);
    await sellerReady;
    if (!alive()) return true;
    wait.remove();
    return !canSell();
  }

  async function pageNew(alive) {
    const gate = await sellerGate(alive);
    if (!alive()) return;
    const title = gate ? "Заявка продавца" : "Новое объявление";
    document.title = title + " — " + C.SITE_NAME;
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, title)),
      h("div", { class: "page-head" }, h("h1", null, title), gate ? null : h("span", { class: "page-count" }, "Размещение бесплатное")));
    if (!user()) {
      view.append(loginPrompt("Войдите, чтобы подать объявление",
        "С аккаунтом вы сможете редактировать и удалять свои объявления в личном кабинете.", "new"));
    } else if (gate) {
      view.append(sellerPanel());
    } else {
      view.append(listingForm(null));
    }
    reveal(view);
  }

  async function pageEdit(alive, m) {
    const id = Number(m[1]);
    document.title = "Редактирование — " + C.SITE_NAME;
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/account" }, "Кабинет"), icon("right"), h("span", null, "Редактирование")),
      h("div", { class: "page-head" }, h("h1", null, "Редактирование")));
    if (!user()) {
      view.append(loginPrompt("Войдите в аккаунт", "Редактировать можно только свои объявления.", "edit/" + id));
      reveal(view);
      return;
    }
    if (await sellerGate(alive)) {
      if (alive()) { view.append(sellerPanel()); reveal(view); }
      return;
    }
    const loading = h("div", { class: "state" }, h("div", { class: "spinner" }));
    view.append(loading);
    const { data: it, error } = await db.from("listings").select(ITEM_SELECT).eq("id", id).maybeSingle();
    if (!alive()) return;
    if (it && it.user_id === user().id) {
      const { data: contact } = await db.rpc("get_contact", { p_listing: id });
      if (!alive()) return;
      it.contact = contact || "";
    }
    loading.remove();
    if (error) view.append(errorState(error.message, () => router()));
    else if (!it) view.append(stateBox("🗑️", "Объявление не найдено", "Возможно, его уже удалили."));
    else if (it.user_id !== user().id) view.append(stateBox("⛔", "Нет доступа", "Редактировать можно только свои объявления."));
    else view.append(listingForm(it));
    reveal(view);
  }

  /* ----- Вход и регистрация ----- */
  function safeNext(s) { return /^([a-z]+(\/\d+)?|u\/[a-z0-9_.]{3,24}|checkout\/[A-Za-z0-9-]{3,40})$/.test(s || "") ? s : "account"; }
  function authError(e) {
    const m = ((e && e.code) || "") + " " + ((e && e.message) || "");
    const l = m.toLowerCase();
    if (l.includes("invalid login") || l.includes("invalid_credentials")) return "Неверная почта или пароль.";
    if (l.includes("already registered") || l.includes("user_already_exists")) return "Эта почта уже зарегистрирована. Попробуйте войти.";
    if (l.includes("not confirmed")) return "Почта не подтверждена. Попросите администратора отключить подтверждение почты.";
    if (l.includes("not authorized") || l.includes("sending confirmation") || l.includes("error sending"))
      return "Сайт не может отправить письмо. Администратору нужно отключить подтверждение почты в Supabase.";
    if (l.includes("rate limit") || l.includes("too many")) return "Слишком много попыток. Подождите немного и попробуйте снова.";
    if (l.includes("weak") || l.includes("at least")) return "Слишком простой пароль: нужно не меньше 6 символов.";
    if (l.includes("signup") && l.includes("disabled")) return "Регистрация сейчас отключена.";
    if (l.includes("invalid") && l.includes("email")) return "Проверьте адрес почты.";
    return (e && e.message) || "Неизвестная ошибка.";
  }

  // Встроенные сервисы Supabase. Кнопка показывается, только если сервис включён в Supabase.
  const SOCIAL = [
    { id: "google", name: "Google", color: "#ea4335", hint: "Gmail" },
    { id: "facebook", name: "Facebook", color: "#1877f2" }
  ];
  let authSettingsP = null;
  function authSettings() {
    if (!authSettingsP) {
      authSettingsP = fetch(C.SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/settings", { headers: { apikey: C.SUPABASE_KEY } })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
    }
    return authSettingsP;
  }
  function normPhone(raw) {
    let p = String(raw || "").replace(/[\s()\-.]/g, "");
    if (/^0\d{8}$/.test(p)) p = "+373" + p.slice(1);
    else if (/^373\d{8}$/.test(p)) p = "+" + p;
    else if (/^\d{8}$/.test(p)) p = "+373" + p;
    // Вход по SMS — только для номеров Молдовы
    return /^\+373\d{8}$/.test(p) ? p : null;
  }

  async function pageLogin(alive, m, params) {
    const next = safeNext(params.get("next"));
    if (user()) { location.replace("#/" + (profileReady() ? next : "welcome?next=" + encodeURIComponent(next))); return; }
    let mode = params.get("mode") === "signup" ? "signup" : "login";
    const rememberChk = h("input", { type: "checkbox", checked: remembered() });
    const rememberRow = h("label", { class: "check remember" }, rememberChk,
      h("span", null, "Запомнить меня на этом устройстве", h("small", { class: "muted" }, "Если выключить, выход произойдёт при закрытии браузера")));
    let method = "email";

    const heading = h("h1", null);
    const sub = h("p", { class: "muted" });
    const err = h("div", { class: "form-error", role: "alert" });
    const setErr = (t) => { err.textContent = t; err.classList.remove("shake"); void err.offsetWidth; if (t) err.classList.add("shake"); };

    // Кнопки сервисов (заполняются после ответа Supabase)
    const socialBox = h("div", { class: "social" });
    const divider = h("div", { class: "or", hidden: true }, h("span", null, "или"));
    async function oauth(provider, btn) {
      setErr("");
      setRemember(rememberChk.checked);
      try { sessionStorage.setItem("authNext", next); } catch (e) {}
      btn.disabled = true;
      btn.classList.add("loading");
      const { error } = await db.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + location.pathname } });
      if (error) {
        btn.disabled = false;
        btn.classList.remove("loading");
        setErr(authError(error));
      }
    }
    const socialBtn = (p) => {
      const letter = p.name.charAt(0).toUpperCase();
      const logo = (C.AUTH_LOGOS || {})[p.id];
      const mark = h("span", { class: "social-mark" + (logo ? " has-logo" : "") });
      if (logo) {
        const img = h("img", { src: logo, alt: "" });
        img.addEventListener("error", () => { mark.classList.remove("has-logo"); mark.replaceChildren(letter); });
        mark.append(img);
      } else mark.append(letter);
      const b = h("button", { type: "button", class: "social-btn" + (p.off ? " off" : ""), style: "--c:" + p.color },
        mark,
        h("span", { class: "social-name" }, p.name, p.hint ? h("small", null, p.hint) : null),
        p.off ? h("span", { class: "soon" }, "скоро") : null);
      b.addEventListener("click", () => {
        if (p.off) { toast("Вход через " + p.name + " ещё не подключён", "error"); return; }
        oauth(p.id, b);
      });
      return b;
    };

    // Почта
    const email = h("input", { type: "email", name: "email", autocomplete: "email", inputmode: "email", placeholder: "you@mail.com", "aria-label": "Почта" });
    const pass = h("input", { type: "password", name: "password", placeholder: "Не меньше 6 символов", "aria-label": "Пароль" });
    const eye = h("button", { type: "button", class: "icon-btn pass-eye", "aria-label": "Показать пароль", onclick: () => {
      pass.type = pass.type === "password" ? "text" : "password";
      eye.classList.toggle("active", pass.type === "text");
    } }, icon("eye"));
    const name = h("input", { name: "name", maxlength: 50, autocomplete: "name", placeholder: "Как к вам обращаться", "aria-label": "Имя" });
    const nameField = field("Имя", name);
    const emailBtn = h("button", { type: "submit", class: "btn btn-primary btn-lg btn-block" });
    const switchLink = h("button", { type: "button", class: "link switch-mode", onclick: () => { mode = mode === "login" ? "signup" : "login"; setErr(""); paint(); } });
    const emailForm = h("form", { class: "auth-form", novalidate: true },
      nameField, field("Почта", email), field("Пароль", h("div", { class: "pass-wrap" }, pass, eye)), emailBtn, switchLink);

    emailForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setErr("");
      const em = email.value.trim(), pw = pass.value;
      if (!/^\S+@\S+\.\S+$/.test(em)) { setErr("Введите почту, например name@mail.com."); email.focus(); return; }
      if (pw.length < 6) { setErr("Пароль должен быть не короче 6 символов."); pass.focus(); return; }
      setRemember(rememberChk.checked);
      emailBtn.disabled = true;
      const label = emailBtn.textContent;
      emailBtn.textContent = "Подождите…";
      let res;
      try {
        res = mode === "signup"
          ? await db.auth.signUp({ email: em, password: pw, options: { data: { name: name.value.trim() } } })
          : await db.auth.signInWithPassword({ email: em, password: pw });
      } catch (ex) { res = { error: ex }; }
      if (!alive()) return;
      emailBtn.disabled = false;
      emailBtn.textContent = label;
      if (res.error) { setErr(authError(res.error)); return; }
      if (!res.data || !res.data.session) {
        setErr("Аккаунт создан, но войти можно только после подтверждения почты. Если письмо не пришло, обратитесь к администратору.");
        return;
      }
      done(res.data.session, mode === "signup" ? "Аккаунт создан. Добро пожаловать!" : "Вы вошли в аккаунт");
    });

    // Телефон: код по SMS
    const phone = h("input", { type: "tel", autocomplete: "tel", inputmode: "tel", placeholder: "069 123 456 или +373 69 123 456", "aria-label": "Номер телефона" });
    const code = h("input", { inputmode: "numeric", autocomplete: "one-time-code", maxlength: 8, placeholder: "Код из SMS", class: "otp", "aria-label": "Код из SMS" });
    const codeField = field("Код из SMS", code, null, "otp-field");
    codeField.hidden = true;
    const phoneBtn = h("button", { type: "submit", class: "btn btn-primary btn-lg btn-block" }, "Получить код");
    const resend = h("button", { type: "button", class: "link switch-mode", hidden: true }, "Изменить номер");
    let sentTo = null;
    let phoneOff = false;
    resend.addEventListener("click", () => { sentTo = null; codeField.hidden = true; resend.hidden = true; phone.disabled = false; phoneBtn.textContent = "Получить код"; setErr(""); phone.focus(); });
    const phoneForm = h("form", { class: "auth-form", novalidate: true },
      field("Номер телефона", phone, "Только номера Молдовы (+373). Мы отправим SMS с кодом, регистрация произойдёт автоматически."), codeField, phoneBtn, resend);
    phoneForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setErr("");
      if (phoneOff) { setErr("Вход по SMS ещё не подключён: нужен SMS-сервис в настройках Supabase."); return; }
      setRemember(rememberChk.checked);
      if (!sentTo) {
        const p = normPhone(phone.value);
        if (!p) { setErr("Нужен молдавский номер: 069 123 456 или +373 69 123 456."); phone.focus(); return; }
        phoneBtn.disabled = true; phoneBtn.textContent = "Отправляем…";
        const { error } = await db.auth.signInWithOtp({ phone: p });
        if (!alive()) return;
        phoneBtn.disabled = false;
        if (error) { phoneBtn.textContent = "Получить код"; setErr(authError(error)); return; }
        sentTo = p;
        phone.value = p; phone.disabled = true;
        codeField.hidden = false; resend.hidden = false;
        phoneBtn.textContent = "Войти";
        toast("Код отправлен на " + p, "success");
        code.focus();
        return;
      }
      const token = code.value.replace(/\D/g, "");
      if (token.length < 4) { setErr("Введите код из SMS."); code.focus(); return; }
      phoneBtn.disabled = true; phoneBtn.textContent = "Проверяем…";
      const { data, error } = await db.auth.verifyOtp({ phone: sentTo, token, type: "sms" });
      if (!alive()) return;
      phoneBtn.disabled = false; phoneBtn.textContent = "Войти";
      if (error || !data || !data.session) { setErr(error ? authError(error) : "Не удалось войти."); return; }
      done(data.session, "Вы вошли в аккаунт");
    });

    async function done(s, msg) {
      session = s;
      await loadMyProfile();
      if (!alive()) return;
      toast(msg, "success");
      location.replace("#/" + (myProfile ? next : "welcome?next=" + encodeURIComponent(next)));
    }

    // Переключатель «Почта / Телефон»
    const methodTabs = h("div", { class: "auth-tabs", hidden: true },
      [["email", "Почта"], ["phone", "Телефон"]].map(([md, label]) =>
        h("button", { type: "button", class: "tab", "data-m": md, onclick: () => { method = md; setErr(""); paint(); } }, label)));

    function paint() {
      $$(".tab", methodTabs).forEach((b) => b.classList.toggle("on", b.dataset.m === method));
      emailForm.hidden = method !== "email";
      phoneForm.hidden = method !== "phone";
      nameField.hidden = mode !== "signup";
      pass.setAttribute("autocomplete", mode === "signup" ? "new-password" : "current-password");
      emailBtn.textContent = mode === "signup" ? "Создать аккаунт" : "Войти";
      switchLink.textContent = mode === "signup" ? "Уже есть аккаунт? Войти" : "Нет аккаунта? Зарегистрироваться";
      heading.textContent = mode === "signup" ? "Регистрация" : "Вход в кабинет";
      sub.textContent = mode === "signup"
        ? "Следующим шагом выберете: частное лицо или компания (магазин, производитель)."
        : "Войдите, чтобы управлять своими объявлениями.";
      document.title = heading.textContent + " — " + C.SITE_NAME;
    }
    paint();

    view.append(h("div", { class: "auth-wrap" },
      h("div", { class: "auth-side stage" },
        stageBg(),
        h("div", { class: "auth-art", "aria-hidden": "true" }, h("span", { class: "auth-mark" }, icon("bag"))),
        h("h2", null, "Ваш личный кабинет"),
        h("ul", { class: "auth-perks" },
          h("li", null, icon("check"), "Все ваши объявления в одном месте"),
          h("li", null, icon("check"), "Редактирование цены, фото и описания"),
          h("li", null, icon("check"), "Удаление проданных товаров"),
          h("li", null, icon("check"), "Статистика просмотров"))),
      h("div", { class: "panel auth-card reveal" },
        h("div", { class: "auth-form" }, heading, sub),
        socialBox, divider, methodTabs, err, emailForm, phoneForm, rememberRow,
        h("p", { class: "muted small legal" }, "Входя на сайт, вы соглашаетесь с ",
          h("a", { href: "#/rules" }, "правилами"), " и ", h("a", { href: "#/privacy" }, "политикой конфиденциальности"), "."))));
    reveal(view);

    // Какие способы входа включены в Supabase
    const st = await authSettings();
    if (!alive()) return;
    const ext = (st && st.external) || {};
    const custom = C.AUTH_CUSTOM || [];
    const list = C.AUTH_PREVIEW
      // Тестовый режим: видны все кнопки, неподключённые — серые
      ? SOCIAL.map((p) => Object.assign({}, p, { off: ext[p.id] !== true }))
          .concat(custom.map((p) => Object.assign({}, p, { off: !p.enabled })))
          .sort((x, y) => (x.off ? 1 : 0) - (y.off ? 1 : 0))
      : SOCIAL.filter((p) => ext[p.id] === true).concat(custom.filter((p) => p.enabled));
    const order = C.AUTH_ORDER || [];
    const rank = (p) => { const i = order.indexOf(p.id); return i < 0 ? 99 : i; };
    list.sort((x, y) => ((x.off ? 100 : 0) + rank(x)) - ((y.off ? 100 : 0) + rank(y)));
    if (list.length) {
      socialBox.replaceChildren(...list.map(socialBtn));
      divider.hidden = false;
    }
    if (ext.phone === true) methodTabs.hidden = false;
    else if (C.AUTH_PREVIEW) { methodTabs.hidden = false; phoneOff = true; }
    if (st && ext.email === false) {
      methodTabs.hidden = true;
      if (ext.phone === true) { method = "phone"; paint(); }
      else emailForm.hidden = true;
    }
    if (st && st.disable_signup && mode === "signup") {
      mode = "login"; paint();
      setErr("Регистрация новых пользователей сейчас отключена.");
    }
  }

  /* ----- Политика конфиденциальности ----- */
  function pagePrivacy() {
    document.title = "Политика конфиденциальности — " + C.SITE_NAME;
    const block = (ic, t, items) => h("section", { class: "panel rules-block reveal" },
      h("h2", null, icon(ic), t), h("ul", null, items.map((x) => h("li", null, x))));
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Конфиденциальность")),
      h("div", { class: "page-head" }, h("h1", null, "Политика конфиденциальности")),
      h("div", { class: "rules" },
        block("user", "Какие данные мы храним", [
          "Почту или номер телефона, через которые вы вошли.",
          "Публичный профиль: ник, имя или название компании, тип аккаунта, город, описание и фото профиля.",
          "Если вы вошли через Google, Facebook или другой сервис, — имя и почту, которые он передал.",
          "Ваши объявления: текст, фото, цену, город и контакт для покупателей.",
          "Отзывы и оценки, количество просмотров объявлений и жалобы посетителей.",
          "Заказы: имя, телефон, адрес и комментарий, которые вы указали при оформлении, и список товаров.",
          "Адрес и телефон для доставки, если вы сохранили их в личном кабинете.",
          DB19 ? "Сообщения в чат поддержки и имя, которым вы представились." : null
        ].filter(Boolean)),
        block("eye", "Кто видит данные", [
          "Объявления, их фото, публичный профиль и отзывы видны всем посетителям сайта.",
          "Контакт в объявлении видят все или только вошедшие пользователи — как выберет продавец.",
          "Почту и телефон, через которые вы вошли, другие посетители не видят.",
          "Заказ видят только вы и продавец, которому он отправлен. Сохранённый адрес доставки видите только вы.",
          DB19 ? "Переписку с поддержкой читаете вы и администрация сайта." : null,
          DB19 ? "Администрация может удалить объявление, отзыв или аккаунт, нарушающие правила; каждое такое действие записывается в журнал." : null,
          "Данные хранятся в сервисе Supabase. Мы не продаём и не передаём их третьим лицам."
        ].filter(Boolean)),
        block("shield", "В вашем браузере", [
          "Сайт сохраняет в браузере сессию входа, избранное, тему оформления и черновик объявления.",
          DB19 ? "Если вы писали в поддержку без входа, в браузере хранится код вашей переписки: по нему она открывается снова." : null,
          "Эти данные не отправляются на сервер, кроме сессии входа."
        ].filter(Boolean)),
        block("trash", "Как удалить свои данные", [
          "Объявление можно удалить в личном кабинете кнопкой «Удалить».",
          "Аккаунт со всеми объявлениями, фото и отзывами удаляется в личном кабинете: «Вход и безопасность» → «Удаление аккаунта».",
          "Данные входа можно стереть с устройства там же: «Удалить данные входа с этого устройства».",
          C.ADMIN_CONTACT ? "По другим вопросам пишите администратору: " + C.ADMIN_CONTACT
            : "По другим вопросам обращайтесь к администратору сайта."
        ])));
    reveal(view);
  }

  /* ----- Личный кабинет ----- */
  async function deleteListing(it) {
    const { data, error } = await db.from("listings").delete().eq("id", it.id).select("id");
    if (error) throw new Error(error.message);
    if (!data || !data.length) throw new Error("нет доступа к этому объявлению");
    if (it.photos && it.photos.length) db.storage.from("photos").remove(withThumbs(it.photos)).then(() => {}, () => {});
    if (favs.has(it.id)) { favs.delete(it.id); saveFavs(); }
  }
  function confirmDelete(it, onDone) {
    const btn = h("button", { type: "button", class: "btn btn-danger btn-block" }, "Удалить");
    btn.addEventListener("click", async () => {
      btn.disabled = true; btn.textContent = "Удаляем…";
      try {
        await deleteListing(it);
        closeModal();
        toast("Объявление удалено", "success");
        if (onDone) onDone();
      } catch (e) {
        btn.disabled = false; btn.textContent = "Удалить";
        toast("Не удалось удалить: " + e.message, "error");
      }
    });
    openModal(h("div", { class: "modal" },
      h("div", { class: "modal-head" }, h("h3", null, "Удалить объявление?"),
        h("button", { type: "button", class: "icon-btn", "aria-label": "Закрыть", onclick: closeModal }, icon("close"))),
      h("p", { class: "confirm-title" }, it.title),
      h("p", { class: "muted" }, "Объявление и его фото будут удалены навсегда. Это нельзя отменить."),
      h("div", { class: "modal-actions" },
        h("button", { type: "button", class: "btn btn-ghost btn-block", onclick: closeModal }, "Отмена"), btn)));
  }

  function myRow(it, onDeleted) {
    const c = catOf(it.category);
    const photos = it.photos || [];
    const thumb = h("a", { class: "my-thumb", href: "#/item/" + it.id, tabindex: "-1", "aria-hidden": "true" },
      photos.length ? h("img", Object.assign({ alt: "", loading: "lazy", decoding: "async" }, imgSrc(photos[0]))) : catIcon(c));
    const row = h("div", { class: "my-row reveal" },
      thumb,
      h("div", { class: "my-info" },
        h("a", { class: "my-title", href: "#/item/" + it.id }, it.title),
        h("div", { class: "my-meta" },
          h("span", null, c.name),
          h("span", null, relDate(it.created_at)),
          it.city ? h("span", null, it.city) : null)),
      priceNode(it, "my-price"),
      h("div", { class: "my-views", title: "Просмотры" }, icon("eye"), String(it.views || 0)),
      h("div", { class: "my-actions" },
        h("a", { class: "btn btn-ghost btn-sm", href: "#/edit/" + it.id, "aria-label": "Изменить", title: "Изменить" }, icon("pencil"), h("span", null, "Изменить")),
        h("button", { type: "button", class: "btn btn-ghost btn-sm danger-text", "aria-label": "Удалить", title: "Удалить", onclick: () => confirmDelete(it, () => {
          row.classList.add("removing");
          setTimeout(() => { row.remove(); if (onDeleted) onDeleted(it); }, 250);
        }) }, icon("trash"), h("span", null, "Удалить"))));
    return row;
  }

  /* ----- Удаление аккаунта и данных входа ----- */
  function clearLoginData() {
    for (const st of [localStorage, sessionStorage]) {
      try {
        Object.keys(st).filter((k) => k.startsWith("sb-")).forEach((k) => st.removeItem(k));
        st.removeItem("authNext");
      } catch (e) {}
    }
  }
  // Перенести текущую сессию между «помнить» и «до закрытия браузера»
  function moveSession(toLocal) {
    try {
      const from = toLocal ? sessionStorage : localStorage, to = toLocal ? localStorage : sessionStorage;
      Object.keys(from).filter((k) => k.startsWith("sb-")).forEach((k) => { to.setItem(k, from.getItem(k)); from.removeItem(k); });
    } catch (e) {}
    setRemember(toLocal);
  }

  function confirmDeleteAccount() {
    const word = "УДАЛИТЬ";
    const input = h("input", { placeholder: word, autocomplete: "off", "aria-label": "Подтверждение" });
    const btn = h("button", { type: "button", class: "btn btn-danger btn-block", disabled: true }, "Удалить навсегда");
    input.addEventListener("input", () => { btn.disabled = input.value.trim().toUpperCase() !== word; });
    btn.addEventListener("click", async () => {
      const u = user();
      if (!u) return;
      btn.disabled = true; btn.textContent = "Удаляем…";
      try {
        // Все файлы пользователя лежат в его папке: фото объявлений и аватар
        const { data: files } = await db.storage.from("photos").list(u.id, { limit: 1000 });
        const paths = (files || []).map((f) => u.id + "/" + f.name);
        if (paths.length) await db.storage.from("photos").remove(paths);
        const { error } = await db.rpc("delete_my_account");
        if (error) throw new Error(error.message);
        try { await db.auth.signOut({ scope: "local" }); } catch (e) {}
        clearLoginData();
        session = null; myProfile = null; paintAuth();
        closeModal();
        toast("Аккаунт удалён", "success");
        location.hash = "#/";
      } catch (e) {
        btn.disabled = false; btn.textContent = "Удалить навсегда";
        toast("Не удалось удалить: " + e.message, "error");
      }
    });
    openModal(h("div", { class: "modal" },
      h("div", { class: "modal-head" }, h("h3", null, "Удалить аккаунт?"),
        h("button", { type: "button", class: "icon-btn", "aria-label": "Закрыть", onclick: closeModal }, icon("close"))),
      h("p", { class: "muted" }, "Будут удалены аккаунт, профиль, все объявления, фото и ваши отзывы. Чтобы подтвердить, введите слово ", h("b", null, word), "."),
      input,
      h("div", { class: "modal-actions" }, h("button", { type: "button", class: "btn btn-ghost btn-block", onclick: closeModal }, "Отмена"), btn)));
  }

  /* ----- Профиль: общая форма для регистрации и кабинета ----- */
  function nickFrom(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9_.]/g, "").slice(0, 24); }
  function safeAvatarUrl(meta) {
    const v = [meta.avatar_url, meta.picture].find((x) => typeof x === "string" && /^https:\/\//.test(x));
    return v && v.length <= 500 && /^https:\/\/[A-Za-z0-9._~:\/?#@!$&=+%-]+$/.test(v) ? v : null;
  }

  function profileForm(opts) {
    const p = opts.profile || null;
    const u = user();
    const meta = (u && u.user_metadata) || {};
    let type = p ? p.account_type : "";

    const typeCards = h("div", { class: "type-pick" }, [
      ["private", "user", "Частное лицо", "Продаю свои вещи"],
      ["business", "building", "Юридическое лицо", "Магазин, компания, производство"]
    ].map(([v, ic, t, d]) => h("label", { class: "type-opt" },
      h("input", { type: "radio", name: "account_type", value: v, checked: type === v }),
      h("span", null, h("span", { class: "type-ic" }, icon(ic)), h("b", null, t), h("small", null, d)))));

    const company = h("input", { name: "company_name", maxlength: 100, value: (p && p.company_name) || "", placeholder: "Например: ТехноМаркет", "aria-label": "Название" });
    const bizBox = h("div", { class: "stack biz-box" },
      field("Вид деятельности", seg("business_kind", [["shop", "Магазин"], ["company", "Компания"], ["manufacturer", "Производитель"]], (p && p.business_kind) || "shop")),
      field("Название компании или магазина *", company, "Будет показано на карточках товаров."));

    const startNick = p ? p.nickname : nickFrom(meta.user_name || meta.preferred_username || (u && u.email ? u.email.split("@")[0] : ""));
    const nick = h("input", { name: "nickname", maxlength: 24, value: startNick, autocapitalize: "off", autocomplete: "off", spellcheck: "false", "aria-label": "Ник" });
    const nickStatus = h("small", { class: "nick-status" });
    const nickField = field("Ник *", h("div", { class: "nick-wrap" }, h("span", null, "@"), nick),
      "Адрес вашей страницы. Латиница, цифры, точка и _, от 3 до 24 символов.");
    nickField.append(nickStatus);
    let nickTimer = null;
    nick.addEventListener("input", () => {
      const v = nickFrom(nick.value);
      if (v !== nick.value) nick.value = v;
      clearTimeout(nickTimer);
      nickStatus.textContent = ""; nickStatus.className = "nick-status";
      if (v.length < 3 || (p && v === p.nickname)) return;
      nickTimer = setTimeout(async () => {
        const { data } = await db.from("profiles").select("id").eq("nickname", v).maybeSingle();
        if (nick.value !== v) return;
        const taken = !!data && (!u || data.id !== u.id);
        nickStatus.textContent = taken ? "Этот ник уже занят" : "Ник свободен";
        nickStatus.classList.add(taken ? "bad" : "ok");
      }, 400);
    });

    const dname = h("input", { name: "display_name", maxlength: 60, value: (p && p.display_name) || meta.name || meta.full_name || "", placeholder: "Например: Иван", "aria-label": "Имя" });
    const dnameField = field("Ваше имя *", dname);
    const city = cityPicker("city", (p && p.city) || meta.city, "Не указан");
    const bio = h("textarea", { name: "bio", maxlength: 1000, rows: 4, value: (p && p.bio) || "", placeholder: "Пара слов о себе или о магазине: что продаёте, доставка, график работы", "aria-label": "Описание" });
    const pay = h("textarea", { name: "payment_info", maxlength: 500, rows: 3, value: (p && p.payment_info) || "",
      placeholder: "Например: карта MAIB 4356 96** **** 1234, Иван Петров. Возможна рассрочка на 3 месяца.", "aria-label": "Реквизиты для оплаты" });
    const err = h("div", { class: "form-error", role: "alert" });
    const btn = h("button", { type: "submit", class: "btn btn-primary btn-lg btn-block" }, opts.submitLabel || "Сохранить");

    function paint() {
      bizBox.hidden = type !== "business";
      dnameField.firstChild.textContent = type === "business" ? "Контактное лицо" : "Ваше имя *";
      dname.placeholder = type === "business" ? "Необязательно" : "Например: Иван";
    }
    typeCards.addEventListener("change", () => {
      const r = typeCards.querySelector("input:checked");
      type = r ? r.value : "";
      paint();
    });
    paint();

    const form = h("form", { class: "stack profile-form", novalidate: true },
      field("Тип аккаунта *", typeCards), bizBox, nickField, dnameField, field("Город", city),
      field("О себе / о магазине", bio, "Видно на вашей странице."),
      DB16 ? field("Реквизиты для оплаты", pay, "Куда покупателю переводить деньги. Видно всем на вашей странице и в объявлениях. Не пишите CVV-код и срок действия карты.") : null,
      err, btn);
    bio.after(counter(bio, 1000));
    if (DB16) pay.after(counter(pay, 500));

    const fail = (msg, el) => {
      err.textContent = msg;
      err.classList.remove("shake"); void err.offsetWidth; err.classList.add("shake");
      if (el && el.focus) el.focus();
    };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      err.textContent = "";
      if (!user()) return fail("Сначала войдите в аккаунт.");
      const fd = new FormData(form);
      const t = fd.get("account_type");
      if (t !== "private" && t !== "business") return fail("Выберите тип аккаунта: частное лицо или юридическое лицо.");
      const nk = nickFrom(nick.value);
      if (!/^[a-z0-9_.]{3,24}$/.test(nk)) return fail("Ник: от 3 до 24 символов, латиница, цифры, точка и _.", nick);
      const data = {
        nickname: nk,
        display_name: dname.value.trim() || null,
        city: city.value.trim() || null,
        bio: bio.value.trim(),
        account_type: t,
        business_kind: t === "business" ? String(fd.get("business_kind") || "shop") : null,
        company_name: t === "business" ? company.value.trim() : null
      };
      if (DB16) data.payment_info = pay.value.trim() || null;
      if (t === "business" && data.company_name.length < 2) return fail("Укажите название компании или магазина.", company);
      if (t === "private" && !data.display_name) return fail("Укажите, как к вам обращаться.", dname);
      btn.disabled = true;
      let res;
      if (p) {
        res = await db.from("profiles").update(data).eq("id", user().id).select(PROFILE_FIELDS).single();
      } else {
        const av = safeAvatarUrl(meta);
        if (av) data.avatar = av;
        res = await db.from("profiles").insert(data).select(PROFILE_FIELDS).single();
      }
      btn.disabled = false;
      if (res.error) {
        const dup = res.error.code === "23505" || /duplicate|unique/i.test(res.error.message || "");
        return fail(dup ? "Этот ник уже занят, выберите другой." : "Не удалось сохранить: " + res.error.message, dup ? nick : null);
      }
      myProfile = res.data;
      paintAuth();
      if (opts.onSaved) opts.onSaved(myProfile);
    });
    return form;
  }

  /* ----- Завершение регистрации ----- */
  function pageWelcome(alive, m, params) {
    const next = safeNext(params.get("next"));
    if (!user()) { location.replace("#/login?next=" + encodeURIComponent(next)); return; }
    if (profileReady()) { location.replace("#/" + next); return; }
    document.title = "Завершение регистрации — " + C.SITE_NAME;
    view.append(h("div", { class: "welcome" },
      h("div", { class: "welcome-head reveal" },
        h("div", { class: "welcome-ic" }, icon("user")),
        h("h1", null, "Почти готово!"),
        h("p", { class: "muted" }, "Выберите тип аккаунта и заполните профиль. Его увидят покупатели на ваших объявлениях.")),
      h("div", { class: "panel reveal" }, profileForm({
        submitLabel: "Создать профиль",
        onSaved: () => { toast("Профиль создан", "success"); location.replace("#/" + next); }
      }))));
    reveal(view);
  }

  /* ----- Отзывы ----- */
  const ROLE_LABEL = { seller: "о продавце", buyer: "о покупателе" };
  function starInput(value, onChange) {
    let v = value || 0;
    const wrap = h("div", { class: "star-input", role: "radiogroup", "aria-label": "Оценка" });
    const paint = () => Array.from(wrap.children).forEach((b, i) => b.classList.toggle("on", i < v));
    for (let i = 1; i <= 5; i++) {
      wrap.append(h("button", { type: "button", "aria-label": i + " из 5", onclick: () => { v = i; paint(); onChange(i); } }, "★"));
    }
    paint();
    return wrap;
  }
  // Кто может оставить отзыв: покупатель — без входа (нужно только имя), вошедший пользователь — от своего имени.
  // На старой базе (без обновления №16) отзыв по-прежнему требует входа.
  function startReview(target, existing, onDone) {
    const next = encodeURIComponent("u/" + target.nickname);
    if (!user()) {
      if (DB16) openReviewForm(target, null, onDone); else location.hash = "#/login?next=" + next;
      return;
    }
    if (!profileReady()) { location.hash = "#/welcome?next=" + next; return; }
    openReviewForm(target, existing || null, onDone);
  }
  function openReviewForm(target, existing, onDone) {
    const guest = !user();
    const nameIn = guest ? h("input", { maxlength: 40, autocomplete: "name", placeholder: "Например: Мария", value: store.get("guestName", ""), "aria-label": "Ваше имя" }) : null;
    let rating = existing ? existing.rating : 0;
    let role = existing ? existing.role : "seller";
    const text = h("textarea", { rows: 4, maxlength: 1000, value: existing ? existing.text : "", placeholder: "Как прошла сделка? Совпал ли товар с описанием, вежливость, скорость ответа", "aria-label": "Отзыв" });
    const roleSeg = seg("role", [["seller", "Я покупал(а) у него"], ["buyer", "Он(а) покупал(а) у меня"]], role);
    roleSeg.addEventListener("change", (e) => { role = e.target.value; });
    if (existing) Array.from(roleSeg.querySelectorAll("input")).forEach((i) => { i.disabled = true; });
    const btn = h("button", { type: "submit", class: "btn btn-primary btn-block" }, existing ? "Сохранить отзыв" : "Опубликовать отзыв");
    const form = h("form", { class: "modal" },
      h("div", { class: "modal-head" }, h("h3", null, existing ? "Изменить отзыв" : "Отзыв о " + sellerTitle(target)),
        h("button", { type: "button", class: "icon-btn", "aria-label": "Закрыть", onclick: closeModal }, icon("close"))),
      guest ? field("Ваше имя", nameIn, "Будет видно рядом с отзывом.") : field("Кем был этот пользователь в сделке", roleSeg),
      field("Оценка", starInput(rating, (n) => { rating = n; })),
      text, btn,
      guest ? h("p", { class: "form-note" }, "Отзыв без входа нельзя изменить или удалить. ",
        h("a", { href: "#/login?next=" + encodeURIComponent("u/" + target.nickname), onclick: closeModal }, "Войти"), ", чтобы управлять своими отзывами.") : null);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!rating) { toast("Поставьте оценку от 1 до 5", "error"); return; }
      const u = user();
      if (!u && !guest) return;
      const body = { rating, text: text.value.trim() };
      let res;
      if (guest) {
        const name = nameIn.value.trim();
        if (name.length < 2) { toast("Напишите, как вас зовут", "error"); nameIn.focus(); return; }
        btn.disabled = true;
        res = await db.from("reviews").insert(Object.assign({ target_id: target.id, role: "seller", guest_name: name }, body));
        if (!res.error) store.set("guestName", name);
      } else if (existing) {
        btn.disabled = true;
        res = await db.from("reviews").update(body).eq("id", existing.id).select("id");
      } else {
        btn.disabled = true;
        res = await db.from("reviews").insert(Object.assign({ target_id: target.id, role }, body)).select("id");
        if (res.error && res.error.code === "23505") {
          res = await db.from("reviews").update(body).eq("author_id", u.id).eq("target_id", target.id).eq("role", role).select("id");
        }
      }
      btn.disabled = false;
      if (res.error) { toast("Не удалось сохранить: " + res.error.message, "error"); return; }
      closeModal();
      toast("Спасибо за отзыв!", "success");
      if (onDone) onDone();
    });
    openModal(form);
  }
  function reviewNode(r, onChanged, target) {
    const a = r.author || null;
    const mine = !!user() && r.author_id === user().id;
    return h("article", { class: "review reveal" },
      h("div", { class: "review-head" },
        a ? h("a", { href: "#/u/" + a.nickname, class: "review-author" }, avatarNode(a, "avatar-sm"),
          h("span", null, h("b", null, sellerTitle(a)), h("small", { class: "muted" }, relDate(r.created_at))))
          : r.guest_name
            ? h("span", { class: "review-author" }, h("span", { class: "avatar avatar-sm guest-ava", "aria-hidden": "true" }, r.guest_name.trim().charAt(0).toUpperCase()),
              h("span", null, h("b", null, r.guest_name), h("small", { class: "muted" }, relDate(r.created_at) + " · без регистрации")))
            : h("span", { class: "review-author" }, h("b", null, "Пользователь удалён")),
        h("span", { class: "review-role" }, ROLE_LABEL[r.role] || "")),
      starsNode(r.rating, 0),
      r.text ? h("p", { class: "review-text" }, r.text) : null,
      mine ? h("div", { class: "review-actions" },
        h("button", { type: "button", class: "link", onclick: () => openReviewForm(target, r, onChanged) }, icon("pencil"), "Изменить"),
        h("button", { type: "button", class: "link danger-text", onclick: async () => {
          const { error } = await db.from("reviews").delete().eq("id", r.id);
          if (error) { toast("Не удалось удалить: " + error.message, "error"); return; }
          toast("Отзыв удалён"); onChanged();
        } }, icon("trash"), "Удалить"))
        : isAdmin ? h("div", { class: "review-actions" },
          h("button", { type: "button", class: "link danger-text", onclick: () => adminDeleteReview(r.id, onChanged) }, icon("shield"), "Удалить (администрация)")) : null);
  }

  /* ----- Публичная страница продавца ----- */
  async function pageUser(alive, m) {
    const nick = m[1].toLowerCase();
    const loading = h("div", { class: "state" }, h("div", { class: "spinner" }));
    view.append(loading);
    const { data: p, error } = await db.from("profiles").select(PROFILE_FIELDS).eq("nickname", nick).maybeSingle();
    if (!alive()) return;
    loading.remove();
    if (error) { view.append(errorState(error.message, () => router())); return; }
    if (!p) {
      view.append(stateBox("🔎", "Пользователь не найден", "Возможно, он сменил ник или удалил аккаунт.",
        h("a", { class: "btn btn-primary", href: "#/catalog" }, "Перейти в каталог")));
      reveal(view); return;
    }
    document.title = sellerTitle(p) + " — " + C.SITE_NAME;
    const isMe = !!user() && user().id === p.id;
    const isBiz = p.account_type === "business";

    const ratingBox = h("div", { class: "profile-ratings" }, h("div", { class: "sk sk-line w60" }));
    const goods = h("div", { class: "grid" }, skeletons(4));
    const reviewsList = h("div", { class: "reviews" });
    let reviewFilter = "";
    let allReviews = [];
    const goodsTab = h("button", { type: "button", class: "ptab on" }, isBiz ? "Товары" : "Объявления");
    const revTab = h("button", { type: "button", class: "ptab" }, "Отзывы");
    const goodsPanel = h("div", null, goods);
    const revFilter = seg("rf", [["", "Все"], ["seller", "О продавце"], ["buyer", "О покупателе"]], "");
    revFilter.addEventListener("change", (e) => { reviewFilter = e.target.value; paintReviews(); });
    const reviewBtn = isMe ? null : h("button", { type: "button", class: "btn btn-primary" }, icon("star"), "Оставить отзыв");
    const revPanel = h("div", { hidden: true },
      h("div", { class: "rev-toolbar" }, revFilter, reviewBtn), reviewsList);
    goodsTab.addEventListener("click", () => { goodsTab.classList.add("on"); revTab.classList.remove("on"); goodsPanel.hidden = false; revPanel.hidden = true; });
    revTab.addEventListener("click", () => { revTab.classList.add("on"); goodsTab.classList.remove("on"); goodsPanel.hidden = true; revPanel.hidden = false; });

    function paintReviews() {
      const list = allReviews.filter((r) => !reviewFilter || r.role === reviewFilter);
      reviewsList.replaceChildren(...(list.length ? list.map((r) => reviewNode(r, loadReviews, p))
        : [stateBox("💬", "Отзывов пока нет", isMe ? "Отзывы появятся, когда покупатели и продавцы оценят сделки с вами." : "Станьте первым, кто оставит отзыв.")]));
      reveal(reviewsList);
    }
    async function loadReviews() {
      const [rr, ratings] = await Promise.all([
        db.from("reviews").select(REVIEW_SELECT)
          .eq("target_id", p.id).order("created_at", { ascending: false }).limit(200),
        loadRatings(p.id),
        adminReady
      ]);
      if (!alive()) return;
      allReviews = rr.data || [];
      revTab.textContent = "Отзывы (" + allReviews.length + ")";
      ratingBox.replaceChildren(
        h("div", null, h("small", { class: "muted" }, "Как продавец"), starsNode(ratings.seller.avg, ratings.seller.count)),
        h("div", null, h("small", { class: "muted" }, "Как покупатель"), starsNode(ratings.buyer.avg, ratings.buyer.count)));
      paintReviews();
    }
    if (reviewBtn) reviewBtn.addEventListener("click", () => {
      const existing = user() ? allReviews.find((r) => r.author_id === user().id && r.role === "seller") : null;
      startReview(p, existing, loadReviews);
    });

    const since = sinceDate(p.created_at);
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, sellerTitle(p))),
      h("section", { class: "profile-hero stage reveal" + (isBiz ? " biz" : "") },
        stageBg(),
        h("div", { class: "profile-main" },
          avatarNode(p, "avatar-xl"),
          h("div", { class: "profile-who" },
            h("h1", null, sellerTitle(p)),
            h("div", { class: "profile-sub" }, h("span", { class: "muted" }, "@" + p.nickname), badgeNode(p)),
            h("div", { class: "profile-meta" },
              p.city ? h("span", null, icon("pin"), p.city) : null,
              h("span", null, icon("clock"), "На сайте с " + since),
              isBiz && p.display_name ? h("span", null, icon("user"), "Контактное лицо: " + p.display_name) : null)),
          h("div", { class: "profile-actions" },
            isMe ? h("a", { class: "btn btn-ghost", href: "#/account?tab=profile" }, icon("pencil"), "Редактировать") : null,
            h("button", { type: "button", class: "btn btn-ghost", onclick: () => share({ title: sellerTitle(p), text: sellerTitle(p) + " на " + C.SITE_NAME }, "u/" + p.nickname) }, icon("share"), "Поделиться"))),
        ratingBox),
      p.bio ? h("section", { class: "panel profile-bio reveal" }, h("h2", null, isBiz ? "О компании" : "О себе"), h("p", { class: "desc" }, p.bio)) : "",
      payBox(p) ? h("section", { class: "panel profile-bio profile-pay reveal" }, payBox(p)) : "",
      h("div", { class: "ptabs" }, goodsTab, revTab),
      goodsPanel, revPanel);
    reveal(view);
    if (DB19 && !isMe) adminReady.then(() => {
      const box = alive() && isAdmin ? view.querySelector(".profile-actions") : null;
      if (box) box.append(h("a", { class: "btn btn-ghost", href: "#/admin?tab=users&q=" + encodeURIComponent(p.nickname) }, icon("shield"), "Управление"));
    });

    const [listRes] = await Promise.all([
      db.from("listings").select(LIST_SELECT).eq("user_id", p.id).order("created_at", { ascending: false }).limit(60),
      loadReviews()
    ]);
    if (!alive()) return;
    const items = (listRes && listRes.data) || [];
    goodsTab.textContent = (isBiz ? "Товары" : "Объявления") + " (" + items.length + ")";
    goods.replaceChildren(...(items.length ? items.map(card)
      : [stateBox("📭", "Пока нет объявлений", isMe ? "Разместите первое объявление." : "Загляните позже.",
          isMe ? h("a", { class: "btn btn-primary", href: "#/new" }, icon("plus"), "Разместить объявление") : null)]));
    reveal(goods);
  }

  /* ----- Личный кабинет ----- */
  async function pageAccount(alive, m, params) {
    if (!user()) { location.replace("#/login?next=account"); return; }
    const u = user();
    const meta = u.user_metadata || {};
    const p = myProfile;
    document.title = "Личный кабинет — " + C.SITE_NAME;
    const tabs = DB18 ? { listings: "Объявления", orders: "Заказы", profile: "Профиль", security: "Вход и безопасность" }
      : { listings: "Объявления", profile: "Профиль", security: "Вход и безопасность" };
    let tab = tabs[params.get("tab")] ? params.get("tab") : "listings";
    const rerender = (t) => { history.replaceState(null, "", location.pathname + "#/account?tab=" + t); router(); };

    // Шапка с аватаром
    const avatarWrap = h("div", { class: "avatar-edit" }, avatarNode(p, "avatar-lg"));
    const avInput = h("input", { type: "file", accept: "image/*", hidden: true });
    const avBtn = h("button", { type: "button", class: "avatar-btn", "aria-label": "Сменить фото профиля", onclick: () => avInput.click() }, icon("camera"));
    avatarWrap.append(avBtn, avInput);
    avInput.addEventListener("change", async () => {
      const file = avInput.files && avInput.files[0];
      avInput.value = "";
      if (!file) return;
      avBtn.disabled = true; avatarWrap.classList.add("loading");
      try {
        const blob = await compressImage(file, 400, 0.85);
        const path = u.id + "/avatar-" + uid() + (blob.type === "image/webp" ? ".webp" : ".jpg");
        const up = await db.storage.from("photos").upload(path, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
        if (up.error) throw new Error(up.error.message);
        const old = myProfile.avatar;
        const { data, error } = await db.from("profiles").update({ avatar: path }).eq("id", u.id).select(PROFILE_FIELDS).single();
        if (error) { db.storage.from("photos").remove([path]).then(() => {}, () => {}); throw new Error(error.message); }
        myProfile = data;
        if (old && !/^https:/.test(old)) db.storage.from("photos").remove([old]).then(() => {}, () => {});
        avatarWrap.firstChild.replaceWith(avatarNode(myProfile, "avatar-lg"));
        toast("Фото профиля обновлено", "success");
      } catch (e) { toast("Не удалось загрузить фото: " + e.message, "error"); }
      avBtn.disabled = false; avatarWrap.classList.remove("loading");
    });

    const statCount = h("dd", null, "…"), statViews = h("dd", null, "…"), statRating = h("dd", null, "…");
    const TAB_ICO = { listings: "list", orders: "bag", profile: "user", security: "shield" };
    const adminLink = h("a", { class: "acc-tab", href: "#/admin", hidden: !isAdmin }, icon("crown"), "Администрация",
      h("span", { class: "badge", "data-admin-count": true, hidden: true }));
    const aside = h("aside", { class: "acc-aside" },
      h("div", { class: "acc-card" },
        avatarWrap,
        h("div", { class: "acc-who" },
          h("b", { class: "acc-name" }, sellerTitle(p)),
          h("span", { class: "acc-sub" }, "@" + p.nickname),
          badgeNode(p))),
      h("dl", { class: "acc-stats" },
        h("div", null, h("dt", null, "Объявлений"), statCount),
        h("div", null, h("dt", null, "Просмотров"), statViews),
        h("div", null, h("dt", null, "Рейтинг"), statRating)),
      h("nav", { class: "acc-nav", "aria-label": "Разделы кабинета" },
        Object.entries(tabs).map(([k, label]) => h("button", { type: "button", class: "acc-tab" + (k === tab ? " on" : ""),
          "aria-current": k === tab ? "page" : null, onclick: () => { if (k !== tab) rerender(k); } }, icon(TAB_ICO[k]), label,
          k === "orders" ? h("span", { class: "badge", "data-order-count": true, hidden: true }) : null)),
        h("a", { class: "acc-tab", href: "#/u/" + p.nickname }, icon("eye"), "Моя страница"),
        DB19 ? h("a", { class: "acc-tab", href: "#/support" }, icon("chat"), "Поддержка", h("span", { class: "badge", "data-support-count": true, hidden: true })) : null,
        adminLink,
        h("button", { type: "button", class: "acc-tab out", onclick: logout }, icon("logout"), "Выйти")));
    adminReady.then(() => { adminLink.hidden = !isAdmin; paintOrderBadges(); });
    const content = h("div", { class: "acc-content" });
    const titles = { listings: "Мои объявления", orders: "Заказы", profile: "Профиль", security: "Вход и безопасность" };
    content.append(h("div", { class: "acc-title" }, h("h1", null, titles[tab]),
      tab === "listings" ? h("a", { class: "btn btn-accent", href: "#/new" }, icon("plus"), "Разместить") : null));

    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Личный кабинет")),
      h("div", { class: "acc-layout" }, aside, content));
    paintOrderBadges();

    loadRatings(u.id).then((r) => {
      if (!alive()) return;
      // Коротко, чтобы помещалось в плитку при любом размере шрифта: «4,8 ★» или прочерк
      if (r.seller.count) {
        statRating.replaceChildren(r.seller.avg.toFixed(1).replace(".", ","), h("span", { class: "star", "aria-hidden": "true" }, "★"));
        statRating.title = "Рейтинг продавца: " + r.seller.avg.toFixed(1).replace(".", ",") + " из 5";
      } else {
        statRating.textContent = "—";
        statRating.title = "Отзывов пока нет";
      }
    });

    /* --- Вкладка «Объявления» --- */
    if (tab === "listings") {
      const list = h("div", { class: "my-list" }, Array.from({ length: 3 }, () => h("div", { class: "my-row" },
        h("div", { class: "my-thumb sk" }), h("div", { class: "my-info" }, h("div", { class: "sk sk-line w60" }), h("div", { class: "sk sk-line w40" })))));
      content.append(list);
      reveal(view);
      if (DB20) sellerReady.then(() => {
        if (!alive() || canSell()) return;
        const t = seller.status === "pending" ? ["clock", "Заявка продавца на рассмотрении", "Как только её одобрят, вы сможете размещать объявления.", "Посмотреть"]
          : seller.status === "rejected" ? ["alert", "Заявку продавца отклонили", seller.note ? "Причина: " + seller.note : "Поправьте её и отправьте снова.", "Исправить"]
          : ["shield", "Чтобы продавать, подайте заявку", "Администрация проверяет продавцов — это займёт пару минут.", "Подать заявку"];
        const banner = h("a", { class: "panel sell-banner reveal", href: "#/new", "data-seller-banner": seller.status },
          h("span", { class: "sell-ico st-" + seller.status, "aria-hidden": "true" }, icon(t[0])),
          h("span", { class: "sell-banner-text" }, h("b", null, t[1]), h("span", { class: "muted" }, t[2])),
          h("span", { class: "btn btn-primary btn-sm" }, t[3]));
        list.before(banner);
        reveal(content);
      });
      const { data, error } = await db.from("listings").select(LIST_FIELDS)
        .eq("user_id", u.id).order("created_at", { ascending: false });
      if (!alive()) return;
      if (error) { list.replaceChildren(errorState(error.message, () => router())); return; }
      let rows = data || [];
      const paintStats = () => {
        statCount.textContent = String(rows.length);
        statViews.textContent = fmtNum(rows.reduce((s, r) => s + (r.views || 0), 0));
      };
      const emptyBox = () => stateBox("📭", "У вас пока нет объявлений", "Разместите первое — это займёт минуту.",
        h("a", { class: "btn btn-primary", href: "#/new" }, icon("plus"), "Разместить объявление"));
      const onDeleted = (it) => {
        rows = rows.filter((r) => r.id !== it.id);
        paintStats();
        if (!rows.length) { list.replaceChildren(emptyBox()); reveal(list); }
      };
      paintStats();
      list.replaceChildren(...(rows.length ? rows.map((r) => myRow(r, onDeleted)) : [emptyBox()]));
      reveal(list);
      return;
    }

    // Для остальных вкладок счётчики грузим отдельно
    db.from("listings").select("views").eq("user_id", u.id).then(({ data }) => {
      if (!alive()) return;
      const rows = data || [];
      statCount.textContent = String(rows.length);
      statViews.textContent = fmtNum(rows.reduce((s, r) => s + (r.views || 0), 0));
    });

    /* --- Вкладка «Заказы» --- */
    if (tab === "orders") {
      const box = h("div", { class: "orders" }, h("div", { class: "state" }, h("div", { class: "spinner" })));
      content.append(box);
      reveal(view);
      const [inc, out] = await Promise.all([
        db.from("orders").select(ORDER_FIELDS).eq("seller_id", u.id).order("created_at", { ascending: false }).limit(200),
        db.from("orders").select(ORDER_FIELDS).eq("buyer_id", u.id).order("created_at", { ascending: false }).limit(200)]);
      if (!alive()) return;
      if (inc.error || out.error) { box.replaceChildren(errorState((inc.error || out.error).message, () => router())); return; }
      const incoming = inc.data || [], mine = out.data || [];
      const sellers = new Map();
      const sellerIds = Array.from(new Set(mine.map((o) => o.seller_id)));
      if (sellerIds.length) {
        const r = await db.from("profiles").select(PROFILE_FIELDS).in("id", sellerIds);
        if (!alive()) return;
        (r.data || []).forEach((x) => sellers.set(x.id, x));
      }
      newOrders = incoming.filter((o) => o.status === "new").length;
      paintOrderBadges();
      // Что показывать: заказы мне (я продавец) или мои покупки; текущие или завершённые
      let sub = params.get("sub") === "out" || (params.get("sub") !== "in" && !incoming.length && mine.length) ? "out" : "in";
      let scope = "open";
      const subSeg = seg("osub", [["in", "Мне заказали"], ["out", "Мои покупки"]], sub);
      const scopeSeg = seg("oscope", [["open", "Текущие"], ["closed", "Завершённые"]], scope);
      const list = h("div", { class: "ord-list" });
      const paint = () => {
        const src = sub === "in" ? incoming : mine;
        const rows = src.filter((o) => ORDER_OPEN.includes(o.status) === (scope === "open"));
        if (rows.length) list.replaceChildren(...rows.map((o) => orderCard(o, sub === "in", sellers.get(o.seller_id), paint)));
        else if (scope === "closed") list.replaceChildren(stateBox("📭", "Завершённых заказов нет", "Здесь появятся выполненные и отменённые заказы."));
        else if (sub === "in") list.replaceChildren(stateBox("📭", "Новых заказов нет", "Когда покупатель оформит заказ на ваши товары, он появится здесь — с телефоном и адресом.",
          h("a", { class: "btn btn-primary", href: "#/new" }, icon("plus"), "Разместить объявление")));
        else list.replaceChildren(stateBox("📭", "Вы пока ничего не заказывали", "Добавьте товары в корзину и нажмите «Оформить заказ».",
          h("a", { class: "btn btn-primary", href: "#/catalog" }, "Перейти в каталог")));
        reveal(list);
      };
      subSeg.addEventListener("change", () => { sub = subSeg.querySelector("input:checked").value; paint(); });
      scopeSeg.addEventListener("change", () => { scope = scopeSeg.querySelector("input:checked").value; paint(); });
      box.replaceChildren(h("div", { class: "ord-filters" }, subSeg, scopeSeg), list);
      paint();
      return;
    }

    /* --- Вкладка «Профиль» --- */
    if (tab === "profile") {
      const contactIn = h("input", { maxlength: 100, value: meta.phone || "", placeholder: "+373 69 123 456 или @username", "aria-label": "Контакт" });
      const visSeg = seg("vis", [["all", "Все посетители"], ["members", "Только вошедшие"]], p.contact_visibility || "all");
      const applyAll = h("input", { type: "checkbox" });
      const privBtn = h("button", { type: "submit", class: "btn btn-primary btn-block" }, "Сохранить");
      const privForm = h("form", { class: "stack" },
        field("Телефон или Telegram по умолчанию", contactIn, "Подставляется в новые объявления. Нигде не показывается сам по себе."),
        field("Кто видит контакт в объявлениях", visSeg),
        h("label", { class: "check" }, applyAll, h("span", null, "Применить ко всем моим объявлениям")),
        h("p", { class: "muted small note" }, icon("lock"), "Почта и номер, через которые вы входите на сайт, другим пользователям не видны."),
        privBtn);
      privForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const vis = new FormData(privForm).get("vis") === "members" ? "members" : "all";
        privBtn.disabled = true;
        const r1 = await db.auth.updateUser({ data: { phone: contactIn.value.trim() } });
        const r2 = await db.from("profiles").update({ contact_visibility: vis }).eq("id", u.id).select(PROFILE_FIELDS).single();
        let r3 = { error: null };
        if (applyAll.checked) r3 = await db.from("listings").update({ contact_visibility: vis }).eq("user_id", u.id).select("id");
        privBtn.disabled = false;
        const er = r1.error || r2.error || r3.error;
        if (er) { toast("Не удалось сохранить: " + er.message, "error"); return; }
        myProfile = r2.data;
        toast("Настройки сохранены", "success");
      });
      content.append(h("div", { class: "acc-grid" },
        h("section", { class: "panel reveal" }, h("h2", null, "Публичный профиль"),
          profileForm({ profile: p, submitLabel: "Сохранить профиль", onSaved: () => { toast("Профиль сохранён", "success"); rerender("profile"); } })),
        h("div", { class: "stack" },
          h("section", { class: "panel reveal" }, h("h2", null, "Контакты и приватность"), privForm),
          DB18 ? buyerInfoPanel(alive) : null)));
      reveal(view);
      return;
    }

    /* --- Вкладка «Вход и безопасность» --- */
    const provider = (u.app_metadata && u.app_metadata.provider) || "email";
    const PROV = { email: "почта и пароль", phone: "номер телефона", google: "Google", facebook: "Facebook" };
    const provName = PROV[provider] || provider.replace(/^custom:/, "");

    const remember = h("input", { type: "checkbox", checked: remembered() });
    remember.addEventListener("change", () => {
      moveSession(remember.checked);
      toast(remember.checked ? "Вы останетесь в аккаунте на этом устройстве" : "Выход произойдёт при закрытии браузера");
    });

    const np1 = h("input", { type: "password", autocomplete: "new-password", placeholder: "Новый пароль", "aria-label": "Новый пароль" });
    const np2 = h("input", { type: "password", autocomplete: "new-password", placeholder: "Повторите пароль", "aria-label": "Повторите пароль" });
    const passBtn = h("button", { type: "submit", class: "btn btn-ghost btn-block" }, "Сменить пароль");
    const passForm = h("form", { class: "stack" }, np1, np2, passBtn);
    passForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (np1.value.length < 6) { toast("Пароль должен быть не короче 6 символов", "error"); return; }
      if (np1.value !== np2.value) { toast("Пароли не совпадают", "error"); return; }
      passBtn.disabled = true;
      const { error } = await db.auth.updateUser({ password: np1.value });
      passBtn.disabled = false;
      if (error) { toast(authError(error), "error"); return; }
      np1.value = ""; np2.value = "";
      toast("Пароль изменён", "success");
    });

    const outAll = h("button", { type: "button", class: "btn btn-ghost btn-block" }, icon("devices"), "Выйти на всех устройствах");
    outAll.addEventListener("click", async () => {
      outAll.disabled = true;
      try { await db.auth.signOut({ scope: "global" }); } catch (e) {}
      clearLoginData();
      session = null; myProfile = null; paintAuth();
      toast("Вы вышли на всех устройствах", "success");
      location.hash = "#/";
    });
    const forget = h("button", { type: "button", class: "btn btn-ghost btn-block" }, icon("trash"), "Удалить данные входа с этого устройства");
    forget.addEventListener("click", async () => {
      try { await db.auth.signOut({ scope: "local" }); } catch (e) {}
      clearLoginData();
      try { localStorage.removeItem(REMEMBER_KEY); } catch (e) {}
      session = null; myProfile = null; paintAuth();
      toast("Данные входа удалены с этого устройства", "success");
      location.hash = "#/";
    });

    content.append(h("div", { class: "acc-grid" },
      h("section", { class: "panel reveal" }, h("h2", null, "Вход"),
        h("dl", { class: "specs" },
          h("dt", null, "Способ входа"), h("dd", null, provName),
          h("dt", null, provider === "phone" ? "Телефон" : "Почта"), h("dd", null, userIdent(u))),
        h("label", { class: "check remember" }, remember,
          h("span", null, "Запомнить меня на этом устройстве", h("small", { class: "muted" }, "Если выключить, выход произойдёт при закрытии браузера"))),
        h("h3", { class: "sub-h" }, "Пароль"),
        h("p", { class: "muted small" }, provider === "email" ? "Смена пароля для входа по почте." : "Можно задать пароль, чтобы входить и по почте."),
        passForm),
      h("div", { class: "stack" },
        h("section", { class: "panel reveal" }, h("h2", null, "Устройства"),
          h("p", { class: "muted small" }, "Если вы входили с чужого телефона или компьютера, выйдите везде."),
          h("div", { class: "stack" }, outAll, forget)),
        h("section", { class: "panel reveal danger-zone" }, h("h2", null, "Удаление аккаунта"),
          h("p", { class: "muted small" }, "Удалятся аккаунт, профиль, все объявления, фото и ваши отзывы. Это нельзя отменить."),
          h("button", { type: "button", class: "btn btn-ghost btn-block danger-text", onclick: confirmDeleteAccount }, "Удалить аккаунт")))));
    reveal(view);
  }

  /* ----- Избранное ----- */
  async function pageFavorites(alive) {
    document.title = "Избранное — " + C.SITE_NAME;
    const ids = Array.from(favs);
    const grid = h("div", { class: "grid" });
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Избранное")),
      h("div", { class: "page-head" }, h("h1", null, "Избранное"),
        h("span", { class: "muted" }, ids.length + " " + plural(ids.length, "объявление", "объявления", "объявлений"))),
      grid);
    if (!ids.length) {
      grid.replaceChildren(stateBox("💚", "Здесь пока пусто", "Нажимайте ♡ на объявлениях, чтобы сохранить их здесь.",
        h("a", { class: "btn btn-primary", href: "#/catalog" }, "Перейти в каталог")));
      reveal(view);
      return;
    }
    grid.append(...skeletons(Math.min(ids.length, 8)));
    const { data, error } = await db.from("listings").select(LIST_SELECT).in("id", ids);
    if (!alive()) return;
    if (error) { grid.replaceChildren(errorState(error.message, () => router())); return; }
    // Удалённые объявления убираем из избранного
    const found = new Set(data.map((d) => d.id));
    let changed = false;
    ids.forEach((id) => { if (!found.has(id)) { favs.delete(id); changed = true; } });
    if (changed) saveFavs();
    const order = new Map(ids.map((id, i) => [id, i]));
    data.sort((a, b) => order.get(b.id) - order.get(a.id));
    grid.replaceChildren(...(data.length ? data.map(card) : [stateBox("💚", "Здесь пока пусто", "Сохранённые объявления были удалены.")]));
    reveal(view);
  }

  /* ----- Корзина ----- */
  const CART_SELECT = LIST_FIELDS + ",contact_visibility,seller_name,seller:profiles(id,avatar,city," + SELLER_COLS + PAY_COL + ")";
  function sumText(items) {
    const m = new Map();
    let deal = 0;
    items.forEach((it) => {
      if (it.price === null || it.price === undefined) { deal++; return; }
      m.set(it.currency, (m.get(it.currency) || 0) + Number(it.price) * (it._q || 1));
    });
    const parts = Array.from(m, ([cur, v]) => fmtMoney(v, cur));
    if (deal) parts.push(deal + " " + plural(deal, "товар", "товара", "товаров") + " по договорённости");
    return parts.join(" + ") || "—";
  }
  function orderText(items) {
    const lines = items.map((it, i) => (i + 1) + ". " + it.title + (it._v ? " (" + it._v + ")" : "") + ((it._q || 1) > 1 ? " × " + it._q + " шт." : "") +
      " — " + fmtPrice(it) + ((it._q || 1) > 1 && it.price !== null && it.price !== undefined ? " за штуку" : "") + "\n   " + shareUrl("item/" + it.id));
    return "Здравствуйте! Пишу с сайта «" + C.SITE_NAME + "». Хочу купить:\n" + lines.join("\n") +
      "\nИтого: " + sumText(items) + "\nТовары ещё в наличии? Как удобнее забрать?";
  }

  /* ----- Заказы (обновление базы №18) ----- */
  const ORDER_STATUS = { new: "Новый", accepted: "Принят", sent: "Отправлен", done: "Выполнен", cancelled: "Отменён" };
  const ORDER_OPEN = ["new", "accepted", "sent"];
  const ORDER_FIELDS = "id,created_at,updated_at,seller_id,buyer_id,buyer_name,buyer_phone,delivery,city,address,comment,items,status,cancelled_by";
  function fmtPhone(p) {
    const m = String(p || "").match(/^\+373(\d{2})(\d{3})(\d{3})$/);
    return m ? "+373 " + m[1] + " " + m[2] + " " + m[3] : String(p || "");
  }
  // Состав заказа хранится снимком: t — название, v — вариант, q — количество, p — цена, c — валюта, ph — фото
  function orderItems(o) {
    return (Array.isArray(o && o.items) ? o.items : []).map((x) => ({
      id: x.id, title: String(x.t || "Товар"), price: x.p === undefined ? null : x.p, currency: x.c || "MDL", _v: x.v || "", _q: clampQty(x.q), photo: x.ph || null }));
  }
  const deliveryText = (o) => (o.delivery === "pickup" ? "Самовывоз" : "Доставка: " + [o.city, o.address].filter(Boolean).join(", "));
  // Данные покупателя для заказа. У вошедшего — в базе (видит только он), у гостя — в этом браузере.
  async function loadBuyerInfo() {
    const local = store.get("buyer", null) || {};
    if (!DB18 || !user()) return local;
    const { data } = await db.from("buyer_info").select("full_name,phone,city,address").eq("user_id", user().id).maybeSingle();
    return data ? { name: data.full_name, phone: data.phone, city: data.city, address: data.address } : {};
  }
  // Маленькая строка товара: в заказе и в сводке оформления
  function orderItemRow(x) {
    const thumb = h("a", { class: "ord-thumb", href: "#/item/" + x.id, tabindex: "-1", "aria-hidden": "true" });
    const ph = x.photo || (x.photos && x.photos[0]);
    if (ph) {
      const img = h("img", Object.assign({ alt: "", loading: "lazy", decoding: "async" }, imgSrc(ph)));
      img.addEventListener("error", () => thumb.replaceChildren(icon("bag")));
      thumb.append(img);
    } else thumb.append(icon("bag"));
    // Справа — сумма за строку; если штук несколько, цена за штуку подписана под названием
    const priced = x.price !== null && x.price !== undefined;
    const sub = [x._v, x._q + " шт." + (priced && x._q > 1 ? " по " + fmtPrice(x) : "")].filter(Boolean).join(" · ");
    return h("div", { class: "ord-item" }, thumb,
      h("div", { class: "ord-item-info" }, h("a", { class: "ord-item-title", href: "#/item/" + x.id }, x.title), h("small", null, sub)),
      h("b", { class: "ord-item-price" }, priced ? fmtMoney(Number(x.price) * x._q, x.currency) : fmtPrice(x)));
  }

  async function pageCheckout(alive, m) {
    const sid = m[1];
    document.title = "Оформление заказа — " + C.SITE_NAME;
    const crumbs = h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("a", { href: "#/cart" }, "Корзина"), icon("right"), h("span", null, "Оформление заказа"));
    view.append(crumbs, h("div", { class: "page-head" }, h("h1", null, "Оформление заказа")));
    const toCart = () => h("a", { class: "btn btn-primary", href: "#/cart" }, "Вернуться в корзину");
    const stop = (ic, title, text, action) => { view.append(stateBox(ic, title, text, action)); reveal(view); };
    if (!DB18) { stop("🧭", "Оформление заказа пока недоступно", "Напишите продавцу из корзины: там есть готовый текст заказа.", toCart()); return; }
    if (!cart.length) { stop("cart", "Корзина пуста", "Добавьте товары, чтобы оформить заказ.", h("a", { class: "btn btn-primary", href: "#/catalog" }, "Перейти в каталог")); return; }
    if (user() && user().id === sid) { stop("🧭", "Это ваши объявления", "Оформить заказ у самого себя нельзя.", toCart()); return; }

    const loading = h("div", { class: "state" }, h("div", { class: "spinner" }));
    view.append(loading);
    const [res, saved] = await Promise.all([
      db.from("listings").select(CART_SELECT).in("id", Array.from(new Set(cart.map((l) => l.id)))).eq("user_id", sid),
      loadBuyerInfo().catch(() => ({}))]);
    if (!alive()) return;
    loading.remove();
    if (res.error) { view.append(errorState(res.error.message, () => router())); return; }
    const byId = new Map((res.data || []).map((d) => [d.id, d]));
    // _gone — у объявления теперь другие варианты: такой товар надо выбрать заново
    const items = cart.filter((l) => byId.has(l.id)).map((l) => {
      const src = byId.get(l.id), vs = variantsOf(src);
      const known = l.v ? vs.some((v) => v.n === l.v) : !vs.length;
      return Object.assign({}, withVariant(src, l.v), { _v: l.v, _q: l.q, _gone: !known });
    });
    if (!items.length) { stop("cart", "У этого продавца в корзине ничего нет", "Возможно, товары уже убрали из корзины или сняли с продажи.", toCart()); return; }
    const s = items[0].seller;
    const gone = items.filter((x) => x._gone);

    // Сводка заказа
    const summary = h("aside", { class: "cart-summary" },
      h("div", { class: "panel" },
        h("h2", null, "Ваш заказ"),
        s ? h("a", { class: "seller", href: "#/u/" + s.nickname }, avatarNode(s, "avatar-md"),
          h("div", { class: "seller-info" }, h("b", null, sellerTitle(s)), h("span", { class: "seller-sub" }, badgeNode(s)))) : null,
        h("div", { class: "ord-items" }, items.map(orderItemRow)),
        h("div", { class: "sum-row" }, h("span", null, "Итого"), h("b", { class: "sum-total" }, sumText(items))),
        h("p", { class: "buy-note" }, icon("shield"), "Оплата — напрямую продавцу: при получении или по его реквизитам. Сайт деньги не принимает.")));

    if (gone.length) {
      view.append(h("div", { class: "cart-layout checkout-layout" },
        stateBox("⚠️", "Выберите вариант заново", "У товара «" + gone[0].title + "» изменились варианты. Откройте его страницу, выберите вариант и добавьте в корзину ещё раз.",
          h("a", { class: "btn btn-primary", href: "#/item/" + gone[0].id }, "Открыть товар")), summary));
      reveal(view);
      return;
    }

    // Форма
    const u = user();
    const nameIn = h("input", { name: "name", maxlength: 60, autocomplete: "name", placeholder: "Как к вам обращаться", "aria-label": "Имя",
      value: saved.name || (u && myProfile && myProfile.account_type !== "business" ? myProfile.display_name || "" : "") });
    const phoneIn = h("input", { name: "phone", type: "tel", inputmode: "tel", maxlength: 20, autocomplete: "tel", placeholder: "+373 69 123 456", "aria-label": "Телефон", value: saved.phone ? fmtPhone(saved.phone) : "" });
    const delivSeg = seg("delivery", [["delivery", "Доставка"], ["pickup", "Самовывоз"]], saved.delivery === "pickup" ? "pickup" : "delivery");
    const cityBox = cityPicker("city", saved.city || (u && myProfile ? myProfile.city : ""), "Выберите город");
    const addrIn = h("textarea", { name: "address", rows: 2, maxlength: 200, autocomplete: "street-address", placeholder: "Улица, дом, квартира", "aria-label": "Адрес" });
    addrIn.value = saved.address || "";
    const commentIn = h("textarea", { name: "comment", rows: 2, maxlength: 500, placeholder: "Например: позвоните после 18:00", "aria-label": "Комментарий" });
    const addrWrap = h("div", { class: "stack" },
      field("Город", cityBox),
      field("Адрес доставки", addrIn, "Как доставить и сколько это стоит, продавец уточнит по телефону."));
    const remember = h("input", { type: "checkbox", checked: true });
    const btn = h("button", { type: "submit", class: "btn btn-primary btn-block" }, icon("send"), "Отправить заказ продавцу");
    const form = h("form", { class: "panel stack checkout-form reveal", novalidate: true },
      h("h2", null, "Кому и куда"),
      field("Имя", nameIn),
      field("Телефон", phoneIn, "Номер Молдовы. По нему продавец свяжется с вами."),
      field("Как получите", delivSeg),
      addrWrap,
      field("Комментарий продавцу", commentIn, "Необязательно."),
      h("label", { class: "check" }, remember, h("span", null, u ? "Запомнить адрес и телефон в моём кабинете" : "Запомнить на этом устройстве",
        h("small", { class: "muted" }, u ? "Эти данные видите только вы. Изменить их можно в кабинете, вкладка «Профиль»." : "В следующий раз поля заполнятся сами."))),
      u ? null : h("p", { class: "form-note" }, icon("user"),
        h("span", null, h("a", { href: "#/login?next=" + encodeURIComponent("checkout/" + sid) }, "Войдите"), ", чтобы видеть свои заказы в кабинете и не вводить адрес заново. Можно оформить и без входа.")),
      btn);
    const paintDelivery = () => { addrWrap.hidden = new FormData(form).get("delivery") === "pickup"; };
    delivSeg.addEventListener("change", paintDelivery);
    paintDelivery();

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = nameIn.value.trim(), phone = normPhone(phoneIn.value);
      const delivery = new FormData(form).get("delivery") === "pickup" ? "pickup" : "delivery";
      const city = cityBox.value, address = addrIn.value.trim(), comment = commentIn.value.trim();
      const fail = (el, msg) => { toast(msg, "error"); el.focus(); };
      if (name.length < 2) { fail(nameIn, "Укажите имя"); return; }
      if (!phone) { fail(phoneIn, "Укажите номер телефона Молдовы: +373 и 8 цифр"); return; }
      if (delivery === "delivery" && city.length < 2) { fail(cityBox, "Выберите город"); return; }
      if (delivery === "delivery" && address.length < 3) { fail(addrIn, "Укажите адрес доставки"); return; }
      btn.disabled = true;
      const { data: no, error } = await db.rpc("place_order", {
        p_seller: sid, p_items: items.map((x) => ({ id: x.id, v: x._v || "", q: x._q })),
        p_name: name, p_phone: phone, p_city: delivery === "delivery" ? city : "", p_address: delivery === "delivery" ? address : "",
        p_delivery: delivery, p_comment: comment });
      if (error) { btn.disabled = false; toast(error.message || "Не удалось оформить заказ", "error"); return; }
      // Запоминаем данные: у вошедшего — в базе, у гостя — в браузере. При самовывозе прежний адрес не стираем.
      if (remember.checked) {
        if (user()) {
          const row = { user_id: user().id, full_name: name, phone, updated_at: new Date().toISOString() };
          if (delivery === "delivery") { row.city = city; row.address = address; }
          await db.from("buyer_info").upsert(row).then(() => {}, () => {});
        } else {
          const old = store.get("buyer", null) || {};
          store.set("buyer", { name, phone, delivery, city: delivery === "delivery" ? city : old.city || "", address: delivery === "delivery" ? address : old.address || "" });
        }
      } else if (!user()) store.del("buyer");
      cart = cart.filter((l) => !items.some((x) => x.id === l.id && x._v === l.v));
      saveCart();
      if (!alive()) return;
      document.title = "Заказ отправлен — " + C.SITE_NAME;
      view.replaceChildren(crumbs, h("div", { class: "state order-done reveal" },
        h("div", { class: "state-ico ok" }, icon("check")),
        h("h2", null, "Заказ № " + no + " отправлен"),
        h("p", null, (s ? "Продавец «" + sellerTitle(s) + "»" : "Продавец") + " получил заказ и свяжется с вами по номеру " + fmtPhone(phone) + "."),
        h("div", { class: "ord-items" }, items.map(orderItemRow)),
        h("div", { class: "sum-row" }, h("span", null, "Итого"), h("b", { class: "sum-total" }, sumText(items))),
        payBox(s),
        h("div", { class: "order-done-btns" },
          user() ? h("a", { class: "btn btn-primary", href: "#/account?tab=orders&sub=out" }, "Мои заказы") : null,
          cart.length ? h("a", { class: "btn " + (user() ? "btn-ghost" : "btn-primary"), href: "#/cart" }, "Вернуться в корзину") : null,
          h("a", { class: "btn btn-ghost", href: "#/catalog" }, "Продолжить покупки"))));
      reveal(view);
      window.scrollTo(0, 0);
    });

    view.append(h("div", { class: "cart-layout checkout-layout" }, form, summary));
    reveal(view);
  }

  // Карточка заказа в кабинете. asSeller — заказ пришёл мне как продавцу; иначе это моя покупка.
  function orderCard(o, asSeller, seller, onChange) {
    const its = orderItems(o);
    const acts = h("div", { class: "ord-acts" });
    const setStatus = async (status, b) => {
      b.disabled = true;
      const { error } = await db.rpc("set_order_status", { p_id: o.id, p_status: status });
      b.disabled = false;
      if (error) { toast(error.message || "Не удалось изменить заказ", "error"); return; }
      if (asSeller && o.status === "new") { newOrders = Math.max(0, newOrders - 1); paintOrderBadges(); }
      o.status = status;
      if (status === "cancelled") o.cancelled_by = asSeller ? "seller" : "buyer";
      toast("Заказ № " + o.id + ": " + ORDER_STATUS[status].toLowerCase(), "success");
      onChange();
    };
    const confirmCancel = (b) => {
      const yes = h("button", { type: "button", class: "btn btn-danger btn-block" }, "Отменить заказ");
      yes.addEventListener("click", () => { closeModal(); setStatus("cancelled", b); });
      openModal(h("div", { class: "modal" },
        h("div", { class: "modal-head" }, h("h3", null, "Отменить заказ № " + o.id + "?"),
          h("button", { type: "button", class: "icon-btn", "aria-label": "Закрыть", onclick: closeModal }, icon("close"))),
        h("p", { class: "muted" }, asSeller ? "Покупатель увидит, что заказ отменён продавцом. Вернуть заказ после отмены нельзя." : "Продавец увидит, что вы отменили заказ. Вернуть заказ после отмены нельзя."),
        h("div", { class: "modal-actions" },
          h("button", { type: "button", class: "btn btn-ghost btn-block", onclick: closeModal }, "Не отменять"), yes)));
    };
    const act = (label, status, cls, ic) => {
      const b = h("button", { type: "button", class: "btn " + cls }, ic ? icon(ic) : null, label);
      b.addEventListener("click", () => (status === "cancelled" ? confirmCancel(b) : setStatus(status, b)));
      return b;
    };
    if (asSeller) {
      if (o.status === "new") acts.append(act("Принять заказ", "accepted", "btn-primary", "check"), act("Отклонить", "cancelled", "btn-ghost"));
      else if (o.status === "accepted") acts.append(act("Отправлен", "sent", "btn-primary", "send"), act("Выполнен", "done", "btn-ghost", "check"), act("Отменить", "cancelled", "btn-ghost"));
      else if (o.status === "sent") acts.append(act("Выполнен", "done", "btn-primary", "check"), act("Отменить", "cancelled", "btn-ghost"));
    } else if (o.status === "new") acts.append(act("Отменить заказ", "cancelled", "btn-ghost"));

    const row = (k, v) => h("div", null, h("dt", null, k), h("dd", null, v));
    const who = asSeller
      ? h("dl", { class: "ord-who" },
          row("Покупатель", o.buyer_name),
          row("Телефон", h("a", { href: "tel:" + o.buyer_phone }, fmtPhone(o.buyer_phone))),
          row("Получение", deliveryText(o)),
          o.comment ? row("Комментарий", o.comment) : null)
      : h("dl", { class: "ord-who" },
          row("Продавец", seller ? h("a", { href: "#/u/" + seller.nickname }, sellerTitle(seller)) : "Продавец"),
          row("Получение", deliveryText(o)),
          o.comment ? row("Комментарий", o.comment) : null);
    const note = o.status === "cancelled" && o.cancelled_by
      ? h("p", { class: "ord-note" }, o.cancelled_by === "seller" ? "Заказ отменил продавец." : "Заказ отменил покупатель.")
      : !asSeller && o.status === "new" ? h("p", { class: "ord-note" }, "Продавец ещё не ответил. Он свяжется с вами по телефону.")
      : !asSeller && o.status === "done" && seller ? h("p", { class: "ord-note" }, "Заказ выполнен. ", h("a", { href: "#/u/" + seller.nickname }, "Оставьте отзыв о продавце"), ".")
      : null;
    return h("article", { class: "ord-card panel reveal", "data-order": o.id, "data-status": o.status },
      h("div", { class: "ord-head" },
        h("div", null, h("b", { class: "ord-no" }, "Заказ № " + o.id), h("small", null, relDate(o.created_at))),
        h("span", { class: "ord-st st-" + o.status }, ORDER_STATUS[o.status] || o.status)),
      h("div", { class: "ord-items" }, its.map(orderItemRow)),
      h("div", { class: "ord-total" }, h("span", null, "Итого"), h("b", null, sumText(its))),
      who, note,
      !asSeller && ORDER_OPEN.includes(o.status) ? payBox(seller) : null,
      acts.childNodes.length ? acts : null);
  }

  // Адрес и телефон покупателя для заказов (кабинет, вкладка «Профиль»). Эти данные видит только владелец.
  function buyerInfoPanel(alive) {
    const nameIn = h("input", { maxlength: 60, autocomplete: "name", placeholder: "Как к вам обращаться", "aria-label": "Имя получателя" });
    const phoneIn = h("input", { type: "tel", inputmode: "tel", maxlength: 20, autocomplete: "tel", placeholder: "+373 69 123 456", "aria-label": "Телефон получателя" });
    const cityWrap = h("div", null, cityPicker("bcity", "", "Выберите город"));
    const addrIn = h("textarea", { rows: 2, maxlength: 200, autocomplete: "street-address", placeholder: "Улица, дом, квартира", "aria-label": "Адрес доставки" });
    const save = h("button", { type: "submit", class: "btn btn-primary btn-block", disabled: true }, "Сохранить адрес");
    const form = h("form", { class: "stack buyer-form", novalidate: true },
      field("Имя получателя", nameIn), field("Телефон", phoneIn, "Номер Молдовы."),
      field("Город", cityWrap), field("Адрес", addrIn),
      h("p", { class: "muted small note" }, icon("lock"), "Эти данные видите только вы. Они подставляются при оформлении заказа, а продавец получает их только вместе с вашим заказом."),
      save);
    db.from("buyer_info").select("full_name,phone,city,address").eq("user_id", user().id).maybeSingle().then(({ data }) => {
      if (!alive()) return;
      if (data) {
        nameIn.value = data.full_name || ""; phoneIn.value = data.phone ? fmtPhone(data.phone) : ""; addrIn.value = data.address || "";
        cityWrap.replaceChildren(cityPicker("bcity", data.city || "", "Выберите город"));
      }
      save.disabled = false;
    }, () => { save.disabled = false; });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const phone = phoneIn.value.trim() ? normPhone(phoneIn.value) : "";
      if (phone === null) { toast("Укажите номер телефона Молдовы: +373 и 8 цифр", "error"); phoneIn.focus(); return; }
      save.disabled = true;
      const { error } = await db.from("buyer_info").upsert({ user_id: user().id, full_name: nameIn.value.trim(), phone, city: cityWrap.firstChild.value, address: addrIn.value.trim(), updated_at: new Date().toISOString() });
      save.disabled = false;
      if (error) { toast("Не удалось сохранить: " + error.message, "error"); return; }
      toast("Адрес сохранён", "success");
    });
    return h("section", { class: "panel reveal" }, h("h2", null, "Адрес для заказов"), form);
  }

  async function pageCart(alive) {
    document.title = "Корзина — " + C.SITE_NAME;
    const countEl = h("span", { class: "page-count" });
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Корзина")),
      h("div", { class: "page-head" }, h("h1", null, "Корзина"), countEl));
    const emptyBox = () => stateBox("cart", "Корзина пуста", DB18 ? "Добавляйте товары кнопкой «В корзину», а потом оформите заказ: продавец получит его в личном кабинете."
      : "Добавляйте товары кнопкой «В корзину», а потом оформите их у продавца одним сообщением.",
      h("a", { class: "btn btn-primary", href: "#/catalog" }, "Перейти в каталог"));
    if (!cart.length) { view.append(emptyBox()); reveal(view); return; }

    const loading = h("div", { class: "state" }, h("div", { class: "spinner" }));
    view.append(loading);
    const { data, error } = await db.from("listings").select(CART_SELECT).in("id", Array.from(new Set(cart.map((l) => l.id))));
    if (!alive()) return;
    loading.remove();
    if (error) { view.append(errorState(error.message, () => router())); return; }
    // Удалённые объявления убираем из корзины
    const byId = new Map(data.map((d) => [d.id, d]));
    if (cart.some((l) => !byId.has(l.id))) { cart = cart.filter((l) => byId.has(l.id)); saveCart(); }
    if (!cart.length) { view.append(emptyBox()); reveal(view); return; }
    // Строка корзины: объявление с ценой выбранного варианта, сам вариант (_v) и количество (_q).
    // _gone — продавец убрал этот вариант из объявления уже после того, как его положили в корзину.
    let items = cart.map((l) => {
      const src = byId.get(l.id);
      const known = !l.v || variantsOf(src).some((v) => v.n === l.v);
      return Object.assign({}, withVariant(src, l.v), { _v: l.v, _q: l.q, _gone: !known });
    });

    // Сводка справа
    const sumCount = h("span"), sumTotal = h("b", { class: "sum-total" }), sumSellers = h("span");
    const summary = h("aside", { class: "cart-summary" },
      h("div", { class: "panel" },
        h("h2", null, "Ваша корзина"),
        h("dl", { class: "sum-list" },
          h("div", null, h("dt", null, "Товары"), h("dd", null, sumCount)),
          h("div", null, h("dt", null, "Продавцы"), h("dd", null, sumSellers))),
        h("div", { class: "sum-row" }, h("span", null, "Итого"), sumTotal),
        h("p", { class: "buy-note" }, icon("shield"), DB18 ? "Оплата и получение — напрямую у продавца. Нажмите «Оформить заказ» в его блоке: продавец получит заказ с вашим адресом и телефоном."
          : "Оплата и получение — напрямую у продавца. Нажмите «Оформить у продавца» в его блоке."),
        h("a", { class: "btn btn-ghost btn-block", href: "#/catalog" }, "Продолжить покупки")));
    const paintSummary = () => {
      const sellers = new Set(items.map((x) => x.user_id)).size;
      const pcs = items.reduce((n, x) => n + (x._q || 1), 0);
      countEl.textContent = pcs + " " + plural(pcs, "товар", "товара", "товаров");
      sumCount.textContent = String(pcs);
      sumSellers.textContent = String(sellers);
      sumTotal.textContent = sumText(items);
    };

    const groupsBox = h("div", { class: "cart-groups" });
    const groups = new Map();
    items.forEach((it) => { const k = it.user_id || "none"; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(it); });

    function cartGroup(list) {
      const s = list[0].seller;
      const rows = h("div", { class: "cart-rows" });
      const subtotal = h("b");
      const contactSlot = h("div", { class: "cart-contact" });
      // С обновлением базы №18 главный путь — заказ с адресом (его получает продавец в кабинете);
      // сообщение продавцу остаётся запасным. У своих объявлений оформления нет.
      const own = !!(user() && s && user().id === s.id);
      const checkoutBtn = DB18 && s && !own ? h("a", { class: "btn btn-primary", href: "#/checkout/" + s.id }, icon("bag"), "Оформить заказ") : null;
      const orderBtn = h("button", { type: "button", class: "btn " + (checkoutBtn ? "btn-ghost" : "btn-primary") }, icon("chat"), checkoutBtn ? "Написать продавцу" : "Оформить у продавца");
      const paintSub = () => { subtotal.textContent = sumText(list); };
      const group = h("section", { class: "cart-group panel reveal" },
        h("div", { class: "cart-group-head" },
          s ? h("a", { class: "seller", href: "#/u/" + s.nickname },
            avatarNode(s, "avatar-md"),
            h("div", { class: "seller-info" }, h("b", null, sellerTitle(s)),
              h("span", { class: "seller-sub" }, badgeNode(s), h("span", { class: "card-rating", "data-uid": s.id }))))
            : h("b", null, list[0].seller_name || "Продавец")),
        rows,
        h("div", { class: "cart-group-foot" }, h("span", null, "У этого продавца: ", subtotal), h("div", { class: "cart-foot-btns" }, checkoutBtn, orderBtn)),
        contactSlot);
      list.forEach((it) => {
        const c = catOf(it.category);
        const ph = it.photos && it.photos.length;
        const row = h("div", { class: "cart-row" },
          h("a", { class: "cart-thumb", href: "#/item/" + it.id, tabindex: "-1", "aria-hidden": "true" },
            ph ? h("img", Object.assign({ alt: "", loading: "lazy", decoding: "async" }, imgSrc(it.photos[0]))) : catIcon(c)),
          h("div", { class: "cart-info" },
            h("a", { class: "cart-title", href: "#/item/" + it.id }, it.title),
            it._v ? h("div", { class: "cart-var" + (it._gone ? " gone" : "") }, it._gone ? "Вариант «" + it._v + "» больше не продаётся — уточните у продавца" : it._v) : null,
            h("div", { class: "cart-meta" },
              it.availability === "order" ? h("span", { class: "card-ship order" }, icon("clock"), "На заказ") : h("span", { class: "card-ship" }, icon("check"), "В наличии"),
              it.city ? h("span", null, it.city) : null),
            qtyStepper(it._q, (n) => {
              it._q = n;
              const l = cartLine(it.id, it._v); if (l) { l.q = n; saveCart(); }
              paintSub(); paintSummary(); contactSlot.replaceChildren();
            })),
          h("div", { class: "cart-price" }, priceNode(it, "card-price"), discountOf(it) > 0 ? h("s", { class: "card-old" }, fmtMoney(it.old_price, it.currency)) : null),
          h("div", { class: "cart-actions" },
            favButton(it.id),
            h("button", { type: "button", class: "icon-btn", "aria-label": "Убрать из корзины", title: "Убрать из корзины", onclick: () => {
              removeFromCart(it.id, it._v);
              items = items.filter((x) => x !== it);
              list.splice(list.indexOf(it), 1);
              row.remove();
              if (!list.length) group.remove(); else paintSub();
              if (!items.length) { view.replaceChildren(emptyBox()); reveal(view); return; }
              paintSummary();
              contactSlot.replaceChildren();
            } }, icon("trash"))));
        rows.append(row);
      });
      orderBtn.addEventListener("click", async () => {
        const membersOnly = list.some((x) => x.contact_visibility === "members");
        if (membersOnly && !user()) {
          contactSlot.replaceChildren(h("div", { class: "contact-locked" }, icon("lock"),
            h("p", null, "Продавец показывает контакт только зарегистрированным пользователям."),
            h("a", { class: "btn btn-primary", href: "#/login?next=cart" }, "Войти")));
          return;
        }
        orderBtn.disabled = true;
        const { data: contact, error: cErr } = await db.rpc("get_contact", { p_listing: list[0].id });
        orderBtn.disabled = false;
        if (cErr || !contact) { toast("Контакт недоступен" + (cErr ? ": " + cErr.message : ""), "error"); return; }
        const text = orderText(list);
        const area = h("textarea", { class: "order-text", readonly: true, rows: Math.min(10, 3 + list.length * 2), value: text, "aria-label": "Текст заказа" });
        const copy = h("button", { type: "button", class: "btn btn-ghost" }, icon("copy"), "Скопировать текст заказа");
        copy.addEventListener("click", () => {
          const done = () => toast("Текст заказа скопирован", "success");
          if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => { area.select(); document.execCommand("copy"); done(); });
          else { area.select(); document.execCommand("copy"); done(); }
        });
        contactSlot.replaceChildren(h("div", { class: "order-box" },
          h("div", { class: "order-steps" },
            h("p", null, h("b", null, "1. "), "Скопируйте сообщение с заказом."),
            h("p", null, h("b", null, "2. "), "Напишите продавцу удобным способом и договоритесь об оплате и получении.")),
          area, copy, contactActions(String(contact), text), payBox(s)));
        contactSlot.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
      paintSub();
      return group;
    }
    groups.forEach((list) => groupsBox.append(cartGroup(list)));
    paintSummary();
    view.append(h("div", { class: "cart-layout" }, groupsBox, summary));
    reveal(view);
  }

  /* ----- Поддержка и администрация (обновление базы №19) ----- */
  function msgTime(iso) {
    const d = new Date(iso), now = new Date();
    const hm = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    return d.toDateString() === now.toDateString() ? hm : d.getDate() + " " + MONTHS_GEN[d.getMonth()] + ", " + hm;
  }
  // Лента сообщений. adminSide: справа сообщения администратора (его кабинет) или посетителя (страница поддержки)
  function chatLog(box, messages, adminSide, emptyText, otherName) {
    if (!messages.length) { box.replaceChildren(h("p", { class: "chat-empty" }, emptyText)); return; }
    box.replaceChildren(...messages.map((x) => {
      const mine = !!x.admin === adminSide;
      return h("div", { class: "msg" + (mine ? " mine" : ""), "data-msg": x.id },
        mine ? null : h("b", null, x.admin ? "Поддержка" : otherName || "Посетитель"),
        h("p", null, x.body), h("small", null, msgTime(x.at)));
    }));
  }
  // Повторять, пока страница открыта и вкладка на виду
  function pollWhile(alive, fn, ms) {
    const tick = () => setTimeout(async () => {
      if (!alive()) return;
      if (!document.hidden) { try { await fn(); } catch (e) {} }
      if (alive()) tick();
    }, ms);
    tick();
  }
  function chatForm(placeholder, onSend) {
    const text = h("textarea", { rows: 2, maxlength: 2000, placeholder, "aria-label": "Сообщение" });
    const btn = h("button", { type: "submit", class: "btn btn-primary" }, icon("send"), "Отправить");
    const form = h("form", { class: "chat-form" }, h("div", { class: "chat-send" }, text, btn));
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const body = text.value.trim();
      if (!body) { text.focus(); return; }
      btn.disabled = true;
      try { await onSend(body); text.value = ""; } catch (err) { toast(err.message || String(err), "error"); }
      btn.disabled = false;
    });
    text.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); btn.click(); } });
    return form;
  }

  async function pageSupport(alive) {
    document.title = "Поддержка — " + C.SITE_NAME;
    const head = [
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Поддержка")),
      h("div", { class: "page-head" }, h("h1", null, "Поддержка"))];
    if (!DB19) {
      view.append(...head, stateBox("💬", "Чат с поддержкой скоро заработает",
        C.ADMIN_CONTACT ? "А пока напишите администратору: " + C.ADMIN_CONTACT : "А пока о нарушении можно сообщить кнопкой «Пожаловаться» на странице объявления.",
        h("a", { class: "btn btn-primary", href: "#/rules" }, "Правила и безопасность")));
      reveal(view);
      return;
    }
    const guest = !user();
    let key = supportKey();
    let lastId = 0, count = -1;
    const log = h("div", { class: "chat-log", "aria-live": "polite" }, h("div", { class: "state" }, h("div", { class: "spinner" })));
    const nameIn = h("input", { maxlength: 40, autocomplete: "name", placeholder: "Например, Ирина", "aria-label": "Как к вам обращаться",
      value: guest ? String((store.get("buyer", null) || {}).name || "").slice(0, 40) : "" });
    const nameField = guest ? field("Как к вам обращаться", nameIn, "Необязательно") : null;
    const paint = (r) => {
      const msgs = (r && r.messages) || [];
      const newest = msgs.length ? msgs[msgs.length - 1].id : 0;
      if (msgs.length === count && newest === lastId) return;
      const grew = count >= 0 && newest !== lastId;
      count = msgs.length; lastId = newest;
      chatLog(log, msgs, false, "Опишите вопрос или проблему — ответим в этом же окне.");
      if (nameField) nameField.hidden = msgs.length > 0;
      if (grew && log.lastElementChild) log.lastElementChild.scrollIntoView({ block: "nearest", behavior: calm.matches ? "auto" : "smooth" });
    };
    const load = async () => {
      const { data, error } = await db.rpc("support_read", { p_thread: key });
      if (!alive()) return;
      if (error) { if (count < 0) log.replaceChildren(errorState(error.message, () => router())); return; }
      paint(data);
      if (supportUnread) { supportUnread = 0; paintOrderBadges(); }
    };
    const form = chatForm("Напишите, что случилось", async (body) => {
      const { data, error } = await db.rpc("support_send", { p_body: body, p_thread: key, p_name: guest ? nameIn.value.trim().slice(0, 40) : "" });
      if (error) throw new Error(error.message);
      if (guest && UUID.test(String(data))) { key = String(data); store.set("supportThread", key); }
      store.set("supportUsed", true);
      if (alive()) await load();
    });
    if (nameField) form.prepend(nameField);
    view.append(...head,
      h("div", { class: "chat-wrap" },
        h("section", { class: "panel chat reveal" },
          h("p", { class: "muted small note" }, icon("clock"), "Отвечаем здесь же, обычно в течение дня. Пароли и коды из SMS поддержка не спрашивает — не присылайте их."),
          log, form),
        guest ? h("p", { class: "muted small note chat-hint" }, icon("info"),
          h("span", null, "Переписка сохранится в этом браузере. Чтобы читать её с любого устройства, ", h("a", { href: "#/login?next=support" }, "войдите в аккаунт"), ".")) : null));
    reveal(view);
    await load();
    if (alive()) pollWhile(alive, load, 8000);
  }

  const ADMIN_ACTION = { delete_listing: "Удалено объявление", delete_review: "Удалён отзыв", delete_user: "Удалён аккаунт",
    grant_admin: "Назначен администратор", revoke_admin: "Сняты права администратора",
    approve_seller: "Одобрен продавец", reject_seller: "Отклонена заявка продавца", revoke_seller: "Отозвано разрешение продавать" };
  async function adminRpc(fn, args) {
    const { data, error } = await db.rpc(fn, args || {});
    if (error) throw new Error(error.message);
    return data;
  }
  // Фото удалённых объявлений и аккаунтов убираем из хранилища (вместе с уменьшенными копиями)
  function dropFiles(paths) {
    const all = withThumbs((paths || []).filter((x) => x && !/^https:/.test(x)));
    for (let i = 0; i < all.length; i += 100) db.storage.from("photos").remove(all.slice(i, i + 100)).then(() => {}, () => {});
  }
  // Окно подтверждения для действий администрации. Причина записывается в журнал.
  function adminConfirm(o) {
    const reason = o.reason === false ? null : h("textarea", { rows: 3, maxlength: 300, placeholder: o.reasonHint || "Например: мошенничество, две жалобы", "aria-label": "Причина", value: o.reasonValue || "" });
    const btn = h("button", { type: "submit", class: "btn " + (o.danger === false ? "btn-primary" : "btn-danger") + " btn-block" }, o.label);
    const form = h("form", { class: "modal" },
      h("div", { class: "modal-head" }, h("h3", null, o.title),
        h("button", { type: "button", class: "icon-btn", "aria-label": "Закрыть", onclick: closeModal }, icon("close"))),
      o.name ? h("p", { class: "confirm-title" }, o.name) : null,
      h("p", { class: "muted" }, o.text),
      reason ? field(o.reasonLabel || "Причина (попадёт в журнал)", reason) : null,
      h("div", { class: "modal-actions" },
        h("button", { type: "button", class: "btn btn-ghost btn-block", onclick: closeModal }, "Отмена"), btn));
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const note = reason ? reason.value.trim() : "";
      if (reason && note.length < 3) { toast("Напишите причину — хотя бы пару слов", "error"); reason.focus(); return; }
      btn.disabled = true;
      try {
        await o.run(note);
        closeModal();
        if (o.done) toast(o.done, "success");
        if (o.after) o.after();
      } catch (err) {
        btn.disabled = false;
        toast(err.message || String(err), "error");
      }
    });
    openModal(form);
  }
  function adminDeleteListing(l, after) {
    adminConfirm({ title: "Удалить объявление?", name: l.title, text: "Объявление и его фото исчезнут с сайта навсегда. Продавец увидит, что объявления больше нет.",
      label: "Удалить", reasonValue: l.reason || "", done: "Объявление удалено", after,
      run: async (note) => {
        dropFiles(await adminRpc("admin_delete_listing", { p_id: l.id, p_reason: note }));
        if (favs.has(l.id)) { favs.delete(l.id); saveFavs(); }
        removeFromCart(l.id);
      } });
  }
  function adminDeleteReview(id, after) {
    adminConfirm({ title: "Удалить отзыв?", text: "Отзыв исчезнет со страницы продавца, его оценка пересчитается.", label: "Удалить", done: "Отзыв удалён", after,
      run: (note) => adminRpc("admin_delete_review", { p_id: id, p_reason: note }) });
  }

  async function pageAdmin(alive, m, params) {
    if (!user()) { location.replace("#/login?next=admin"); return; }
    document.title = "Администрация — " + C.SITE_NAME;
    const wait = h("div", { class: "state" }, h("div", { class: "spinner" }));
    view.append(wait);
    await adminReady;
    if (!alive()) return;
    wait.remove();
    if (!DB19 || !isAdmin) {
      view.append(stateBox("⛔", "Раздел только для администрации", "У этого аккаунта нет прав администратора.",
        h("a", { class: "btn btn-primary", href: DB19 ? "#/support" : "#/" }, DB19 ? "Написать в поддержку" : "На главную")));
      reveal(view);
      return;
    }
    const tabs = DB20 ? { reports: "Жалобы", support: "Поддержка", sellers: "Продавцы", users: "Люди", reviews: "Отзывы", log: "Журнал" }
      : { reports: "Жалобы", support: "Поддержка", users: "Люди", reviews: "Отзывы", log: "Журнал" };
    const TAB_ICO = { reports: "flag", support: "chat", sellers: "shop", users: "users", reviews: "star", log: "list" };
    const tab = tabs[params.get("tab")] ? params.get("tab") : "reports";
    const go = (q) => { history.replaceState(null, "", location.pathname + "#/admin?" + q); router(); };
    const spin = () => h("div", { class: "state" }, h("div", { class: "spinner" }));
    const sUsers = h("dd", null, "…"), sItems = h("dd", null, "…"), sOrders = h("dd", null, "…");
    const cnt = { reports: h("span", { class: "badge", hidden: true }), support: h("span", { class: "badge", hidden: true }), sellers: h("span", { class: "badge", hidden: true }) };
    const setCnt = (el, n) => { el.textContent = n ? (n > 99 ? "99+" : String(n)) : ""; el.hidden = !n; };
    const loadStats = async () => {
      const s = await loadAdminTodo();
      if (!alive() || !s) return;
      sUsers.textContent = fmtNum(s.users); sItems.textContent = fmtNum(s.listings); sOrders.textContent = fmtNum(s.orders);
      setCnt(cnt.reports, Number(s.reports) || 0); setCnt(cnt.support, Number(s.support) || 0); setCnt(cnt.sellers, Number(s.sellers) || 0);
    };
    const aside = h("aside", { class: "acc-aside" },
      h("div", { class: "acc-card" },
        h("div", { class: "avatar avatar-lg adm-ava", "aria-hidden": "true" }, icon("shield")),
        h("div", { class: "acc-who" }, h("b", { class: "acc-name adm-name" }, "Администрация"),
          myProfile ? h("span", { class: "acc-sub" }, "@" + myProfile.nickname) : null)),
      h("dl", { class: "acc-stats" },
        h("div", null, h("dt", null, "Людей"), sUsers),
        h("div", null, h("dt", null, "Объявлений"), sItems),
        h("div", null, h("dt", null, "Заказов"), sOrders)),
      h("nav", { class: "acc-nav", "aria-label": "Разделы администрации" },
        Object.entries(tabs).map(([k, label]) => h("button", { type: "button", class: "acc-tab" + (k === tab ? " on" : ""),
          "aria-current": k === tab ? "page" : null, onclick: () => { if (k !== tab || params.get("t")) go("tab=" + k); } }, icon(TAB_ICO[k]), label, cnt[k] || null)),
        h("a", { class: "acc-tab", href: "#/account" }, icon("user"), "Личный кабинет")));
    const content = h("div", { class: "acc-content" }, h("div", { class: "acc-title" }, h("h1", null, tabs[tab])));
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Администрация")),
      h("div", { class: "acc-layout" }, aside, content));
    reveal(view);
    loadStats();
    const list = h("div", { class: "adm-list" }, spin());
    const empty = (title, text) => { list.replaceChildren(stateBox("📭", title, text)); reveal(list); };
    const thumbOf = (href, photo) => {
      const t = h("a", { class: "ord-thumb", href, tabindex: "-1", "aria-hidden": "true" });
      if (photo) {
        const img = h("img", Object.assign({ alt: "", loading: "lazy", decoding: "async" }, imgSrc(photo)));
        img.addEventListener("error", () => t.replaceChildren(icon("c_box")));
        t.append(img);
      } else t.append(icon("c_box"));
      return t;
    };

    /* --- Жалобы --- */
    if (tab === "reports") {
      let open = true;
      const scope = seg("rscope", [["open", "Новые"], ["closed", "Разобранные"]], "open");
      const load = async () => {
        let rows;
        try { rows = await adminRpc("admin_reports", { p_open: open }); }
        catch (e) { if (alive()) list.replaceChildren(errorState(e.message, load)); return; }
        if (!alive()) return;
        if (!rows.length) { empty(open ? "Новых жалоб нет" : "Разобранных жалоб пока нет", open ? "Когда посетитель пожалуется на объявление, жалоба появится здесь." : ""); return; }
        list.replaceChildren(...rows.map((r) => h("article", { class: "panel adm-row reveal", "data-report": r.id },
          thumbOf("#/item/" + r.listing_id, r.photo),
          h("div", { class: "adm-body" },
            h("a", { class: "adm-title", href: "#/item/" + r.listing_id }, r.title),
            h("div", { class: "adm-meta" }, h("span", null, relDate(r.created_at)),
              r.nickname ? h("a", { href: "#/u/" + r.nickname }, "@" + r.nickname) : null,
              open && r.open_count > 1 ? h("span", null, "жалоб на это объявление: " + r.open_count) : null),
            h("p", { class: "adm-text" }, r.reason),
            open ? h("div", { class: "adm-acts" },
              h("button", { type: "button", class: "btn btn-ghost btn-sm", onclick: async (e) => {
                const b = e.currentTarget;
                b.disabled = true;
                try { await adminRpc("admin_close_report", { p_id: r.id, p_all: false }); toast("Жалоба отклонена"); load(); loadStats(); }
                catch (err) { b.disabled = false; toast(err.message, "error"); }
              } }, "Отклонить жалобу"),
              h("button", { type: "button", class: "btn btn-ghost btn-sm danger-text", onclick: () =>
                adminDeleteListing({ id: r.listing_id, title: r.title, reason: r.reason }, () => { load(); loadStats(); }) }, icon("trash"), "Удалить объявление")) : null))));
        reveal(list);
      };
      scope.addEventListener("change", () => { open = scope.querySelector("input:checked").value === "open"; list.replaceChildren(spin()); load(); });
      content.append(h("div", { class: "ord-filters" }, scope), list);
      await load();
      return;
    }

    /* --- Поддержка: одна переписка --- */
    if (tab === "support" && UUID.test(params.get("t") || "")) {
      const tid = params.get("t");
      let meta = null, lastId = 0, count = -1;
      const who = h("div", { class: "adm-meta" });
      const log = h("div", { class: "chat-log", "aria-live": "polite" }, spin());
      const closeBtn = h("button", { type: "button", class: "btn btn-ghost btn-sm" }, "Закрыть обращение");
      const paintMeta = () => {
        who.replaceChildren(h("b", null, meta ? meta.name || "Гость" : "Обращение"),
          meta && meta.nickname ? h("a", { href: "#/u/" + meta.nickname }, "@" + meta.nickname) : h("span", null, "без регистрации"),
          meta ? h("span", { class: "ord-st " + (meta.status === "open" ? "st-accepted" : "st-cancelled") }, meta.status === "open" ? "Открыто" : "Закрыто") : null);
        closeBtn.textContent = meta && meta.status === "closed" ? "Открыть снова" : "Закрыть обращение";
      };
      const load = async () => {
        let msgs;
        try { msgs = await adminRpc("support_admin_read", { p_thread: tid }); }
        catch (e) { if (alive() && count < 0) log.replaceChildren(errorState(e.message, () => router())); return; }
        if (!alive()) return;
        const newest = msgs.length ? msgs[msgs.length - 1].id : 0;
        if (msgs.length === count && newest === lastId) return;
        const grew = count >= 0 && newest !== lastId;
        count = msgs.length; lastId = newest;
        chatLog(log, msgs, true, "В этой переписке пока нет сообщений.", meta && meta.name);
        if (grew && log.lastElementChild) log.lastElementChild.scrollIntoView({ block: "nearest", behavior: calm.matches ? "auto" : "smooth" });
      };
      closeBtn.addEventListener("click", async () => {
        closeBtn.disabled = true;
        try {
          const st = await adminRpc("support_admin_close", { p_thread: tid, p_open: !!meta && meta.status === "closed" });
          meta = Object.assign({}, meta, { status: st });
          paintMeta();
          toast(st === "closed" ? "Обращение закрыто" : "Обращение снова открыто");
          loadStats();
        } catch (err) { toast(err.message, "error"); }
        closeBtn.disabled = false;
      });
      const form = chatForm("Ответ посетителю", async (body) => {
        await adminRpc("support_admin_reply", { p_thread: tid, p_body: body });
        if (alive()) { await load(); loadStats(); }
      });
      content.append(
        h("a", { class: "link adm-back", href: "#/admin?tab=support" }, icon("left"), "Все обращения"),
        h("section", { class: "panel chat reveal" }, h("div", { class: "adm-head" }, who, closeBtn), log, form));
      reveal(content);
      // Сначала шапка (имя, статус), потом сообщения: чтение сбрасывает счётчик непрочитанного
      try {
        for (const o of [true, false]) {
          const rows = await adminRpc("support_admin_threads", { p_open: o });
          const f = rows.find((x) => x.id === tid);
          if (f) { meta = f; break; }
        }
      } catch (e) {}
      if (!alive()) return;
      paintMeta();
      await load();
      loadStats();
      if (alive()) pollWhile(alive, load, 8000);
      return;
    }

    /* --- Поддержка: список обращений --- */
    if (tab === "support") {
      let open = true;
      const scope = seg("sscope", [["open", "Открытые"], ["closed", "Закрытые"]], "open");
      const load = async () => {
        let rows;
        try { rows = await adminRpc("support_admin_threads", { p_open: open }); }
        catch (e) { if (alive()) list.replaceChildren(errorState(e.message, load)); return; }
        if (!alive()) return;
        if (!rows.length) { empty(open ? "Открытых обращений нет" : "Закрытых обращений пока нет", open ? "Когда посетитель напишет в поддержку, переписка появится здесь." : ""); return; }
        list.replaceChildren(...rows.map((t) => h("a", { class: "panel adm-row adm-thread reveal", href: "#/admin?tab=support&t=" + t.id, "data-thread": t.id },
          h("div", { class: "avatar avatar-md", "aria-hidden": "true" }, (t.name || "Г").trim().charAt(0).toUpperCase()),
          h("div", { class: "adm-body" },
            h("div", { class: "adm-head" }, h("b", { class: "adm-title" }, t.name || "Гость"),
              t.unread_admin ? h("span", { class: "badge" }, String(t.unread_admin)) : null),
            h("div", { class: "adm-meta" }, h("span", null, relDate(t.updated_at)), h("span", null, t.nickname ? "@" + t.nickname : "без регистрации")),
            h("p", { class: "adm-text adm-last" }, t.last || "")))));
        reveal(list);
      };
      scope.addEventListener("change", () => { open = scope.querySelector("input:checked").value === "open"; list.replaceChildren(spin()); load(); });
      content.append(h("div", { class: "ord-filters" }, scope), list);
      await load();
      if (alive()) pollWhile(alive, async () => { await load(); loadStats(); }, 20000);
      return;
    }

    /* --- Продавцы: заявки на право продавать (обновление №20) --- */
    if (tab === "sellers") {
      let st = "pending";
      const scope = seg("qscope", [["pending", "Новые"], ["approved", "Одобренные"], ["rejected", "Отклонённые"]], "pending");
      const decide = (r, ok, note) => adminRpc("admin_seller_decide", { p_user: r.user_id, p_ok: ok, p_note: note || "" });
      const load = async () => {
        const my = st;
        let rows;
        try { rows = await adminRpc("admin_seller_requests", { p_status: my }); }
        catch (e) { if (alive()) list.replaceChildren(errorState(e.message, load)); return; }
        if (!alive() || my !== st) return;
        if (!rows.length) {
          empty(my === "pending" ? "Новых заявок нет" : my === "approved" ? "Одобренных продавцов пока нет" : "Отклонённых заявок нет",
            my === "pending" ? "Когда кто-то захочет продавать, его заявка появится здесь." : "");
          return;
        }
        list.replaceChildren(...rows.map((r) => {
          const who = sellerTitle(r) + " (@" + r.nickname + ")";
          const kind = sellerBadge(r);
          const approve = h("button", { type: "button", class: "btn btn-primary btn-sm", onclick: async (e) => {
            const b = e.currentTarget;
            b.disabled = true;
            try { await decide(r, true); toast("Продавец одобрен", "success"); load(); loadStats(); }
            catch (err) { b.disabled = false; toast(err.message, "error"); }
          } }, icon("check"), "Одобрить");
          const reject = h("button", { type: "button", class: "btn btn-ghost btn-sm danger-text", onclick: () => adminConfirm({
            title: my === "approved" ? "Отозвать разрешение продавать?" : "Отклонить заявку?", name: who,
            text: my === "approved" ? "Человек не сможет добавлять и менять объявления. Уже размещённые останутся на сайте — их можно удалить отдельно."
              : "Человек увидит причину и сможет подать заявку снова.",
            reasonLabel: "Причина (её увидит человек)", reasonHint: "Например: напишите, что именно вы продаёте и в каком городе",
            label: my === "approved" ? "Отозвать" : "Отклонить", done: my === "approved" ? "Разрешение отозвано" : "Заявка отклонена",
            run: (note) => decide(r, false, note), after: () => { load(); loadStats(); } }) },
            my === "approved" ? "Отозвать разрешение" : "Отклонить");
          return h("article", { class: "panel adm-row reveal", "data-seller": r.user_id },
            avatarNode(r, "avatar-md"),
            h("div", { class: "adm-body" },
              h("div", { class: "adm-head" }, h("a", { class: "adm-title", href: "#/u/" + r.nickname }, sellerTitle(r)),
                kind ? h("span", { class: "ord-st" }, kind) : null),
              h("div", { class: "adm-meta" }, h("span", null, "@" + r.nickname), h("span", null, "на сайте с " + sinceDate(r.since)),
                h("span", null, (my === "pending" ? "заявка: " : "решение: ") + relDate(my === "pending" ? r.updated_at : r.decided_at || r.updated_at)),
                r.listings ? h("span", null, r.listings + " " + plural(r.listings, "объявление", "объявления", "объявлений")) : null,
                r.phone ? h("a", { href: "tel:" + r.phone }, fmtPhone(r.phone)) : null),
              r.about ? h("p", { class: "adm-text" }, r.about) : null,
              my === "rejected" && r.note ? h("p", { class: "adm-text muted" }, "Причина отказа: " + r.note) : null,
              h("div", { class: "adm-acts" }, my !== "approved" ? approve : null, my !== "rejected" ? reject : null)));
        }));
        reveal(list);
      };
      scope.addEventListener("change", () => { st = scope.querySelector("input:checked").value; list.replaceChildren(spin()); load(); });
      content.append(
        h("p", { class: "muted small note adm-lead" }, icon("info"), "Размещать объявления могут только одобренные продавцы. Телефон и текст заявки видит только администрация."),
        h("div", { class: "ord-filters" }, scope), list);
      await load();
      return;
    }

    // Поле поиска для вкладок «Люди» и «Отзывы»
    const searchBox = (placeholder, label, load) => {
      const q = h("input", { type: "search", maxlength: 60, placeholder, "aria-label": label, value: params.get("q") || "" });
      let timer = 0;
      q.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => load(q.value.trim()), 350); });
      content.append(h("div", { class: "adm-search" }, q), list);
      return q;
    };

    /* --- Люди --- */
    if (tab === "users") {
      let seq = 0;
      const load = async (text) => {
        const my = ++seq;
        let rows;
        try { rows = await adminRpc("admin_users", { p_q: text || "" }); }
        catch (e) { if (alive() && my === seq) list.replaceChildren(errorState(e.message, () => load(text))); return; }
        if (!alive() || my !== seq) return;
        if (!rows.length) { empty("Никого не нашлось", "Проверьте ник или попробуйте часть имени."); return; }
        list.replaceChildren(...rows.map((p) => {
          const self = p.id === user().id;
          return h("article", { class: "panel adm-row reveal", "data-user": p.id },
            avatarNode(p, "avatar-md"),
            h("div", { class: "adm-body" },
              h("div", { class: "adm-head" }, h("a", { class: "adm-title", href: "#/u/" + p.nickname }, sellerTitle(p)),
                p.is_admin ? h("span", { class: "ord-st st-accepted" }, "Администратор") : null),
              h("div", { class: "adm-meta" }, h("span", null, "@" + p.nickname), h("span", null, "на сайте с " + sinceDate(p.created_at)),
                h("span", null, p.listings + " " + plural(p.listings, "объявление", "объявления", "объявлений")),
                p.reports ? h("b", null, "открытых жалоб: " + p.reports) : null),
              self ? h("p", { class: "adm-text muted" }, "Это вы.") : h("div", { class: "adm-acts" },
                h("button", { type: "button", class: "btn btn-ghost btn-sm", onclick: () => adminConfirm({ reason: false, danger: p.is_admin,
                  title: p.is_admin ? "Снять права администратора?" : "Сделать администратором?", name: sellerTitle(p) + " (@" + p.nickname + ")",
                  text: p.is_admin ? "Человек больше не сможет удалять чужие объявления и отвечать в поддержке. Его аккаунт останется."
                    : "Человек сможет удалять любые объявления, отзывы и аккаунты, разбирать жалобы и отвечать в поддержке.",
                  label: p.is_admin ? "Снять права" : "Назначить", done: p.is_admin ? "Права администратора сняты" : "Администратор назначен",
                  run: () => adminRpc("admin_set_admin", { p_user: p.id, p_on: !p.is_admin }), after: () => load(text) }) },
                  icon("shield"), p.is_admin ? "Снять права" : "Сделать администратором"),
                p.is_admin ? null : h("button", { type: "button", class: "btn btn-ghost btn-sm danger-text", onclick: () => adminConfirm({
                  title: "Удалить аккаунт?", name: sellerTitle(p) + " (@" + p.nickname + ")",
                  text: "Аккаунт, все его объявления, фото, отзывы и заказы будут удалены навсегда. Это нельзя отменить.",
                  label: "Удалить", done: "Аккаунт удалён", after: () => { load(text); loadStats(); },
                  run: async (note) => dropFiles(await adminRpc("admin_delete_user", { p_user: p.id, p_reason: note })) }) },
                  icon("trash"), "Удалить аккаунт"))));
        }));
        reveal(list);
      };
      const q = searchBox("Ник, имя или название компании", "Поиск людей", load);
      await load(q.value.trim());
      return;
    }

    /* --- Отзывы --- */
    if (tab === "reviews") {
      let seq = 0;
      const load = async (text) => {
        const my = ++seq;
        let rows;
        try { rows = await adminRpc("admin_reviews", { p_q: text || "" }); }
        catch (e) { if (alive() && my === seq) list.replaceChildren(errorState(e.message, () => load(text))); return; }
        if (!alive() || my !== seq) return;
        if (!rows.length) { empty(text ? "Таких отзывов нет" : "Отзывов пока нет", ""); return; }
        list.replaceChildren(...rows.map((r) => {
          const n = Math.max(0, Math.min(5, Number(r.rating) || 0));
          return h("article", { class: "panel adm-row plain reveal", "data-review": r.id },
            h("div", { class: "adm-body" },
              h("div", { class: "adm-head" },
                h("span", { class: "adm-stars", role: "img", "aria-label": "Оценка " + n + " из 5" }, "★".repeat(n) + "☆".repeat(5 - n)),
                h("span", { class: "review-role" }, ROLE_LABEL[r.role] || "")),
              h("div", { class: "adm-meta" }, h("span", null, relDate(r.created_at)),
                r.author ? h("a", { href: "#/u/" + r.author }, "от @" + r.author) : h("span", null, r.guest_name ? "от гостя «" + r.guest_name + "»" : "автор удалён"),
                r.target ? h("a", { href: "#/u/" + r.target }, "о " + (r.target_name || "@" + r.target)) : null),
              r.text ? h("p", { class: "adm-text" }, r.text) : h("p", { class: "adm-text muted" }, "Без текста, только оценка."),
              h("div", { class: "adm-acts" },
                h("button", { type: "button", class: "btn btn-ghost btn-sm danger-text", onclick: () => adminDeleteReview(r.id, () => { load(text); loadStats(); }) },
                  icon("trash"), "Удалить отзыв"))));
        }));
        reveal(list);
      };
      const q = searchBox("Текст отзыва или ник", "Поиск по отзывам", load);
      await load(q.value.trim());
      return;
    }

    /* --- Журнал --- */
    content.append(h("p", { class: "muted small note adm-lead" }, icon("info"), "Последние сто действий администрации: кто, что и почему удалил."), list);
    let rows;
    try { rows = await adminRpc("admin_log_list"); }
    catch (e) { if (alive()) list.replaceChildren(errorState(e.message, () => router())); return; }
    if (!alive()) return;
    if (!rows.length) { empty("Журнал пуст", "Здесь появятся удаления объявлений, отзывов и аккаунтов."); return; }
    list.replaceChildren(...rows.map((g) => h("article", { class: "panel adm-row plain reveal", "data-log": g.id },
      h("div", { class: "adm-body" },
        h("b", { class: "adm-title" }, ADMIN_ACTION[g.action] || g.action),
        h("div", { class: "adm-meta" }, h("span", null, fullDate(g.created_at)), h("span", null, g.admin ? "@" + g.admin : "администратор удалён")),
        h("p", { class: "adm-text" }, g.target),
        g.note ? h("p", { class: "adm-text muted" }, "Причина: " + g.note) : null))));
    reveal(list);
  }

  /* ----- Каталог категорий (на телефоне — вкладка «Каталог») ----- */
  function pageCategories() {
    document.title = "Каталог товаров — " + C.SITE_NAME;
    const quick = [["#/catalog", "grid", "Все товары"], ["#/catalog?sale=1", "percent", "Со скидкой"],
      ["#/catalog?avail=order", "clock", "Сделано на заказ"], ["#/catalog?seller=business", "shop", "Магазины"]];
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Каталог")),
      h("div", { class: "page-head" }, h("h1", null, "Каталог")),
      h("div", { class: "quick-row" }, quick.map(([href, ic, t]) => h("a", { class: "quick", href }, h("span", { class: "quick-ic" }, icon(ic)), t))),
      h("div", { class: "cat-grid" }, C.CATEGORIES.filter((c) => !c.hidden).map((c) => h("section", { class: "cat-card reveal", style: "--c:" + c.color },
        h("a", { class: "cat-card-head", href: "#/catalog?cat=" + c.id },
          h("span", { class: "cat-card-art" }, catIcon(c)),
          h("span", { class: "cat-card-name" }, h("b", null, c.name), h("small", null, "Все товары раздела")),
          icon("right", "cat-card-go")),
        (c.subs || []).length ? h("div", { class: "cat-card-subs" }, c.subs.map(([v, l]) => h("a", { href: "#/catalog?cat=" + c.id + "&sub=" + v }, l))) : null))));
    reveal(view);
  }

  /* ----- Правила ----- */
  function pageRules() {
    document.title = "Правила и безопасность — " + C.SITE_NAME;
    const block = (ic, t, items) => h("section", { class: "panel rules-block reveal" },
      h("h2", null, icon(ic), t), h("ul", null, items.map((x) => h("li", null, x))));
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Правила")),
      h("div", { class: "page-head" }, h("h1", null, "Правила и безопасность")),
      h("div", { class: "rules" },
        block("shield", "Как не попасться мошенникам", [
          "Не переводите предоплату незнакомым продавцам.",
          "Никому не сообщайте коды из SMS, данные карты и пароли.",
          "Встречайтесь в людных местах и проверяйте товар до оплаты.",
          "Слишком низкая цена — частый признак обмана."
        ]),
        block("alert", "Что запрещено размещать", [
          "Оружие, наркотики, лекарства по рецепту, алкоголь и табак.",
          "Поддельные документы, краденые вещи и личные данные других людей.",
          "Оскорбления, спам, рекламу сторонних сайтов и одинаковые объявления.",
          "Товары и услуги, запрещённые законом."
        ]),
        block("info", "Как работают объявления", [
          DB20 ? "Смотреть объявления и покупать можно без регистрации. Чтобы продавать, войдите и подайте заявку — продавцов проверяет администрация."
            : "Смотреть объявления можно без регистрации, а подавать — после входа в аккаунт.",
          "Объявление появляется сразу после публикации.",
          "Изменить или удалить своё объявление можно в личном кабинете.",
          C.ADMIN_CONTACT ? "Если забыли пароль, напишите администратору: " + C.ADMIN_CONTACT
            : "Если забыли пароль, обратитесь к администратору сайта.",
          "Нарушающие правила объявления удаляет модератор.",
          DB19 ? h("span", null, "Вопросы, споры и жалобы на продавца — в ", h("a", { class: "text-link", href: "#/support" }, "чат поддержки"), ".") : null
        ].filter(Boolean))));
    reveal(view);
  }

  /* ---------- Просмотр фото на весь экран ---------- */
  const lightbox = $("#lightbox");
  function openLightbox(photos, start) {
    const track = h("div", { class: "lb-track" }, photos.map((p) => h("div", { class: "lb-slide" }, h("img", { src: photoUrl(p), alt: "" }))));
    const cnt = h("div", { class: "lb-counter" }, (start + 1) + " / " + photos.length);
    track.addEventListener("scroll", () => {
      cnt.textContent = (Math.round(track.scrollLeft / Math.max(1, track.clientWidth)) + 1) + " / " + photos.length;
    }, { passive: true });
    lightbox.replaceChildren(track, cnt,
      h("button", { type: "button", class: "lb-close", "aria-label": "Закрыть", onclick: () => closeLightbox() }, icon("close")));
    lightbox.classList.add("open");
    document.body.classList.add("no-scroll");
    requestAnimationFrame(() => { track.scrollLeft = start * track.clientWidth; });
  }
  function closeLightbox(instant) {
    if (!lightbox.classList.contains("open")) return;
    lightbox.classList.remove("open");
    document.body.classList.remove("no-scroll");
    if (instant) lightbox.replaceChildren(); else setTimeout(() => { if (!lightbox.classList.contains("open")) lightbox.replaceChildren(); }, 250);
  }

  /* ---------- Окно жалобы ---------- */
  const modal = $("#modal");
  function openModal(content) {
    modal.replaceChildren(h("div", { class: "modal-bg", onclick: closeModal }), content);
    modal.classList.add("open");
    document.body.classList.add("no-scroll");
  }
  function closeModal() {
    if (!modal.classList.contains("open")) return;
    modal.classList.remove("open");
    document.body.classList.remove("no-scroll");
    setTimeout(() => { if (!modal.classList.contains("open")) modal.replaceChildren(); }, 250);
  }
  function openReport(id) {
    const reasons = ["Мошенничество", "Спам или реклама", "Запрещённый товар", "Неверная категория", "Товар уже продан", "Другое"];
    const note = h("textarea", { rows: 3, maxlength: 250, placeholder: "Комментарий (необязательно)", "aria-label": "Комментарий" });
    const btn = h("button", { type: "submit", class: "btn btn-primary btn-block" }, "Отправить жалобу");
    const form = h("form", { class: "modal" },
      h("div", { class: "modal-head" }, h("h3", null, "Пожаловаться"),
        h("button", { type: "button", class: "icon-btn", "aria-label": "Закрыть", onclick: closeModal }, icon("close"))),
      h("div", { class: "radio-list" }, reasons.map((r) => h("label", { class: "radio" },
        h("input", { type: "radio", name: "reason", value: r }), h("span", null, r)))),
      note, btn);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const picked = form.querySelector("input[name=reason]:checked");
      if (!picked) { toast("Выберите причину", "error"); return; }
      let reason = picked.value;
      if (note.value.trim()) reason += ": " + note.value.trim();
      btn.disabled = true; btn.textContent = "Отправляем…";
      const { error } = await db.from("reports").insert({ listing_id: id, reason: reason.slice(0, 300) });
      if (error) { btn.disabled = false; btn.textContent = "Отправить жалобу"; toast("Не удалось отправить: " + error.message, "error"); return; }
      closeModal();
      toast("Спасибо! Жалоба отправлена модератору", "success");
    });
    openModal(form);
  }

  /* ---------- Каталог-панель слева, шторки, тема ---------- */
  const overlay = $("#overlay"), drawer = $("#catDrawer"), catBtn = $("#catBtn");
  const dMain = $("#drawerMain"), dSub = $("#drawerSub");
  function openSheet(panel) { panel.classList.add("open"); overlay.classList.add("show"); document.body.classList.add("no-scroll"); }
  function setLevel(two) {
    drawer.classList.toggle("lvl2", two);
    dMain.inert = two;
    dSub.inert = !two;
  }
  function staggerRows(pane, delay) {
    if (!canAnimate()) return;
    playIn($$(".dr-link, .dr-back, .dr-sub-title, .dr-label", pane), { opacity: [0, 1], transform: ["translateX(-16px)", "none"] },
      { duration: 0.5, ease: EASE, delay: window.Motion.stagger(0.026, { startDelay: delay }) });
  }
  function openCatalog(catId) {
    const wasOpen = drawer.classList.contains("open");
    buildCatalog();
    if (catId && CAT.get(catId)) showSub(catId); else { setLevel(false); if (!wasOpen) staggerRows(dMain, 0.14); }
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    drawer.inert = false;
    overlay.classList.add("show");
    document.body.classList.add("no-scroll");
    catBtn.setAttribute("aria-expanded", "true");
    setTimeout(() => { const f = $(".drawer-head .icon-btn", drawer); if (f) f.focus({ preventScroll: true }); }, 60);
  }
  function closeDrawer() {
    if (!drawer.classList.contains("open")) return;
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    drawer.inert = true;
    catBtn.setAttribute("aria-expanded", "false");
  }
  function closeLayers() {
    closeDrawer();
    $$(".filters-panel.open").forEach((p) => p.classList.remove("open"));
    overlay.classList.remove("show");
    if (!lightbox.classList.contains("open") && !modal.classList.contains("open")) document.body.classList.remove("no-scroll");
  }
  // Текущая категория из адреса — её подсвечиваем в каталоге
  function currentCat() {
    const raw = location.hash.replace(/^#/, "");
    const qi = raw.indexOf("?");
    return (raw.slice(0, qi < 0 ? raw.length : qi) === "/catalog" && qi >= 0) ? new URLSearchParams(raw.slice(qi + 1)).get("cat") || "" : "";
  }
  function buildCatalog() {
    const cats = C.CATEGORIES.filter((c) => !c.hidden);
    const cur = currentCat();
    dMain.replaceChildren(
      h("nav", { class: "dr-group", "aria-label": "Подборки" },
        [["#/catalog", "grid", "Все товары", ""], ["#/catalog?sale=1", "percent", "Со скидкой", "hot"],
          ["#/catalog?avail=order", "clock", "Сделано на заказ", ""], ["#/catalog?seller=business", "shop", "Магазины и мастерские", ""]]
          .map(([href, ic, t, cls]) => h("a", { class: "dr-link " + cls, href }, icon(ic), h("span", null, t)))),
      h("div", { class: "dr-label" }, "Категории"),
      h("nav", { class: "dr-group", "aria-label": "Категории" }, cats.map((c) =>
        h("button", { type: "button", class: "dr-link dr-cat" + (c.id === cur ? " on" : ""), "data-cat": c.id, onclick: () => showSub(c.id) },
          catIcon(c), h("span", null, c.name), icon("right", "dr-chev")))));
  }
  function showSub(id) {
    const c = CAT.get(id);
    if (!c) return;
    const base = "#/catalog?cat=" + c.id;
    dSub.replaceChildren(
      h("button", { type: "button", class: "dr-back", onclick: () => { setLevel(false); const b = $('[data-cat="' + c.id + '"]', dMain); if (b) b.focus({ preventScroll: true }); } },
        icon("left"), "Все категории"),
      h("div", { class: "dr-sub-title" }, catIcon(c), h("span", null, c.name)),
      h("nav", { class: "dr-group" },
        h("a", { class: "dr-link strong", href: base }, h("span", null, "Все товары раздела"), icon("arrow", "dr-chev")),
        (c.subs || []).map(([v, l]) => h("a", { class: "dr-link", href: base + "&sub=" + v }, h("span", null, l), icon("right", "dr-chev")))),
      h("div", { class: "dr-label" }, "Подборки раздела"),
      h("nav", { class: "dr-group" },
        h("a", { class: "dr-link hot", href: base + "&sale=1" }, h("span", null, "Со скидкой"), icon("right", "dr-chev")),
        h("a", { class: "dr-link", href: base + "&avail=order" }, h("span", null, "Сделано на заказ"), icon("right", "dr-chev")),
        h("a", { class: "dr-link", href: base + "&sort=popular" }, h("span", null, "Популярное"), icon("right", "dr-chev"))));
    setLevel(true);
    dSub.scrollTop = 0;
    staggerRows(dSub, 0.1);
    setTimeout(() => { const b = $(".dr-back", dSub); if (b) b.focus({ preventScroll: true }); }, 30);
  }
  drawer.inert = true;
  overlay.addEventListener("click", closeLayers);
  $("#drawerClose").addEventListener("click", closeLayers);
  catBtn.addEventListener("click", () => { if (drawer.classList.contains("open")) closeLayers(); else openCatalog(currentCat()); });
  $("#bnCatalog").addEventListener("click", () => { if (drawer.classList.contains("open")) closeLayers(); else openCatalog(currentCat()); });
  // Переход по ссылке внутри каталога: закрываем панель, даже если адрес не изменился
  drawer.addEventListener("click", (e) => { const a = e.target.closest("a[href]"); if (a && a.getAttribute("href") === location.hash) closeLayers(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeLightbox(); closeModal(); closeLayers();
  });

  const themeBtn = $("#themeBtn");
  function storedTheme() { try { const t = localStorage.getItem("theme"); return t === "dark" || t === "light" ? t : ""; } catch (e) { return ""; } }
  function systemTheme() { return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; }
  function currentTheme() { return document.documentElement.dataset.theme || storedTheme() || systemTheme(); }
  function paintTheme() {
    const dark = currentTheme() === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    themeBtn.replaceChildren(icon(dark ? "sun" : "moon"), h("small", null, dark ? "Светлая" : "Тёмная"));
    themeBtn.setAttribute("aria-label", dark ? "Включить светлую тему" : "Включить тёмную тему");
    $$('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", dark ? "#07090e" : "#f3f5fa"));
  }
  if (window.matchMedia) {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onSys = () => { if (!storedTheme()) { document.documentElement.dataset.theme = systemTheme(); paintTheme(); } };
    if (mq.addEventListener) mq.addEventListener("change", onSys); else if (mq.addListener) mq.addListener(onSys);
  }
  // Смена темы. Все переходы на этот момент отключаются: иначе сотни элементов перекрашиваются
  // одновременно с анимацией, и страница «лагает». Эффект круга — только на компьютере с мышью,
  // на телефонах тема меняется мгновенно.
  const fancyTheme = () => !!document.startViewTransition && !calm.matches && store.get("themeFast", false) !== true &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches && (navigator.hardwareConcurrency || 4) >= 4 &&
    !(navigator.connection && navigator.connection.saveData);
  themeBtn.addEventListener("click", () => {
    const t = currentTheme() === "dark" ? "light" : "dark";
    const root = document.documentElement;
    const apply = () => {
      root.classList.add("theme-switching");
      root.dataset.theme = t;
      try { localStorage.setItem("theme", t); } catch (e) {}
      paintTheme();
    };
    // Если тему переключили ещё раз, пока шла прошлая смена, порядок наводит только последняя.
    // Классы снимаются строго после конца перехода.
    const turn = ++themeTurn;
    const done = () => requestAnimationFrame(() => requestAnimationFrame(() => {
      if (turn !== themeTurn) return;
      root.classList.remove("theme-switching", "theme-vt");
      themeBusy = false;
    }));
    // Второе нажатие во время эффекта круга меняет тему сразу, без нового перехода
    if (themeBusy || !fancyTheme()) {
      apply();
      (themeVt ? themeVt.finished.catch(() => {}) : Promise.resolve()).then(done);
      return;
    }
    themeBusy = true;
    const r = themeBtn.getBoundingClientRect();
    const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + r.height / 2);
    const end = Math.ceil(Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)));
    root.classList.add("theme-vt");
    let vt;
    const t0 = performance.now();
    try { vt = document.startViewTransition(apply); } catch (e) { apply(); done(); return; }
    themeVt = vt;
    vt.ready.then(() => {
      // Если устройство готовило эффект слишком долго, дальше тема меняется мгновенно
      if (performance.now() - t0 > 180) store.set("themeFast", true);
      root.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + end + "px at " + x + "px " + y + "px)"] },
        { duration: 520, easing: "cubic-bezier(0.3, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(() => {});
    vt.finished.catch(() => {}).then(() => { if (themeVt === vt) themeVt = null; done(); });
  });

  $("#searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("#searchInput").value.trim();
    const raw = location.hash.replace(/^#/, "");
    const qi = raw.indexOf("?");
    const onCatalog = (qi < 0 ? raw : raw.slice(0, qi)) === "/catalog";
    const f = onCatalog ? readFilters(new URLSearchParams(qi < 0 ? "" : raw.slice(qi + 1))) : readFilters(new URLSearchParams());
    f.q = q;
    location.hash = filtersHash(f);
    $("#searchInput").blur();
  });

  $("#searchFilter").addEventListener("click", () => {
    const q = $("#searchInput").value.trim();
    const raw = location.hash.replace(/^#/, "");
    const qi = raw.indexOf("?");
    const onCatalog = (qi < 0 ? raw : raw.slice(0, qi)) === "/catalog";
    const f = readFilters(new URLSearchParams(onCatalog && qi >= 0 ? raw.slice(qi + 1) : ""));
    f.q = q;
    const target = filtersHash(f);
    const panel = location.hash === target ? $(".filters-panel", view) : null;
    if (panel) {
      // Уже в этом каталоге: просто открываем фильтры
      if (window.matchMedia && matchMedia("(max-width: 899px)").matches) openSheet(panel);
      else { const first = $("select, input", panel); if (first) first.focus(); }
      return;
    }
    wantFilters = true;
    if (location.hash === target) router(); else location.hash = target;
  });

  const toTop = $("#toTop"), topbar = $("#topbar");
  window.addEventListener("scroll", () => {
    toTop.classList.toggle("show", window.scrollY > 700);
    topbar.classList.toggle("scrolled", window.scrollY > 4);
  }, { passive: true });
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Маршрутизация ---------- */
  let renderId = 0, idSeq = 0, firstPaint = true;
  const ROUTES = [
    [/^\/?$/, "home", pageHome],
    [/^\/catalog$/, "catalog", pageCatalog],
    [/^\/item\/(\d+)$/, "item", pageItem],
    [/^\/new$/, "new", pageNew],
    [/^\/favorites$/, "favorites", pageFavorites],
    [/^\/rules$/, "rules", pageRules],
    [/^\/login$/, "login", pageLogin],
    [/^\/account$/, "account", pageAccount],
    [/^\/edit\/(\d+)$/, "edit", pageEdit],
    [/^\/privacy$/, "privacy", pagePrivacy],
    [/^\/welcome$/, "welcome", pageWelcome],
    [/^\/u\/([A-Za-z0-9_.]{3,24})$/, "user", pageUser],
    [/^\/cart$/, "cart", pageCart],
    [/^\/checkout\/([A-Za-z0-9-]{3,40})$/, "checkout", pageCheckout],
    [/^\/categories$/, "categories", pageCategories],
    [/^\/support$/, "support", pageSupport],
    [/^\/admin$/, "admin", pageAdmin]
  ];
  const NAV_ALIAS = { login: "account", edit: "account", welcome: "account", categories: "catalog", checkout: "cart", admin: "account" };
  const NEEDS_PROFILE = ["new", "edit", "account"];

  // «Назад» возвращает страницу такой, какой её оставили: с прокруткой и подгруженными товарами
  const KEEP = ["home", "catalog", "item", "user", "categories", "rules", "privacy"];
  const pageCache = new Map();
  let curEntry = null;
  let histSeq = 0;
  try { histSeq = Number(sessionStorage.getItem("histSeq")) || 0; } catch (e) {}
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  function savePage() {
    if (!curEntry || !curEntry.done || !KEEP.includes(curEntry.route)) return;
    pageCache.delete(curEntry.idx);
    pageCache.set(curEntry.idx, { id: curEntry.id, route: curEntry.route, nodes: Array.from(view.childNodes), y: window.scrollY, title: document.title });
    while (pageCache.size > 8) pageCache.delete(pageCache.keys().next().value);
  }

  // ev — событие hashchange (переход по ссылке, «Назад», «Вперёд»); прямой вызов router() всегда рисует страницу заново
  async function router(ev) {
    const traversal = !!(ev && ev.type === "hashchange");
    const raw = location.hash.replace(/^#/, "");
    const qi = raw.indexOf("?");
    const path = qi < 0 ? raw : raw.slice(0, qi);
    const params = new URLSearchParams(qi < 0 ? "" : raw.slice(qi + 1));

    // Если поверх страницы что-то открыто (каталог, фильтры, окно), оно закрывается своей анимацией, а страница меняется сразу
    const hadLayer = drawer.classList.contains("open") || !!$(".filters-panel.open") || modal.classList.contains("open") || lightbox.classList.contains("open");
    closeLayers(); closeModal(); closeLightbox(true);
    let route = null, match = null;
    for (const r of ROUTES) { match = path.match(r[0]); if (match) { route = r; break; } }
    // Без профиля (тип аккаунта, ник) нельзя подавать объявления и открывать кабинет
    if (route && NEEDS_PROFILE.includes(route[1]) && user() && !profileReady()) {
      const nx = route[1] === "edit" ? "edit/" + match[1] : route[1];
      location.replace("#/welcome?next=" + encodeURIComponent(nx));
      return;
    }
    const navKey = route ? (NAV_ALIAS[route[1]] || route[1]) : "";
    $$("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === navKey));
    $$("#hdLinks a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === location.hash));
    document.body.dataset.route = route ? route[1] : "404";
    if (!route || route[1] !== "catalog") $("#searchInput").value = "";

    // Сохраняем страницу, с которой уходим, и пробуем вернуть сохранённую
    savePage();
    const st = history.state;
    const idx = st && typeof st.yIdx === "number" ? st.yIdx : null;
    const cached = traversal && idx !== null && route ? pageCache.get(idx) : null;
    if (cached && cached.route === route[1]) {
      pageCache.delete(idx);
      renderId = cached.id;
      curEntry = { idx, id: cached.id, route: cached.route, done: true };
      document.title = cached.title;
      if (route[1] === "catalog") $("#searchInput").value = params.get("q") || "";
      const rid = cached.id;
      await swapPage(() => {
        if (renderId !== rid) return;
        view.replaceChildren(...cached.nodes);
        window.scrollTo(0, cached.y);
      }, hadLayer);
      if (renderId === rid) requestAnimationFrame(() => { if (renderId === rid) window.scrollTo(0, cached.y); });
      return;
    }
    const entryIdx = idx !== null ? idx : ++histSeq;
    if (idx === null) {
      try { history.replaceState({ yIdx: entryIdx }, ""); sessionStorage.setItem("histSeq", String(histSeq)); } catch (e) {}
    }
    const id = ++idSeq;
    renderId = id;
    const alive = () => id === renderId;
    curEntry = { idx: entryIdx, id, route: route ? route[1] : "404", done: false };

    let work = null;
    const first = firstPaint;
    firstPaint = false;
    await swapPage(() => {
      if (!alive()) return;
      view.replaceChildren();
      window.scrollTo(0, 0);
      if (!route) {
        document.title = "Страница не найдена — " + C.SITE_NAME;
        view.append(stateBox("🧭", "Страница не найдена", "Возможно, ссылка устарела.",
          h("a", { class: "btn btn-primary", href: "#/" }, "На главную")));
        reveal(view);
        return;
      }
      // Страница может рисоваться сразу (без ожидания) или вернуть обещание
      try { work = Promise.resolve(route[2](alive, match, params)); } catch (e) { work = Promise.reject(e); }
      work.catch(() => {});
    }, hadLayer || first);
    if (!route) {
      if (curEntry && curEntry.id === id) curEntry.done = true;
      return;
    }
    try {
      await work;
    } catch (err) {
      console.error(err);
      if (alive()) view.replaceChildren(errorState(String(err && err.message || err), () => router()));
    }
    if (curEntry && curEntry.id === id) curEntry.done = true;
  }

  /* ---------- Запуск ---------- */
  async function init() {
    $$("[data-icon]").forEach((el) => {
      if (el.tagName === "SPAN") el.classList.add("ic");
      el.innerHTML = svg(el.dataset.icon);
    });
    $$("[data-site-name]").forEach((el) => { el.textContent = C.SITE_NAME; });
    $$("[data-site-letter]").forEach((el) => { el.textContent = C.SITE_NAME.charAt(0).toUpperCase(); });
    $("#year").textContent = String(new Date().getFullYear());
    const skip = $(".skip");
    if (skip) skip.addEventListener("click", () => view.focus());
    $$("[data-site-slogan]").forEach((el) => { el.textContent = C.SLOGAN || ""; });
    // Подборки под шапкой
    $("#hdLinks").replaceChildren(
      h("a", { class: "hl hot", href: "#/catalog?sale=1" }, "Со скидкой"),
      h("a", { class: "hl", href: "#/catalog?avail=order" }, "На заказ"),
      h("a", { class: "hl", href: "#/catalog?sort=popular" }, "Популярное"),
      h("a", { class: "hl", href: "#/catalog" }, "Новинки"),
      h("a", { class: "hl", href: "#/catalog?seller=business" }, "Магазины"),
      h("span", { class: "hl-sep", "aria-hidden": "true" }),
      ...C.CATEGORIES.filter((c) => !c.hidden).map((c) => h("a", { class: "hl", href: "#/catalog?cat=" + c.id }, c.name)));
    $("#footerCats").replaceChildren(...C.CATEGORIES.filter((c) => !c.hidden).map((c) => h("li", null, h("a", { href: "#/catalog?cat=" + c.id }, c.name))));
    paintTheme();
    updateFavBadges();
    updateCartBadges();
    // Проверяем в фоне, применено ли обновление базы (функция db_version). Если состояние изменилось,
    // страница перечитывается один раз. Сбой сети состоянием не считается.
    db.rpc("db_version").then(({ data, error }) => {
      const missing = !!error && (error.code === "PGRST202" || /db_version/.test(error.message || ""));
      if (error && !missing) return;
      const v = missing ? 0 : Number(data) || 0;
      if ((v >= 13) !== DB13 || (v >= 16) !== DB16 || (v >= 17) !== DB17 || (v >= 18) !== DB18 || (v >= 19) !== DB19 || (v >= 20) !== DB20) {
        store.set("db13", v >= 13);
        store.set("db16", v >= 16);
        store.set("db17", v >= 17);
        store.set("db18", v >= 18);
        store.set("db19", v >= 19);
        store.set("db20", v >= 20);
        let once = false;
        try { once = sessionStorage.getItem("db13flip") === "1"; sessionStorage.setItem("db13flip", "1"); } catch (e) { once = true; }
        if (!once) location.reload();
      }
    }, () => {});

    // Есть ли у этого адреса серверная часть. Сбой сети ответом не считается: остаётся прежнее значение.
    fetch("api/health", { headers: { Accept: "application/json" } })
      .then((r) => (r.ok || r.status === 404 ? r.json().catch(() => ({})) : null))
      .then((j) => {
        if (!j) return;
        const ok = j.ok === true && j.service === "yarmarka";
        if (ok !== API) { API = ok; store.set("api", ok); }
      }, () => {});

    // Вход: сессия хранится в браузере, восстанавливаем её
    const authInUrl = /(^#|[#&])(access_token|error_description|error)=/.test(location.hash) ||
      /[?&](code|error|error_description)=/.test(location.search);
    try { const { data } = await db.auth.getSession(); session = data.session; } catch (e) { session = null; }
    if (user()) { try { await loadMyProfile(); } catch (e) {} }
    else loadSupportUnread();
    paintAuth();
    if (DB19) {
      $$("[data-db19]").forEach((el) => { el.hidden = false; });
      // Пока вкладка на виду, изредка проверяем: ответила ли поддержка, пришли ли заказы, есть ли работа у администратора
      setInterval(() => {
        if (document.hidden) return;
        if (user() || supportKey()) loadSupportUnread();
        if (user()) loadNewOrders();
        if (isAdmin) loadAdminTodo();
        if (DB20 && user() && seller.status === "pending") loadSeller(true);
      }, 120000);
    }
    db.auth.onAuthStateChange((event, s) => {
      const had = !!user();
      const prevId = had ? user().id : null;
      session = s;
      if (!user()) myProfile = null;
      else if (user().id !== prevId) setTimeout(() => { loadMyProfile(); }, 0);
      paintAuth();
      if (had && !user()) {
        const p = location.hash.replace(/^#/, "").split("?")[0];
        if (/^\/(account|admin|edit\/)/.test(p)) location.hash = "#/";
      }
    });
    if (authInUrl) {
      const errText = new URLSearchParams(location.hash.slice(1)).get("error_description") ||
        new URLSearchParams(location.search).get("error_description");
      let next = "account";
      try { next = safeNext(sessionStorage.getItem("authNext")); sessionStorage.removeItem("authNext"); } catch (e) {}
      history.replaceState(null, "", location.pathname + (!user() ? "#/login" : profileReady() ? "#/" + next : "#/welcome?next=" + encodeURIComponent(next)));
      if (errText) toast("Не удалось войти: " + errText, "error");
      else if (user()) toast("Вы вошли в аккаунт", "success");
    }

    window.addEventListener("hashchange", router);
    router();
  }
  init();
})();
