# Онлайн-кінотеатр

Курсова робота з дисципліни «Документування програмного забезпечення та шаблони проектування»
(НУ «Львівська Політехніка», варіант 17).

Автор: Мамчур Максим. Репозиторій: https://github.com/Mamchurmax/online-cinema-coursework

## Опис

Вебзастосунок онлайн-кінотеатру:

- каталог фільмів і серіалів (метадані з TMDB) з пошуком і фільтрами: жанр, рік, країна, тип, сортування;
- онлайн-перегляд у різній якості (HLS: 360p / 720p / 1080p), продовження з місця зупинки;
- реєстрація, вхід (JWT) і профілі користувачів; історія переглядів, «Вибране», сповіщення;
- підписки **Free** (до 720p, pre-roll реклама) і **Premium** (до 1080p, без реклами); mock-оплата;
- рекомендації на основі історії переглядів (три алгоритми);
- адмін-панель: тайтли, сезони, епізоди, відео, реклама, тарифи, користувачі, платежі, **звіти з графіками**:
  популярні фільми та жанри, активність користувачів, дохід від підписок.

## Стек

- **Backend:** Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2.0, Alembic, PostgreSQL 17, JWT
- **Frontend:** React, Vite, TypeScript, React Router, TanStack Query, hls.js, Recharts
- **Інфраструктура:** Docker Compose (db, backend, frontend на nginx), ffmpeg
- **Документація:** PlantUML (`docs/uml/`, PNG у `docs/uml/png/`)

## Швидкий старт з нуля

Потрібні [Docker Desktop](https://www.docker.com/products/docker-desktop/) (запущений) і Git. Інше (Python, Node.js,
PostgreSQL, ffmpeg) встановлювати не треба: усе працює в контейнерах. Команди однакові для PowerShell, Git Bash
і терміналу Linux/macOS; виконуйте їх у корені репозиторію. Весь запуск займає 10–15 хвилин, більшу частину часу
забирає перша збірка образів.

**1. Отримайте код.**

```bash
git clone https://github.com/Mamchurmax/online-cinema-coursework.git
cd online-cinema-coursework
```

**2. Створіть `.env`.** Якщо разом із роботою ви отримали готовий файл `env.txt`, перейменуйте його на `.env`,
покладіть у корінь репозиторію (поруч із `docker-compose.yml`) і переходьте до кроку 3: логін і пароль адміністратора
вказані в ньому (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).

Інакше скопіюйте приклад і заповніть три рядки **до** першого запуску (контейнер читає `.env` під час створення):

```bash
cp .env.example .env
```

