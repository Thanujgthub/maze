<div align="center">

<img src="../../assets/icon.svg" alt="Maze লোগো" width="140" />

# Maze: AI এজেন্টদের জন্য অন-ডিমান্ড স্কিল ইনভেন্টরি

**একটি ছোট ক্যাটালগ। প্রয়োজন অনুযায়ী লোড হয়।**

যেকোনো MCP কোডিং এজেন্টকে ৮টি ক্ষেত্রে ২৩৮টি যাচাইকৃত বিশেষজ্ঞ স্কিল দিন — ডিস্ক না ভরিয়ে বা কনটেক্সট না বাড়িয়ে।<br />
কোনো কাজের জন্য সত্যিকার অর্থে প্রয়োজন না হওয়া পর্যন্ত স্কিলগুলো রিমোটেই থাকে, তারপর পিন করা GitHub commit থেকে একটি সীমিত লোকাল ক্যাশে ডাউনলোড হয়।

[![GitHub স্টার](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![যাচাইকৃত স্কিল](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![প্রাইভেট প্রিভিউ](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · **বাংলা**</sub>

<a href="#get-started"><img alt="শুরু করুন" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="সম্পূর্ণ গাইড" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="অবদান রাখুন" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: অন-ডিমান্ড লোড হওয়া ২৩৮টি যাচাইকৃত স্কিলের একটি ছোট ক্যাটালগ, যেখানে রয়েছে উদ্দেশ্য-সচেতন BM25F সার্চ, Skill Inspector এবং সীমিত LRU ক্যাশ।" width="1000" />

<sub>~371 KB ক্যাটালগে ২৩৮টি যাচাইকৃত স্কিল। কোনো কাজের জন্য প্রয়োজন হলে তবেই ফাইলগুলো ডাউনলোড হয় এবং আপনার স্টোরেজ সীমার মধ্যে থাকে।</sub>

</div>

## Maze কী করে

এজেন্ট স্কিল হলো `SKILL.md` সমৃদ্ধ একটি ফোল্ডার, যা AI কোডিং এজেন্টকে কোনো নির্দিষ্ট ধরনের কাজ ভালোভাবে করতে শেখায়। অনলাইনে দশ লাখেরও বেশি পাবলিক স্কিল রয়েছে, আর এর মধ্যে কয়েক ডজন ইনস্টল করলে ডিস্ক ভরে যায় এবং প্রতিটি সেশন ভারী হয়ে ওঠে।

Maze এটিকে একটি **অন-ডিমান্ড ইনভেন্টরি**তে পরিণত করে। এটি **৮টি ক্ষেত্রে** **২৩৮টি পর্যালোচিত স্কিলের** একটি সংক্ষিপ্ত ক্যাটালগ সরবরাহ করে, উদ্দেশ্য-সচেতন BM25F সার্চ দিয়ে স্থানীয়ভাবে প্রম্পট মেলায়, ঝুঁকিপূর্ণ প্যাটার্নের জন্য প্রতিটি ফাইল স্ক্যান করে এবং কেবল কোনো কাজের জন্য সত্যিকার অর্থে প্রয়োজন হলেই পিন করা GitHub commit থেকে স্কিল ডাউনলোড করে। এটি MCP, নেটিভ প্রম্পট হুক, CLI অথবা স্থানীয় ৪-ট্যাব ড্যাশবোর্ডের মাধ্যমে ব্যবহার করুন।

<a id="get-started"></a>
## শুরু করুন

**Node.js 20 বা তার পরবর্তী সংস্করণ** প্রয়োজন।

### ১. ক্লোন ও ইনস্টল করুন

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(ঐচ্ছিক: আপনার মেশিনে গ্লোবালি `maze` কমান্ড লিংক করুন যাতে যেকোনো ফোল্ডার থেকে `maze` চালাতে পারেন)*

```bash
npm link
```

### ২. আপনার AI কোডিং এজেন্টগুলো সংযুক্ত করুন

```bash
node bin/maze.js init          # ইনস্টল করা এজেন্ট শনাক্ত করে এবং Maze সংযুক্ত করে
node bin/maze.js doctor        # Node, ক্যাটালগ, ক্যাশ, এজেন্ট, ব্রাউজার ও ffmpeg যাচাই করে
```

`maze init` প্রথমে আপনার বিদ্যমান এজেন্ট কনফিগের ব্যাকআপ নেয় এবং **১২টিরও বেশি টুল** সমর্থন করে: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode এবং Zed।

পরে সংযোগ বিচ্ছিন্ন করতে:

```bash
node bin/maze.js uninstall all
```

### ৩. লোকাল ড্যাশবোর্ড খুলুন

```bash
node bin/maze.js ui
```

ড্যাশবোর্ডটি কেবল `127.0.0.1`-এ চলে, প্রতিবার চালুর সময় একটি আলাদা সিক্রেট টোকেন ব্যবহার করে এবং আপনাকে ২৩৮টি স্কিল ব্রাউজ করতে, লাইভ প্রম্পট পরীক্ষা করতে, বিল্ড চালু করতে ও আগে/পরের ফলাফল তুলনা করতে দেয়।

## প্রদর্শনী

### নতুন করে তৈরি করুন অথবা বিদ্যমান git রেপো উন্নত করুন

<img src="../dashboard-create.png" alt="Maze Build ট্যাব যেখানে প্রম্পট বক্স, ৮টি স্কিল ক্ষেত্র, Starter Packs এবং নতুন ফোল্ডার / git রেপো উন্নত করুন মোড দেখা যাচ্ছে।" width="800" />

একটি ক্ষেত্র বা ৬টি বিল্ট-ইন Starter Packs-এর যেকোনো একটি বেছে নিন, Maze ঠিক কোন স্কিলগুলো আনবে তা প্রিভিউ দেখুন এবং আপনার ওয়ার্কিং ট্রিতে কোনো হাত না দিয়েই নতুন ফোল্ডারে অথবা বিচ্ছিন্ন `git worktree` ব্রাঞ্চের ভেতরে নিরাপদে চালান।

### ব্লাইন্ড আগে-ও-পরের প্রমাণ

<img src="../proof-report.png" alt="Maze ব্লাইন্ড আগে-ও-পরের প্রমাণ প্রতিবেদন যেখানে পাঁচটি রুব্রিক মানদণ্ডে স্কিল ছাড়া বনাম Maze স্কিল দিয়ে তৈরি কফি শপ ল্যান্ডিং পেজের তুলনা করা হয়েছে।" width="800" />

**Show before and after proof** টগল চালু করুন (অথবা CLI-তে `--compare` দিন) যাতে বিচ্ছিন্ন ফোল্ডারে একই প্রম্পট Maze স্কিলসহ এবং ছাড়া চালানো হয়, এরপর পাঁচটি ক্ষেত্রভিত্তিক মানদণ্ডে উভয় ফলাফল ব্লাইন্ডভাবে স্কোর করা হয়। প্রতিটি ফলাফল স্কিল র‍্যাংকিংয়ে ফিরে যায়।

### লাইভ প্রম্পট টেস্টারসহ স্কিল ও প্যাক ইনভেন্টরি

<img src="../dashboard-inventory.png" alt="Maze স্কিল ও প্যাক ইনভেন্টরি ট্যাব যেখানে ক্যাশ ব্যবহার, লাইভ প্রম্পট টেস্টার, ক্ষেত্র ফিল্টার এবং Inspect/Download অ্যাকশন দেখা যাচ্ছে।" width="800" />

ডাউনলোড করার **আগেই** যেকোনো স্কিলের `SKILL.md`, পিন করা commit SHA, ফাইলের তালিকা এবং লাইসেন্স যাচাই করুন। প্রম্পট হুক যে স্যানিটাইজার, নেগেশন গার্ড এবং BM25F ম্যাচিং ব্যবহার করে, ঠিক তার বিপরীতে যেকোনো প্রম্পট স্থানীয়ভাবে পরীক্ষা করুন।

### ১২-এজেন্ট সংযোগ ও সিস্টেম স্বাস্থ্য

<img src="../dashboard-agents.png" alt="Maze এজেন্ট ও সিস্টেম স্বাস্থ্য ট্যাব যেখানে Node রানটাইম, ক্যাটালগ অবস্থা, ব্রাউজার/FFmpeg পরীক্ষা এবং শনাক্তকৃত এজেন্টদের জন্য এক-ক্লিক Connect কার্ড দেখা যাচ্ছে।" width="800" />

একই স্ক্রিনে প্রতিটি শনাক্তকৃত AI টুল, তার কনফিগ পাথ, MCP সংযোগের অবস্থা এবং প্রম্পট-হুক অবস্থা দেখুন — পাশাপাশি এক-ক্লিক সংযোগ/বিচ্ছিন্নকরণ ও `maze sync` ব্যবহার করুন।

## Maze কীভাবে কাজ করে

Maze তিনটি কঠোর নিয়ম মেনে চলে:

1. **ইনভেন্টরি, ইনস্টল নয়।** `catalog/catalog.json` কেবল মেটাডাটা ধারণ করে (সঠিক GitHub commit-এ পিন করা ২৩৮টি স্কিলের জন্য ~371 KB)। ফাইলগুলো প্রথম ব্যবহারের সময় `~/.maze/cache`-এ ডাউনলোড হয় এবং স্টোরেজ সীমা (ডিফল্ট `200 MB`) ছাড়িয়ে গেলে সবচেয়ে কম সম্প্রতি ব্যবহৃত এন্ট্রিগুলো স্বয়ংক্রিয়ভাবে অপসারিত হয়, তবে `keep` দিয়ে সুরক্ষিত স্কিলগুলো থেকে যায়।
2. **স্কিল যোগ করে, কখনো সীমাবদ্ধ করে না।** Maze ঐচ্ছিক বিশেষজ্ঞ রেফারেন্স হিসেবে সর্বোচ্চ ৫টি স্কিল দেখায়। আপনার অনুরোধ এবং এজেন্টের বিচারবুদ্ধি সবসময়ই সবার আগে; অপ্রাসঙ্গিক প্রম্পটে কিছুই ফেরত আসে না।
3. **স্কিল টেক্সট অবিশ্বস্ত।** Maze কখনোই স্কিল ফাইল চালায় না। প্রতিটি ডাউনলোড পাথ ও আকার যাচাই করে, ঝুঁকিপূর্ণ প্যাটার্ন (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) স্ক্যান করে এবং চিহ্নিত অযাচাইকৃত স্কিল এজেন্টদের কাছে পৌঁছাতে দেয় না।

<a id="what-maze-covers"></a>
## Maze যা যা কভার করে

| ক্ষেত্র | ID | স্কিল | মূল বৈশিষ্ট্য |
|---|---|---:|---|
| **ভিডিও ও অ্যানিমেশন** | `video` | 22 | HyperFrames, Remotion, **Sculta** (হেডলেস Rust 3D ইঞ্জিন), FFmpeg, Lottie মোশন ডিজাইন, ক্যাপশন ও শর্টস |
| **ওয়েবসাইট ও ওয়েব ডিজাইন** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, WCAG 2.2 অ্যাক্সেসিবিলিটি, Core Web Vitals |
| **অ্যাপ ও প্রজেক্ট তৈরি** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, MCP বিল্ডার, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D ও গেমস** | `3d` | 41 | **Sculta**, Three.js ও R3F, Godot 4, Unity 6, PixiJS v8, glTF অ্যাসেট পাইপলাইন, build123d CAD |
| **ডকুমেন্টস ও স্লাইডস** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, Mermaid ডায়াগ্রাম, ADR, রানবুক ও কারিগরি লেখালেখি |
| **ডেটা ও চার্টস** | `data` | 19 | পরিসংখ্যানগত নির্ভুলতা, matplotlib/plotly ডেটা ভিজ্যুয়ালাইজেশন, PyTorch প্যাটার্ন, গভীর গবেষণা, Search Console ও RevOps |
| **মার্কেটিং ও কনটেন্ট** | `marketing` | 32 | টেকনিক্যাল ও AI SEO, পেইড অ্যাড ডায়াগনস্টিকস, কনভার্সন ট্র্যাকিং, কপিরাইটিং, সোশ্যাল ও ইমেইল ফ্লো |
| **কোড মান** | `quality` | 32 | সিকিউরিটি অডিট, Playwright ও Vitest টেস্টিং, TDD, নিয়মতান্ত্রিক ডিবাগিং, Go ও Swift-এর সেরা চর্চা |

*(৫টি স্কিল দুটি ক্ষেত্রে রয়েছে, ফলে মোট **২৩৮টি অনন্য যাচাইকৃত স্কিল** হয়।)*

## বাক্সের ভেতরে আরও যা আছে

### এজেন্টদের জন্য MCP টুলস

| টুল | এটি কী করে |
|---|---|
| `maze_find` | স্থানীয়ভাবে সর্বোচ্চ ৫টি মানানসই স্কিল খুঁজে দেয় (এবং ঐচ্ছিকভাবে `remote: true` দিয়ে `skills.sh`-এ খোঁজে)। উপযুক্ত কিছু না থাকলে কিছুই ফেরত দেয় না। |
| `maze_inspect` | ক্যাশ না করে বা ইভিকশন চালু না করেই `SKILL.md`, পিন করা commit SHA, ফাইল তালিকা এবং লাইসেন্সের প্রিভিউ দেখায়। |
| `maze_use` | পিন করা commit থেকে একটি স্কিল `~/.maze/cache`-এ ডাউনলোড করে, স্ক্যান করে এবং এর নির্দেশনাগুলো ফেরত দেয়। |
| `maze_box` | ক্ষেত্রগুলো বা কোনো একটি ক্ষেত্রের শীর্ষ স্কিলগুলো তালিকাভুক্ত করে এবং ঐচ্ছিকভাবে নির্বাচনটি `maze.json`-এ সংরক্ষণ করে। |
| `maze_compare` | দুটি বিল্ড আউটপুট থেকে একটি ব্লাইন্ড আগে/পরের প্রতিবেদন তৈরি করে এবং ফলাফল নথিভুক্ত করে। |

### কমান্ড-লাইন ইন্টারফেস (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # ক্যাটালগ অনুসন্ধান করুন (অথবা --remote দিয়ে skills.sh)
maze inspect <id>                                        # ক্যাশ না করেই SKILL.md প্রিভিউ দেখুন
maze use <id> [--unvetted]                               # ~/.maze/cache-এ ডাউনলোড করুন
maze box [field] [sub...]                                # ক্ষেত্র বা শীর্ষ স্কিল ব্রাউজ করুন
maze ls | keep <id> | rm <id> | cap <MB>                 # লোকাল ক্যাশ পরিচালনা করুন
maze sync [--dir path]                                   # পিন করা maze.json স্কিলগুলো .agents/ এবং .claude/-এ ইনস্টল করুন
maze build "<topic>" --field id [--compare | --enhance]  # এজেন্ট বিল্ড চালান (ঐচ্ছিক ব্লাইন্ড তুলনাসহ)
maze ui [--port n]                                       # লোকাল ড্যাশবোর্ড খুলুন
maze serve [--port n] [--host 127.0.0.1]                 # রিড-অনলি Streamable HTTP /mcp সার্ভার চালান
```

### পোর্টেবল টিম কনফিগ (`maze.json` + `maze sync`)

যেকোনো রিপোজিটরিতে একটি ছোট `maze.json` commit করুন যাতে দলের সবাই `maze sync`-এর মাধ্যমে ঠিক একই পিন করা স্কিল পায় — যা মেগাবাইটের পর মেগাবাইট স্কিল ফাইল commit না করেই পরিচ্ছন্নভাবে `.agents/skills/` এবং `.claude/skills/`-এ প্রজেক্ট হয়।

## ডকুমেন্টেশন

- [সম্পূর্ণ গাইড](../GUIDE.md): ৪-ট্যাব ড্যাশবোর্ড, `maze sync`, কাস্টম স্কিল, Starter Packs এবং `maze serve`-এর পূর্ণ বিবরণ।
- [অবদান নির্দেশিকা](../../CONTRIBUTING.md): লোকাল সেটআপ, টেস্ট চালানো, স্কিল যোগ/পর্যালোচনা এবং pull-request ওয়ার্কফ্লো।
- [স্কিল পর্যালোচনা রুব্রিক](../../scripts/SCOUT.md): ক্যাটালগ প্রার্থীদের কীভাবে বিচার, স্কোর এবং নিরাপত্তা যাচাই করা হয়।
- [নিরাপত্তা নীতি](../../SECURITY.md): নিরাপত্তা মডেল, স্ক্যানারের নিয়ম এবং দায়িত্বশীলভাবে দুর্বলতা জানানো।

## অবদান

পাবলিক লঞ্চের আগে সহযোগীদের সাথে কাজ করার সময় এই রিপোজিটরিটি বর্তমানে **প্রাইভেট** রয়েছে। অ্যাক্সেস পেলে লোকাল সেটআপ, ক্যাটালগ রক্ষণাবেক্ষণ (`node scripts/catalog.js build` / `verify`) এবং টেস্ট স্যুট চালানোর (`npm test`) জন্য [CONTRIBUTING.md](../../CONTRIBUTING.md) দেখুন।

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Maze GitHub স্টার ইতিহাস" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## লাইসেন্স

**প্রাইভেট প্রিভিউ — লাইসেন্স প্রক্রিয়াধীন।**

অভ্যন্তরীণ উন্নয়ন এবং আমন্ত্রিত সহযোগীদের জন্য এই রিপোজিটরিটি বর্তমানে প্রাইভেট। এখনো কোনো ওপেন-সোর্স লাইসেন্স দেওয়া হয়নি; Maze জনসাধারণের জন্য প্রকাশের উপযুক্ত হলে একটি লাইসেন্স নির্বাচন করে যুক্ত করা হবে।
