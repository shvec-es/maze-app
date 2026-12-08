# Notes

## Feature 1

### Prompt

Створи сторінку-каталог з картками серіалів на яких зображен постер, назва, рік випуска, кількість сезонів і жанрів (якщо є така інформація).
Дані бери з TVMaze API.
Документація API: https://www.tvmaze.com/api.
Стек: Vite + React + Tailwind CSS.
Готово, коли на сторінці є 20 карток із постером, назвою серіала, роком випуска і жанра. Поки дані завантажуються, видно індикатор завантаження. Якщо запит до API не вдався, з'являється повідомлення про помилку (перевірити можна при імітації збою мережі або невірного ендпоінту).
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Каталог серіалів з TVMaze

##### Context

Репозиторій порожній: є тільки `NOTES.md` і один коміт. Потрібна сторінка-каталог із 20 картками серіалів на Vite + React + Tailwind CSS. Дані беремо з TVMaze API.
Рішення користувача:

- Показуємо 20 серіалів із найвищим рейтингом зі сторінки `/shows?page=0`.
- Сезони не показуємо.
- Текст інтерфейсу англійською.
- Мова — JS. Тести — Vitest.
- Node 23.1.0 не оновлюємо. Беремо `vitest@3` і `jsdom@26`, бо ці версії підтримують Node 23.

Що перевірено в API:

- `/shows?page=0` повертає 240 шоу. У кожного є поля `name`, `premiered` ("YYYY-MM-DD"), `genres[]`, `image{medium,original}|null` і `rating.average|null`.
- CORS увімкнено.
- Ліміт — 20 запитів за 10 с. Нам потрібен один запит.

##### Steps

###### 0. NOTES.md

- Додати розділ `## Feature 1` з підрозділами `### Prompt`, `### Plan changes` і `### Plan`.
- У Prompt вставити промпт без змін.
- У Plan changes написати зміни, які просив користувач, або None.
- У Plan вставити цей план, але з заголовками на три рівні нижче.

###### 1. Каркас проєкту

- Створити шаблон `npx create-vite@9 <scratchpad>/app --template react` у scratchpad.
- Скопіювати шаблон у корінь репозиторію. `NOTES.md` і `.git` не чіпати.
- Виконати `npm install`.
- Встановити Tailwind 4: `npm i -D tailwindcss @tailwindcss/vite`.
- У `vite.config.js` додати плагін `tailwindcss()`.
- У `src/index.css` залишити тільки `@import "tailwindcss";`.
- Видалити демо-файли шаблону: `src/App.css`, `src/assets/react.svg`, `public/vite.svg` (і посилання на них).
- Встановити тести: `npm i -D vitest@3 jsdom@26 @testing-library/react @testing-library/jest-dom`.
- У `vite.config.js` додати `test: { environment: 'jsdom', setupFiles: './src/setupTests.js' }`.
- У `package.json` додати скрипт `"test": "vitest run"`.

###### 2. Код

- `src/api/tvmaze.js`
  - `const BASE_URL = import.meta.env.VITE_TVMAZE_BASE_URL ?? 'https://api.tvmaze.com'`.
  - `fetchTopRatedShows(signal)` робить `fetch(`${BASE_URL}/shows?page=0`, { signal })`.
  - Якщо `!res.ok`, кидає `Error` зі статусом.
  - Відкидає шоу з `rating.average === null`. Сортує решту за спаданням рейтингу. Повертає `slice(0, 20)`.
- `src/App.jsx`
  - Має стани `status` (`loading | error | success`), `shows` і `error`.
  - `useEffect` створює `AbortController`. Аборт під час unmount не вважаємо помилкою.
  - Рендерить заголовок "TV Shows Catalog".
  - Залежно від стану рендерить `<Loader/>`, `<ErrorMessage/>` або сітку `<ShowCard/>`. Сітка: `grid-cols-2 sm:3 md:4 lg:5`.
