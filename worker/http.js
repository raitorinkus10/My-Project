// Общие помощники для ответов сервера.

// Заголовки безопасности для ответов, которые формирует сам сервер.
// Для файлов сайта те же заголовки заданы в файле _headers.
export const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
};

export function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...SECURITY_HEADERS, ...extra },
  });
}

// Ошибка с понятным текстом для посетителя; подробности остаются в журнале сервера
export function fail(status, code, message) {
  return json({ ok: false, error: code, message }, status);
}

export function redirect(location, status = 302) {
  return new Response(null, { status, headers: { Location: location, "Cache-Control": "no-store", ...SECURITY_HEADERS } });
}

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
// Текст из базы пишут пользователи: в HTML он попадает только через эту функцию
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

// Сжимает пробелы и переносы, обрезает по словам до max знаков
export function clip(s, max) {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const sp = cut.lastIndexOf(" ");
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s.,;:!?—-]+$/, "") + "…";
}
