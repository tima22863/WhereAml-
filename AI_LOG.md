# AI_LOG — Команда 03 «WhereAmI?»

> Документація роботи з ШІ-агентом для **UI Product Sprint**.
> Правило: фіксувати лише реальні виклики, промпти, перевірки, помилки та виправлення (нічого не вигадувати).

---

## 1. Загальна конфігурація
- **Агент:** Antigravity (Gemini)
- **Підключені інструменти (MCP):**
  - `trello_trello` (Trello MCP) — створення дошки, списків, карток і чеклістів
  - `figma_figma` (Figma MCP) — перевірка доступу та зчитування макетів
- **Шлях до спільного skill:** `.gemini/skills/whereami-audit/SKILL.md`
- **Посилання на дошку Trello:** https://trello.com/b/VObO7ZA0/whereami-ui-product-sprint-%D0%BA%D0%BE%D0%BC%D0%B0%D0%BD%D0%B4%D0%B0-03

---

## 2. Зведена таблиця внеску учасників
| Учасник | Роль | Задачі з агентом | Статус записів (мін. 1) |
| :--- | :--- | :--- | :--- |
| **Тимофій** | Frontend Developer | Налаштування Trello MCP, спроба імпорту Figma, створення `SKILL.md` та `AI_LOG.md` | ✅ Є записи |
| **Пащенко Кирил** | UI/UX Designer | Дизайн-рев’ю макетів у Figma через `whereami-audit` | ⏳ Очікується |
| **Євтушок Кирил** | PM & UX Researcher (Маркетолог) | Аналіз 3 конкурентів, Product Brief, сценарії та перевірка через `whereami-audit` | ⏳ Очікується |

---

## 3. Журнал сесій та викликів

### Запис #1 — Генерація промптів та створення дошки в Trello (Trello MCP)
- **Дата:** 2026-12-09
- **Учасник:** Тимофій (Frontend Developer)
- **Ключовий промпт:** *«зроби промпт для 3 команди проєкт»*, *«зроби таблицю трело»*, *«загрузи це на трело»*, *«у нас є я тимофій дизайнер пащенко кирил і маркетолог євтушок кирил зроби нам задачі»*
- **Використані інструменти (MCP):**
  - `trelloReadMember` (`get_me`), `trelloReadWorkspace` (`list`)
  - `trelloWriteBoard` (`create`), `trelloWriteList` (`create` × 5)
  - `trelloWriteCard` (`create` × 20, `update` × 19), `trelloWriteChecklist` (`create` × 8, `add_item` × 20)
- **Результат:** Створено дошку `WhereAmI? — UI Product Sprint (Команда 03)` з 5 списками, 20 картками, чеклістами для Sprint 1 і розподілом задач між Тимофієм, Пащенком Кирилом та Євтушком Кирилом.
- **Помилка та її вирішення:** Під час масового оновлення карток 20-та картка (`20. Презентація та репетиція захисту`) отримала ліміт запитів від Trello (`Too Many Requests`). Картки 1–19 оновлено успішно, про обмеження повідомлено користувача.

### Запис #2 — Спроба зчитати макет із Figma (Figma MCP)
- **Дата:** 2026-12-09
- **Учасник:** Тимофій (Frontend Developer)
- **Ключовий промпт:** *«https://www.figma.com/design/AVWbIEeUaj7CDOx1c8TSCw/WhereAmI--... зроби код для цього дизайну»*
- **Використані інструменти (MCP):** `figma_figma` (`get_metadata`, `get_design_context`, `whoami`)
- **Помилка / Блокер:** Отримано помилку доступу: `Looks like you don't have edit access to this file`. Через `whoami` підтверджено, що підключений акаунт `timofijpergun@gmail.com` має лише `View`-доступ.
- **Рішення:** Зафіксовано вимогу надати права `Can edit` у Figma (або зробити копію файлу в Drafts / передати скриншоти).

### Запис #3 — Створення спільного командного skill (`whereami-audit`) та авто-логування
- **Дата:** 2026-12-13
- **Учасник:** Тимофій (Frontend Developer)
- **Ключовий промпт:** *«Кароче сделай универсальний скил для троих людей судя по чату»*, *«автоматично заповнюй AI_LOG.md»*
- **Результат:** Створено `.gemini/skills/whereami-audit/SKILL.md` для всіх 3 ролей (`design`, `code`, `pm`) та правило `.gemini/rules/auto-ai-log.md` для автоматичного поповнення `AI_LOG.md`; у `SKILL.md` додано обов’язковий крок автоматичного запису звітів у `AI_LOG.md`.