- `src/components/Loader.jsx`: спінер на Tailwind (`animate-spin`) і текст "Loading shows…". Має `role="status"`.
- `src/components/ErrorMessage.jsx`: текст "Failed to load shows. Please try again later." і деталі помилки. Має `role="alert"`.
- `src/components/ShowCard.jsx` (`<article>`)
  - Постер `image.medium` з `alt={name}` і `loading="lazy"`. Якщо `image === null`, показує сірий блок "No image".
  - Назва.
  - Рік: `premiered.slice(0,4)`. Якщо `premiered` немає, рік не показуємо.
  - Жанри: `genres.join(', ')`. Якщо масив порожній, жанри не показуємо.

###### 3. Тести (`src/App.test.jsx`, `fetch` мокаємо через `vi.stubGlobal`)

- Поки запит триває, видно індикатор завантаження.
- Мок повертає 25 шоу. На сторінці 20 карток (`article`), і перша картка — шоу з найвищим рейтингом.
- Картка показує назву, рік і жанри.
- Відповідь з `ok: false` (404) показує повідомлення про помилку.
- Відхилений `fetch` (`TypeError`, збій мережі) показує повідомлення про помилку.
- Шоу без `image`, `premiered` і `genres` показує картку з "No image" без року і жанрів.

##### Verification

1. Запустити `npm run lint`, `npm test` і `npm run build`.
2. Запустити `npm run dev` (5173). У Chrome (Claude in Chrome) відкрити нову вкладку на `http://localhost:5173`:
   - зробити скриншот;
   - порахувати `article` через JS: очікую 20;
   - перевірити, що в кожній картці є постер (`img`), назва, рік і жанри;
   - прочитати консоль.
3. Індикатор завантаження: оновити сторінку і одразу через JS перевірити `[role=status]`. Якщо не встигну спіймати, скажу, що це підтверджує тільки тест.
4. Невірний ендпоінт: `VITE_TVMAZE_BASE_URL=https://api.tvmaze.com/wrong npm run dev -- --port 5174`. Очікую повідомлення про помилку (404).
5. Збій мережі: `VITE_TVMAZE_BASE_URL=http://localhost:9 npm run dev -- --port 5175`. Очікую повідомлення про помилку (fetch rejected).
6. Для кроків 4 і 5 зробити скриншоти і прочитати консоль. Навести помилки консолі дослівно. Мережева помилка в консолі для цих сценаріїв очікувана.
7. Зупинити dev-сервери.

Коміт не роблю, поки користувач не попросить.

##### Decisions

- Змінна `VITE_TVMAZE_BASE_URL` (тільки для перевірки збою) задається в командному рядку. Файл `.env` не створюю.
- Шоу без рейтингу виключаємо з топ-20.
- Сьогодні всі 20 шоу з топу мають постер і жанри. Запасні варіанти ("No image", приховані рік і жанри) потрібні на майбутнє.

### Code review

`/code-review` не знайшов важливих багів. Він знайшов 5 дрібних зауважень (nit):

1. `src/api/tvmaze.js:14`: якщо API повертає 200 і тіло не масив, користувач бачить внутрішню помилку «shows.filter is not a function». Рішення: виправити.
2. `src/api/tvmaze.js:1`: якщо `VITE_TVMAZE_BASE_URL` порожня, `??` не підставляє адресу TVMaze. Слеш у кінці змінної дає `//shows`. Рішення: виправити.
3. `vitest.config.js:6`: налаштування тестів винесено в окремий `vitest.config.js`, а план казав додати їх у `vite.config.js`. Рішення: не вибрано для виправлення.
4. `.gitignore:13`: файл `.env` не ігнорується, ігнорується тільки `*.local`. Рішення: виправити.
5. `src/App.test.jsx:70`: тест «hides missing poster, year and genres» рахує всі `<p>` у картці і впаде, якщо в картку додати інший `<p>`. Рішення: виправити.

### After review

- Виправити пункти 1, 2, 4 і 5 з код-рев'ю.

### Browser check

