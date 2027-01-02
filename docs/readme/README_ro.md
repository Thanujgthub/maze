<div align="center">

<img src="../../assets/icon.svg" alt="Sigla Maze" width="140" />

# Maze: Inventar de competențe la cerere pentru agenți AI

**Un singur catalog compact. Încărcat la cerere.**

Oferă oricărui agent de programare MCP un catalog la cerere de competențe de experți din multiple domenii — fără a-ți umple discul sau a supraîncărca contextul.<br />
Competențele rămân la distanță până când o sarcină are nevoie de ele, apoi se descarcă dintr-un commit GitHub fixat într-un cache local cu dimensiune limitată.

[![Stele GitHub](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Catalog la cerere](https://img.shields.io/badge/catalog-on--demand-1d4ed8?style=flat-square)](../../README.md#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D22.12.0-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![MIT](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](../../LICENSE)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · **Română** · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Începe acum" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Ghid complet" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Contribuții" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: Un catalog compact de competențe încărcate la cerere, cu căutare BM25F sensibilă la intenție, Inspector de competențe și cache LRU limitat." width="1000" />

<sub>Un catalog compact doar cu metadate. Fișierele se descarcă doar când o sarcină le solicită și rămân sub limita ta de stocare.</sub>

</div>

## Ce face Maze

O competență de agent (skill) este un folder cu un fișier `SKILL.md` care învață un agent AI de programare cum să execute bine un anumit tip de muncă. Există peste un milion de competențe publice online, iar instalarea a zeci dintre ele umple discul și aglomerează fiecare sesiune.

Maze transformă acest lucru într-un **inventar la cerere**. Include un catalog compact de **competențe evaluate din multiple domenii**, potrivește prompturile local cu ajutorul căutării BM25F sensibile la intenție, scanează fiecare fișier pentru tipare riscante și descarcă o competență din commit-ul său GitHub fixat doar atunci când o sarcină chiar are nevoie de ea. Folosește-l prin MCP, hook-uri native pentru prompturi, CLI sau panoul de control local cu 4 file.

<a id="get-started"></a>
## Începe acum

Necesită **Node.js 22.12.0 sau o versiune mai nouă**.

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

Panoul ascultă doar pe `127.0.0.1`, folosește un token secret unic la fiecare pornire și îți permite să răsfoiești întregul catalog, să testezi prompturi live, să pornești execuții și să compari rezultatele înainte/după.

## Demonstrații

### Construiește de la zero sau îmbunătățește un depozit git existent

<img src="../dashboard-create.png" alt="Fila Build din Maze care arată caseta de prompt, domeniile de competențe, pachetele Starter și modurile Folder nou / Îmbunătățește repo git." width="800" />

Alege un domeniu sau unul dintre pachetele Starter integrate, previzualizează competențele exacte pe care le va aduce Maze și rulează într-un folder nou sau în siguranță într-o ramură izolată `git worktree`, fără a atinge arborele de lucru.

### Dovadă oarbă înainte și după

Activează **Show before and after proof** (sau transmite `--compare` în CLI) pentru a rula același prompt cu și fără competențele Maze în foldere izolate, apoi evaluează ambele rezultate în orb pe cinci criterii ale domeniului. Fiecare rezultat contribuie la clasificarea competențelor.

### Inventar de competențe și pachete cu tester live de prompturi

<img src="../dashboard-inventory.png" alt="Fila de inventar al competențelor și pachetelor din Maze, cu utilizarea cache-ului, tester live de prompturi, filtre de domeniu și acțiuni Inspect/Download." width="800" />

Inspectează `SKILL.md`, SHA-ul commit-ului fixat, lista de fișiere și licența oricărei competențe **înainte de descărcare**. Testează orice prompt local cu exact același sanitizer, protecție la negații și motor BM25F folosite de hook-ul de prompturi.

### Conectare la 12 agenți și starea sistemului

<img src="../dashboard-agents.png" alt="Fila Agenți și starea sistemului din Maze, cu mediul Node, starea catalogului, verificările pentru browser/FFmpeg și carduri de conectare cu un singur clic pentru agenții detectați." width="800" />

Vezi fiecare instrument AI detectat, calea configurației sale, starea conexiunii MCP și starea hook-ului de prompturi într-un singur ecran — plus conectare/deconectare cu un clic și `maze sync`.

## Cum funcționează Maze

Maze respectă trei reguli stricte:

1. **Inventar, nu instalare.** `catalog/catalog.json` păstrează doar metadate pentru intrări fixate la commit-uri GitHub exacte. Fișierele se descarcă în `~/.maze/cache` la prima utilizare și sunt eliminate automat în ordinea celor mai rar folosite odată ce se depășește limita de stocare (`200 MB` implicit), cu excepția competențelor protejate prin `keep`.
2. **Competențele adaugă, nu restricționează niciodată.** Maze prezintă cel mult 5 competențe ca referințe opționale de specialitate. Cererea ta și judecata agentului au întotdeauna prioritate; prompturile fără legătură nu returnează nimic.
3. **Textul competențelor este considerat nesigur.** Maze nu execută niciodată fișierele de competențe. Fiecare descărcare validează căile și dimensiunile, scanează pentru tipare riscante (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`, `review-required`) și refuză să livreze agenților competențele semnalate ca neverificate.

<a id="what-maze-covers"></a>
## Ce acoperă Maze

Consultă [README.md](../../README.md#what-maze-covers) pentru lista actuală de domenii, numerele din catalog, intrările reținute pentru revizuire și instrumentele de economisire a tokenurilor.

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

> Additional details (English): [Token savers & data-upload notes](../../README.md#token-savers) · [Questions / FAQ](../../README.md#questions) · [Security Policy](../../SECURITY.md)

## Documentație

- [Ghid complet](../GUIDE.md): prezentare detaliată a panoului cu 4 file, `maze sync`, competențe personalizate, Pachete de pornire (Starter Packs) și `maze serve`.
- [Ghid de contribuție](../../CONTRIBUTING.md): configurare locală, rularea testelor, adăugarea/evaluarea competențelor și fluxul de pull request.
- [Criterii de evaluare a competențelor](../../scripts/SCOUT.md): cum sunt evaluați, punctați și verificați de securitate candidații pentru catalog.
- [Politica de securitate](../../SECURITY.md): modelul de securitate, regulile scanerului și raportarea responsabilă a vulnerabilităților.

## Contribuții

Contribuțiile sunt binevenite! Consultă [CONTRIBUTING.md](../../CONTRIBUTING.md) pentru configurarea locală și teste, precum și [Codul de conduită](../../CODE_OF_CONDUCT.md).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Istoricul stelelor Maze pe GitHub" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Licență

Maze este publicat sub [licența MIT](../../LICENSE). Skill-urile din catalog își păstrează propriile licențe: vezi [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md).
