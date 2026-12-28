<div align="center">

<img src="../../assets/icon.svg" alt="Maze logo" width="140" />

# Maze: AI Agents ke liye On-Demand Skill Inventory

**Ek chhota catalog. Zaroorat par load hota hai.**

Kisi bhi MCP coding agent ko 8 fields mein 238 vetted expert skills dein — bina disk bhare ya context ko bojh banaye.<br />
Skills tab tak remote rehti hain jab tak kisi task ko waqai unki zaroorat na ho, phir woh ek pinned GitHub commit se ek mahdood local cache mein fetch hoti hain.

[![GitHub stars](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Vetted skills](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![Private preview](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · **Roman Urdu** · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Shuru karein" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Mukammal guide" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Taawun karein" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: 238 vetted skills ka ek chhota catalog jo on-demand load hota hai, jisme BM25F intent-aware search, Skill Inspector aur mahdood LRU cache shamil hain." width="1000" />

<sub>~371 KB ke catalog mein 238 vetted skills. Files sirf tab download hoti hain jab kisi task ko unki zaroorat ho, aur phir aapki storage had ke andar rehti hain.</sub>

</div>

## Maze kya karta hai

Agent skill ek folder hota hai jisme `SKILL.md` maujood hota hai jo kisi AI coding agent ko sikhata hai ke ek tarah ka kaam umda tareeqe se kaise kiya jaye. Online aik million se zyada public skills maujood hain, aur darjanon skills install karne se disk bhar jati hai aur har session mein be-zaroorat bheed jama ho jati hai.

Maze isay ek **on-demand inventory** mein badal deta hai. Yeh **8 fields** mein **238 reviewed skills** ka ek mukhtasar catalog faraham karta hai, intent-aware BM25F search ke zariye prompts ko locally match karta hai, har file ko khatarnak patterns ke liye scan karta hai, aur kisi skill ko uske pinned GitHub commit se sirf tab download karta hai jab kisi task ko waqai uski zaroorat ho. Isay MCP, native prompt hooks, CLI, ya 4-tab local dashboard ke zariye istemal karein.

<a id="get-started"></a>
## Shuru karein

Iske liye **Node.js 20 ya us se naya version** darkar hai.

### 1. Clone aur install karein

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Ikhtiyari: apni machine par `maze` command ko globally link karein taake aap kisi bhi folder se `maze` chala sakein)*

```bash
npm link
```

### 2. Apne AI coding agents ko connect karein

```bash
node bin/maze.js init          # install shuda agents ko dhoondta hai aur Maze ko connect karta hai
node bin/maze.js doctor        # Node, catalog, cache, agents, browser aur ffmpeg ki jaanch karta hai
```

`maze init` pehle aapki maujooda agent config ka backup leta hai aur **12+ tools** ko support karta hai: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode, aur Zed.

Baad mein disconnect karne ke liye:

```bash
node bin/maze.js uninstall all
```

### 3. Local dashboard kholein

```bash
node bin/maze.js ui
```

Dashboard sirf `127.0.0.1` par chalta hai, har start par aik naya secret token istemal karta hai, aur aapko tamam 238 skills browse karne, prompts ko live test karne, builds chalane, aur pehle/baad ke nataij ka mawazna karne ki sahulat deta hai.

## Numayan jhalkiyan

### Bilkul naye sire se banayein ya maujooda git repo ko behtar banayein

<img src="../dashboard-create.png" alt="Maze Build tab jisme prompt box, 8 skill fields, Starter Packs, aur Naya folder / git repo behtar banayein modes dikhaye gaye hain." width="800" />

Koi field ya 6 built-in Starter Packs mein se ek chunein, preview karein ke Maze theek kaunsi skills layega, aur apni working tree ko chhedhe baghair ya to kisi naye folder mein ya ek alag `git worktree` branch ke andar mehfooz tareeqe se chalayein.

### Blind pehle-aur-baad ka saboot

<img src="../proof-report.png" alt="Maze blind pehle-aur-baad saboot report jo paanch rubric mayaron par bina skills aur Maze skills ke sath banayi gayi coffee shop landing page ka mawazna karti hai." width="800" />

**Show before and after proof** toggle on karein (ya CLI mein `--compare` dein) taake wahi prompt alag folders mein Maze skills ke sath aur unke baghair chalaya jaye, phir dono nataij ko paanch field mayaron par blind tareeqe se score kiya jaye. Har natija wapas skill ranking ko behtar banane mein shamil hota hai.

### Live prompt tester ke sath Skills aur packs inventory

<img src="../dashboard-inventory.png" alt="Maze Skills aur packs inventory tab jisme cache istemal, live prompt tester, field filters, aur Inspect/Download actions dikhaye gaye hain." width="800" />

Download karne **se pehle** kisi bhi skill ki `SKILL.md`, pinned commit SHA, file list, aur licence ka muaina karein. Kisi bhi prompt ko locally usi sanitizer, negation guard, aur BM25F matcher par test karein jo prompt hook istemal karta hai.

### 12-agent connection aur system ki sehat

<img src="../dashboard-agents.png" alt="Maze Agents aur system health tab jisme Node runtime, catalog ki halat, browser/FFmpeg checks, aur daryaft shuda agents ke liye ek-click Connect cards dikhaye gaye hain." width="800" />

Har daryaft shuda AI tool, uska config path, MCP connection status, aur prompt-hook status ek hi screen par dekhein — sath hi ek-click connect/disconnect aur `maze sync` bhi payein.

## Maze kaise kaam karta hai

Maze teen sakht usoolon par chalta hai:

1. **Inventory, install nahi.** `catalog/catalog.json` mein sirf metadata hota hai (asal GitHub commits se pinned 238 skills ke liye ~371 KB). Files pehle istemal par `~/.maze/cache` mein download hoti hain aur storage had (default `200 MB`) se tajawuz karne par sab se kam haaliya istemal shuda entries khud-ba-khud nikal jati hain, siwaye un skills ke jinhein aap `keep` se mehfooz rakhte hain.
2. **Skills izafa karti hain, kabhi pabandi nahi lagatin.** Maze ikhtiyari mahirana hawala-jaat ke taur par zyada se zyada 5 skills pesh karta hai. Aapki darkhwast aur agent ka faisla hamesha sab se aage rehta hai; ghair-mutaliqa prompts kuch wapas nahi karte.
3. **Skill text par bharosa nahi kiya jata.** Maze kabhi bhi skill files ko execute nahi karta. Har download paths aur sizes ki tasdeeq karta hai, khatarnak patterns (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) ke liye scan karta hai, aur nishan-zada ghair-tasdeeq-shuda skills ko agents ko dene se inkar karta hai.

<a id="what-maze-covers"></a>
## Maze kya cover karta hai

| Field | ID | Skills | Numayan cheezein |
|---|---|---:|---|
| **Video aur Animation** | `video` | 22 | HyperFrames, Remotion, **Sculta** (headless Rust 3D engine), FFmpeg, Lottie motion design, captions aur shorts |
| **Websites aur Web design** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, WCAG 2.2 accessibility, Core Web Vitals |
| **Apps aur Project building** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, MCP builder, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D aur Games** | `3d` | 41 | **Sculta**, Three.js aur R3F, Godot 4, Unity 6, PixiJS v8, glTF asset pipelines, build123d CAD |
| **Documents aur Slides** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, Mermaid diagrams, ADRs, runbooks aur technical writing |
| **Data aur Charts** | `data` | 19 | Statistical rigor, matplotlib/plotly dataviz, PyTorch patterns, deep research, Search Console aur RevOps |
| **Marketing aur Content** | `marketing` | 32 | Technical aur AI SEO, paid ads diagnostics, conversion tracking, copywriting, social aur email flows |
| **Code quality** | `quality` | 32 | Security audits, Playwright aur Vitest testing, TDD, systematic debugging, Go aur Swift best practices |

*(5 skills do fields mein shamil hain, jisse kul **238 munfarid vetted skills** banti hain.)*

## Iske ilawa bhi shamil hai

### Agents ke liye MCP tools

| Tool | Yeh kya karta hai |
|---|---|
| `maze_find` | Locally zyada se zyada 5 milti-julti skills dhoondta hai (aur ikhtiyari taur par `remote: true` ke sath `skills.sh` par search karta hai). Jab kuch munasib na ho to kuch wapas nahi karta. |
| `maze_inspect` | Cache kiye baghair ya eviction chalaye baghair `SKILL.md`, pinned commit SHA, file list, aur licence ka preview dikhata hai. |
| `maze_use` | Kisi skill ko uske pinned commit se `~/.maze/cache` mein download karta hai, scan karta hai, aur uski hidayat wapas karta hai. |
| `maze_box` | Fields ya kisi ek field ki top skills ki list dikhata hai, aur ikhtiyari taur par intikhab ko `maze.json` mein save karta hai. |
| `maze_compare` | Do build outputs se ek blind pehle/baad report tayyar karta hai aur natija record karta hai. |

### Command-line interface (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # catalog mein dhoondein (ya --remote ke sath skills.sh par)
maze inspect <id>                                        # cache kiye baghair SKILL.md preview karein
maze use <id> [--unvetted]                               # ~/.maze/cache mein download karein
maze box [field] [sub...]                                # fields ya top skills browse karein
maze ls | keep <id> | rm <id> | cap <MB>                 # local cache manage karein
maze sync [--dir path]                                   # pinned maze.json skills ko .agents/ aur .claude/ mein install karein
maze build "<topic>" --field id [--compare | --enhance]  # agent build chalayein (ikhtiyari blind mawazne ke sath)
maze ui [--port n]                                       # local dashboard kholein
maze serve [--port n] [--host 127.0.0.1]                 # read-only Streamable HTTP /mcp server chalayein
```

### Portable team config (`maze.json` + `maze sync`)

Kisi bhi repository mein ek chhoti si `maze.json` commit karein taake team ke har fard ko `maze sync` ke zariye bilkul wahi pinned skills milein — jo megabytes ki skill files commit kiye baghair saaf suthre andaaz mein `.agents/skills/` aur `.claude/skills/` mein project ho jati hain.

## Dastavezaat

- [Mukammal Guide](../GUIDE.md): 4-tab dashboard, `maze sync`, custom skills, Starter Packs, aur `maze serve` ki mukammal tafseel.
- [Taawun Guide](../../CONTRIBUTING.md): local setup, tests chalana, skills shamil karna/review karna, aur pull-request workflow.
- [Skill Review Rubric](../../scripts/SCOUT.md): catalog ummeedwaron ko kaise parkha, score kiya, aur safety-check kiya jata hai.
- [Security Policy](../../SECURITY.md): safety model, scanner qawaneen, aur zimmedarana vulnerability reporting.

## Taawun

Awami launch se pehle hum taawun karne walon ke sath mil kar behtari la rahe hain, isliye yeh repository filhaal **private** hai. Access milne ke baad, local setup, catalog ki dekh-bhaal (`node scripts/catalog.js build` / `verify`), aur test suite chalane (`npm test`) ke liye [CONTRIBUTING.md](../../CONTRIBUTING.md) dekhein.

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Maze GitHub star history" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## License

**Private Preview — License Pending.**

Yeh repository filhaal andaroni taraqqi aur mad'oo shuda taawun karne walon ke liye private hai. Abhi koi open-source license nahi diya gaya hai; jab Maze awami release ke liye tayyar hoga to ek license chuna aur shamil kiya jayega.