- Відкрила `http://localhost:5173` і зачекала 2 с: 20 карток, у кожній є завантажений постер, назва, рік і жанри; перші три — Breaking Bad (2008), Firefly (2002), Game of Thrones (2011).
- Перезавантажила `http://localhost:5173` і одразу перевірила індикатор через JS: індикатора вже не було, було 20 карток (індикатор у браузері не побачила).
- Відкрила `http://localhost:5174` (`VITE_TVMAZE_BASE_URL=https://api.tvmaze.com/wrong`): «Failed to load shows. Please try again later. Failed to fetch», 0 карток.
- Відкрила `http://localhost:5175` (`VITE_TVMAZE_BASE_URL=http://localhost:9`): те саме повідомлення, 0 карток; у Network запит завершився `net::ERR_UNSAFE_PORT`.
- Перезавантажила сторінки на 5173, 5174 і 5175 з увімкненим читанням консолі: у консолі тільки `[vite] connecting...` і `[vite] connected.`, помилок немає.
- Навела курсор на картку Firefly: картка піднялася на 4 px (`translate: 0px -4px`), тінь збільшилася, сусідні картки не змінилися, помилок у консолі немає.

## Feature 2

### Prompt

Додай над каталогом поле пошуку за назвою серіала.
Якщо пошук іде через API, використай наявну функцію запиту з tvmaze.js.
Коли нічого не знайдено, сторінка показує повідомлення про це.
Готово, коли сторінка показує всі знайдені серіали по пошуковому слову. Або повідомлення про відсутність серіалів по запиту.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 2» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Пошук серіалів за назвою

##### Context

Каталог зараз показує тільки топ-20 серіалів з `/shows?page=0`. Потрібне поле пошуку за назвою над каталогом. Сторінка має показати всі знайдені серіали або повідомлення, що нічого не знайдено.

Рішення користувача:

- Шукаємо через API `/search/shows?q=`.
- Із `fetchTopRatedShows` виносимо спільну функцію `request()`. Її використовують `fetchTopRatedShows` і нова `searchShows`.
- Пошук запускається за Enter або кнопкою Search.
- Порожнє поле повертає топ-20.

Що перевірено в API:

- `/search/shows?q=girls` повертає 10 об'єктів `{ score, show }`. `show` має ті самі поля, що й у каталозі (`id`, `name`, `premiered`, `genres`, `image`, `rating`).
- Запит без збігів повертає `200` і `[]`.
- CORS увімкнено (`access-control-allow-origin: *`).
- API повертає не більше 10 результатів. Тому «всі знайдені» означає всі, що повернув API (до 10).

##### Steps

###### 0. NOTES.md

- Додати розділ `## Feature 2` з підрозділами `### Prompt`, `### Plan changes` і `### Plan`.
- У Prompt вставити промпт без змін.
- У Plan changes написати зміни, які просив користувач, або None.
- У Plan вставити цей план, але з заголовками на три рівні нижче.

###### 1. `src/api/tvmaze.js`

- Додати `request(path, signal)`:
  - робить `fetch(`${BASE_URL}${path}`, { signal })`;
  - якщо `!res.ok`, кидає `Error(`Request failed with status ${res.status}`)`;
  - якщо тіло не масив, кидає `Error('Unexpected response format')`;
  - повертає масив.
- `fetchTopRatedShows(signal)` викликає `request('/shows?page=0', signal)`. Фільтр, сортування і `slice(0, 20)` залишаються як є.
- Нова `searchShows(query, signal)`:
  - викликає `request(`/search/shows?q=${encodeURIComponent(query)}`, signal)`;
  - повертає `results.map((r) => r.show)` у порядку API (за релевантністю).

###### 2. `src/components/SearchForm.jsx` (новий)

- `<form role="search">` з `onSubmit`. Викликає `preventDefault()` і `onSearch(value.trim())`.
- `<input type="search">` з `aria-label="Search shows by title"` і `placeholder="Search by title…"`. Значення зберігається в локальному стані форми.
- `<button type="submit">Search</button>`.
- Стилі Tailwind у тій самій темі (slate / amber).