### Запис #4 — Повторна спроба доступу до макета у Figma (Figma MCP)
- **Дата:** 2026-12-13
- **Учасник:** Команда (активний Figma-акаунт: Тимофій Пергун, `timofijpergun@gmail.com`)
- **Ключовий промпт:** Посилання на макет `https://www.figma.com/design/AVWbIEeUaj7CDOx1c8TSCw/WhereAmI--%E2%80%94-UI-Product-Sprint?node-id=1-5&m=dev&t=mIcqWk6NKiNnustc-1` після авторизації в плагіні Figma.
- **Використані інструменти (MCP):** `figma_figma` (`get_metadata`, `get_screenshot`, `whoami`).
- **Помилка / Блокер:** Отримано помилку `Figma could not access the requested file` для `fileKey: AVWbIEeUaj7CDOx1c8TSCw` (`nodeId: 1:5`). Через `whoami` підтверджено акаунт `timofijpergun@gmail.com` (`seat: View`, `tier: starter`). Користувачу повідомлено про необхідність надати доступ до файлу або передати скриншот/копію макета.

### Запис #5 — Відкриття макета Figma та зняття скриншотів через вбудований браузер
- **Дата:** 2026-12-13
- **Учасник:** Команда
- **Ключовий промпт:** *«зроби скрін шоти сам»*
- **Використані інструменти:** Субагент `browser` (`https://www.figma.com`), `read_file` для перегляду знятих скриншотів.
- **Результат:** Макет `WhereAmI? — UI Product Sprint` успішно відкрито у режимі перегляду (view-only) без блокування входу. Зафіксовано сторінки файлу (`01 — Foundations`, `02 — Design System` з 14 компонентами на вузлі `1:5` та `03 — Screens (360 / 768 / 1440)` з екранами `01`–`08` і станами). Під час попереднього візуального огляду `02 — Design System` помічено вихід тексту за межі компонентів у `Phrase Card`, `Toast / Error Banner` та `Empty State`.

### Запис #6 — Генерація та верифікація веб-додатку «WhereAmI?» за макетами Figma
- **Дата:** 2026-12-16
- **Учасник:** Тимофій (Frontend Developer)
- **Ключовий промпт:** *«2»* (генерація коду за макетами Figma), *«зробив щось?»*
- **Створені/оновлені файли:** `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `public/sw.js`, `src/main.tsx`, `src/App.tsx`, `src/types.ts`, `src/data/demoData.ts`, `src/utils/storage.ts`, `src/styles/tokens.css`, `src/styles/app.css`, `src/components/DesignSystem.tsx`, `src/components/Navigation.tsx`, `src/screens/TouristScreens.tsx`, `src/screens/PanicScreens.tsx`.
- **Результат перевірки (`npm run build` + Playwright):**
  - Збірка `tsc -b && vite build` завершилася успішно (`✓ built in 1.86s`).
  - У headless Chrome (`playwright-core`) на `http://127.0.0.1:4173` перевірено ширини `360×800`, `768×1024`, `1440×900` (`scrollWidth <= innerWidth` без горизонтального скролу, `0` помилок консолі, `0` помилок сторінки).
  - Підтверджено перемикач режимів (`Турист` / `Я загубився` з темною Low-Battery темою), картки фраз, SOS-довідник, симуляцію помилки GPS із ручним вибором орієнтиру, збереження маршруту в `localStorage` та роботу після `context.setOffline(true)` + `page.reload()` через Service Worker (`whereami-offline-v3`).

### Запис #7 — Інтеграція справжньої карти (Leaflet + OpenStreetMap) та офлайн-навігації
- **Дата:** 2026-12-16
- **Учасник:** Тимофій (Frontend Developer)
- **Ключовий промпт:** *«зроби справжню карту з офлайн навігацією»*
- **Створені/оновлені файли:** `package.json` (`leaflet`, `@types/leaflet`), `src/types.ts`, `src/data/demoData.ts`, `src/utils/routing.ts`, `src/components/OfflineMap.tsx`, `src/styles/app.css`, `src/screens/TouristScreens.tsx`, `src/screens/PanicScreens.tsx`, `src/App.tsx`, `public/sw.js` (`whereami-offline-v4`, `whereami-tiles-v1`).
- **Результат перевірки (`npm run build` + Playwright):**
  - Збірка `tsc -b && vite build` успішна (`✓ built in 3.35s`).
  - Підтверджено реальну карту Leaflet з OpenStreetMap, реальні координати точок Києва, розрахунок дистанцій/азимутів/часу ходьби (`haversineMeters`), `navigator.geolocation` із fallback на ручний орієнтир, кешування тайлів карти (`Офлайн-карта готова (8/8 тайлів у кеші)`) та відображення маршруту й карти в офлайні (`context.setOffline(true)` + `page.reload()`).
  - Перевірено відсутність горизонтального скролу на `360px` та `1440px` (`0` помилок сторінки).

