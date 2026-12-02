// Переход с красивой ссылки (/item/123, /u/ник) на страницу сайта. Адрес перехода задаёт сервер в data-to.
(function () {
  var to = document.documentElement.getAttribute("data-to") || "/";
  location.replace(/^\/#\//.test(to) ? to : "/");
})();