###### 3. `src/App.jsx`

- Новий стан `query` (відправлений запит, після `trim`).
- `useEffect` залежить від `[query]`:
  - порожній `query` → `fetchTopRatedShows(signal)`;
  - інакше → `searchShows(query, signal)`.
  - Логіка `AbortController`, `success` і `error` залишається як є.
- `handleSearch(q)`: якщо `q === query`, нічого не робить. Інакше `setStatus('loading')` і `setQuery(q)`. Так стан не змінюється синхронно в ефекті, а попередній запит скасовується.
- `<SearchForm onSearch={handleSearch} />` рендериться між заголовком і каталогом.
- Якщо `status === 'success'`, `shows` порожній і `query` не порожній, показати повідомлення `No shows found for "<query>".` (`<p data-testid="no-results">`). Сітку в цьому разі не рендерити.
- Текст інтерфейсу англійською, як і решта сторінки.

###### 4. Тести

- `src/api/tvmaze.test.js`:
  - `searchShows('the office')` викликає `https://api.tvmaze.com/search/shows?q=the%20office`;
  - `searchShows` повертає масив `show` з `{ score, show }` у порядку API.
- `src/App.test.jsx` (`fetch` мокається залежно від URL):
  - поле пошуку і кнопка Search є над каталогом;
  - запит «girls» + submit показує всі знайдені картки (наприклад, 3 з мока) і не показує картки з топу;
  - запит без збігів (`[]`) показує `No shows found for "…"` і 0 карток;
  - submit порожнього поля після пошуку знову показує топ-20;
  - помилка API під час пошуку показує `role="alert"`.
- Наявні тести не змінюю. Вони мають пройти без змін.

##### Verification

1. Запустити `npm run lint`, `npm test` і `npm run build`.
2. Запустити `npm run dev` (5173). У Chrome (Claude in Chrome) відкрити нову вкладку на `http://localhost:5173`:
   - перевірити, що поле пошуку стоїть над каталогом, а каталог показує 20 карток;
   - ввести `girls`, натиснути Enter: порахувати `article` через JS, порівняти назви з відповіддю `curl https://api.tvmaze.com/search/shows?q=girls` (очікую ту саму кількість, до 10), зробити скриншот;
   - ввести `zzqqxxnotashow`, натиснути кнопку Search: очікую повідомлення `No shows found for "zzqqxxnotashow".` і 0 карток, зробити скриншот;
   - очистити поле і натиснути Search: очікую знову 20 карток;
   - прочитати консоль і мережеві запити. Навести помилки консолі дослівно.
3. Зупинити dev-сервер.

Коміт не роблю, поки користувач не попросить.

##### Decisions

- Перевірка «тіло не масив» переходить у `request()`, бо обидва ендпоінти повертають масив.
- Повторний submit того самого запиту не робить новий запит до API.
- Результати пошуку не сортуються за рейтингом і не обрізаються. Порядок — як у API.
- Під час пошуку показуються той самий `Loader` («Loading shows…») і той самий `ErrorMessage` («Failed to load shows…»).

### Code review

`/code-review` знайшов 3 проблеми: 1 важливу (important) і 2 дрібні (nit). Тести і lint він не запускав.

1. `src/App.jsx:35` (important): після помилки запиту той самий запит не можна повторити. `handleSearch` нічого не робить, якщо `nextQuery === query`, навіть коли `status === 'error'`. Рішення: виправити.
2. `src/App.jsx:47` (nit): якщо топ-20 порожній, під формою нічого не видно — ні карток, ні повідомлення. Рішення: виправити.
3. `src/api/tvmaze.js:35` (nit): якщо в результатах пошуку є елемент без `show`, `ShowCard` падає і сторінка стає порожньою. Рішення: виправити.

### After review

- Виправити пункти 1, 2 і 3 з код-рев'ю.
- Якщо по пошуковому слову нічого не знайдено, сторінка показує повідомлення. Коли користувач видаляє пошукове слово, показувати топ-20.

