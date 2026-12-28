<div align="center">

<img src="../../assets/icon.svg" alt="شعار Maze" width="140" />

# Maze: مخزون المهارات عند الطلب لوكلاء الذكاء الاصطناعي

**فهرس واحد صغير. يُحمَّل عند الطلب.**

زوّد أي وكيل برمجة يدعم MCP بـ 238 مهارة خبيرة مُراجَعة عبر 8 مجالات — دون ملء القرص أو تضخيم السياق.<br />
تبقى المهارات بعيدة حتى تحتاجها المهمة فعليًا، ثم تُجلب من commit مثبّت على GitHub إلى ذاكرة تخزين مؤقت محلية محدودة الحجم.

[![نجوم GitHub](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![مهارات مُراجَعة](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![معاينة خاصة](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · **العربية** · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="ابدأ الآن" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="الدليل الكامل" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="المساهمة" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: فهرس واحد صغير يضم 238 مهارة مُراجَعة تُحمَّل عند الطلب، مع بحث BM25F يدرك النية، وفاحص مهارات، وذاكرة تخزين مؤقت LRU محدودة." width="1000" />

<sub>238 مهارة مُراجَعة في فهرس بحجم ~371 KB. لا تُنزَّل الملفات إلا عندما تستدعيها المهمة، ثم تبقى ضمن حد التخزين المحدد لديك.</sub>

</div>

## ما الذي يقدمه Maze

مهارة الوكيل هي مجلد يحتوي على ملف `SKILL.md` يعلّم وكيل البرمجة بالذكاء الاصطناعي كيفية إنجاز نوع معين من العمل بإتقان. يوجد أكثر من مليون مهارة عامة على الإنترنت، وتثبيت العشرات منها يملأ القرص ويزدحم به سياق كل جلسة.

يحوّل Maze ذلك إلى **مخزون عند الطلب**. فهو يوفّر فهرسًا مضغوطًا يضم **238 مهارة مُراجَعة** عبر **8 مجالات**، ويطابق الطلبات محليًا عبر بحث BM25F يدرك النية، ويفحص كل ملف بحثًا عن الأنماط الخطرة، ولا ينزّل المهارة من الـ commit المثبّت على GitHub إلا عندما تحتاجها المهمة فعليًا. استخدمه عبر MCP أو خطافات الطلبات الأصلية (prompt hooks) أو سطر الأوامر (CLI) أو لوحة التحكم المحلية ذات التبويبات الأربعة.

<a id="get-started"></a>
## ابدأ الآن

يتطلب **Node.js 20 أو أحدث**.

### 1. الاستنساخ والتثبيت

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(اختياري: اربط الأمر `maze` عالميًا على جهازك لتتمكن من تشغيل `maze` من أي مجلد)*

```bash
npm link
```

### 2. ربط وكلاء البرمجة بالذكاء الاصطناعي

```bash
node bin/maze.js init          # يكتشف الوكلاء المثبتين ويربط Maze بهم
node bin/maze.js doctor        # يتحقق من Node والفهرس والذاكرة المؤقتة والوكلاء والمتصفح وffmpeg
```

يقوم `maze init` بأخذ نسخة احتياطية من إعدادات الوكيل الحالية أولًا، ويدعم **أكثر من 12 أداة**: Claude Code وCodex CLI وClaude Desktop وCursor / Grok Build وWindsurf / Devin Desktop وVS Code Copilot وAntigravity وGemini CLI وCline وRoo Code وOpenCode وZed.

لفصل الربط لاحقًا:

```bash
node bin/maze.js uninstall all
```

### 3. فتح لوحة التحكم المحلية

```bash
node bin/maze.js ui
```

تستمع لوحة التحكم على العنوان `127.0.0.1` فقط، وتستخدم رمزًا سريًا لكل تشغيل، وتتيح لك تصفح جميع المهارات الـ 238، واختبار الطلبات مباشرة، وإطلاق عمليات البناء، ومقارنة النتائج قبل وبعد.

## استعراض المزايا

### البناء من الصفر أو تحسين مستودع git قائم

<img src="../dashboard-create.png" alt="تبويب البناء في Maze يظهر مربع الطلب، و8 مجالات للمهارات، وحزم البداية، ووضعي مجلد جديد / تحسين مستودع git." width="800" />

اختر مجالًا أو إحدى حزم البداية الست المدمجة (Starter Packs)، وعاين المهارات الدقيقة التي سيجلبها Maze، وشغّل التنفيذ إما في مجلد جديد أو بأمان داخل فرع `git worktree` معزول دون المساس بشجرة عملك.

### إثبات أعمى قبل وبعد

<img src="../proof-report.png" alt="تقرير إثبات أعمى قبل وبعد في Maze يقارن صفحة هبوط لمقهى بُنيت دون مهارات مقابل بنائها بمهارات Maze عبر خمسة معايير تقييم." width="800" />

فعّل خيار **Show before and after proof** (أو مرّر `--compare` في سطر الأوامر) لتشغيل الطلب نفسه مع مهارات Maze وبدونها في مجلدين معزولين، ثم قيّم النتيجتين بشكل أعمى عبر خمسة معايير خاصة بالمجال. وتغذّي كل نتيجة تصنيف المهارات لاحقًا.

### مخزون المهارات والحزم مع مختبر الطلبات المباشر

<img src="../dashboard-inventory.png" alt="تبويب مخزون المهارات والحزم في Maze يظهر استهلاك الذاكرة المؤقتة، ومختبر الطلبات المباشر، وفلاتر المجالات، وإجراءات الفحص والتنزيل." width="800" />

افحص ملف `SKILL.md` لأي مهارة، وSHA الـ commit المثبّت، وقائمة الملفات، والترخيص **قبل التنزيل**. اختبر أي طلب محليًا ضد نفس المعقّم (sanitizer)، وحارس النفي (negation guard)، ومحرك مطابقة BM25F المستخدم في خطاف الطلبات.

### ربط 12 وكيلًا وصحة النظام

<img src="../dashboard-agents.png" alt="تبويب الوكلاء وصحة النظام في Maze يظهر بيئة Node، وحالة الفهرس، وفحوصات المتصفح وFFmpeg، وبطاقات الربط بنقرة واحدة للوكلاء المكتشفين." width="800" />

اطّلع على كل أداة ذكاء اصطناعي مكتشفة، ومسار إعداداتها، وحالة اتصال MCP، وحالة خطاف الطلبات في شاشة واحدة — بالإضافة إلى الربط والفصل بنقرة واحدة وأمر `maze sync`.

## كيف يعمل Maze

يلتزم Maze بثلاث قواعد صارمة:

1. **مخزون لا تثبيت.** يحتوي `catalog/catalog.json` على البيانات الوصفية فقط (~371 KB لـ 238 مهارة مثبّتة على commits دقيقة في GitHub). تُنزَّل الملفات إلى `~/.maze/cache` عند أول استخدام وتُزال تلقائيًا وفق سياسة الأقل استخدامًا مؤخرًا (LRU) عند تجاوز حد التخزين (الافتراضي `200 MB`)، باستثناء المهارات التي تحميها بأمر `keep`.
2. **المهارات تضيف ولا تقيّد أبدًا.** يعرض Maze بحد أقصى 5 مهارات كمراجع تخصصية اختيارية. يظل طلبك وحكم الوكيل في المقام الأول دائمًا؛ ولا تُرجع الطلبات غير ذات الصلة أي شيء.
3. **نصوص المهارات غير موثوقة.** لا ينفّذ Maze ملفات المهارات أبدًا. يتحقق كل تنزيل من المسارات والأحجام، ويفحص الأنماط الخطرة (`prompt-injection` و`remote-exec` و`secrets` و`destructive` و`obfuscated`)، ويرفض تقديم المهارات المعلّمة غير المُراجَعة للوكلاء.

<a id="what-maze-covers"></a>
## ما يغطيه Maze

| المجال | المعرّف | المهارات | أبرز المحتويات |
|---|---|---:|---|
| **الفيديو والرسوم المتحركة** | `video` | 22 | HyperFrames وRemotion و**Sculta** (محرك ثلاثي الأبعاد بلغة Rust بدون واجهة) وFFmpeg وتصميم حركة Lottie والترجمة والفيديوهات القصيرة |
| **المواقع وتصميم الويب** | `web` | 27 | shadcn/ui وGSAP (Core وScrollTrigger وPlugins وReact) وTailwind v4 وإتاحة الوصول WCAG 2.2 ومؤشرات Core Web Vitals |
| **التطبيقات وبناء المشاريع** | `app` | 41 | Next.js وSupabase وCloudflare وExpo / React Native وباني MCP وVercel AI SDK وGemini API وAzure وCI/CD |
| **الرسومات ثلاثية الأبعاد والألعاب** | `3d` | 41 | **Sculta** وThree.js وR3F وGodot 4 وUnity 6 وPixiJS v8 وخطوط أصول glTF والتصميم الهندسي build123d CAD |
| **المستندات والشرائح** | `docs` | 30 | PowerPoint (`.pptx`) وExcel (`.xlsx`) وWord (`.docx`) وPDF ومخططات Mermaid وسجلات القرار المعماري (ADRs) وأدلة التشغيل والكتابة التقنية |
| **البيانات والرسوم البيانية** | `data` | 19 | الصرامة الإحصائية، وتصوير البيانات عبر matplotlib/plotly، وأنماط PyTorch، والبحث العميق، وSearch Console وRevOps |
| **التسويق والمحتوى** | `marketing` | 32 | تحسين محركات البحث التقني والذكاء الاصطناعي (AI SEO)، وتشخيص الإعلانات المدفوعة، وتتبع التحويلات، وكتابة الإعلانات، وتدفقات التواصل والبريد الإلكتروني |
| **جودة الشيفرة** | `quality` | 32 | التدقيق الأمني، واختبارات Playwright وVitest، والتطوير الموجّه بالاختبارات (TDD)، وتصحيح الأخطاء المنهجي، وأفضل ممارسات Go وSwift |

*(تشترك 5 مهارات في مجالين، ليصبح الإجمالي **238 مهارة فريدة مُراجَعة**.)*

## محتويات أخرى مدمجة

### أدوات MCP للوكلاء

| الأداة | وظيفتها |
|---|---|
| `maze_find` | تبحث محليًا عن ما يصل إلى 5 مهارات مطابقة (ويمكنها اختياريًا البحث في `skills.sh` عبر `remote: true`). ولا تُرجع شيئًا إذا لم يناسب أي خيار. |
| `maze_inspect` | تعاين ملف `SKILL.md` وSHA الـ commit المثبّت وقائمة الملفات والترخيص دون التخزين المؤقت أو تحفيز الإخلاء. |
| `maze_use` | تنزّل مهارة من الـ commit المثبّت إلى `~/.maze/cache` وتفحصها وتُرجع تعليماتها. |
| `maze_box` | تسرد المجالات أو أفضل المهارات في مجال واحد، ويمكنها اختياريًا حفظ التحديد في `maze.json`. |
| `maze_compare` | تنشئ تقرير مقارنة أعمى قبل/بعد من ناتجَي بناء وتسجّل النتيجة. |

### واجهة سطر الأوامر (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # البحث في الفهرس (أو في skills.sh مع --remote)
maze inspect <id>                                        # معاينة SKILL.md دون تخزين مؤقت
maze use <id> [--unvetted]                               # التنزيل إلى ~/.maze/cache
maze box [field] [sub...]                                # تصفح المجالات أو أفضل المهارات
maze ls | keep <id> | rm <id> | cap <MB>                 # إدارة الذاكرة المؤقتة المحلية
maze sync [--dir path]                                   # تثبيت مهارات maze.json المثبّتة في .agents/ و .claude/
maze build "<topic>" --field id [--compare | --enhance]  # تشغيل بناء عبر الوكيل (مع مقارنة عمياء اختيارية)
maze ui [--port n]                                       # فتح لوحة التحكم المحلية
maze serve [--port n] [--host 127.0.0.1]                 # تشغيل خادم Streamable HTTP /mcp للقراءة فقط
```

### إعدادات فريق محمولة (`maze.json` + `maze sync`)

أودِع ملف `maze.json` صغيرًا في أي مستودع ليحصل كل فرد في الفريق على المهارات المثبّتة نفسها بدقة عبر `maze sync` — حيث تُسقط بوضوح في `.agents/skills/` و`.claude/skills/` دون إيداع ميغابايت من ملفات المهارات.

## التوثيق

- [الدليل الكامل](../GUIDE.md): شرح شامل للوحة التحكم ذات التبويبات الأربعة، و`maze sync`، والمهارات المخصصة، وحزم البداية، و`maze serve`.
- [دليل المساهمة](../../CONTRIBUTING.md): الإعداد المحلي، وتشغيل الاختبارات، وإضافة/مراجعة المهارات، وسير عمل طلبات السحب (pull requests).
- [معيار مراجعة المهارات](../../scripts/SCOUT.md): كيفية تقييم المرشحين في الفهرس وتسجيل نقاطهم وفحص سلامتهم.
- [سياسة الأمان](../../SECURITY.md): نموذج الأمان، وقواعد الفاحص، والإبلاغ المسؤول عن الثغرات.

## المساهمة

هذا المستودع **خاص** حاليًا بينما نواصل التطوير مع المتعاونين قبل الإطلاق العام. بمجرد حصولك على صلاحية الوصول، راجع [CONTRIBUTING.md](../../CONTRIBUTING.md) للإعداد المحلي، وصيانة الفهرس (`node scripts/catalog.js build` / `verify`)، وتشغيل حزمة الاختبارات (`npm test`).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="سجل نجوم Maze على GitHub" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## الترخيص

**معاينة خاصة — الترخيص قيد الانتظار.**

هذا المستودع خاص حاليًا للتطوير الداخلي والمتعاونين المدعوين. لم يُمنح أي ترخيص مفتوح المصدر بعد؛ وسيُختار ترخيص ويُضاف عندما يصبح Maze جاهزًا للإصدار العام.
