<div align="center">

<img src="../../assets/icon.svg" alt="Логотип Maze" width="140" />

# Maze: инвентарь навыков по требованию для ИИ-агентов

**Один компактный каталог. Загрузка по требованию.**

Предоставьте любому MCP-агенту для программирования 257 проверенных экспертных навыков в 8 областях — без захламления диска и перегрузки контекста.<br />
Навыки остаются удалёнными, пока задача действительно не потребует их, а затем загружаются из зафиксированного коммита GitHub в ограниченный локальный кэш.

[![Звёзды GitHub](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Проверенные навыки](https://img.shields.io/badge/vetted%20skills-257%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](../../LICENSE)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · **Русский** · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Начать работу" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Полное руководство" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Участие в разработке" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: компактный каталог из 257 проверенных навыков с загрузкой по требованию, поиском BM25F с учётом намерений, инспектором навыков и ограниченным LRU-кэшем." width="1000" />

<sub>257 проверенных навыков в каталоге размером ~397 КБ. Файлы скачиваются только тогда, когда того требует задача, и не выходят за пределы вашего лимита хранилища.</sub>

</div>

## Что делает Maze

Навык агента (skill) — это каталог с файлом `SKILL.md`, который обучает ИИ-агента для программирования качественно выполнять определённый вид работы. В сети опубликовано более миллиона навыков, и установка даже нескольких десятков из них забивает диск и загромождает каждую сессию.

Maze превращает это в **инвентарь по требованию**. Он поставляется с компактным каталогом из **257 проверенных навыков** в **8 областях**, локально сопоставляет запросы с помощью поиска BM25F с учётом намерений, проверяет каждый файл на опасные шаблоны и скачивает навык из зафиксированного коммита GitHub только тогда, когда задача действительно в нём нуждается. Работайте с ним через MCP, нативные хуки запросов, CLI или локальную панель управления с 4 вкладками.

<a id="get-started"></a>
## Начало работы

Требуется **Node.js 20 или новее**.

### 1. Клонирование и установка

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Необязательно: привяжите команду `maze` глобально, чтобы запускать `maze` из любой папки)*

```bash
npm link
```

### 2. Подключение ваших ИИ-агентов для программирования

```bash
node bin/maze.js init          # находит установленных агентов и подключает Maze
node bin/maze.js doctor        # проверяет Node, каталог, кэш, агентов, браузер и ffmpeg
```

`maze init` предварительно создаёт резервную копию существующей конфигурации агента и поддерживает **12+ инструментов**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode и Zed.

Чтобы отключить позже:

```bash
node bin/maze.js uninstall all
```

### 3. Открытие локальной панели управления

```bash
node bin/maze.js ui
```

Панель управления слушает только `127.0.0.1`, использует одноразовый секретный токен при каждом запуске и позволяет просматривать все 257 навыков, тестировать промпты в реальном времени, запускать сборки и сравнивать результаты «до» и «после».

## Возможности в действии

### Создание с нуля или улучшение существующего git-репозитория

<img src="../dashboard-create.png" alt="Вкладка Build в Maze с полем ввода промпта, 8 областями навыков, стартовыми наборами и режимами New folder / Enhance git repo." width="800" />

Выберите область или один из 6 встроенных стартовых наборов (Starter Packs), просмотрите точный список навыков, которые подключит Maze, и запустите задачу либо в новой папке, либо безопасно в изолированной ветке `git worktree`, не затрагивая ваше рабочее дерево.

### Слепое доказательство «до и после»

Включите **Show before and after proof** (или передайте `--compare` в CLI), чтобы выполнить один и тот же промпт с навыками Maze и без них в изолированных папках, а затем вслепую оценить оба результата по пяти критериям области. Каждый результат влияет на дальнейшее ранжирование навыков.

### Инвентарь навыков и наборов с проверкой промптов в реальном времени

<img src="../dashboard-inventory.png" alt="Вкладка инвентаря навыков и наборов в Maze с отображением использования кэша, живым тестером промптов, фильтрами по областям и действиями Inspect/Download." width="800" />

Изучите `SKILL.md`, зафиксированный SHA коммита, список файлов и лицензию любого навыка **до скачивания**. Протестируйте любой промпт локально с тем же санитайзером, защитой от отрицаний и алгоритмом BM25F, которые использует хук промптов.

### Подключение 12 агентов и состояние системы

<img src="../dashboard-agents.png" alt="Вкладка агентов и состояния системы в Maze с проверками среды Node, статуса каталога, браузера/FFmpeg и карточками подключения в один клик для найденных агентов." width="800" />

Просматривайте все обнаруженные ИИ-инструменты, пути к их конфигурациям, статус подключения MCP и статус хуков промптов на одном экране — а также подключайте/отключайте их в один клик и запускайте `maze sync`.

## Как устроен Maze

Maze придерживается трёх строгих правил:

1. **Инвентарь, а не установка.** `catalog/catalog.json` хранит только метаданные (~397 КБ для 257 навыков, привязанных к точным коммитам GitHub). Файлы скачиваются в `~/.maze/cache` при первом использовании и автоматически вытесняются по принципу LRU при превышении лимита хранилища (по умолчанию `200 MB`), за исключением навыков, защищённых командой `keep`.
2. **Навыки дополняют, а не ограничивают.** Maze предлагает не более 5 навыков в качестве необязательных справочников специалиста. Ваш запрос и суждение агента всегда на первом месте; нерелевантные промпты ничего не возвращают.
3. **Текст навыка не считается доверенным.** Maze никогда не исполняет файлы навыков. При каждой загрузке проверяются пути и размеры, выполняется сканирование на опасные шаблоны (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`), а отмеченные непроверенные навыки не передаются агентам.

<a id="what-maze-covers"></a>
## Что охватывает Maze

| Область | ID | Навыки | Основные направления |
|---|---|---:|---|
| **Видео и анимация** | `video` | 22 | HyperFrames, Remotion, **Sculta** (headless Rust 3D-движок), FFmpeg, моушн-дизайн Lottie, субтитры и короткие ролики |
| **Сайты и веб-дизайн** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, доступность WCAG 2.2, Core Web Vitals |
| **Приложения и разработка проектов** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, конструктор MCP, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D и игры** | `3d` | 41 | **Sculta**, Three.js и R3F, Godot 4, Unity 6, PixiJS v8, пайплайны glTF-ассетов, CAD build123d |
| **Документы и презентации** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, диаграммы Mermaid, ADR, runbook-и и техническая документация |
| **Данные и графики** | `data` | 19 | Статистическая точность, визуализация matplotlib/plotly, паттерны PyTorch, глубокие исследования, Search Console и RevOps |
| **Маркетинг и контент** | `marketing` | 32 | Техническое и AI SEO, диагностика платной рекламы, отслеживание конверсий, копирайтинг, соцсети и email-цепочки |
| **Качество кода** | `quality` | 32 | Аудит безопасности, тестирование Playwright и Vitest, TDD, систематическая отладка, лучшие практики Go и Swift |
| **Экономия токенов** | — | 19 | caveman, ponytail, handoff, Graphify, agent-browser, DuckDB, Defuddle, ast-grep, LiteParse |

*(6 навыков охватывают две области, итого **257 уникальных проверенных навыков**.)*

## Что ещё есть в комплекте

### Инструменты MCP для агентов

| Инструмент | Что делает |
|---|---|
| `maze_find` | Находит до 5 подходящих навыков локально (и при `remote: true` дополнительно ищет на `skills.sh`). Возвращает пустой результат, если ничего не подходит. |
| `maze_inspect` | Показывает `SKILL.md`, зафиксированный SHA коммита, список файлов и лицензию без кэширования и вытеснения кэша. |
| `maze_use` | Скачивает навык из зафиксированного коммита в `~/.maze/cache`, сканирует его и возвращает инструкции. |
| `maze_box` | Выводит список областей или лучших навыков выбранной области и при необходимости сохраняет выбор в `maze.json`. |
| `maze_compare` | Создаёт отчёт слепого сравнения «до и после» по результатам двух сборок и фиксирует итог. |

### Интерфейс командной строки (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # поиск по каталогу (или по skills.sh с флагом --remote)
maze inspect <id>                                        # предпросмотр SKILL.md без кэширования
maze use <id> [--unvetted]                               # скачивание в ~/.maze/cache
maze box [field] [sub...]                                # обзор областей или лучших навыков
maze ls | keep <id> | rm <id> | cap <MB>                 # управление локальным кэшем
maze sync [--dir path]                                   # установка зафиксированных навыков из maze.json в .agents/ и .claude/
maze build "<topic>" --field id [--compare | --enhance]  # запуск сборки агентом (с опциональным слепым сравнением)
maze ui [--port n]                                       # открытие локальной панели управления
maze serve [--port n] [--host 127.0.0.1]                 # запуск HTTP-сервера Streamable /mcp только для чтения
```

### Переносимая конфигурация команды (`maze.json` + `maze sync`)

Зафиксируйте крошечный `maze.json` в любом репозитории, чтобы все участники команды получали точно такой же набор зафиксированных навыков через `maze sync` — аккуратно проецируемый в `.agents/skills/` и `.claude/skills/` без добавления мегабайтов файлов навыков в git.

> Additional details (English): [Token savers & data-upload notes](../../README.md#token-savers) · [Questions / FAQ](../../README.md#questions) · [Security Policy](../../SECURITY.md)

## Документация

- [Полное руководство](../GUIDE.md): подробный разбор 4-вкладочной панели управления, `maze sync`, пользовательских навыков, стартовых наборов (Starter Packs) и `maze serve`.
- [Руководство для контрибьюторов](../../CONTRIBUTING.md): локальная настройка, запуск тестов, добавление и проверка навыков, а также процесс создания pull request.
- [Критерии оценки навыков](../../scripts/SCOUT.md): как кандидаты в каталог оцениваются, ранжируются и проверяются на безопасность.
- [Политика безопасности](../../SECURITY.md): модель безопасности, правила сканера и ответственное сообщение об уязвимостях.

## Участие в разработке

Мы рады вашему участию! Локальная настройка и тесты описаны в [CONTRIBUTING.md](../../CONTRIBUTING.md). Ознакомьтесь также с нашим [Кодексом поведения](../../CODE_OF_CONDUCT.md).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="История звёзд Maze на GitHub" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Лицензия

Maze распространяется по [лицензии MIT](../../LICENSE). Навыки из каталога сохраняют собственные лицензии: см. [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md).
