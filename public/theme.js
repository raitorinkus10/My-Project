// Тема ставится до загрузки стилей, чтобы страница не мигала.
// Отдельным файлом, а не в разметке: встроенные скрипты запрещены политикой безопасности сайта.
(function () {
  // Сайт переехал на Cloudflare: со старой копии на GitHub Pages сразу уходим на основной адрес
  if (/\.github\.io$/.test(location.hostname)) { location.replace("https://yarmarka.yarmarka.workers.dev/" + location.hash); return; }
  var t = null;
  try { t = localStorage.getItem("theme"); } catch (e) {}
  if (t !== "dark" && t !== "light") t = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = t;
})();