### Browser check

- Відкрила `http://localhost:5173`: поле пошуку стоїть над каталогом, 20 карток, перша — Breaking Bad; у консолі тільки `[vite] connecting...` і `[vite] connected.`
- Клікнула в поле, ввела `girls`, натиснула Enter: 10 карток (Girls, GIRLS, Gilmore Girls, Derry Girls…); через JS порівняла назви з відповіддю `https://api.tvmaze.com/search/shows?q=girls` — список той самий і в тому самому порядку.
- Виділила текст у полі, ввела `zzqqxxnotashow`, клікнула Search: 0 карток і повідомлення `No shows found for "zzqqxxnotashow".`
- Виділила текст у полі, видалила його клавішею Delete, клікнула Search: 20 карток, перша — Breaking Bad, повідомлення немає.
- Клікнула в поле, ввела `the office`, натиснула Enter: 10 карток; у Network запит `GET https://api.tvmaze.com/search/shows?q=the%20office` зі статусом 200; помилок у консолі немає.
- Після виправлень за рев'ю відкрила `http://localhost:5173` (сервер PID 19186, запущений не мною), клікнула в поле, ввела `zzq`, натиснула Enter: 1 картка.
- Стерла `zzq` трьома натисканнями Backspace, Search не натискала: поле порожнє, 20 карток, перша — Breaking Bad; помилок у консолі немає.

## Feature 3

### Prompt

Додай перемикач світлої і темної теми.
Вибрана тема зберігається після перезавантаження сторінки.
Готово, коли в верхній частині сайту є перемикач теми. По дефолту обрана світла тема - світлий приємний фон і темний колір тексту. Якщо перемекнути перемикач - тема міняється на темну - темний фон і світлий текст. Кольори приємні, читабельні в контрасті. Якщо обрана темна тема, при перезавантаженні сторінки вона залишається, так само і світла.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 3» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Перемикач світлої і темної теми

##### Context

Зараз сайт має тільки темні кольори (`bg-slate-900`, `text-slate-100`), вони жорстко задані в компонентах. Потрібен перемикач теми у верхній частині сайту. За замовчуванням — світла тема. Вибір зберігається після перезавантаження.

Рішення користувача:

- Перемикач — switch з іконками: ☀ ліворуч, ☾ праворуч. Стоїть праворуч від заголовка «TV Shows Catalog».
- Якщо користувач ще не обирав тему, завжди показуємо світлу. Системну тему (`prefers-color-scheme`) не враховуємо.

Що є в проєкті:

- Tailwind CSS v4 (`@tailwindcss/vite` 4.3.5), `src/index.css` містить тільки `@import "tailwindcss";`.
- У Tailwind v4 варіант `dark:` за замовчуванням іде від системної теми. Щоб керувати ним класом, потрібен `@custom-variant dark (&:where(.dark, .dark *));`.

##### Steps

###### 0. NOTES.md

- Додати розділ `## Feature 3` з підрозділами `### Prompt`, `### Plan changes` і `### Plan`.
- У Prompt вставити промпт без змін.
- У Plan changes написати зміни, які просив користувач, або None.
- У Plan вставити цей план, але з заголовками на три рівні нижче.

###### 1. Механізм теми

- `src/index.css`: додати `@custom-variant dark (&:where(.dark, .dark *));`.
- `index.html`: у `<head>` додати маленький inline-скрипт. Він читає `localStorage.getItem('theme')`. Якщо значення `'dark'`, додає клас `dark` на `<html>`. Обгорнути в `try/catch` (localStorage може бути недоступний). Скрипт виконується до першого малювання, тому темна тема не «блимає» світлою при перезавантаженні.
- Ключ у localStorage: `theme`, значення `'light'` або `'dark'`.

###### 2. `src/components/ThemeToggle.jsx` (новий)

