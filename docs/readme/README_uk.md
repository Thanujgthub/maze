<div align="center">

<img src="../../assets/icon.svg" alt="Логотип Maze" width="140" />

# Maze: інвентар навичок за запитом для ШІ-агентів

**Один компактний каталог. Завантаження за запитом.**

Надайте будь-якому MCP-агенту для програмування 257 перевірених експертних навичок у 8 галузях — без засмічення диска та перевантаження контексту.<br />
Навички залишаються віддаленими, доки завдання справді їх не потребуватиме, а потім завантажуються із зафіксованого коміту GitHub в обмежений локальний кеш.

[![Зірки GitHub](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Перевірені навички](https://img.shields.io/badge/vetted%20skills-257%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](../../LICENSE)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · **Українська** · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Почати роботу" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Повний посібник" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Участь у розробці" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: компактний каталог із 257 перевірених навичок із завантаженням за запитом, пошуком BM25F з урахуванням намірів, інспектором навичок та обмеженим LRU-кешем." width="1000" />

<sub>257 перевірених навичок у каталозі розміром ~397 КБ. Файли завантажуються лише тоді, коли цього вимагає завдання, і не перевищують установлений ліміт сховища.</sub>

</div>

## Що робить Maze

Навичка агента (skill) — це тека з файлом `SKILL.md`, яка навчає ШІ-агента для програмування якісно виконувати певний тип роботи. В інтернеті опубліковано понад мільйон навичок, і встановлення десятків із них заповнює диск та захаращує кожну сесію.

Maze перетворює це на **інвентар за запитом**. Він постачається з компактним каталогом із **257 перевірених навичок** у **8 галузях**, локально зіставляє запити за допомогою пошуку BM25F з урахуванням намірів, сканує кожен файл на ризиковані шаблони й завантажує навичку з її зафіксованого коміту GitHub лише тоді, коли завдання справді її потребує. Використовуйте його через MCP, нативні хуки запитів, CLI або локальну панель керування з 4 вкладками.

<a id="get-started"></a>
## Почати роботу

Потрібен **Node.js 20 або новіший**.

### 1. Клонування та встановлення

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Необов'язково: прив'яжіть команду `maze` глобально на вашому комп'ютері, щоб запускати `maze` з будь-якої теки)*

```bash
npm link
```

### 2. Підключення ваших ШІ-агентів для програмування

```bash
node bin/maze.js init          # виявляє встановлених агентів і підключає Maze
node bin/maze.js doctor        # перевіряє Node, каталог, кеш, агентів, браузер і ffmpeg
```

`maze init` спершу створює резервну копію наявної конфігурації агента та підтримує **12+ інструментів**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode та Zed.

Щоб відключити пізніше:

```bash
node bin/maze.js uninstall all
```

### 3. Відкриття локальної панелі керування

```bash
node bin/maze.js ui
```

Панель керування прослуховує лише `127.0.0.1`, використовує секретний токен для кожного запуску й дає змогу переглядати всі 257 навичок, тестувати промпти в реальному часі, запускати збірки та порівнювати результати «до» і «після».

## Приклади роботи

### Створення з нуля або покращення наявного git-репозиторію

<img src="../dashboard-create.png" alt="Вкладка Build у Maze із полем для промпта, 8 галузями навичок, стартовими наборами та режимами New folder / Enhance git repo." width="800" />

Оберіть галузь або один із 6 вбудованих стартових наборів (Starter Packs), перегляньте точний список навичок, які підключить Maze, і запустіть завдання в новій теці або безпечно в ізольованій гілці `git worktree`, не чіпаючи ваше робоче дерево.

### Сліпе порівняння «до і після»

Увімкніть **Show before and after proof** (або передайте `--compare` у CLI), щоб виконати той самий промпт із навичками Maze і без них в ізольованих теках, а потім наосліп оцінити обидва результати за п'ятьма критеріями галузі. Кожен результат впливає на подальше ранжування навичок.

### Інвентар навичок і наборів із живим тестером промптів

<img src="../dashboard-inventory.png" alt="Вкладка інвентарю навичок і наборів у Maze з використанням кешу, живим тестером промптів, фільтрами галузей і діями Inspect/Download." width="800" />

Переглядайте `SKILL.md`, зафіксований SHA коміту, перелік файлів і ліцензію будь-якої навички **ще до завантаження**. Тестуйте будь-який промпт локально на тому самому санітайзері, захисті від заперечень і пошуку BM25F, які використовує хук промптів.

### Підключення 12 агентів і стан системи

<img src="../dashboard-agents.png" alt="Вкладка агентів і стану системи в Maze із перевірками середовища Node, статусу каталогу, браузера/FFmpeg та картками підключення в один клік для виявлених агентів." width="800" />

Переглядайте всі виявлені ШІ-інструменти, шляхи до їхніх конфігурацій, статус підключення MCP і статус хуків промптів на одному екрані — а також підключайте/відключайте їх в один клік і запускайте `maze sync`.

## Як працює Maze

Maze дотримується трьох суворих правил:

1. **Інвентар, а не встановлення.** `catalog/catalog.json` містить лише метадані (~397 КБ для 257 навичок, прив'язаних до точних комітів GitHub). Файли завантажуються в `~/.maze/cache` при першому використанні й автоматично витісняються за принципом LRU після перевищення ліміту сховища (типово `200 MB`), крім навичок, захищених через `keep`.
2. **Навички доповнюють, а не обмежують.** Maze пропонує щонайбільше 5 навичок як необов'язкові довідники фахівця. Ваш запит і судження агента завжди на першому місці; нерелевантні промпти не повертають нічого.
3. **Текст навички не вважається довіреним.** Maze ніколи не виконує файли навичок. Кожне завантаження перевіряє шляхи та розміри, сканує файли на ризиковані шаблони (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) і не передає агентам позначені неперевірені навички.

<a id="what-maze-covers"></a>
## Що охоплює Maze

| Галузь | ID | Навички | Основне |
|---|---|---:|---|
| **Відео та анімація** | `video` | 22 | HyperFrames, Remotion, **Sculta** (headless Rust 3D-рушій), FFmpeg, моушн-дизайн Lottie, субтитри й короткі відео |
| **Сайти та вебдизайн** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, доступність WCAG 2.2, Core Web Vitals |
| **Застосунки та розробка проєктів** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, конструктор MCP, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D та ігри** | `3d` | 41 | **Sculta**, Three.js та R3F, Godot 4, Unity 6, PixiJS v8, пайплайни glTF-асетів, CAD build123d |
| **Документи та презентації** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, діаграми Mermaid, ADR, runbook-и та технічні тексти |
| **Дані та графіки** | `data` | 19 | Статистична точність, візуалізація matplotlib/plotly, патерни PyTorch, глибокі дослідження, Search Console та RevOps |
| **Маркетинг і контент** | `marketing` | 32 | Технічне й AI SEO, діагностика платної реклами, відстеження конверсій, копірайтинг, соцмережі та email-ланцюжки |
| **Якість коду** | `quality` | 32 | Аудити безпеки, тестування Playwright і Vitest, TDD, систематичне зневадження, найкращі практики Go та Swift |
| **Економія токенів** | — | 19 | caveman, ponytail, handoff, Graphify, agent-browser, DuckDB, Defuddle, ast-grep, LiteParse |

*(6 навичок охоплюють дві галузі, що разом дає **257 унікальних перевірених навичок**.)*

## Що ще є в комплекті

### Інструменти MCP для агентів

| Інструмент | Що робить |
|---|---|
| `maze_find` | Знаходить до 5 відповідних навичок локально (і за `remote: true` додатково шукає на `skills.sh`). Повертає порожній результат, якщо нічого не підходить. |
| `maze_inspect` | Показує `SKILL.md`, зафіксований SHA коміту, список файлів і ліцензію без кешування та без запуску витіснення кешу. |
| `maze_use` | Завантажує навичку із зафіксованого коміту в `~/.maze/cache`, сканує її та повертає інструкції. |
| `maze_box` | Виводить перелік галузей або найкращих навичок однієї галузі й за потреби зберігає вибір у `maze.json`. |
| `maze_compare` | Генерує звіт сліпого порівняння «до і після» з результатів двох збірок і записує підсумок. |

### Інтерфейс командного рядка (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # пошук у каталозі (або на skills.sh з --remote)
maze inspect <id>                                        # перегляд SKILL.md без кешування
maze use <id> [--unvetted]                               # завантаження в ~/.maze/cache
maze box [field] [sub...]                                # перегляд галузей або найкращих навичок
maze ls | keep <id> | rm <id> | cap <MB>                 # керування локальним кешем
maze sync [--dir path]                                   # встановлення зафіксованих навичок із maze.json у .agents/ та .claude/
maze build "<topic>" --field id [--compare | --enhance]  # запуск збірки агентом (з опціональним сліпим порівнянням)
maze ui [--port n]                                       # відкриття локальної панелі керування
maze serve [--port n] [--host 127.0.0.1]                 # запуск HTTP-сервера Streamable /mcp лише для читання
```

### Портативна командна конфігурація (`maze.json` + `maze sync`)

Закомітьте крихітний `maze.json` у будь-який репозиторій, щоб кожен у команді отримував точно ті самі зафіксовані навички через `maze sync` — охайно спроєктовані в `.agents/skills/` та `.claude/skills/` без додавання мегабайтів файлів навичок у репозиторій.

> Additional details (English): [Token savers & data-upload notes](../../README.md#token-savers) · [Questions / FAQ](../../README.md#questions) · [Security Policy](../../SECURITY.md)

## Документація

- [Повний посібник](../GUIDE.md): докладний огляд панелі керування з 4 вкладками, `maze sync`, власних навичок, стартових наборів (Starter Packs) і `maze serve`.
- [Посібник із участі в розробці](../../CONTRIBUTING.md): локальне налаштування, запуск тестів, додавання/перевірка навичок і процес pull request.
- [Критерії оцінювання навичок](../../scripts/SCOUT.md): як кандидати до каталогу оцінюються, отримують бали та проходять перевірку безпеки.
- [Політика безпеки](../../SECURITY.md): модель безпеки, правила сканера та відповідальне повідомлення про вразливості.

## Участь у розробці

Ми раді вашій участі! Локальне налаштування й тести описано в [CONTRIBUTING.md](../../CONTRIBUTING.md). Перегляньте також наш [Кодекс поведінки](../../CODE_OF_CONDUCT.md).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Історія зірок Maze на GitHub" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Ліцензія

Maze поширюється за [ліцензією MIT](../../LICENSE). Навички з каталогу зберігають власні ліцензії: див. [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md).
