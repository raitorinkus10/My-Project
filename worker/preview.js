// Красивые ссылки для мессенджеров и соцсетей: /item/123 и /u/ник.
// Сайт работает на адресах вида /#/item/123, а всё после «#» роботы Telegram, Viber, WhatsApp и Facebook
// не видят. Поэтому по короткой ссылке сервер отдаёт маленькую страницу с названием, ценой и фото
// (её читает робот и рисует карточку), а человека та же страница сразу переводит на сайт (файл link.js).

import { SECURITY_HEADERS, clip, esc, redirect } from "./http.js";
import { photoUrl, select } from "./supabase.js";

const CUR = { MDL: "MDL", EUR: "€", USD: "$" };
const R2 = /-r2\.(webp|jpe?g)$/i;
const SAFE_PATH = /^[A-Za-z0-9/_.-]+$/;

function price(it) {
  if (it.price === null || it.price === undefined) return "Договорная";
  return Number(it.price).toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " " + (CUR[it.currency] || it.currency || "");
}

// Для карточки берётся уменьшенная копия фото (до 720 px): её быстрее и надёжнее загружают мессенджеры
function image(env, path) {
  const p = String(path || "");
  if (!p || !SAFE_PATH.test(p) || p.includes("..")) return "";
  return photoUrl(env, R2.test(p) ? p.replace(R2, "-r2t.$1") : p);
}

function sellerTitle(p) {
  if (p.account_type === "business" && p.company_name) return p.company_name;
  return p.display_name || p.nickname || "Продавец";
}

function page(env, origin, { path, to, title, description, img, type }) {
  const site = env.SITE_NAME || "Ярмарка";
  const url = origin + path;
  const head = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${esc(title)} | ${esc(site)}</title>`,
    `<meta name="description" content="${esc(description)}">`,
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:site_name" content="${esc(site)}">`,
    `<meta property="og:type" content="${esc(type)}">`,
    '<meta property="og:locale" content="ru_RU">',
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    img ? `<meta property="og:image" content="${esc(img)}">` : "",
    `<meta name="twitter:card" content="${img ? "summary_large_image" : "summary"}">`,
    '<script src="/link.js"></script>',
  ].filter(Boolean).join("\n");
  const body = `<!DOCTYPE html>\n<html lang="ru" data-to="${esc(to)}">\n<head>\n${head}\n</head>\n<body>\n<p><a href="${esc(to)}">${esc(title)}</a></p>\n</body>\n</html>\n`;
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "Content-Security-Policy": "default-src 'none'; script-src 'self'; img-src 'self' https:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      ...SECURITY_HEADERS,
    },
  });
}

// Возвращает ответ для /item/123 и /u/ник или null, если адрес не из этих.
// Если объявления нет или база не ответила, человека всё равно отправляем на сайт: там есть своя страница «не найдено».
export async function handlePreview(request, env, url) {
  const item = /^\/item\/(\d{1,15})\/?$/.exec(url.pathname);
  const user = item ? null : /^\/u\/([A-Za-z0-9_.]{3,24})\/?$/.exec(url.pathname);
  if (!item && !user) return null;
  if (request.method !== "GET" && request.method !== "HEAD") return new Response(null, { status: 405, headers: { Allow: "GET, HEAD", ...SECURITY_HEADERS } });

  const to = item ? `/#/item/${item[1]}` : `/#/u/${user[1].toLowerCase()}`;
  try {
    if (item) {
      const rows = await select(env, "listings", `id=eq.${item[1]}&select=id,title,description,price,currency,city,photos&limit=1`);
      const it = rows && rows[0];
      if (!it) return redirect(to);
      const where = it.city ? ` · ${it.city}` : "";
      return page(env, url.origin, {
        path: `/item/${it.id}`, to, type: "product",
        title: `${clip(it.title, 80)} — ${price(it)}`,
        description: clip(it.description, 180) || `${price(it)}${where}`,
        img: image(env, (it.photos || [])[0]),
      });
    }
    const nick = user[1].toLowerCase();
    const rows = await select(env, "profiles", `nickname=eq.${encodeURIComponent(nick)}&select=nickname,display_name,bio,account_type,company_name,city,avatar&limit=1`);
    const p = rows && rows[0];
    if (!p) return redirect(to);
    const site = env.SITE_NAME || "Ярмарка";
    return page(env, url.origin, {
      path: `/u/${p.nickname}`, to, type: "profile",
      title: clip(sellerTitle(p), 80),
      description: clip(p.bio, 180) || `Объявления продавца на площадке «${site}»${p.city ? " · " + p.city : ""}`,
      img: /^https:\/\//.test(p.avatar || "") ? "" : image(env, p.avatar),
    });
  } catch (err) {
    console.error("preview failed", url.pathname, String(err && err.message || err));
    return redirect(to);
  }
}
