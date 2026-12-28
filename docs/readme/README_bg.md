<div align="center">

<img src="../../assets/icon.svg" alt="Лого на Maze" width="140" />

# Maze: Инвентар на умения при поискване за ИИ агенти

**Един компактен каталог. Зарежда се при поискване.**

Осигурете на всеки MCP агент за програмиране 238 проверени експертни умения в 8 области — без да запълвате диска си или да претоварвате контекста.<br />
Уменията остават отдалечени, докато дадена задача не ги изиска, след което се изтеглят от фиксиран GitHub commit в ограничен локален кеш.

[![Звезди в GitHub](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Проверени умения](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![Частен преглед](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · **Български** · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Първи стъпки" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Пълно ръководство" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Принос към проекта" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: един компактен каталог от 238 проверени умения, зареждани при поискване, с търсене BM25F според намерението, инспектор на умения и ограничен LRU кеш." width="1000" />

<sub>238 проверени умения в каталог от ~371 KB. Файловете се изтеглят само когато задачата ги изисква и остават под лимита ви за съхранение.</sub>

</div>

## Какво прави Maze

Умението на агент (skill) е папка с файл `SKILL.md`, която учи ИИ агент за програмиране как да върши добре даден вид работа. В интернет има над един милион публични умения и инсталирането на десетки от тях запълва диска и претрупва всяка сесия.

Maze превръща това в **инвентар при поискване**. То предлага компактен каталог от **238 прегледани умения** в **8 области**, съпоставя заявките локално с търсене BM25F според намерението, сканира всеки файл за рискови шаблони и изтегля умение от фиксирания му GitHub commit само когато задачата действително има нужда от него. Използвайте го чрез MCP, вградени hook-ове за заявки, CLI или локалното табло с 4 раздела.

<a id="get-started"></a>
## Първи стъпки

Изисква **Node.js 20 или по-нова версия**.

### 1. Клониране и инсталиране

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(По избор: свържете командата `maze` глобално на машината си, за да можете да изпълнявате `maze` от всяка папка)*

```bash
npm link
```

### 2. Свържете вашите ИИ агенти за програмиране

```bash
node bin/maze.js init          # открива инсталираните агенти и свързва Maze
node bin/maze.js doctor        # проверява Node, каталога, кеша, агентите, браузъра и ffmpeg
```

`maze init` първо прави резервно копие на съществуващата конфигурация на агента и поддържа **12+ инструмента**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode и Zed.

За да прекъснете връзката по-късно:

```bash
node bin/maze.js uninstall all
```

### 3. Отворете локалното табло

```bash
node bin/maze.js ui
```

Таблото слуша само на `127.0.0.1`, използва таен токен при всяко стартиране и ви позволява да разглеждате всички 238 умения, да тествате заявки на живо, да стартирате изграждания и да сравнявате резултатите „преди“ и „след“.

## Демонстрации

### Изграждайте от нулата или подобрявайте съществуващо git хранилище

<img src="../dashboard-create.png" alt="Раздел Build на Maze, показващ поле за заявка, 8 области с умения, стартови пакети и режими New folder / Enhance git repo." width="800" />

Изберете област или един от 6 вградени стартови пакета (Starter Packs), прегледайте точните умения, които Maze ще добави, и стартирайте в нова папка или безопасно в изолиран клон `git worktree`, без да засягате работното си дърво.

### Сляпо доказателство „преди и след“

<img src="../proof-report.png" alt="Отчет на Maze за сляпо сравнение преди и след на целева страница за кафене, изградена без умения спрямо с умения на Maze, по пет критерия за оценка." width="800" />

Включете **Show before and after proof** (или подайте `--compare` в CLI), за да изпълните същата заявка с и без умения на Maze в изолирани папки, след което оценете двата резултата на сляпо по пет критерия за областта. Всеки резултат допринася за класирането на уменията.

### Инвентар на умения и пакети с тестер на заявки на живо

<img src="../dashboard-inventory.png" alt="Раздел за инвентар на умения и пакети в Maze, показващ използването на кеша, тестер на заявки на живо, филтри по области и действия Inspect/Download." width="800" />

Прегледайте `SKILL.md`, фиксирания SHA на commit-а, списъка с файлове и лиценза на всяко умение **преди изтегляне**. Тествайте всяка заявка локално с точно същия санитайзер, защита от отрицания и BM25F търсачка, които използва hook-ът за заявки.

### Връзка с 12 агента и състояние на системата

<img src="../dashboard-agents.png" alt="Раздел Агенти и състояние на системата в Maze, показващ средата Node, състоянието на каталога, проверките на браузър/FFmpeg и карти за свързване с едно кликване за откритите агенти." width="800" />

Вижте всеки открит ИИ инструмент, пътя до конфигурацията му, статуса на MCP връзката и статуса на hook-а за заявки на един екран — плюс свързване/прекъсване с едно кликване и `maze sync`.

## Как работи Maze

Maze спазва три строги правила:

1. **Инвентар, не инсталация.** `catalog/catalog.json` съдържа само метаданни (~371 KB за 238 умения, фиксирани към точни GitHub commit-и). Файловете се изтеглят в `~/.maze/cache` при първа употреба и се изчистват автоматично по принципа LRU след превишаване на лимита за съхранение (по подразбиране `200 MB`), с изключение на уменията, защитени с `keep`.
2. **Уменията добавят, никога не ограничават.** Maze предоставя най-много 5 умения като незадължителни експертни справки. Вашето искане и преценката на агента винаги са на първо място; несвързаните заявки не връщат нищо.
3. **Текстът на уменията не е доверен.** Maze никога не изпълнява файлове с умения. Всяко изтегляне проверява пътищата и размерите, сканира за рискови шаблони (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) и отказва да предостави на агентите маркирани непроверени умения.

<a id="what-maze-covers"></a>
## Какво обхваща Maze

| Област | ID | Умения | Акценти |
|---|---|---:|---|
| **Видео и анимация** | `video` | 22 | HyperFrames, Remotion, **Sculta** (headless Rust 3D енджин), FFmpeg, моушън дизайн с Lottie, субтитри и кратки видеа |
| **Уебсайтове и уеб дизайн** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, достъпност WCAG 2.2, Core Web Vitals |
| **Приложения и изграждане на проекти** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, MCP конструктор, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D и игри** | `3d` | 41 | **Sculta**, Three.js и R3F, Godot 4, Unity 6, PixiJS v8, конвейери за glTF ресурси, build123d CAD |
| **Документи и презентации** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, диаграми Mermaid, ADR, runbook-ове и техническо писане |
| **Данни и графики** | `data` | 19 | Статистическа прецизност, визуализации с matplotlib/plotly, шаблони за PyTorch, задълбочено проучване, Search Console и RevOps |
| **Маркетинг и съдържание** | `marketing` | 32 | Техническо и ИИ SEO, диагностика на платени реклами, проследяване на конверсии, копирайтинг, социални мрежи и имейл потоци |
| **Качество на кода** | `quality` | 32 | Одити за сигурност, тестване с Playwright и Vitest, TDD, систематично отстраняване на грешки, добри практики за Go и Swift |

*(5 умения обхващат две области, за общо **238 уникални проверени умения**.)*

## Какво друго има в комплекта

### MCP инструменти за агенти

| Инструмент | Какво прави |
|---|---|
| `maze_find` | Намира до 5 подходящи умения локално (и по избор търси в `skills.sh` с `remote: true`). Не връща нищо, когато нищо не пасва. |
| `maze_inspect` | Показва предварителен преглед на `SKILL.md`, фиксирания SHA на commit-а, списъка с файлове и лиценза без кеширане или задействане на изчистване. |
| `maze_use` | Изтегля умение от фиксирания му commit в `~/.maze/cache`, сканира го и връща инструкциите му. |
| `maze_box` | Изброява областите или водещите умения в дадена област и по избор запазва избора в `maze.json`. |
| `maze_compare` | Генерира сляп отчет „преди/след“ от два резултата на изграждане и записва изхода. |

### Интерфейс на командния ред (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # търсене в каталога (или в skills.sh с --remote)
maze inspect <id>                                        # преглед на SKILL.md без кеширане
maze use <id> [--unvetted]                               # изтегляне в ~/.maze/cache
maze box [field] [sub...]                                # разглеждане на области или водещи умения
maze ls | keep <id> | rm <id> | cap <MB>                 # управление на локалния кеш
maze sync [--dir path]                                   # инсталиране на фиксираните умения от maze.json в .agents/ и .claude/
maze build "<topic>" --field id [--compare | --enhance]  # стартиране на изграждане от агент (с опционално сляпо сравнение)
maze ui [--port n]                                       # отваряне на локалното табло
maze serve [--port n] [--host 127.0.0.1]                 # стартиране на Streamable HTTP /mcp сървър само за четене
```

### Преносима екипна конфигурация (`maze.json` + `maze sync`)

Добавете малък файл `maze.json` във всяко хранилище, така че всеки в екипа да получава точно същите фиксирани умения чрез `maze sync` — проектирани чисто в `.agents/skills/` и `.claude/skills/`, без да записвате мегабайти файлове с умения в git.

## Документация

- [Пълно ръководство](../GUIDE.md): подробно представяне на таблото с 4 раздела, `maze sync`, персонализираните умения, стартовите пакети (Starter Packs) и `maze serve`.
- [Ръководство за принос](../../CONTRIBUTING.md): локална настройка, стартиране на тестове, добавяне/преглед на умения и работен процес за pull request.
- [Критерии за преглед на умения](../../scripts/SCOUT.md): как кандидатите за каталога се оценяват, точкуват и проверяват за сигурност.
- [Политика за сигурност](../../SECURITY.md): модел на сигурност, правила на скенера и отговорно докладване на уязвимости.

## Принос към проекта

Това хранилище в момента е **частно**, докато правим подобрения със сътрудниците преди публичното пускане. След като получите достъп, вижте [CONTRIBUTING.md](../../CONTRIBUTING.md) за локалната настройка, поддръжката на каталога (`node scripts/catalog.js build` / `verify`) и стартирането на тестовия пакет (`npm test`).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="История на звездите на Maze в GitHub" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Лиценз

**Частен преглед — предстои лицензиране.**

Това хранилище в момента е частно за вътрешна разработка и поканени сътрудници. Все още не се предоставя лиценз с отворен код; лицензът ще бъде избран и добавен, когато Maze е готов за публично издание.