| Рядок | Що вписати |
|---|---|
| `JWT_SECRET_KEY` | будь-який випадковий рядок щонайменше з 32 символів |
| `ADMIN_PASSWORD` | пароль адміністратора, щонайменше 8 символів (логін — `ADMIN_EMAIL`, за замовчуванням `admin@cinema.local`) |
| `TMDB_API_TOKEN` | токен TMDB для імпорту каталогу: надісланий автором разом із роботою або власний ([як отримати](#імпорт-каталогу-з-tmdb)) |

**3. Запустіть систему.** Перша збірка триває 3–5 хвилин; міграції бази застосовуються автоматично.

```bash
docker compose up -d --build
```

**4. Створіть тарифи Free / Premium і адміністратора.**

```bash
docker compose exec backend python -m scripts.seed
```

**5. Імпортуйте каталог із TMDB** (близько 20 секунд, ~40 фільмів і серіалів, зокрема 4 демо-фільми Blender).

```bash
docker compose exec backend python -m scripts.import_tmdb
```

**6. Підготуйте відео й прив'яжіть його до фільмів.** Швидкий варіант за 1–2 хвилини створює хвилинні тестові
відео для чотирьох демо-фільмів (360p / 720p / 1080p) і рекламний ролик; з ними працює весь функціонал плеєра.
Справжні фільми Blender можна завантажити пізніше, див. [Демо-відео](#демо-відео-hls).

```bash
docker compose run --rm backend bash scripts/make_test_videos.sh
```

```bash
docker compose exec backend python -m scripts.register_videos
```

**7. (Необов'язково) Додайте демо-активність**, щоб звіти в адмінці одразу мали дані: 14 тестових глядачів
(`@demo.local`) з переглядами, «Вибраним» і оплатами за останні два місяці.

```bash
docker compose exec backend python -m scripts.demo_data
```

Прибрати її можна командою `docker compose exec backend python -m scripts.demo_data --remove`.

**8. Відкрийте http://localhost:3000.**

- Увійдіть як `ADMIN_EMAIL` / `ADMIN_PASSWORD`: у меню з'явиться «Адмінка» (http://localhost:3000/admin).
- Щоб побачити тариф Free (реклама перед фільмом, якість до 720p), зареєструйте звичайного користувача й відкрийте
  Big Buck Bunny, Sintel, Tears of Steel або Elephants Dream (на картці позначка «▶ Онлайн»).
- Premium (1080p без реклами) оформлюється на сторінці «Тарифи»: оплата імітується, оберіть сценарій `success`.
- Документація REST API (Swagger): http://localhost:8000/docs.

### Що перевірити після запуску

| Функція | Де |
|---|---|
| Каталог, пошук, фільтри за жанром, роком, країною, типом | головна сторінка |
| Онлайн-перегляд у різній якості, реклама для Free | демо-фільми з позначкою «▶ Онлайн» |
| Реєстрація, вхід, профіль, «Продовжити перегляд», історія | «Реєстрація», «Історія» |
| Підписки Free / Premium, оплата (success / pending / failed) | «Тарифи» → «Оформити Premium» |
| Рекомендації на основі переглядів | рядок «Рекомендовано для вас» на головній |
| «Вибране» | кнопка «♡ У вибране» на сторінці тайтлу, розділ «Вибране» |
| Сповіщення | дзвіночок у шапці (після оплати) |
| Адмін-частина: тайтли, сезони, епізоди, відео, реклама, тарифи, користувачі, платежі | http://localhost:3000/admin |
| Звіти: популярні фільми й жанри, активність, дохід (графіки, CSV) | «Адмінка» → «Звіти» |

### Корисні команди

```bash
docker compose ps                # стан контейнерів
docker compose logs -f backend   # логи backend
docker compose down              # зупинити (дані БД зберігаються у volume pgdata)
docker compose up -d             # запустити знову
docker compose down -v           # зупинити й видалити дані БД (потім знову кроки 3–7)
```

### Змінні оточення

| Змінна | Призначення |
|---|---|
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | облікові дані PostgreSQL у Docker |
| `POSTGRES_PORT`, `BACKEND_PORT`, `FRONTEND_PORT` | порти на хості (5432 / 8000 / 3000) |
| `DATABASE_URL` | лише для запуску backend поза Docker; у Compose задається автоматично |
| `CORS_ORIGINS` | дозволені джерела для dev-сервера Vite |
| `JWT_SECRET_KEY` | секрет підпису токенів: `python -c "import secrets; print(secrets.token_urlsafe(48))"` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | час життя токена (за замовчуванням 60 хв) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | адміністратор, якого створює `scripts.seed` |
| `TMDB_API_TOKEN` | API Read Access Token TMDB для імпорту каталогу |

> Після зміни `.env` контейнер треба **пересоздати**, а не просто перезапустити — інакше він не побачить нових значень:
> `docker compose up -d --force-recreate backend`.

### Тарифи й адміністратор

`scripts.seed` створює тарифи **Free** (0 грн, до 720p, з рекламою) і **Premium** (до 1080p, без реклами) та
адміністратора з `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Без пароля адміністратор не створюється. Інший email:

```bash
docker compose exec backend python -m scripts.seed --admin-email boss@example.com
```

Ціни, період і якість тарифів потім змінюються в адмінці («Тарифи»). Зробити адміністратором наявного користувача
можна там само, у розділі «Користувачі».

### Імпорт каталогу з TMDB

Потрібен **API Read Access Token** TMDB. Якщо токен не надіслано разом із роботою, отримайте власний:
зареєструйтеся на https://www.themoviedb.org (безкоштовно), у налаштуваннях акаунта відкрийте розділ
https://www.themoviedb.org/settings/api і скопіюйте **API Read Access Token** (довгий рядок, що починається з `eyJ`).
Впишіть його в `.env` (`TMDB_API_TOKEN=...`). Якщо система вже запущена, пересоздайте backend:
`docker compose up -d --force-recreate backend`.

Варіанти імпорту:

```bash
docker compose exec backend python -m scripts.import_tmdb                  # демо-фільми Blender + по 1 сторінці популярних фільмів і серіалів
docker compose exec backend python -m scripts.import_tmdb --movies 603 680 # конкретні фільми за TMDB id
docker compose exec backend python -m scripts.import_tmdb --series 1399 --max-seasons 1
docker compose exec backend python -m scripts.import_tmdb --popular-movies 3 --popular-series 2
docker compose exec backend python -m scripts.import_tmdb --anime-movies 1 --anime-series 2 --no-demo   # популярне японське аніме
```

Повторний імпорт безпечний: наявні тайтли оновлюються за `tmdb_id`, дублікати не створюються.
Метадані завантажуються українською, а якщо перекладу немає — англійською (назви, описи, назви епізодів).
Ток-шоу, мильні опери, новини й реаліті-шоу пропускаються; для довгих серіалів зберігається до 100 епізодів на сезон (`--max-episodes`).
Окремі тайтли можна імпортувати й з адмінки («Тайтли» → «Імпорт з TMDB»).

### Демо-відео (HLS)

Відео не зберігаються в git (папка `media/` у `.gitignore`). Є два способи їх отримати.

**Тестові відео (швидко).** `scripts/make_test_videos.sh` генерує ffmpeg-ом хвилинну тестову картинку з назвою фільму
й годинником для кожного з чотирьох демо-фільмів і перекодовує її так само, як справжнє відео. Окремим аргументом
можна задати тривалість у секундах:

```bash
docker compose run --rm backend bash scripts/make_test_videos.sh 120
```

**Справжні фільми Blender** (відкриті фільми Blender Foundation, ліцензія CC BY: Big Buck Bunny, Sintel, Tears of
Steel, Elephants Dream). Скрипт сам завантажує їх із https://download.blender.org у `media/source`, розпаковує
й перекодовує; це ~2,8 ГБ і 20–40 хвилин. Папки, де вже є відео (зокрема тестове), скрипт пропускає, тому тестові
треба спершу видалити:

```bash
docker compose run --rm backend rm -rf /media/hls/big-buck-bunny /media/hls/sintel /media/hls/tears-of-steel /media/hls/elephants-dream
```

```bash
docker compose run --rm backend python -m scripts.fetch_blender_movies
```

```bash
docker compose exec backend python -m scripts.register_videos
```

Перерване завантаження можна просто запустити ще раз: уже завантажені файли повторно не качаються.

Обидва варіанти використовують `transcode.sh`: він робить якості 360p / 720p / 1080p (лише ті, що не перевищують
оригінал) і master-плейлист `master.m3u8`; `make_ad.sh` генерує 10-секундний рекламний ролик. Будь-яке своє відео
можна перекодувати так само й прив'язати до фільму чи епізоду в адмінці («Відео» / сторінка тайтлу):

```bash
docker compose run --rm backend bash scripts/transcode.sh /media/source/my-video.mp4 /media/hls/my-video
```

## Як користуватися

### Глядач

- **Каталог** — пошук за назвою, фільтри (жанр, рік, країна, фільм/серіал), сортування; на головній — рядок рекомендацій
  з вкладками «Для вас» / «За жанрами» / «Популярне».
- **Сторінка тайтлу** — опис, жанри, сезони й епізоди, кнопки «Дивитися» і «У вибране».
- **Плеєр** (`/watch/:id`) — меню якості (недоступні на тарифі позначені 🔒), pre-roll реклама на Free, прогрес
  зберігається кожні 10 с, «Продовжити перегляд» на головній, історія — `/history`.
- **Тарифи й оплата** (`/plans` → `/checkout`) — оплата імітується: на сторінці оплати оберіть сценарій
  `success` (одразу успішно), `pending` (очікує відповіді банку — кнопка «Симулювати відповідь банку» або рішення
  адміністратора) чи `failed`. Після успішної оплати підписка активується, приходить сповіщення (дзвіночок).

### Адміністратор (`/admin`)

| Розділ | Що можна робити |
|---|---|
| Тайтли | створення, редагування, видалення; імпорт з TMDB; сезони й епізоди; прив'язка відео |
| Відео | прив'язані відео й вільні папки `media/hls` |
| Платежі | платежі в стані `pending`: підтвердити або відхилити |
| Тарифи | назва, ціна, період, максимальна якість, реклама |
| Користувачі | пошук, зміна ролі, видалення (користувача з платежами видалити не можна) |
| Реклама | ролики pre-roll і їх активність |
| **Звіти** | популярні фільми та жанри, активність користувачів, дохід від підписок за період |

Звіти будуються за обраний період (7 / 30 / 90 днів, рік або довільні дати, до 366 днів; дні за UTC; періоди
довші за 92 дні групуються по місяцях). Кожен звіт містить ключові показники, графіки (Recharts) і таблицю, яку
можна завантажити як CSV. Той самий JSON віддає API: `GET /api/v1/admin/reports/{popularity|activity|revenue}?date_from=2026-11-01&date_to=2026-11-30`.

### Щоденне завдання підписок

Нагадування за 3 дні та 1 день до кінця підписки і закриття прострочених підписок:

```bash
docker compose exec backend python -m scripts.check_subscriptions
```

Запускайте раз на день (cron / Планувальник завдань Windows).

## Архітектура

Шари backend: **router** (`app/api/v1`) → **service** (`app/services`, уся бізнес-логіка) → **repository**
(`app/repositories`, запити SQLAlchemy) → **model** (`app/models`). Схеми запитів і відповідей — Pydantic (`app/schemas`).

### GoF-патерни

| Патерн | Де | Роль |
|---|---|---|
| Singleton | `core/config.py` — `Settings` | єдина конфігурація застосунку |
| Builder | `services/catalog/query_builder.py` — `CatalogQueryBuilder` | покроково будує запит каталогу з фільтрів |
| Adapter | `services/importers/tmdb_adapter.py` — `TmdbAdapter` | відповіді TMDB → доменні дані (`CatalogSource`) |
| Strategy | `services/streaming/policies.py` — `FreePolicy`, `PremiumPolicy` | тарифні політики: реклама, максимальна якість |
| Proxy | `services/streaming/access_proxy.py` — `StreamAccessProxy` | віддає master-плейлист лише з дозволеними якостями |
| Observer | `services/events/` — `EventBus` + слухачі | `TitleWatched`, `PaymentSucceeded`, `SubscriptionExpiring` → статистика, підписка, сповіщення |
| Factory Method | `services/payments/factory.py` — `PaymentProviderFactory` | створює платіжного провайдера (mock) |
| State | `services/payments/states.py` — `PendingState`, `SucceededState`, `FailedState` | переходи статусу платежу |
| Strategy | `services/recommendations/strategies.py` — `GenreBasedStrategy`, `PopularityStrategy`, `HybridStrategy` | алгоритми рекомендацій |
| Template Method | `services/reports/base.py` — `BaseReport` → `PopularityReport`, `ActivityReport`, `RevenueReport` | `build()` = collect → aggregate → format |

Як вони працюють разом: Builder знаходить фільм → Proxy з тарифною Strategy видає потік → Observer фіксує перегляд →
Recommendation Strategy використовує історію → Template Method будує звіт. Окремо: Factory створює провайдера →
State веде платіж → Observer активує підписку.

### Діаграми (`docs/uml/`)

| Файл | Зміст |
|---|---|
| `use-case.puml` | варіанти використання (клієнт і адміністратор) |
| `class.puml` | діаграма класів усієї системи (огляд: усі класи й зв'язки, без полів і методів) |
| `class-catalog.puml` | каталог та імпорт: Builder, Adapter, Singleton |
| `class-playback.puml` | перегляд: Strategy (тарифні політики), Proxy, Observer |
| `class-billing.puml` | оплата й підписки: Factory Method, State, Observer |
| `class-recommendations.puml` | рекомендації: Strategy |
| `class-reports.puml` | звіти: Template Method |
| `_style.iuml` | спільний стиль: кольори патернів і легенда (однакова на всіх діаграмах класів) |
| `er.puml` | схема бази даних |
| `sequence-playback.puml`, `sequence-payment.puml` | перегляд відео й оплата підписки |

PNG генеруються PlantUML (потрібна Java):

```bash
java -DPLANTUML_LIMIT_SIZE=16384 -jar plantuml.jar -tpng -o png docs/uml/*.puml
```

### Структура репозиторію

```
backend/
  app/
    api/v1/        REST API (auth, catalog, playback, billing, recommendations, admin, reports)
    core/          конфігурація (Singleton), БД, безпека (JWT, хеш паролів)
    models/        моделі SQLAlchemy
    schemas/       схеми Pydantic
    repositories/  доступ до даних
    services/      бізнес-логіка й патерни
  alembic/         міграції
  scripts/         seed, import_tmdb, register_videos, demo_data, check_subscriptions,
                   make_test_videos.sh, fetch_blender_movies, transcode.sh, make_ad.sh
  tests/           pytest
frontend/src/      api/ components/ pages/ hooks/ admin/ (адмінка — окремий lazy-чанк)
media/             вихідні відео й HLS (не в git)
docs/uml/          діаграми PlantUML
```

## Розробка

### Backend локально

Потрібен Python 3.12. База даних — з Docker Compose:

```bash
cp .env.example .env
docker compose up -d db
cd backend
python -m venv .venv
.venv/Scripts/activate        # Windows (Git Bash); у Linux/macOS: source .venv/bin/activate
pip install -r requirements-dev.txt
alembic upgrade head
uvicorn app.main:app --reload
```

### Тести

Тести використовують SQLite у пам'яті, не потребують PostgreSQL і не читають `.env` (164 тести):

```bash
cd backend
.venv/Scripts/python -m pytest -q
```

### Frontend локально

Потрібен Node.js 22 LTS або новіший. Backend має працювати на `localhost:8000` (локально або через `docker compose up -d backend`).

```bash
cd frontend
npm ci
npm run dev          # http://localhost:5173, запити /api проксуються на backend
npm run build        # перевірка типів і production-збірка
```

## Типові проблеми

| Симптом | Рішення |
|---|---|
| `docker: command not found` | встановіть і запустіть Docker Desktop; на Windows за потреби додайте до PATH `%LOCALAPPDATA%\Programs\DockerDesktop\resources\bin` |
| `failed to connect to the docker API` / `daemon is not running` | Docker Desktop не запущений: запустіть його й дочекайтеся статусу «Engine running» |
| `port is already allocated` під час запуску | порт 3000, 8000 або 5432 зайнятий іншою програмою: змініть `FRONTEND_PORT`, `BACKEND_PORT` чи `POSTGRES_PORT` у `.env` і запустіть знову |
| каталог порожній | не виконано крок 5 (імпорт із TMDB) або в `.env` немає `TMDB_API_TOKEN` |
| backend не бачить нового значення з `.env` | `docker compose up -d --force-recreate backend` |
| імпорт TMDB пише, що токена немає | перевірте `TMDB_API_TOKEN` у `.env` і пересоздайте backend |
| «Онлайн-перегляд цього тайтлу поки недоступний» / немає позначки «▶ Онлайн» | виконайте крок 6: `make_test_videos.sh`, потім `scripts.register_videos` (після імпорту каталогу) |
| звіти в адмінці порожні | на новій базі ще немає переглядів і оплат: виконайте крок 7 (`scripts.demo_data`) або поклацайте сайт самі |
| немає пункту «Адмінка» | увійдіть як адміністратор; створіть його через `scripts.seed` з `ADMIN_PASSWORD` |
| забули пароль адміністратора | змініть `ADMIN_PASSWORD` у `.env`, пересоздайте backend і запустіть `scripts.seed` ще раз |

## Відомі обмеження

- iOS Safari не відтворює відео (hls.js потребує Media Source Extensions); у настільних браузерах і на Android усе працює.
- Сегменти й варіантні плейлисти в `/media/hls` — статичні файли; Proxy захищає master-плейлист, через який плеєр їх знаходить.
- Оплата імітується (mock-провайдер); реальний платіжний шлюз підключається новою фабрикою (Factory Method).
- Історія переглядів зберігає останню позицію в кожному відео, тому звіт активності рахує день останнього перегляду.
