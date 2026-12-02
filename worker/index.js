// Серверная часть «Ярмарки» на Cloudflare Workers.
// Файлы сайта (страница, стили, скрипты) Cloudflare отдаёт сам, без этого кода.
// Сюда попадают только адреса, перечисленные в wrangler.jsonc → assets.run_worker_first:
//   /api/*            — запросы сайта к серверу (здесь же появятся платежи и уведомления от платёжных систем);
//   /item/*, /u/*     — красивые ссылки с карточкой для мессенджеров (см. preview.js).

import { fail, json } from "./http.js";
import { handlePreview } from "./preview.js";
import { UpstreamError, bearer, getUser, select } from "./supabase.js";

// Запросы сайта к серверу. Каждый адрес — одна функция; новые добавляются в этот список.
const API = {
  // Жив ли сервер и какая версия выложена. По этому адресу сайт понимает, что у него есть серверная часть.
  "GET /api/health": (request, env) => json({
    ok: true,
    service: "yarmarka",
    version: (env.CF_VERSION_METADATA && env.CF_VERSION_METADATA.id) || null,
  }),

  // Кто вошёл: сервер проверяет вход посетителя в Supabase и читает его профиль с его же правами.
  // На этой проверке будут держаться платежи и всё, что нельзя доверять браузеру.
  "GET /api/me": async (request, env) => {
    const token = bearer(request);
    const user = await getUser(env, token);
    if (!user) return fail(401, "unauthorized", "Войдите в аккаунт");
    const rows = await select(env, "profiles", `id=eq.${encodeURIComponent(user.id)}&select=id,nickname,display_name,account_type&limit=1`, token);
    return json({ ok: true, user: { id: user.id }, profile: rows[0] || null });
  },
};

async function handleApi(request, env, url) {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method === "HEAD" ? "GET" : request.method;
  const handler = API[`${method} ${path}`];
  if (handler) return handler(request, env, url);
  const known = Object.keys(API).filter((k) => k.endsWith(" " + path)).map((k) => k.split(" ")[0]);
  if (known.length) return json({ ok: false, error: "method_not_allowed" }, 405, { Allow: known.join(", ") });
  return fail(404, "not_found", "Такого адреса нет");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === "/api" || url.pathname.startsWith("/api/")) return await handleApi(request, env, url);
      const preview = await handlePreview(request, env, url);
      if (preview) return preview;
      // Остальное — обычные файлы сайта
      return env.ASSETS.fetch(request);
    } catch (err) {
      console.error("request failed", request.method, url.pathname, String(err && err.stack || err));
      if (err instanceof UpstreamError) return fail(502, "upstream", "База данных не ответила, попробуйте ещё раз");
      return fail(500, "internal", "Ошибка сервера");
    }
  },
};

