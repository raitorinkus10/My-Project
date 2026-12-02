// Обращения к Supabase с сервера.
// Ключ здесь публичный (тот же, что в config.js сайта), поэтому действуют обычные правила доступа базы:
// сервер видит ровно то, что видит гость, а с токеном посетителя — то, что видит этот посетитель.
// Секретный ключ (для платежей и других действий от имени площадки) хранится только в секретах Cloudflare.

const TIMEOUT_MS = 5000;

export class UpstreamError extends Error {
  constructor(message, status) { super(message); this.name = "UpstreamError"; this.status = status; }
}

const base = (env) => String(env.SUPABASE_URL || "").replace(/\/+$/, "");

function headers(env, token) {
  return { apikey: env.SUPABASE_KEY, Authorization: "Bearer " + (token || env.SUPABASE_KEY), Accept: "application/json" };
}

// Чтение строк таблицы через REST. query — строка запроса PostgREST, собранная из проверенных значений.
export async function select(env, table, query, token) {
  const res = await fetch(`${base(env)}/rest/v1/${table}?${query}`, { headers: headers(env, token), signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new UpstreamError(`supabase rest ${table}: ${res.status}`, res.status);
  return res.json();
}

// Токен из заголовка Authorization: Bearer …; null, если заголовка нет или он не похож на токен
export function bearer(request) {
  const m = /^Bearer\s+([A-Za-z0-9._~+/=-]{20,4096})$/.exec(request.headers.get("Authorization") || "");
  return m ? m[1] : null;
}

// Кто делает запрос. Токен проверяет сам Supabase, поэтому отозванные и просроченные сессии не проходят.
// Возвращает пользователя ({ id, email, … }) или null, если посетитель не вошёл.
export async function getUser(env, token) {
  if (!token) return null;
  const res = await fetch(`${base(env)}/auth/v1/user`, { headers: headers(env, token), signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (res.status === 401 || res.status === 403) return null;
  if (!res.ok) throw new UpstreamError(`supabase auth: ${res.status}`, res.status);
  const user = await res.json();
  return user && typeof user.id === "string" ? user : null;
}

// Адрес файла из открытого хранилища фото
export function photoUrl(env, path) {
  return `${base(env)}/storage/v1/object/public/photos/${String(path).split("/").map(encodeURIComponent).join("/")}`;
}