### Запис #8 — Перенесення карти й орієнтирів на Житомир + додавання власних орієнтирів
- **Дата:** 2026-12-16
- **Учасник:** Тимофій (Frontend Developer)
- **Ключовий промпт:** *«зроби більше орієнтирів і зроби, щоб людина могла сама вводити орієнтири по місту Житомир, а не Київ»*
- **Створені/оновлені файли:** `src/data/demoData.ts` (12 реальних орієнтирів Житомира та маршрут `Соборний майдан · Вокзал Житомир`), `src/components/AddLandmarkForm.tsx`, `src/components/OfflineMap.tsx` (центр Житомир `50.2565, 28.6665` + вибір точки кліком на карті), `src/utils/storage.ts`, `src/types.ts`, `src/screens/TouristScreens.tsx`, `src/screens/PanicScreens.tsx`, `src/App.tsx`.
- **Результат перевірки (`npm run build` + Playwright):**
  - Збірка `tsc -b && vite build` успішна (`✓ built in 3.94s`).
  - У Playwright підтверджено заголовок `Карта Житомира`, додавання власного орієнтиру (`Зупинка Гімназія №3`), збереження у `localStorage` після перезавантаження (`13 місць · Offline`), `0` помилок сторінки та відсутність горизонтального скролу на `360px`.

### Запис #9 — Розширення бази Житомира до 220 орієнтирів із пошуком (без форми додавання)
- **Дата:** 2026-12-16
- **Учасник:** Тимофій (Frontend Developer)
- **Ключовий промпт:** *«не форма для створення орієнтирів а додай більше 200 орієнтирів щоб людина за допомогою пошуку могла найти їй потрібний орієнтир»*
- **Створені/оновлені файли:** `src/data/zhytomyrPlaces.ts` (220 орієнтирів по Житомиру: 30 ключових об’єктів + 190 орієнтирів уздовж 19 реальних вулиць і районів), `src/data/demoData.ts`, `src/components/OfflineMap.tsx`, `src/screens/TouristScreens.tsx` (пошук по всіх 220 орієнтирах у каталозі та швидкий пошук на карті + пагінація списку), `src/App.tsx`; видалено `src/components/AddLandmarkForm.tsx`.
- **Результат перевірки (`npm run build` + Playwright):**
  - Збірка `tsc -b && vite build` успішна (`✓ built in 3.58s`).
  - У Playwright підтверджено `220 місць · Offline` у каталозі та `220 точок · OSM` на карті, відсутність форми додавання, роботу пошуку (`Чуднівська`, `Крошня`, `Політехніка`), `0` помилок сторінки та `scrollWidth <= innerWidth` на `360px`.

### Запис #10 — Маршрут до академії IT STEP (Житомир) і закріплення в каталозі
- **Дата:** 2026-12-16
- **Учасник:** Тимофій (Frontend Developer)
- **Ключовий промпт:** *«і зроби маршрут до академії it step і закріпи його в каталозі»*
- **Створені/оновлені файли:** `src/data/zhytomyrPlaces.ts` (`Академія IT STEP (Житомир)`, вул. Перемоги, 29), `src/data/demoData.ts` (`IT_STEP_ROUTE_STEPS`, закріплений маршрут `route-zhytomyr-it-step`), `src/screens/TouristScreens.tsx` (закріплена картка маршруту у верхній частині каталогу), `src/App.tsx`, `src/utils/storage.ts`.
- **Результат перевірки (`npm run build` + Playwright):**
  - Збірка `tsc -b && vite build` успішна (`✓ built in 2.87s`).
  - У Playwright підтверджено закріплену картку `Маршрут: До академії IT STEP`, наявність орієнтиру `Академія IT STEP (Житомир)`, перехід у `Крок 1 з 3` з картою Leaflet, `0` помилок сторінки та `scrollWidth <= innerWidth` на `360px`.

### Запис #11 — Створення інтерактивної презентації проєкту зі скріншотами ПК/мобільної версій, описом Skill, MCP та аналізом ринку
- **Дата:** 2026-12-20
- **Учасник:** Команда
- **Ключовий промпт:** *«зроби мені презетацію нашого проєкту з скрінами як на вигляді пк і телефон з розказами про скіл мцп і аналіз ринку»*
- **Створені/оновлені файли:** `presentation.html` (10-слайдова інтерактивна HTML-презентація з підтримкою клавіш `←`/`→`, повноекранного режиму та друку в PDF), `presentation-assets/` (10 реальних скріншотів у `1440×900` та `360×800`: `pc-home.png`, `pc-map.png`, `pc-catalog.png`, `pc-panic.png`, `pc-phrases.png`, `mob-home.png`, `mob-map.png`, `mob-catalog.png`, `mob-panic.png`, `mob-phrases.png`).
- **Використані інструменти:** `vite preview` (`127.0.0.1:4173`), headless Chrome (`chrome.exe` + CDP) для зняття скріншотів ПК і мобільної версій, `search_web` для перевірки ринкових даних 2025–2026 та конкурентів (Google Maps, Maps.me, Organic Maps).
- **Результат перевірки:** Усі 10 скріншотів знято й візуально перевірено, `presentation.html` відкрито та перевірено у headless Chrome (`1440×900`).

---

## 4. Запуски спільного skill (`whereami-audit`) — мінімум 2 запуски
*(Сюди автоматично додаватимуться звіти після запусків `whereami-audit` на різних екранах/задачах.)*
