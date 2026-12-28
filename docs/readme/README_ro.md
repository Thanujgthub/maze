<div align="center">

<img src="../../assets/icon.svg" alt="Sigla Maze" width="140" />

# Maze: Inventar de competențe la cerere pentru agenți AI

**Un singur catalog compact. Încărcat la cerere.**

Oferă oricărui agent de programare MCP 238 de competențe verificate de experți din 8 domenii — fără a-ți umple discul sau a supraîncărca contextul.<br />
Competențele rămân la distanță până când o sarcină are nevoie de ele, apoi se descarcă dintr-un commit GitHub fixat într-un cache local cu dimensiune limitată.

[![Stele GitHub](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Competențe verificate](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![Previzualizare privată](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · **Română** · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Începe acum" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Ghid complet" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Contribuții" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: Un singur catalog compact de 238 de competențe verificate încărcate la cerere, cu căutare BM25F sensibilă la intenție, Inspector de competențe și cache LRU limitat." width="1000" />

<sub>238 de competențe verificate într-un catalog de ~371 KB. Fișierele se descarcă doar când o sarcină le solicită și rămân sub limita ta de stocare.</sub>

</div>

## Ce face Maze

O competență de agent (skill) este un folder cu un fișier `SKILL.md` care învață un agent AI de programare cum să execute bine un anumit tip de muncă. Există peste un milion de competențe publice online, iar instalarea a zeci dintre ele umple discul și aglomerează fiecare sesiune.

Maze transformă acest lucru într-un **inventar la cerere**. Include un catalog compact cu **238 de competențe evaluate** din **8 domenii**, potrivește prompturile local cu ajutorul căutării BM25F sensibile la intenție, scanează fiecare fișier pentru tipare riscante și descarcă o competență din commit-ul său GitHub fixat doar atunci când o sarcină chiar are nevoie de ea. Folosește-l prin MCP, hook-uri native pentru prompturi, CLI sau panoul de control local cu 4 file.

<a id="get-started"></a>
## Începe acum

Necesită **Node.js 20 sau o versiune mai nouă**.

### 1. Clonare și instalare

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Opțional: leagă comanda `maze` global pe sistemul tău, ca să poți rula `maze` din orice folder)*

```bash
npm link
```

### 2. Conectează agenții AI de programare

```bash
node bin/maze.js init          # detectează agenții instalați și conectează Maze
node bin/maze.js doctor        # verifică Node, catalogul, cache-ul, agenții, browserul și ffmpeg
```

`maze init` face mai întâi o copie de rezervă a configurației existente a agentului și acceptă **12+ instrumente**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode și Zed.

Pentru a deconecta mai târziu:

```bash
node bin/maze.js uninstall all
```

### 3. Deschide panoul de control local

```bash
node bin/maze.js ui
```

Panoul ascultă doar pe `127.0.0.1`, folosește un token secret unic la fiecare pornire și îți permite să răsfoiești toate cele 238 de competențe, să testezi prompturi live, să pornești execuții și să compari rezultatele înainte/după.

## Demonstrații

### Construiește de la zero sau îmbunătățește un depozit git existent

<img src="../dashboard-create.png" alt="Fila Build din Maze care afișează caseta de prompt, 8 domenii de competențe, Pachete de pornire și modurile New folder / Enhance git repo." width="800" />

Alege un domeniu sau unul dintre cele 6 pachete de pornire integrate (Starter Packs), previzualizează exact competențele pe care le va aduce Maze și rulează fie într-un folder nou, fie în siguranță într-o ramură izolată `git worktree`, fără a atinge arborele de lucru.

### Dovadă oarbă înainte și după

<img src="../proof-report.png" alt="Raportul Maze de comparație oarbă înainte și după pentru o pagină de prezentare a unei cafenele construită fără competențe față de cu competențe Maze, pe cinci criterii de evaluare." width="800" />

Activează **Show before and after proof** (sau transmite `--compare` în CLI) pentru a rula același prompt cu și fără competențele Maze în foldere izolate, apoi evaluează ambele rezultate în orb pe cinci criterii ale domeniului. Fiecare rezultat contribuie la clasificarea competențelor.

### Inventar de competențe și pachete cu tester live de prompturi

<img src="../dashboard-inventory.png" alt="Fila de inventar al competențelor și pachetelor din Maze, cu utilizarea cache-ului, tester live de prompturi, filtre de domeniu și acțiuni Inspect/Download." width="800" />

Inspectează `SKILL.md`, SHA-ul commit-ului fixat, lista de fișiere și licența oricărei competențe **înainte de descărcare**. Testează orice prompt local cu exact același sanitizer, protecție la negații și motor BM25F folosite de hook-ul de prompturi.

### Conectare la 12 agenți și starea sistemului

<img src="../dashboard-agents.png" alt="Fila Agenți și starea sistemului din Maze, cu mediul Node, starea catalogului, verificările pentru browser/FFmpeg și carduri de conectare cu un singur clic pentru agenții detectați." width="800" />

Vezi fiecare instrument AI detectat, calea configurației sale, starea conexiunii MCP și starea hook-ului de prompturi într-un singur ecran — plus conectare/deconectare cu un clic și `maze sync`.

## Cum funcționează Maze

Maze respectă trei reguli stricte:

1. **Inventar, nu instalare.** `catalog/catalog.json` păstrează doar metadate (~371 KB pentru 238 de competențe fixate la commit-uri GitHub exacte). Fișierele se descarcă în `~/.maze/cache` la prima utilizare și sunt eliminate automat în ordine LRU când depășesc limita de stocare (implicit `200 MB`), cu excepția competențelor protejate cu `keep`.
2. **Competențele adaugă, nu restricționează niciodată.** Maze prezintă cel mult 5 competențe ca referințe opționale de specialitate. Cererea ta și judecata agentului au întotdeauna prioritate; prompturile fără legătură nu returnează nimic.
3. **Textul competențelor este considerat nesigur.** Maze nu execută niciodată fișierele de competențe. Fiecare descărcare validează căile și dimensiunile, scanează pentru tipare riscante (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) și refuză să livreze agenților competențele semnalate ca neverificate.

<a id="what-maze-covers"></a>
## Ce acoperă Maze

| Domeniu | ID | Competențe | Repere |
|---|---|---:|---|
| **Video și Animație** | `video` | 22 | HyperFrames, Remotion, **Sculta** (motor 3D Rust headless), FFmpeg, motion design Lottie, subtitrări și clipuri scurte |
| **Site-uri și Web Design** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, accesibilitate WCAG 2.2, Core Web Vitals |
| **Aplicații și Dezvoltare de proiecte** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, constructor MCP, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D și Jocuri** | `3d` | 41 | **Sculta**, Three.js și R3F, Godot 4, Unity 6, PixiJS v8, fluxuri de resurse glTF, CAD build123d |
| **Documente și Prezentări** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, diagrame Mermaid, ADR-uri, runbook-uri și redactare tehnică |
| **Date și Grafice** | `data` | 19 | Rigoare statistică, vizualizări matplotlib/plotly, tipare PyTorch, cercetare aprofundată, Search Console și RevOps |
| **Marketing și Conținut** | `marketing` | 32 | SEO tehnic și pentru AI, diagnosticare reclame plătite, urmărire conversii, copywriting, rețele sociale și fluxuri email |
| **Calitatea codului** | `quality` | 32 | Audituri de securitate, testare Playwright și Vitest, TDD, depanare sistematică, bune practici Go și Swift |

*(5 competențe acoperă două domenii, rezultând în total **238 de competențe unice verificate**.)*

## Ce mai include

### Instrumente MCP pentru agenți

| Instrument | Ce face |
|---|---|
| `maze_find` | Găsește local până la 5 competențe potrivite (și opțional caută pe `skills.sh` cu `remote: true`). Nu returnează nimic când nu există potriviri. |
| `maze_inspect` | Previzualizează `SKILL.md`, SHA-ul commit-ului fixat, lista de fișiere și licența fără a salva în cache sau a declanșa eliminări. |
| `maze_use` | Descarcă o competență din commit-ul ei fixat în `~/.maze/cache`, o scanează și îi returnează instrucțiunile. |
| `maze_box` | Listează domeniile sau cele mai bune competențe dintr-un domeniu și opțional salvează selecția în `maze.json`. |
| `maze_compare` | Generează un raport orb înainte/după din două rezultate ale execuției și înregistrează rezultatul. |

### Interfață în linie de comandă (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # caută în catalog (sau pe skills.sh cu --remote)
maze inspect <id>                                        # previzualizează SKILL.md fără caching
maze use <id> [--unvetted]                               # descarcă în ~/.maze/cache
maze box [field] [sub...]                                # răsfoiește domeniile sau cele mai bune competențe
maze ls | keep <id> | rm <id> | cap <MB>                 # gestionează cache-ul local
maze sync [--dir path]                                   # instalează competențele fixate din maze.json în .agents/ și .claude/
maze build "<topic>" --field id [--compare | --enhance]  # rulează o execuție de agent (cu comparație oarbă opțională)
maze ui [--port n]                                       # deschide panoul de control local
maze serve [--port n] [--host 127.0.0.1]                 # pornește serverul HTTP Streamable /mcp doar pentru citire
```

### Configurație portabilă de echipă (`maze.json` + `maze sync`)

Adaugă un fișier minuscul `maze.json` în orice depozit pentru ca toată echipa să primească exact aceleași competențe fixate prin `maze sync` — proiectate curat în `.agents/skills/` și `.claude/skills/` fără a adăuga megabytes de fișiere de competențe în git.

## Documentație

- [Ghid complet](../GUIDE.md): prezentare detaliată a panoului cu 4 file, `maze sync`, competențe personalizate, Pachete de pornire (Starter Packs) și `maze serve`.
- [Ghid de contribuție](../../CONTRIBUTING.md): configurare locală, rularea testelor, adăugarea/evaluarea competențelor și fluxul de pull request.
- [Criterii de evaluare a competențelor](../../scripts/SCOUT.md): cum sunt evaluați, punctați și verificați de securitate candidații pentru catalog.
- [Politica de securitate](../../SECURITY.md): modelul de securitate, regulile scanerului și raportarea responsabilă a vulnerabilităților.

## Contribuții

Acest depozit este momentan **privat**, cât timp iterăm alături de colaboratori înainte de lansarea publică. După ce ai acces, consultă [CONTRIBUTING.md](../../CONTRIBUTING.md) pentru configurarea locală, întreținerea catalogului (`node scripts/catalog.js build` / `verify`) și rularea suitei de teste (`npm test`).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Istoricul stelelor Maze pe GitHub" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Licență

**Previzualizare privată — Licență în așteptare.**

Acest depozit este momentan privat pentru dezvoltare internă și colaboratori invitați. Nicio licență open-source nu este acordată încă; o licență va fi aleasă și adăugată când Maze va fi gata pentru lansarea publică.