- Початковий стан: `document.documentElement.classList.contains('dark')`.
- `<button type="button" role="switch" aria-checked={isDark} aria-label="Dark theme">`.
- Вигляд: ☀ — доріжка з повзунком — ☾. Повзунок ліворуч у світлій темі, праворуч у темній. Анімація `transition`, з `motion-reduce:transition-none`.
- Клік: перемикає клас `dark` на `<html>` і записує тему в localStorage (у `try/catch`).

###### 3. Кольори (Tailwind-класи, світла тема + `dark:`)

Темна тема залишається як зараз. Світла:

| Елемент | Світла | Темна (як зараз) |
|---|---|---|
| Фон сторінки / текст | `bg-slate-50` / `text-slate-900` | `slate-900` / `slate-100` |
| Картка | `bg-white`, `shadow-md`, hover `shadow-slate-300` | `slate-800`, hover `shadow-black/60` |
| «No image» | `bg-slate-200 text-slate-500` | `slate-700` / `slate-400` |
| Рік, вторинний текст | `text-slate-600` | `slate-400` |
| Жанри | `text-amber-700` | `amber-300/80` |
| Поле пошуку | `bg-white border-slate-300`, placeholder `slate-400`, focus `amber-500` | як зараз |
| Кнопка Search | `bg-amber-400 text-slate-900` (однакова в обох) | як зараз |
| Loader | `border-slate-300 border-t-amber-500`, текст `slate-600` | як зараз |
| Помилка | `text-red-700`, `border-red-500/40 bg-red-50` | як зараз |

Файли: `src/App.jsx`, `src/components/ShowCard.jsx`, `SearchForm.jsx`, `Loader.jsx`, `ErrorMessage.jsx`. Змінюю тільки класи кольорів.

Ціль контрасту: основний текст ≥ 7:1, вторинний ≥ 4.5:1 (WCAG AA).

###### 4. `src/App.jsx`

- Обгорнути заголовок у `<header className="mb-8 flex items-center justify-between gap-4">` з `<h1>` і `<ThemeToggle />`. `mb-8` переходить з `h1` на `header`.

###### 5. Тести (`src/components/ThemeToggle.test.jsx`)

- `afterEach`: прибрати клас `dark` з `<html>` і `localStorage.clear()`.
- Без збереженої теми: `aria-checked="false"`, на `<html>` немає `dark`.
- Клік: `aria-checked="true"`, на `<html>` є `dark`, `localStorage.theme === 'dark'`.
- Другий клік: повертає світлу тему, `localStorage.theme === 'light'`.
- Якщо `<html>` вже має `dark` (як після inline-скрипту), перемикач рендериться увімкненим.
- `App.test.jsx`: перемикач `role="switch"` є в `header`.
- Наявні тести не змінюю.

Inline-скрипт з `index.html` у jsdom не тестується. Його перевіряю в браузері.

##### Verification

1. Запустити `npm run lint`, `npm test` і `npm run build`.
2. Запустити `npm run dev` (5173). У Chrome (Claude in Chrome) відкрити нову вкладку на `http://localhost:5173`, перед цим очистити `localStorage.theme`:
   - очікую світлу тему, перемикач праворуч від заголовка; скриншот;
   - через JS порахувати контраст основного тексту, року і жанрів на картці;
   - клікнути перемикач: очікую темну тему, `localStorage.theme === 'dark'`; скриншот;
   - перезавантажити сторінку: очікую темну тему і увімкнений перемикач;
   - клікнути перемикач, перезавантажити: очікую світлу тему;
   - перевірити світлу тему для пошуку без результатів і поля пошуку (скриншот);
   - прочитати консоль. Навести помилки дослівно.
3. Зупинити dev-сервер.

Коміт не роблю, поки користувач не попросить.

##### Decisions

- Тема керується класом `dark` на `<html>` + `dark:`-варіантами Tailwind. Нової бібліотеки чи контексту React не додаю.
- Inline-скрипт в `index.html` — щоб темна тема не блимала при перезавантаженні.
- Темна тема лишається такою, як зараз.
- Підпис перемикача (`aria-label`) англійською, як решта UI.
