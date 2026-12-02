# Откуда этот навык

- Навык UI/UX Pro Max из npm-пакета `uipro-cli` версии 2.2.3 (лицензия MIT по `package.json` пакета). Исходный проект: github.com/nextlevelbuilder/ui-ux-pro-max-skill.
- Установлен командой `uipro init --ai claude --offline`: файлы взяты из самого пакета, без скачивания с GitHub. Перед установкой код CLI и скрипты на Python просмотрены: скрипты только читают CSV из `data/` и по флагу `--persist` пишут markdown в папку `design-system/`. В сеть они не ходят и команд не запускают.
- Изменения после установки: в `SKILL.md` пути к скрипту исправлены на `.claude/skills/ui-ux-pro-max/scripts/search.py` (установщик писал `skills/...`, а такой путь из корня репозитория не работает); скомпилированные `__pycache__` удалены.
- Подборщик по умолчанию советует стек `html-tailwind`. У сайта Tailwind нет, поэтому советы переводятся в CSS с токенами из `base.css` (см. `DESIGN.md`).
