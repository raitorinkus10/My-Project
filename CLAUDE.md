# Ярмарка: заметки для Claude

- Стек: статический сайт без сборки (`index.html`, `app.js`, `config.js`, `base.css`, `layout.css`, `components.css`, `pages.css`), хостинг GitHub Pages, данные и вход через Supabase. Без React и без Tailwind.
- Внешний вид: строго по `DESIGN.md` (монохром, углы 0, один красный акцент). Новые цвета и размеры — только токенами в `base.css`.
- Проверка и подбор решений по интерфейсу: навык `ui-ux-pro-max` в `.claude/skills/` (`python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<запрос>" --domain ux`).
- Анимации: `window.Motion` из `vendor/motion-mini.js` (команда пересборки — в шапке файла). Всегда учитывать `prefers-reduced-motion`; без Motion содержимое должно оставаться видимым.
- После правок CSS или JS поднять `?v=N` у файлов в `index.html` и «Версия N» в подвале, чтобы браузеры не держали старый кэш.
- Проверять на 375, 768, 1024 и 1440 px, в светлой и тёмной теме, без горизонтальной прокрутки.
