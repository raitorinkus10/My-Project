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
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>'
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
  const db = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY);
  const CAT = new Map(C.CATEGORIES.map((c) => [c.id, c]));
  const OTHER = { id: "other", name: "Другое", icon: "📦", color: "#64748b" };
  const PHOTO_BASE = C.SUPABASE_URL.replace(/\/$/, "") + "/storage/v1/object/public/photos/";
  const LIST_FIELDS = "id,created_at,title,price,currency,category,city,photos,condition,views";
  const CUR = { MDL: "лей", EUR: "€", USD: "$" };
  const COOLDOWN_MS = 60 * 1000;

  /* ---------- Аккаунт ---------- */
  let session = null;
  const user = () => (session && session.user) || null;
  function userIdent(u) { return (u && (u.email || (u.phone ? "+" + String(u.phone).replace(/^\+/, "") : ""))) || "Пользователь"; }
  function userName(u) {
    const m = (u && u.user_metadata) || {};
    return m.name || m.full_name || m.user_name || (u && u.email ? u.email.split("@")[0] : userIdent(u));
  }
  function paintAuth() {
    const u = user();
    $$("[data-auth-label]").forEach((el) => { el.textContent = u ? "Кабинет" : "Войти"; });
    const lo = $("#logoutBtn"); if (lo) lo.hidden = !u;
    const du = $("#drawerUser");
    if (du) { du.hidden = !u; du.textContent = u ? userIdent(u) : ""; }
  }
  async function logout() {
    try { await db.auth.signOut(); } catch (e) {}
    session = null;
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
  function fullDate(iso) {
    return new Date(iso).toLocaleString("ru-RU", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }
  function photoUrl(path) { return PHOTO_BASE + String(path).split("/").map(encodeURIComponent).join("/"); }
  function catOf(id) { return CAT.get(id) || OTHER; }
  function clean(s, max) { return String(s || "").replace(/[%,()*\\:"'.]/g, " ").replace(/\s+/g, " ").trim().slice(0, max || 60); }
  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  /* ---------- Уведомления ---------- */
  function toast(msg, type) {
    const el = h("div", { class: "toast " + (type || "") },
      icon(type === "error" ? "alert" : "check"), h("span", null, msg));
    $("#toasts").append(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => { el.classList.remove("show"); setTimeout(() => el.remove(), 300); }, 2800);
  }

  /* ---------- Плавное появление при прокрутке ---------- */
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }), { rootMargin: "0px 0px -30px 0px" })
    : null;
  function reveal(root) {
    $$(".reveal:not(.in)", root).forEach((el, i) => {
      el.style.setProperty("--d", (i % 8) * 45 + "ms");
      if (io) io.observe(el); else el.classList.add("in");
    });
  }

  /* ---------- Избранное ---------- */
  let favs = new Set(store.get("favs", []).map(Number));
  function saveFavs() { store.set("favs", Array.from(favs)); updateFavBadges(); }
  function toggleFav(id) { if (favs.has(id)) favs.delete(id); else favs.add(id); saveFavs(); return favs.has(id); }
  function updateFavBadges() {
    $$("[data-fav-count]").forEach((b) => { b.textContent = favs.size ? String(favs.size) : ""; b.hidden = !favs.size; });
  }
  function favButton(id, labelled) {
    const b = h("button", { type: "button", class: labelled ? "btn btn-ghost fav-wide" : "fav-btn" });
    const paint = () => {
      const on = favs.has(id);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("aria-label", on ? "Убрать из избранного" : "В избранное");
      b.replaceChildren(icon(on ? "heartFill" : "heart"), labelled ? (on ? "В избранном" : "В избранное") : null);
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

  /* ---------- Общие блоки ---------- */
  function card(it) {
    const c = catOf(it.category);
    const photos = it.photos || [];
    const media = h("div", { class: "card-media", style: "--c:" + c.color });
    if (photos.length) {
      const img = h("img", { src: photoUrl(photos[0]), alt: "", loading: "lazy", decoding: "async" });
      img.addEventListener("error", () => img.replaceWith(h("div", { class: "media-ph" }, c.icon)));
      media.append(img);
      if (photos.length > 1) media.append(h("span", { class: "media-count" }, icon("camera"), String(photos.length)));
    } else {
      media.append(h("div", { class: "media-ph" }, c.icon));
    }
    if (it.condition === "new") media.append(h("span", { class: "tag tag-new" }, "Новое"));
    media.append(favButton(it.id));
    return h("a", { class: "card reveal", href: "#/item/" + it.id },
      media,
      h("div", { class: "card-body" },
        h("div", { class: "card-price" + (it.price === null ? " soft" : "") }, fmtPrice(it)),
        h("div", { class: "card-title" }, it.title),
        h("div", { class: "card-meta" },
          it.city ? h("span", null, icon("pin"), it.city) : null,
          h("span", null, relDate(it.created_at)))));
  }
  function skeletons(n) {
    return Array.from({ length: n }, () => h("div", { class: "card skeleton" },
      h("div", { class: "card-media sk" }),
      h("div", { class: "card-body" }, h("div", { class: "sk sk-line w40" }), h("div", { class: "sk sk-line" }), h("div", { class: "sk sk-line w60" }))));
  }
  function stateBox(emoji, title, text, action) {
    return h("div", { class: "state reveal" },
      h("div", { class: "state-ico" }, emoji), h("h2", null, title), text ? h("p", null, text) : null, action || null);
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
  const SORTS = [["new", "Сначала новые"], ["cheap", "Сначала дешёвые"], ["expensive", "Сначала дорогие"], ["popular", "Популярные"]];
  function readFilters(p) {
    return {
      q: p.get("q") || "", cat: p.get("cat") || "", city: p.get("city") || "",
      cond: p.get("cond") || "", cur: p.get("cur") || "",
      min: p.get("min") || "", max: p.get("max") || "",
      photo: p.get("photo") === "1", sort: p.get("sort") || "new"
    };
  }
  function filtersHash(f) {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(f)) {
      if (k === "photo") { if (v) p.set("photo", "1"); }
      else if (v && !(k === "sort" && v === "new")) p.set(k, v);
    }
    const s = p.toString();
    return "#/catalog" + (s ? "?" + s : "");
  }
  function buildQuery(f) {
    let q = db.from("listings").select(LIST_FIELDS, { count: "exact" });
    if (f.cat) q = q.eq("category", f.cat);
    const text = clean(f.q);
    if (text) q = q.or("title.ilike.%" + text + "%,description.ilike.%" + text + "%");
    const city = clean(f.city, 40);
    if (city) q = q.ilike("city", "%" + city + "%");
    if (f.cond === "new" || f.cond === "used") q = q.eq("condition", f.cond);
    if (CUR[f.cur]) q = q.eq("currency", f.cur);
    if (f.min !== "" && isFinite(Number(f.min))) q = q.gte("price", Number(f.min));
    if (f.max !== "" && isFinite(Number(f.max))) q = q.lte("price", Number(f.max));
    if (f.photo) q = q.neq("photos", "{}");
    if (f.sort === "cheap") q = q.order("price", { ascending: true, nullsFirst: false });
    else if (f.sort === "expensive") q = q.order("price", { ascending: false, nullsFirst: false });
    else if (f.sort === "popular") q = q.order("views", { ascending: false });
    return q.order("created_at", { ascending: false });
  }

  /* ================= СТРАНИЦЫ ================= */

  /* ----- Главная ----- */
  async function pageHome(alive) {
    document.title = C.SITE_NAME + " — доска объявлений";
    const total = h("b", null, "…");
    const hero = h("section", { class: "hero" },
      h("div", { class: "hero-blob b1" }), h("div", { class: "hero-blob b2" }), h("div", { class: "hero-blob b3" }),
      h("div", { class: "hero-content" },
        h("span", { class: "hero-kicker" }, icon("bolt"), "Бесплатные объявления"),
        h("h1", null, "Покупайте и продавайте ", h("span", { class: "hl" }, "рядом с домом")),
        h("p", null, "На сайте уже ", total, " объявлений. Найдите нужное или разместите своё за минуту."),
        h("div", { class: "hero-actions" },
          h("a", { class: "btn btn-white btn-lg", href: "#/new" }, icon("plus"), "Подать объявление"),
          h("a", { class: "btn btn-glass btn-lg", href: "#/catalog" }, "Смотреть каталог", icon("right")))),
      h("div", { class: "hero-art", "aria-hidden": "true" },
        C.CATEGORIES.slice(0, 6).map((c, i) => h("span", { class: "float f" + i, style: "--c:" + c.color }, c.icon))));

    const countEls = {};
    const cats = h("div", { class: "cat-grid" }, C.CATEGORIES.map((c) => {
      countEls[c.id] = h("small", null, " ");
      return h("a", { class: "cat-tile reveal", href: "#/catalog?cat=" + c.id, style: "--c:" + c.color },
        h("span", { class: "cat-ico" }, c.icon), h("span", { class: "cat-name" }, c.name), countEls[c.id]);
    }));

    const latest = h("div", { class: "grid" }, skeletons(8));
    const steps = h("div", { class: "steps" }, [
      ["camera", "Сфотографируйте", "До 8 фото. Сайт сам уменьшит их, чтобы страница грузилась быстро."],
      ["plus", "Опишите товар", "Заголовок, цена, город и контакт. Потом всё можно изменить в кабинете."],
      ["chat", "Получайте звонки", "Покупатели свяжутся с вами по телефону, Viber, WhatsApp или Telegram."]
    ].map(([ic, t, d], i) => h("div", { class: "step reveal" },
      h("div", { class: "step-top" }, h("div", { class: "step-ic" }, icon(ic)), h("div", { class: "step-num" }, String(i + 1))),
      h("h3", null, t), h("p", null, d))));

    const safety = h("div", { class: "safety reveal" },
      h("div", { class: "safety-ic" }, icon("shield")),
      h("div", null,
        h("h3", null, "Безопасная сделка"),
        h("p", null, "Не переводите предоплату незнакомым людям, проверяйте товар при встрече и не сообщайте коды из SMS."),
        h("a", { href: "#/rules", class: "link" }, "Подробнее о правилах ", icon("right"))));

    view.append(hero,
      section("Категории", cats),
      section("Свежие объявления", latest, h("a", { href: "#/catalog", class: "link" }, "Все объявления ", icon("right"))),
      section("Как это работает", steps),
      safety);
    reveal(view);

    const [latestRes, totalRes] = await Promise.all([
      db.from("listings").select(LIST_FIELDS).order("created_at", { ascending: false }).limit(8),
      db.from("listings").select("id", { count: "exact", head: true })
    ]);
    if (!alive()) return;
    if (latestRes.error) {
      latest.replaceChildren(errorState(latestRes.error.message, () => router()));
    } else if (!latestRes.data.length) {
      latest.replaceChildren(stateBox("🛍️", "Пока пусто", "Станьте первым, кто разместит объявление!",
        h("a", { class: "btn btn-primary", href: "#/new" }, icon("plus"), "Подать объявление")));
    } else {
      latest.replaceChildren(...latestRes.data.map(card));
    }
    animateNumber(total, totalRes.count || 0);
    reveal(view);

    const counts = await Promise.all(C.CATEGORIES.map((c) =>
      db.from("listings").select("id", { count: "exact", head: true }).eq("category", c.id)));
    if (!alive()) return;
    counts.forEach((r, i) => {
      const n = r.count || 0;
      countEls[C.CATEGORIES[i].id].textContent = r.error ? "" : n + " " + plural(n, "объявление", "объявления", "объявлений");
    });
  }

  /* ----- Каталог ----- */
  async function pageCatalog(alive, m, params) {
    const f = readFilters(params);
    $("#searchInput").value = f.q;
    const cat = f.cat ? catOf(f.cat) : null;
    const title = f.q ? "Поиск: «" + f.q + "»" : cat ? cat.name : "Все объявления";
    document.title = title + " — " + C.SITE_NAME;

    // Форма фильтров
    const priceMin = h("input", { name: "min", type: "number", min: "0", inputmode: "decimal", placeholder: "от", value: f.min, "aria-label": "Цена от" });
    const priceMax = h("input", { name: "max", type: "number", min: "0", inputmode: "decimal", placeholder: "до", value: f.max, "aria-label": "Цена до" });
    const form = h("form", { class: "filters-form" },
      field("Категория", selectEl("cat", [["", "Все категории"]].concat(C.CATEGORIES.map((c) => [c.id, c.icon + " " + c.name])), f.cat, "Категория")),
      field("Цена", h("div", { class: "range" }, priceMin, h("span", null, "—"), priceMax)),
      field("Валюта", seg("cur", [["", "Любая"], ["MDL", "лей"], ["EUR", "€"], ["USD", "$"]], f.cur)),
      field("Город", h("input", { name: "city", list: "cityList", placeholder: "Любой", value: f.city, "aria-label": "Город" })),
      field("Состояние", seg("cond", [["", "Любое"], ["new", "Новое"], ["used", "Б/у"]], f.cond)),
      h("label", { class: "check" }, h("input", { type: "checkbox", name: "photo", checked: f.photo }), h("span", null, "Только с фото")),
      h("div", { class: "filters-actions" },
        h("button", { type: "submit", class: "btn btn-primary btn-block" }, "Показать"),
        h("button", { type: "button", class: "btn btn-ghost btn-block", onclick: () => { location.hash = filtersHash({ q: f.q, sort: f.sort }); } }, "Сбросить")));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      location.hash = filtersHash({
        q: f.q, sort: f.sort,
        cat: fd.get("cat") || "", cur: fd.get("cur") || "", city: String(fd.get("city") || "").trim(),
        cond: fd.get("cond") || "", min: fd.get("min") || "", max: fd.get("max") || "", photo: fd.get("photo") === "on"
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
    if (f.min || f.max) chips.push(["price", (f.min ? "от " + fmtNum(f.min) : "") + (f.min && f.max ? " " : "") + (f.max ? "до " + fmtNum(f.max) : "")]);
    if (f.cur) chips.push(["cur", CUR[f.cur] || f.cur]);
    if (f.city) chips.push(["city", f.city]);
    if (f.cond) chips.push(["cond", f.cond === "new" ? "Новое" : "Б/у"]);
    if (f.photo) chips.push(["photo", "С фото"]);
    const activeCount = chips.filter((c) => c[0] !== "q").length;
    const chipRow = chips.length ? h("div", { class: "chips" }, chips.map(([key, label]) =>
      h("button", { type: "button", class: "chip", onclick: () => {
        const nf = Object.assign({}, f);
        if (key === "price") { nf.min = ""; nf.max = ""; } else nf[key] = key === "photo" ? false : "";
        location.hash = filtersHash(nf);
      } }, label, icon("close")))) : null;

    // Панель инструментов
    let mode = store.get("viewMode", "grid");
    const grid = h("div", { class: "grid" + (mode === "list" ? " list" : "") });
    const countEl = h("span", { class: "muted" }, "Загрузка…");
    const sortSel = selectEl("sort", SORTS, f.sort, "Сортировка");
    sortSel.addEventListener("change", () => { location.hash = filtersHash(Object.assign({}, f, { sort: sortSel.value })); });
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

    // Быстрые категории
    const quick = h("div", { class: "quick-cats" },
      h("a", { href: filtersHash(Object.assign({}, f, { cat: "" })), class: "qcat" + (!f.cat ? " active" : "") }, "Все"),
      C.CATEGORIES.map((c) => h("a", { href: filtersHash(Object.assign({}, f, { cat: c.id })), class: "qcat" + (f.cat === c.id ? " active" : "") }, c.icon + " " + c.name)));

    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, title)),
      h("div", { class: "page-head" }, h("h1", null, title), countEl),
      quick,
      h("div", { class: "catalog-layout" }, panel,
        h("div", { class: "catalog-main" },
          h("div", { class: "toolbar" }, filterBtn, sortSel, h("div", { class: "mode" }, modeBtns)),
          chipRow, grid, moreWrap)));
    const activeQuick = $(".qcat.active", quick);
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
      countEl.textContent = total + " " + plural(total, "объявление", "объявления", "объявлений");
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
        h("div", { class: "media-ph big" }, c.icon), h("span", null, "Продавец не добавил фото")));
    }
    let cur = 0;
    const track = h("div", { class: "g-track" }, photos.map((p, i) => h("div", { class: "g-slide" },
      h("img", { src: photoUrl(p), alt: "Фото " + (i + 1), loading: i ? "lazy" : "eager", onclick: () => openLightbox(photos, i) }))));
    const go = (i) => track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
    const counterEl = h("span", { class: "g-counter" }, "1 / " + photos.length);
    const dots = h("div", { class: "g-dots" }, photos.map((_, i) => h("button", { type: "button", class: i ? "" : "on", "aria-label": "Фото " + (i + 1), onclick: () => go(i) })));
    const thumbs = photos.length > 1 ? h("div", { class: "g-thumbs" }, photos.map((p, i) =>
      h("button", { type: "button", class: i ? "" : "on", "aria-label": "Фото " + (i + 1), onclick: () => go(i) },
        h("img", { src: photoUrl(p), alt: "", loading: "lazy" })))) : null;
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
    return h("div", { class: "gallery" }, h("div", { class: "g-main" }, track, nav, counterEl), thumbs);
  }

  function contactActions(contact) {
    let phone = contact.replace(/[\s()\-.]/g, "");
    const isPhone = /^\+?\d{6,15}$/.test(phone);
    // Местные номера Молдовы: 069123456 → +37369123456
    if (/^0\d{8}$/.test(phone)) phone = "+373" + phone.slice(1);
    else if (/^373\d{8}$/.test(phone)) phone = "+" + phone;
    const tg = contact.match(/^(?:@|(?:https?:\/\/)?t\.me\/)([A-Za-z][A-Za-z0-9_]{3,31})$/i);
    const copyBtn = h("button", { type: "button", class: "icon-btn", "aria-label": "Скопировать", onclick: () => {
      if (navigator.clipboard) navigator.clipboard.writeText(contact).then(() => toast("Контакт скопирован"), () => toast("Не удалось скопировать", "error"));
    } }, icon("copy"));
    const wrap = h("div", { class: "contact-reveal" }, h("div", { class: "contact-value" }, h("span", null, contact), copyBtn));
    const btns = h("div", { class: "contact-btns" });
    if (isPhone) {
      const digits = phone.replace(/^\+/, "");
      btns.append(
        h("a", { class: "btn btn-primary btn-block", href: "tel:" + phone }, icon("phone"), "Позвонить"),
        h("a", { class: "btn btn-viber btn-block", href: "viber://chat?number=" + encodeURIComponent(phone.startsWith("+") ? phone : "+" + digits) }, icon("chat"), "Viber"),
        h("a", { class: "btn btn-wa btn-block", href: "https://wa.me/" + digits, target: "_blank", rel: "noopener noreferrer" }, icon("chat"), "WhatsApp"));
    }
    if (tg) {
      btns.append(h("a", { class: "btn btn-tg btn-block", href: "https://t.me/" + tg[1], target: "_blank", rel: "noopener noreferrer" }, icon("send"), "Telegram"));
    }
    if (btns.children.length) wrap.append(btns);
    return wrap;
  }

  async function share(it) {
    const url = location.href;
    try {
      if (navigator.share) { await navigator.share({ title: it.title, text: it.title + " — " + fmtPrice(it), url }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); toast("Ссылка скопирована"); }
    catch (e) { toast("Скопируйте ссылку из адресной строки"); }
  }

  async function pageItem(alive, m) {
    const id = Number(m[1]);
    view.append(h("div", { class: "item-skel" }, h("div", { class: "sk sk-gallery" }),
      h("div", null, h("div", { class: "sk sk-line w40 tall" }), h("div", { class: "sk sk-line" }), h("div", { class: "sk sk-line w60" }))));
    const { data: it, error } = await db.from("listings").select("*").eq("id", id).maybeSingle();
    if (!alive()) return;
    if (error) { view.replaceChildren(errorState(error.message, () => router())); return; }
    if (!it) {
      view.replaceChildren(stateBox("🗑️", "Объявление не найдено", "Возможно, его уже удалили.",
        h("a", { class: "btn btn-primary", href: "#/catalog" }, "Перейти в каталог")));
      return;
    }
    document.title = it.title + " — " + C.SITE_NAME;
    const c = catOf(it.category);
    const photos = it.photos || [];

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

    const contactBox = h("div", { class: "contact-box" });
    const masked = it.contact.length > 4 ? it.contact.slice(0, Math.ceil(it.contact.length / 2)) + " •••" : "•••";
    const showBtn = h("button", { type: "button", class: "btn btn-primary btn-block btn-lg show-contact", onclick: () => {
      contactBox.replaceChildren(contactActions(it.contact));
    } }, icon("phone"), h("span", null, "Показать контакт", h("small", null, masked)));
    contactBox.append(showBtn);

    const specs = [
      ["Категория", c.icon + " " + c.name],
      ["Состояние", it.condition === "new" ? "Новое" : it.condition === "used" ? "Б/у" : "Не указано"],
      ["Город", it.city || "Не указан"],
      ["Опубликовано", fullDate(it.created_at)],
      ["Номер объявления", "№ " + it.id]
    ];
    if (it.updated_at) specs.splice(4, 0, ["Изменено", fullDate(it.updated_at)]);
    const mine = !!user() && it.user_id === user().id;
    const ownerBar = mine ? h("div", { class: "panel owner-bar" },
      h("div", { class: "owner-label" }, icon("user"), h("b", null, "Это ваше объявление")),
      h("div", { class: "owner-actions" },
        h("a", { class: "btn btn-primary", href: "#/edit/" + it.id }, icon("pencil"), "Изменить"),
        h("button", { type: "button", class: "btn btn-ghost danger-text", onclick: () => confirmDelete(it, () => { location.hash = "#/account"; }) },
          icon("trash"), "Удалить"))) : null;
    const sellerName = it.seller_name || "Продавец";

    const layout = h("div", { class: "item-layout" },
      h("div", { class: "item-gallery" }, gallery(photos, c)),
      h("aside", { class: "item-side" },
        ownerBar,
        h("div", { class: "panel buy-panel" },
          h("div", { class: "item-price" + (it.price === null ? " soft" : "") }, fmtPrice(it)),
          h("h1", { class: "item-title" }, it.title),
          h("div", { class: "item-meta" },
            it.city ? h("span", null, icon("pin"), it.city) : null,
            h("span", null, icon("clock"), relDate(it.created_at)),
            h("span", null, icon("eye"), views + " " + plural(views, "просмотр", "просмотра", "просмотров"))),
          it.condition ? h("span", { class: "tag tag-inline " + (it.condition === "new" ? "tag-new" : "") }, it.condition === "new" ? "Новое" : "Б/у") : null,
          contactBox,
          h("div", { class: "row-actions" },
            favButton(it.id, true),
            h("button", { type: "button", class: "btn btn-ghost", onclick: () => share(it) }, icon("share"), "Поделиться"))),
        h("div", { class: "panel seller" },
          h("div", { class: "avatar", style: "--c:" + c.color }, sellerName.trim().charAt(0).toUpperCase() || "П"),
          h("div", null, h("b", null, sellerName), h("small", { class: "muted" }, "Частное лицо"))),
        h("div", { class: "panel tip" }, icon("shield"),
          h("p", null, "Не переводите предоплату и не сообщайте коды из SMS. Проверяйте товар при встрече.")),
        h("button", { type: "button", class: "link report-link", onclick: () => openReport(it.id) }, icon("flag"), "Пожаловаться на объявление")),
      h("div", { class: "item-details" },
        h("section", { class: "panel" }, h("h2", null, "Описание"),
          it.description ? h("p", { class: "desc" }, it.description) : h("p", { class: "muted" }, "Продавец не добавил описание.")),
        h("section", { class: "panel" }, h("h2", null, "Характеристики"),
          h("dl", { class: "specs" }, specs.map(([k, v]) => [h("dt", null, k), h("dd", null, v)])))));

    const similar = h("div", { class: "grid" }, skeletons(4));
    view.replaceChildren(
      h("nav", { class: "crumbs" },
        h("a", { href: "#/" }, "Главная"), icon("right"),
        h("a", { href: "#/catalog?cat=" + c.id }, c.name), icon("right"),
        h("span", null, it.title)),
      layout,
      section("Похожие объявления", similar, h("a", { href: "#/catalog?cat=" + c.id, class: "link" }, "Все в категории ", icon("right"))));
    reveal(view);

    const { data: sim, error: simErr } = await db.from("listings").select(LIST_FIELDS)
      .eq("category", it.category).neq("id", it.id).order("created_at", { ascending: false }).limit(4);
    if (!alive()) return;
    if (simErr || !sim || !sim.length) { similar.closest(".section").remove(); return; }
    similar.replaceChildren(...sim.map(card));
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
        seller_name: existing.seller_name || "", contact: existing.contact, city: existing.city || ""
      };
    } else {
      const u0 = user();
      init = { seller_name: meta.name || meta.full_name || "", contact: meta.phone || (u0 && u0.phone ? "+" + String(u0.phone).replace(/^\+/, "") : ""), city: meta.city || "", currency: "MDL" };
      const draft = store.get("draft", {});
      for (const [k, v] of Object.entries(draft)) if (v !== "" && v !== null && v !== undefined) init[k] = v;
    }
    // Фото: уже загруженные {path} и новые {file}
    let items = isEdit ? (existing.photos || []).map((p) => ({ path: p, url: photoUrl(p) })) : [];

    const fileInput = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true });
    const photoGrid = h("div", { class: "ph-grid" });
    function addFiles(list) {
      const picked = Array.from(list).filter((f) => f.type.startsWith("image/"));
      const room = C.MAX_PHOTOS - items.length;
      if (picked.length > room) toast("Можно добавить не больше " + C.MAX_PHOTOS + " фото", "error");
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
        items.length < C.MAX_PHOTOS ? h("button", { type: "button", class: "ph-add", onclick: () => fileInput.click() },
          icon("camera"), h("span", null, items.length ? "Ещё фото" : "Добавить фото"), h("small", null, items.length + " / " + C.MAX_PHOTOS)) : null);
    }
    fileInput.addEventListener("change", () => { addFiles(fileInput.files); fileInput.value = ""; });
    photoGrid.addEventListener("dragover", (e) => { e.preventDefault(); photoGrid.classList.add("drag"); });
    photoGrid.addEventListener("dragleave", () => photoGrid.classList.remove("drag"));
    photoGrid.addEventListener("drop", (e) => { e.preventDefault(); photoGrid.classList.remove("drag"); if (e.dataTransfer) addFiles(e.dataTransfer.files); });
    renderPhotos();

    // Поля
    const title = h("input", { name: "title", maxlength: 100, placeholder: "Например: iPhone 13, 128 ГБ, синий", value: init.title || "", "aria-label": "Заголовок" });
    const catPick = h("div", { class: "cat-pick" }, C.CATEGORIES.map((c) => h("label", { class: "cat-opt", style: "--c:" + c.color },
      h("input", { type: "radio", name: "category", value: c.id, checked: init.category === c.id }),
      h("span", null, h("b", null, c.icon), c.name))));
    const price = h("input", { name: "price", type: "number", min: "0", step: "any", inputmode: "decimal", placeholder: "0", value: init.price || "", "aria-label": "Цена" });
    const negotiable = h("input", { type: "checkbox", name: "negotiable", checked: !!init.negotiable });
    const syncPrice = () => { price.disabled = negotiable.checked; if (negotiable.checked) price.value = ""; };
    negotiable.addEventListener("change", syncPrice); syncPrice();
    const desc = h("textarea", { name: "description", maxlength: 2000, rows: 6, placeholder: "Состояние, комплектация, причина продажи, условия доставки", value: init.description || "", "aria-label": "Описание" });
    const seller = h("input", { name: "seller_name", maxlength: 50, placeholder: "Как к вам обращаться", value: init.seller_name || "", "aria-label": "Имя" });
    const contact = h("input", { name: "contact", maxlength: 100, placeholder: "+373 69 123 456 или @username", value: init.contact || "", "aria-label": "Контакт" });
    const city = h("input", { name: "city", maxlength: 60, list: "cityList", placeholder: "Например: Кишинёв", value: init.city || "", "aria-label": "Город" });
    const hp = h("input", { name: "website", tabindex: "-1", autocomplete: "off" });

    const errBox = h("div", { class: "form-error", role: "alert" });
    const progress = h("div", { class: "progress", hidden: true }, h("div", { class: "progress-bar" }), h("span", null, ""));
    const submitBtn = h("button", { type: "submit", class: "btn btn-primary btn-lg btn-block" }, icon("check"), isEdit ? "Сохранить изменения" : "Опубликовать");

    const step = (n, t, ...body) => h("section", { class: "panel form-step reveal" },
      h("h2", null, h("span", { class: "step-badge" }, String(n)), t), ...body);

    const form = h("form", { class: "new-form", novalidate: true },
      step(1, "Фотографии",
        h("p", { class: "muted small" }, "Первое фото будет на обложке. Нажмите ★, чтобы сделать фото главным."),
        photoGrid, fileInput),
      step(2, "Что продаёте",
        field("Заголовок *", title, null, "with-counter"),
        field("Категория *", catPick),
        field("Состояние", seg("condition", [["", "Не указано"], ["new", "Новое"], ["used", "Б/у"]], init.condition || ""))),
      step(3, "Цена",
        h("div", { class: "price-row" }, price, seg("currency", [["MDL", "лей"], ["EUR", "€"], ["USD", "$"]], init.currency || "MDL")),
        h("label", { class: "check" }, negotiable, h("span", null, "Договорная цена"))),
      step(4, "Описание", desc),
      step(5, "Контакты",
        field("Ваше имя", seller),
        field("Телефон или Telegram *", contact, "Покупатели увидят его после нажатия «Показать контакт»."),
        field("Город", city)),
      h("div", { class: "hp", "aria-hidden": "true" }, hp),
      h("div", { class: "submit-bar" }, errBox, progress,
        isEdit ? h("div", { class: "submit-row" },
          h("a", { class: "btn btn-ghost btn-lg", href: "#/item/" + existing.id }, "Отмена"), submitBtn) : submitBtn,
        isEdit ? null : h("small", { class: "muted" }, "Публикуя объявление, вы соглашаетесь с ", h("a", { href: "#/rules" }, "правилами"), ".")));
    $(".field.with-counter", form).append(counter(title, 100));
    desc.after(counter(desc, 2000));

    // Черновик (только для нового объявления)
    if (!isEdit) {
      form.addEventListener("input", () => {
        const fd = new FormData(form);
        store.set("draft", {
          title: title.value, category: fd.get("category") || "", condition: fd.get("condition") || "",
          price: price.value, currency: fd.get("currency") || "MDL", negotiable: negotiable.checked,
          description: desc.value, seller_name: seller.value, contact: contact.value, city: city.value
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
        seller_name: seller.value.trim() || null,
        contact: contact.value.trim(),
        city: city.value.trim() || null,
        price: null
      };
      if (data.title.length < 3) return fail("Заголовок должен быть не короче 3 символов.", title);
      if (!CAT.has(data.category)) return fail("Выберите категорию.", catPick);
      if (!negotiable.checked && price.value.trim() !== "") {
        const p = Number(price.value.replace(",", "."));
        if (!isFinite(p) || p < 0) return fail("Цена должна быть положительным числом.", price);
        data.price = p;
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
          setProgress("Загружаем фото " + (uploaded.length + 1) + " из " + newCount + "…", uploaded.length / total);
          const blob = await compressImage(it.file);
          const ext = blob.type === "image/webp" ? "webp" : "jpg";
          const path = u.id + "/" + uid() + "." + ext;
          const up = await db.storage.from("photos").upload(path, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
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
          if (removed.length) db.storage.from("photos").remove(removed).then(() => {}, () => {});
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
    return form;
  }

  async function pageNew() {
    document.title = "Новое объявление — " + C.SITE_NAME;
    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Новое объявление")),
      h("div", { class: "page-head" }, h("h1", null, "Новое объявление"), h("span", { class: "muted" }, "Бесплатно")));
    if (!user()) {
      view.append(loginPrompt("Войдите, чтобы подать объявление",
        "С аккаунтом вы сможете редактировать и удалять свои объявления в личном кабинете.", "new"));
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
    const loading = h("div", { class: "state" }, h("div", { class: "spinner" }));
    view.append(loading);
    const { data: it, error } = await db.from("listings").select("*").eq("id", id).maybeSingle();
    if (!alive()) return;
    loading.remove();
    if (error) view.append(errorState(error.message, () => router()));
    else if (!it) view.append(stateBox("🗑️", "Объявление не найдено", "Возможно, его уже удалили."));
    else if (it.user_id !== user().id) view.append(stateBox("⛔", "Нет доступа", "Редактировать можно только свои объявления."));
    else view.append(listingForm(it));
    reveal(view);
  }

  /* ----- Вход и регистрация ----- */
  function safeNext(s) { return /^[a-z]+(\/\d+)?$/.test(s || "") ? s : "account"; }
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
    { id: "facebook", name: "Facebook", color: "#1877f2" },
    { id: "apple", name: "Apple", color: "#111111" },
    { id: "azure", name: "Microsoft", color: "#2f6fde", hint: "Outlook, Hotmail" },
    { id: "twitter", name: "X (Twitter)", color: "#111111" },
    { id: "linkedin_oidc", name: "LinkedIn", color: "#0a66c2" },
    { id: "github", name: "GitHub", color: "#24292f" },
    { id: "discord", name: "Discord", color: "#5865f2" }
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
    return /^\+\d{8,15}$/.test(p) ? p : null;
  }

  async function pageLogin(alive, m, params) {
    const next = safeNext(params.get("next"));
    if (user()) { location.replace("#/" + next); return; }
    let mode = params.get("mode") === "signup" ? "signup" : "login";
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
      field("Номер телефона", phone, "Мы отправим SMS с кодом. Регистрация произойдёт автоматически."), codeField, phoneBtn, resend);
    phoneForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setErr("");
      if (phoneOff) { setErr("Вход по SMS ещё не подключён: нужен SMS-сервис в настройках Supabase."); return; }
      if (!sentTo) {
        const p = normPhone(phone.value);
        if (!p) { setErr("Введите номер в формате 069 123 456 или +373 69 123 456."); phone.focus(); return; }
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

    function done(s, msg) {
      session = s;
      paintAuth();
      toast(msg, "success");
      location.replace("#/" + next);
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
        ? "Аккаунт нужен, чтобы подавать и редактировать объявления."
        : "Войдите, чтобы управлять своими объявлениями.";
      document.title = heading.textContent + " — " + C.SITE_NAME;
    }
    paint();

    view.append(h("div", { class: "auth-wrap" },
      h("div", { class: "auth-side" },
        h("div", { class: "auth-art", "aria-hidden": "true" }, C.CATEGORIES.slice(0, 4).map((c) => h("span", { style: "--c:" + c.color }, c.icon))),
        h("h2", null, "Ваш личный кабинет"),
        h("ul", { class: "auth-perks" },
          h("li", null, icon("check"), "Все ваши объявления в одном месте"),
          h("li", null, icon("check"), "Редактирование цены, фото и описания"),
          h("li", null, icon("check"), "Удаление проданных товаров"),
          h("li", null, icon("check"), "Статистика просмотров"))),
      h("div", { class: "panel auth-card reveal" },
        h("div", { class: "auth-form" }, heading, sub),
        socialBox, divider, methodTabs, err, emailForm, phoneForm,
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
          "Почту или номер телефона, через которые вы вошли, и имя из профиля.",
          "Если вы вошли через Google, Facebook или другой сервис, — имя и почту, которые он передал.",
          "Ваши объявления: текст, фото, цену, город и контакт для покупателей.",
          "Количество просмотров объявлений и жалобы посетителей."
        ]),
        block("eye", "Кто видит данные", [
          "Объявления, их фото и указанный в них контакт видны всем посетителям сайта.",
          "Почту и телефон, через которые вы вошли, другие посетители не видят.",
          "Данные хранятся в сервисе Supabase. Мы не продаём и не передаём их третьим лицам."
        ]),
        block("shield", "В вашем браузере", [
          "Сайт сохраняет в браузере сессию входа, избранное, тему оформления и черновик объявления.",
          "Эти данные не отправляются на сервер, кроме сессии входа."
        ]),
        block("trash", "Как удалить свои данные", [
          "Объявление можно удалить в личном кабинете кнопкой «Удалить».",
          "Аккаунт со всеми объявлениями и фото удаляется в личном кабинете: раздел «Удаление аккаунта».",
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
    if (it.photos && it.photos.length) db.storage.from("photos").remove(it.photos).then(() => {}, () => {});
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
    const thumb = h("a", { class: "my-thumb", href: "#/item/" + it.id, style: "--c:" + c.color },
      photos.length ? h("img", { src: photoUrl(photos[0]), alt: "", loading: "lazy" }) : h("span", null, c.icon));
    const row = h("div", { class: "my-row reveal" },
      thumb,
      h("div", { class: "my-info" },
        h("a", { class: "my-title", href: "#/item/" + it.id }, it.title),
        h("div", { class: "my-price" + (it.price === null ? " soft" : "") }, fmtPrice(it)),
        h("div", { class: "card-meta" },
          h("span", null, icon("eye"), String(it.views || 0)),
          h("span", null, icon("clock"), relDate(it.created_at)),
          it.city ? h("span", null, icon("pin"), it.city) : null)),
      h("div", { class: "my-actions" },
        h("a", { class: "btn btn-ghost btn-sm", href: "#/edit/" + it.id }, icon("pencil"), h("span", null, "Изменить")),
        h("button", { type: "button", class: "btn btn-ghost btn-sm danger-text", onclick: () => confirmDelete(it, () => {
          row.classList.add("removing");
          setTimeout(() => { row.remove(); if (onDeleted) onDeleted(it); }, 300);
        }) }, icon("trash"), h("span", null, "Удалить"))));
    return row;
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
        const { data: mine } = await db.from("listings").select("photos").eq("user_id", u.id);
        const paths = (mine || []).flatMap((r) => r.photos || []);
        if (paths.length) await db.storage.from("photos").remove(paths);
        const { error } = await db.rpc("delete_my_account");
        if (error) throw new Error(error.message);
        try { await db.auth.signOut({ scope: "local" }); } catch (e) {}
        session = null; paintAuth();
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
      h("p", { class: "muted" }, "Будут удалены аккаунт, все ваши объявления и фото. Чтобы подтвердить, введите слово ", h("b", null, word), "."),
      input,
      h("div", { class: "modal-actions" }, h("button", { type: "button", class: "btn btn-ghost btn-block", onclick: closeModal }, "Отмена"), btn)));
  }

  async function pageAccount(alive) {
    if (!user()) { location.replace("#/login?next=account"); return; }
    const u = user();
    const meta = u.user_metadata || {};
    document.title = "Личный кабинет — " + C.SITE_NAME;
    const displayName = userName(u);

    const statCount = h("b", null, "…"), statViews = h("b", null, "…");
    const list = h("div", { class: "my-list" }, Array.from({ length: 3 }, () => h("div", { class: "my-row" },
      h("div", { class: "my-thumb sk" }), h("div", { class: "my-info" }, h("div", { class: "sk sk-line w60" }), h("div", { class: "sk sk-line w40" })))));

    // Профиль
    const pName = h("input", { maxlength: 50, value: meta.name || meta.full_name || "", placeholder: "Как к вам обращаться", "aria-label": "Имя" });
    const pPhone = h("input", { maxlength: 100, value: meta.phone || "", placeholder: "+373 69 123 456 или @username", "aria-label": "Контакт" });
    const pCity = h("input", { maxlength: 60, list: "cityList", value: meta.city || "", placeholder: "Например: Кишинёв", "aria-label": "Город" });
    const pBtn = h("button", { type: "submit", class: "btn btn-primary btn-block" }, "Сохранить профиль");
    const profileForm = h("form", { class: "stack" },
      field("Имя", pName), field("Телефон или Telegram", pPhone, "Будет подставляться в новые объявления."), field("Город", pCity), pBtn);
    profileForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      pBtn.disabled = true;
      const { error } = await db.auth.updateUser({ data: { name: pName.value.trim(), phone: pPhone.value.trim(), city: pCity.value.trim() } });
      pBtn.disabled = false;
      if (error) { toast("Не удалось сохранить: " + error.message, "error"); return; }
      nameEl.textContent = pName.value.trim() || userName(u);
      if (!avatar.querySelector("img")) avatar.textContent = nameEl.textContent.charAt(0).toUpperCase();
      toast("Профиль сохранён", "success");
    });

    // Пароль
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

    const nameEl = h("h1", null, displayName);
    const pic = typeof meta.avatar_url === "string" && /^https:\/\//.test(meta.avatar_url) ? meta.avatar_url : (typeof meta.picture === "string" && /^https:\/\//.test(meta.picture) ? meta.picture : "");
    const avatar = h("div", { class: "avatar avatar-lg", style: "--c:#0fa36b" }, pic ? h("img", { src: pic, alt: "", referrerpolicy: "no-referrer" }) : displayName.charAt(0).toUpperCase());
    const provider = (u.app_metadata && u.app_metadata.provider) || "email";
    const PROV = { email: "почта и пароль", phone: "номер телефона", google: "Google", facebook: "Facebook", apple: "Apple", azure: "Microsoft", twitter: "X", linkedin_oidc: "LinkedIn", github: "GitHub", discord: "Discord" };
    const provName = PROV[provider] || provider.replace(/^custom:/, "");
    const since = new Date(u.created_at).toLocaleDateString("ru-RU", { month: "long", year: "numeric" });

    view.append(
      h("nav", { class: "crumbs" }, h("a", { href: "#/" }, "Главная"), icon("right"), h("span", null, "Личный кабинет")),
      h("section", { class: "acc-head reveal" },
        avatar,
        h("div", { class: "acc-who" }, nameEl, displayName !== userIdent(u) ? h("span", { class: "muted" }, userIdent(u)) : null, h("small", { class: "muted" }, "Вход: " + provName + " · на сайте с " + since)),
        h("div", { class: "acc-stats" },
          h("div", null, statCount, h("small", null, "объявлений")),
          h("div", null, statViews, h("small", null, "просмотров")),
          h("a", { href: "#/favorites" }, h("b", null, String(favs.size)), h("small", null, "в избранном")))),
      h("div", { class: "acc-layout" },
        h("section", { class: "acc-main" },
          h("div", { class: "section-head" }, h("h2", null, "Мои объявления"),
            h("a", { class: "btn btn-primary btn-sm", href: "#/new" }, icon("plus"), "Подать")),
          list),
        h("aside", { class: "acc-side" },
          h("section", { class: "panel reveal" }, h("h2", null, icon("user"), "Профиль"), profileForm),
          h("section", { class: "panel reveal" }, h("h2", null, icon("shield"), "Безопасность"),
            h("p", { class: "muted small" }, provider === "email" ? "Смена пароля для входа по почте." : "Можно задать пароль, чтобы входить и по почте."), passForm),
          h("section", { class: "panel reveal danger-zone" }, h("h2", null, icon("trash"), "Удаление аккаунта"),
            h("p", { class: "muted small" }, "Удалятся аккаунт, все ваши объявления и их фото. Это нельзя отменить."),
            h("button", { type: "button", class: "btn btn-ghost btn-block danger-text", onclick: confirmDeleteAccount }, "Удалить аккаунт")),
          h("button", { type: "button", class: "btn btn-ghost btn-block danger-text", onclick: logout }, icon("logout"), "Выйти из аккаунта"))));
    reveal(view);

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
      h("a", { class: "btn btn-primary", href: "#/new" }, icon("plus"), "Подать объявление"));
    const onDeleted = (it) => {
      rows = rows.filter((r) => r.id !== it.id);
      paintStats();
      if (!rows.length) { list.replaceChildren(emptyBox()); reveal(list); }
    };
    paintStats();
    list.replaceChildren(...(rows.length ? rows.map((r) => myRow(r, onDeleted)) : [emptyBox()]));
    reveal(list);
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
    const { data, error } = await db.from("listings").select(LIST_FIELDS).in("id", ids);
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
          "Смотреть объявления можно без регистрации, а подавать — после входа в аккаунт.",
          "Объявление появляется сразу после публикации.",
          "Изменить или удалить своё объявление можно в личном кабинете.",
          C.ADMIN_CONTACT ? "Если забыли пароль, напишите администратору: " + C.ADMIN_CONTACT
            : "Если забыли пароль, обратитесь к администратору сайта.",
          "Нарушающие правила объявления удаляет модератор."
        ])));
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

  /* ---------- Меню, шторки, тема ---------- */
  const overlay = $("#overlay"), drawer = $("#drawer");
  function openDrawer() { drawer.classList.add("open"); overlay.classList.add("show"); document.body.classList.add("no-scroll"); }
  function openSheet(panel) { panel.classList.add("open"); overlay.classList.add("show"); document.body.classList.add("no-scroll"); }
  function closeLayers() {
    drawer.classList.remove("open");
    $$(".filters-panel.open").forEach((p) => p.classList.remove("open"));
    overlay.classList.remove("show");
    if (!lightbox.classList.contains("open") && !modal.classList.contains("open")) document.body.classList.remove("no-scroll");
  }
  overlay.addEventListener("click", closeLayers);
  $("#menuBtn").addEventListener("click", openDrawer);
  $("#drawerClose").addEventListener("click", closeLayers);
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeLightbox(); closeModal(); closeLayers();
  });

  const themeBtn = $("#themeBtn");
  function currentTheme() {
    return document.documentElement.dataset.theme ||
      (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }
  function paintTheme() {
    const dark = currentTheme() === "dark";
    themeBtn.innerHTML = svg(dark ? "sun" : "moon");
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#171a20" : "#0fa36b");
  }
  themeBtn.addEventListener("click", () => {
    const t = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("theme", t); } catch (e) {}
    paintTheme();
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

  const toTop = $("#toTop"), topbar = $("#topbar");
  window.addEventListener("scroll", () => {
    toTop.classList.toggle("show", window.scrollY > 700);
    topbar.classList.toggle("scrolled", window.scrollY > 4);
  }, { passive: true });
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- Маршрутизация ---------- */
  let renderId = 0;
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
    [/^\/privacy$/, "privacy", pagePrivacy]
  ];
  const NAV_ALIAS = { login: "account", edit: "account" };
  async function router() {
    const raw = location.hash.replace(/^#/, "");
    const qi = raw.indexOf("?");
    const path = qi < 0 ? raw : raw.slice(0, qi);
    const params = new URLSearchParams(qi < 0 ? "" : raw.slice(qi + 1));
    const id = ++renderId;
    const alive = () => id === renderId;

    closeLayers(); closeModal(); closeLightbox(true);
    let route = null, match = null;
    for (const r of ROUTES) { match = path.match(r[0]); if (match) { route = r; break; } }
    const navKey = route ? (NAV_ALIAS[route[1]] || route[1]) : "";
    $$("[data-nav]").forEach((a) => a.classList.toggle("active", a.dataset.nav === navKey));
    if (!route || route[1] !== "catalog") $("#searchInput").value = "";

    view.replaceChildren();
    view.classList.remove("page-in"); void view.offsetWidth; view.classList.add("page-in");
    window.scrollTo(0, 0);

    if (!route) {
      document.title = "Страница не найдена — " + C.SITE_NAME;
      view.append(stateBox("🧭", "Страница не найдена", "Возможно, ссылка устарела.",
        h("a", { class: "btn btn-primary", href: "#/" }, "На главную")));
      reveal(view);
      return;
    }
    try {
      await route[2](alive, match, params);
    } catch (err) {
      console.error(err);
      if (alive()) view.replaceChildren(errorState(String(err && err.message || err), () => router()));
    }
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
    $("#drawerCats").replaceChildren(...C.CATEGORIES.map((c) =>
      h("a", { href: "#/catalog?cat=" + c.id }, h("span", { class: "dc-ico", style: "--c:" + c.color }, c.icon), c.name)));
    $("#footerCats").replaceChildren(...C.CATEGORIES.map((c) => h("li", null, h("a", { href: "#/catalog?cat=" + c.id }, c.name))));
    document.body.append(h("datalist", { id: "cityList" }, C.CITIES.map((c) => h("option", { value: c }))));
    paintTheme();
    updateFavBadges();
    $("#logoutBtn").addEventListener("click", logout);

    // Вход: сессия хранится в браузере, восстанавливаем её
    const authInUrl = /(^#|[#&])(access_token|error_description|error)=/.test(location.hash) ||
      /[?&](code|error|error_description)=/.test(location.search);
    try { const { data } = await db.auth.getSession(); session = data.session; } catch (e) { session = null; }
    paintAuth();
    db.auth.onAuthStateChange((event, s) => {
      const had = !!user();
      session = s;
      paintAuth();
      if (had && !user()) {
        const p = location.hash.replace(/^#/, "").split("?")[0];
        if (/^\/(account|edit\/)/.test(p)) location.hash = "#/";
      }
    });
    if (authInUrl) {
      const errText = new URLSearchParams(location.hash.slice(1)).get("error_description") ||
        new URLSearchParams(location.search).get("error_description");
      let next = "account";
      try { next = safeNext(sessionStorage.getItem("authNext")); sessionStorage.removeItem("authNext"); } catch (e) {}
      history.replaceState(null, "", location.pathname + (user() ? "#/" + next : "#/login"));
      if (errText) toast("Не удалось войти: " + errText, "error");
      else if (user()) toast("Вы вошли в аккаунт", "success");
    }

    window.addEventListener("hashchange", router);
    router();
  }
  init();
})();
