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
