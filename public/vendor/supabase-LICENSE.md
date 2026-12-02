# supabase-js

Файл `supabase.js` в этой папке — библиотека [supabase-js](https://github.com/supabase/supabase-js), сборка для браузера, без изменений.

- Версия: 2.120.0
- Источник: пакет npm `@supabase/supabase-js`, файл `dist/umd/supabase.js`
- SHA-256: `41d8bb734a812c41b876a55beb410fe817b5f3910effa2c0cae5199efdd1e474`

Библиотека лежит в репозитории, а не загружается с чужого сервера: так на сайт не может попасть версия, которую никто не проверял.

Как обновить: `npm pack @supabase/supabase-js@<версия>`, распаковать архив, скопировать `package/dist/umd/supabase.js` сюда, поправить версию и SHA-256 в этом файле (сумму считает `sha256sum`), поднять `?v=N` в `index.html` и прогнать тесты.

## Лицензия

MIT License

Copyright (c) 2020 Supabase

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
