<div align="center">

<img src="../../assets/icon.svg" alt="لوگوی Maze" width="140" />

# Maze: مخزن مهارت‌های درخواستی برای عامل‌های هوش مصنوعی

**یک فهرست کوچک. بارگذاری بر اساس نیاز.**

به هر عامل کدنویسی MCP دسترسی به ۲۳۸ مهارت تخصصی بررسی‌شده در ۸ حوزه بدهید — بدون پر کردن دیسک یا شلوغ کردن زمینه (context).<br />
مهارت‌ها تا زمانی که یک کار واقعاً به آن‌ها نیاز نداشته باشد در مخزن راه دور می‌مانند و سپس از یک commit پین‌شده در GitHub به یک کش محلی با ظرفیت محدود دریافت می‌شوند.

[![ستاره‌های GitHub](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![مهارت‌های بررسی‌شده](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![پیش‌نمایش خصوصی](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · **فارسی** · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="شروع به کار" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="راهنمای کامل" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="مشارکت" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: یک فهرست کوچک از ۲۳۸ مهارت بررسی‌شده با بارگذاری درخواستی، همراه با جستجوی آگاه از نیت BM25F، بازرس مهارت و کش محدود LRU." width="1000" />

<sub>۲۳۸ مهارت بررسی‌شده در یک فهرست حدود ~371 KB. فایل‌ها فقط زمانی دانلود می‌شوند که کاری به آن‌ها نیاز داشته باشد و سپس زیر سقف فضای ذخیره‌سازی شما باقی می‌مانند.</sub>

</div>

## Maze چه کاری انجام می‌دهد

مهارت عامل (agent skill) پوشه‌ای دارای یک فایل `SKILL.md` است که به یک عامل کدنویسی هوش مصنوعی آموزش می‌دهد چگونه یک نوع کار را به‌خوبی انجام دهد. بیش از یک میلیون مهارت عمومی در اینترنت وجود دارد و نصب ده‌ها مورد از آن‌ها دیسک را پر می‌کند و هر نشست کاری را شلوغ می‌سازد.

Maze این وضعیت را به یک **مخزن درخواستی (on-demand)** تبدیل می‌کند. این ابزار یک فهرست فشرده شامل **۲۳۸ مهارت بررسی‌شده** در **۸ حوزه** ارائه می‌دهد، پرامپت‌ها را به‌صورت محلی با جستجوی آگاه از نیت BM25F تطبیق می‌دهد، هر فایل را از نظر الگوهای پرخطر اسکن می‌کند و تنها زمانی که کاری واقعاً به مهارت نیاز داشته باشد آن را از commit پین‌شده‌اش در GitHub دانلود می‌کند. از آن طریق MCP، قلاب‌های بومی پرامپت (prompt hooks)، خط فرمان (CLI) یا داشبورد محلی ۴ سربرگی استفاده کنید.

<a id="get-started"></a>
## شروع به کار

به **Node.js 20 یا بالاتر** نیاز دارد.

### ۱. کلون کردن و نصب

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(اختیاری: دستور `maze` را به‌صورت سراسری روی دستگاه خود لینک کنید تا بتوانید `maze` را از هر پوشه‌ای اجرا کنید)*

```bash
npm link
```

### ۲. اتصال عامل‌های کدنویسی هوش مصنوعی

```bash
node bin/maze.js init          # عامل‌های نصب‌شده را شناسایی کرده و Maze را متصل می‌کند
node bin/maze.js doctor        # وضعیت Node، فهرست، کش، عامل‌ها، مرورگر و ffmpeg را بررسی می‌کند
```

دستور `maze init` ابتدا از پیکربندی فعلی عامل شما نسخه پشتیبان می‌گیرد و از **بیش از ۱۲ ابزار** پشتیبانی می‌کند: Claude Code، Codex CLI، Claude Desktop، Cursor / Grok Build، Windsurf / Devin Desktop، VS Code Copilot، Antigravity، Gemini CLI، Cline، Roo Code، OpenCode و Zed.

برای قطع اتصال در آینده:

```bash
node bin/maze.js uninstall all
```

### ۳. باز کردن داشبورد محلی

```bash
node bin/maze.js ui
```

داشبورد فقط روی `127.0.0.1` گوش می‌دهد، از یک توکن محرمانه برای هر بار اجرا استفاده می‌کند و به شما امکان می‌دهد هر ۲۳۸ مهارت را مرور کنید، پرامپت‌ها را زنده آزمایش کنید، ساخت‌ها را اجرا کنید و نتایج قبل و بعد را مقایسه نمایید.

## نمایش قابلیت‌ها

### ساخت از صفر یا بهبود یک مخزن git موجود

<img src="../dashboard-create.png" alt="سربرگ Build در Maze شامل کادر پرامپت، ۸ حوزه مهارت، Starter Packs و حالت‌های پوشه جدید / بهبود مخزن git." width="800" />

یک حوزه یا یکی از ۶ بسته شروع داخلی (Starter Packs) را انتخاب کنید، مهارت‌های دقیقی را که Maze می‌آورد پیش‌نمایش ببینید و کار را یا در یک پوشه جدید یا با امنیت در یک شاخه ایزوله‌شده‌ی `git worktree` بدون دست زدن به درخت کاری خود اجرا کنید.

### اثبات کور قبل و بعد

<img src="../proof-report.png" alt="گزارش اثبات کور قبل و بعد Maze که یک صفحه فرود کافی‌شاپ ساخته‌شده بدون مهارت را در برابر نسخه ساخته‌شده با مهارت‌های Maze بر اساس پنج معیار ارزیابی مقایسه می‌کند." width="800" />

گزینه **Show before and after proof** را روشن کنید (یا در CLI پرچم `--compare` را بدهید) تا همان پرامپت با و بدون مهارت‌های Maze در پوشه‌های ایزوله اجرا شود و سپس هر دو نتیجه به‌صورت کور بر اساس پنج معیار حوزه امتیازدهی شوند. هر نتیجه به رتبه‌بندی مهارت‌ها بازخورد داده می‌شود.

### مخزن مهارت‌ها و بسته‌ها با آزمایشگر زنده پرامپت

<img src="../dashboard-inventory.png" alt="سربرگ مخزن مهارت‌ها و بسته‌ها در Maze که میزان مصرف کش، آزمایشگر زنده پرامپت، فیلترهای حوزه و دکمه‌های Inspect/Download را نشان می‌دهد." width="800" />

فایل `SKILL.md` هر مهارت، SHA مربوط به commit پین‌شده، فهرست فایل‌ها و مجوز آن را **پیش از دانلود** بررسی کنید. هر پرامپتی را به‌صورت محلی روی همان پاک‌ساز (sanitizer)، نگهبان نفی (negation guard) و تطبیق‌دهنده BM25F که قلاب پرامپت استفاده می‌کند آزمایش کنید.

### اتصال ۱۲ عامل و سلامت سیستم

<img src="../dashboard-agents.png" alt="سربرگ عامل‌ها و سلامت سیستم در Maze که زمان اجرای Node، وضعیت فهرست، بررسی‌های مرورگر/FFmpeg و کارت‌های اتصال تک‌کلیکی برای عامل‌های شناسایی‌شده را نشان می‌دهد." width="800" />

هر ابزار هوش مصنوعی شناسایی‌شده، مسیر پیکربندی آن، وضعیت اتصال MCP و وضعیت قلاب پرامپت را در یک صفحه ببینید — به‌همراه اتصال/قطع اتصال تک‌کلیکی و دستور `maze sync`.

## Maze چگونه کار می‌کند

Maze سه قانون سخت‌گیرانه را حفظ می‌کند:

1. **مخزن، نه نصب.** فایل `catalog/catalog.json` فقط فراداده نگه می‌دارد (~371 KB برای ۲۳۸ مهارت پین‌شده به commitهای دقیق GitHub). فایل‌ها در اولین استفاده در `~/.maze/cache` دانلود می‌شوند و با عبور از سقف ذخیره‌سازی (پیش‌فرض `200 MB`) موارد با کمترین استفاده اخیر (LRU) به‌طور خودکار حذف می‌شوند، مگر مهارت‌هایی که با `keep` محافظت کنید.
2. **مهارت‌ها اضافه می‌کنند، هرگز محدود نمی‌کنند.** Maze حداکثر ۵ مهارت را به‌عنوان مراجع تخصصی اختیاری ارائه می‌دهد. درخواست شما و قضاوت عامل همیشه در اولویت است؛ پرامپت‌های نامرتبط هیچ نتیجه‌ای برنمی‌گردانند.
3. **متن مهارت غیرقابل اعتماد است.** Maze هرگز فایل‌های مهارت را اجرا نمی‌کند. هر دانلود مسیرها و اندازه‌ها را اعتبارسنجی می‌کند، برای الگوهای پرخطر (`prompt-injection`، `remote-exec`، `secrets`، `destructive`، `obfuscated`) اسکن انجام می‌دهد و از ارائه مهارت‌های علامت‌دارِ بررسی‌نشده به عامل‌ها خودداری می‌کند.

<a id="what-maze-covers"></a>
## حوزه‌های تحت پوشش Maze

| حوزه | شناسه | مهارت‌ها | نکات برجسته |
|---|---|---:|---|
| **ویدیو و انیمیشن** | `video` | 22 | HyperFrames، Remotion، **Sculta** (موتور سه‌بعدی بدون سر با Rust)، FFmpeg، طراحی حرکت Lottie، زیرنویس و ویدیوهای کوتاه |
| **وب‌سایت‌ها و طراحی وب** | `web` | 27 | shadcn/ui، GSAP (Core، ScrollTrigger، Plugins، React)، Tailwind v4، دسترس‌پذیری WCAG 2.2، معیارهای Core Web Vitals |
| **اپلیکیشن‌ها و ساخت پروژه** | `app` | 41 | Next.js، Supabase، Cloudflare، Expo / React Native، سازنده MCP، Vercel AI SDK، Gemini API، Azure، CI/CD |
| **سه‌بعدی و بازی‌ها** | `3d` | 41 | **Sculta**، Three.js و R3F، Godot 4، Unity 6، PixiJS v8، پایپ‌لاین‌های دارایی glTF، طراحی CAD با build123d |
| **اسناد و اسلایدها** | `docs` | 30 | PowerPoint (`.pptx`)، Excel (`.xlsx`)، Word (`.docx`)، PDF، نمودارهای Mermaid، اسناد ADR، runbookها و نگارش فنی |
| **داده‌ها و نمودارها** | `data` | 19 | دقت آماری، مصورسازی داده با matplotlib/plotly، الگوهای PyTorch، پژوهش عمیق، Search Console و RevOps |
| **بازاریابی و محتوا** | `marketing` | 32 | سئوی فنی و هوش مصنوعی (AI SEO)، عیب‌یابی تبلیغات پولی، ردیابی تبدیل، کپی‌رایتینگ، جریان‌های شبکه‌های اجتماعی و ایمیل |
| **کیفیت کد** | `quality` | 32 | ممیزی امنیتی، تست با Playwright و Vitest، توسعه آزمون‌محور (TDD)، اشکال‌زدایی نظام‌مند، بهترین روش‌های Go و Swift |

*(۵ مهارت در دو حوزه مشترک هستند که در مجموع **۲۳۸ مهارت یکتای بررسی‌شده** را تشکیل می‌دهند.)*

## امکانات دیگر موجود

### ابزارهای MCP برای عامل‌ها

| ابزار | کارکرد |
|---|---|
| `maze_find` | تا ۵ مهارت منطبق را به‌صورت محلی پیدا می‌کند (و به‌طور اختیاری با `remote: true` در `skills.sh` جستجو می‌کند). وقتی موردی مناسب نباشد چیزی برنمی‌گرداند. |
| `maze_inspect` | فایل `SKILL.md`، SHA مربوط به commit پین‌شده، فهرست فایل‌ها و مجوز را بدون کش کردن یا فعال کردن پاک‌سازی پیش‌نمایش می‌دهد. |
| `maze_use` | یک مهارت را از commit پین‌شده‌اش در `~/.maze/cache` دانلود و اسکن کرده و دستورالعمل‌هایش را برمی‌گرداند. |
| `maze_box` | حوزه‌ها یا برترین مهارت‌های یک حوزه را فهرست می‌کند و در صورت تمایل انتخاب را در `maze.json` ذخیره می‌نماید. |
| `maze_compare` | یک گزارش کور قبل/بعد از دو خروجی ساخت تولید می‌کند و نتیجه را ثبت می‌نماید. |

### رابط خط فرمان (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # جستجو در فهرست (یا با --remote در skills.sh)
maze inspect <id>                                        # پیش‌نمایش SKILL.md بدون ذخیره در کش
maze use <id> [--unvetted]                               # دانلود در ~/.maze/cache
maze box [field] [sub...]                                # مرور حوزه‌ها یا مهارت‌های برتر
maze ls | keep <id> | rm <id> | cap <MB>                 # مدیریت کش محلی
maze sync [--dir path]                                   # نصب مهارت‌های پین‌شده maze.json در .agents/ و .claude/
maze build "<topic>" --field id [--compare | --enhance]  # اجرای ساخت با عامل (همراه با مقایسه کور اختیاری)
maze ui [--port n]                                       # باز کردن داشبورد محلی
maze serve [--port n] [--host 127.0.0.1]                 # اجرای سرور فقط‌خواندنی Streamable HTTP /mcp
```

### پیکربندی قابل حمل تیمی (`maze.json` + `maze sync`)

یک فایل کوچک `maze.json` را در هر مخزنی commit کنید تا همه اعضای تیم دقیقاً همان مهارت‌های پین‌شده را از طریق `maze sync` دریافت کنند — که به‌صورت تمیز در `.agents/skills/` و `.claude/skills/` قرار می‌گیرند بدون اینکه مگابایت‌ها فایل مهارت در مخزن commit شود.

## مستندات

- [راهنمای کامل](../GUIDE.md): مرور جامع داشبورد ۴ سربرگی، `maze sync`، مهارت‌های سفارشی، Starter Packs و `maze serve`.
- [راهنمای مشارکت](../../CONTRIBUTING.md): راه‌اندازی محلی، اجرای تست‌ها، افزودن/بررسی مهارت‌ها و روند ارسال pull request.
- [معیار بررسی مهارت‌ها](../../scripts/SCOUT.md): نحوه داوری، امتیازدهی و بررسی ایمنی نامزدهای فهرست.
- [سیاست امنیتی](../../SECURITY.md): مدل ایمنی، قوانین اسکنر و گزارش مسئولانه آسیب‌پذیری‌ها.

## مشارکت

این مخزن در حال حاضر **خصوصی** است و پیش از انتشار عمومی همراه با همکاران روی آن کار می‌کنیم. پس از دریافت دسترسی، برای راه‌اندازی محلی، نگهداری فهرست (`node scripts/catalog.js build` / `verify`) و اجرای مجموعه تست‌ها (`npm test`) به [CONTRIBUTING.md](../../CONTRIBUTING.md) مراجعه کنید.

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="تاریخچه ستاره‌های Maze در GitHub" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## مجوز

**پیش‌نمایش خصوصی — مجوز در انتظار تعیین.**

این مخزن در حال حاضر برای توسعه داخلی و همکاران دعوت‌شده خصوصی است. هنوز هیچ مجوز متن‌باز اعطا نشده است؛ زمانی که Maze برای انتشار عمومی آماده شود، یک مجوز انتخاب و اضافه خواهد شد.
