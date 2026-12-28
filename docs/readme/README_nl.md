<div align="center">

<img src="../../assets/icon.svg" alt="Maze-logo" width="140" />

# Maze: On-demand skillinventaris voor AI-agents

**Eén kleine catalogus. Op aanvraag geladen.**

Geef elke MCP-codeeragent 238 gecontroleerde expertskills verspreid over 8 vakgebieden — zonder je schijf te vullen of de context op te blazen.<br />
Skills blijven extern totdat een taak ze echt nodig heeft, en worden dan vanaf een vastgepinde GitHub-commit opgehaald naar een begrensde lokale cache.

[![GitHub-sterren](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Gecontroleerde skills](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![Privévoorvertoning](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · [Deutsch](README_de.md) · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · **Nederlands** · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Aan de slag" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Volledige gids" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Bijdragen" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: Eén kleine catalogus van 238 gecontroleerde skills die op aanvraag worden geladen, met intentiebewuste BM25F-zoekfunctie, Skill Inspector en begrensde LRU-cache." width="1000" />

<sub>238 gecontroleerde skills in een catalogus van ~371 KB. Bestanden worden alleen gedownload wanneer een taak erom vraagt en blijven onder je opslaglimiet.</sub>

</div>

## Wat Maze doet

Een agentskill is een map met een `SKILL.md` die een AI-codeeragent leert hoe hij één bepaald soort werk goed uitvoert. Er staan meer dan een miljoen publieke skills online, en het installeren van tientallen daarvan vult je schijf en vervuilt elke sessie.

Maze maakt daar een **on-demand inventaris** van. Het levert een compacte catalogus met **238 beoordeelde skills** in **8 vakgebieden**, koppelt prompts lokaal met intentiebewuste BM25F-zoektechniek, scant elk bestand op risicovolle patronen en downloadt een skill pas vanaf zijn vastgepinde GitHub-commit wanneer een taak hem echt nodig heeft. Gebruik Maze via MCP, native prompt-hooks, de CLI of het lokale dashboard met 4 tabbladen.

<a id="get-started"></a>
## Aan de slag

Vereist **Node.js 20 of hoger**.

### 1. Klonen en installeren

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Optioneel: koppel het commando `maze` globaal op je computer zodat je `maze` vanuit elke map kunt uitvoeren)*

```bash
npm link
```

### 2. Verbind je AI-codeeragents

```bash
node bin/maze.js init          # detecteert geïnstalleerde agents en verbindt Maze
node bin/maze.js doctor        # controleert Node, catalogus, cache, agents, browser en ffmpeg
```

`maze init` maakt eerst een back-up van je bestaande agentconfiguratie en ondersteunt **12+ tools**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode en Zed.

Om later weer te ontkoppelen:

```bash
node bin/maze.js uninstall all
```

### 3. Open het lokale dashboard

```bash
node bin/maze.js ui
```

Het dashboard luistert alleen op `127.0.0.1`, gebruikt bij elke start een eigen geheim token en laat je door alle 238 skills bladeren, prompts live testen, builds starten en resultaten voor en na vergelijken.

## Voorbeelden

### Bouw vanaf nul of verbeter een bestaande git-repository

<img src="../dashboard-create.png" alt="Tabblad Build in Maze met het promptvak, 8 skillvakgebieden, Starter Packs en de modi Nieuwe map / Git-repo verbeteren." width="800" />

Kies een vakgebied of een van de 6 ingebouwde Starter Packs, bekijk vooraf precies welke skills Maze meebrengt en voer alles uit in een nieuwe map of veilig binnen een geïsoleerde `git worktree`-branch zonder je werkmap aan te raken.

### Blinde voor-en-na-proef

<img src="../proof-report.png" alt="Maze blind voor-en-na-rapport dat een landingspagina voor een koffiezaak gebouwd zonder skills vergelijkt met een pagina gebouwd met Maze-skills op vijf beoordelingscriteria." width="800" />

Schakel **Show before and after proof** in (of geef `--compare` mee in de CLI) om dezelfde prompt met en zonder Maze-skills in geïsoleerde mappen uit te voeren en beide resultaten vervolgens blind te scoren op vijf vakcriteria. Elk resultaat voedt de ranking van skills opnieuw bij.

### Skills- & packsinventaris met live prompttester

<img src="../dashboard-inventory.png" alt="Tabblad Skills & packs inventory in Maze met cachegebruik, live prompttester, vakgebiedfilters en Inspect/Download-acties." width="800" />

Inspecteer `SKILL.md`, de vastgepinde commit-SHA, de bestandenlijst en de licentie van elke skill **voordat je downloadt**. Test elke prompt lokaal tegen precies dezelfde sanitizer, negatiebeveiliging en BM25F-matcher als de prompt-hook gebruikt.

### Verbinding met 12 agents & systeemstatus

<img src="../dashboard-agents.png" alt="Tabblad Agents & system health in Maze met Node-runtime, catalogusstatus, browser/FFmpeg-controles en één-klik-verbindingskaarten voor gedetecteerde agents." width="800" />

Bekijk elke gedetecteerde AI-tool, het configuratiepad, de MCP-verbindingsstatus en de prompt-hookstatus in één overzicht — plus verbinden/ontkoppelen met één klik en `maze sync`.

## Hoe Maze werkt

Maze hanteert drie strikte regels:

1. **Inventaris, geen installatie.** `catalog/catalog.json` bevat alleen metadata (~371 KB voor 238 skills die aan exacte GitHub-commits zijn vastgepind). Bestanden worden bij het eerste gebruik gedownload naar `~/.maze/cache` en oudste minst gebruikte items worden automatisch verwijderd boven je opslaglimiet (standaard `200 MB`), behalve skills die je beschermt met `keep`.
2. **Skills voegen toe, ze beperken nooit.** Maze biedt maximaal 5 skills aan als optionele specialistische referenties. Jouw verzoek en het oordeel van de agent gaan altijd voor; niet-gerelateerde prompts geven niets terug.
3. **Skilltekst is onbetrouwbaar.** Maze voert nooit skillbestanden uit. Elke download valideert paden en groottes, scant op risicovolle patronen (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) en weigert gemarkeerde, ongecontroleerde skills aan agents door te geven.

<a id="what-maze-covers"></a>
## Wat Maze omvat

| Vakgebied | ID | Skills | Hoogtepunten |
|---|---|---:|---|
| **Video & Animatie** | `video` | 22 | HyperFrames, Remotion, **Sculta** (headless Rust 3D-engine), FFmpeg, Lottie motion design, ondertiteling & shorts |
| **Websites & Webdesign** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, WCAG 2.2-toegankelijkheid, Core Web Vitals |
| **Apps & Projectbouw** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, MCP-builder, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D & Games** | `3d` | 41 | **Sculta**, Three.js & R3F, Godot 4, Unity 6, PixiJS v8, glTF-assetpipelines, build123d CAD |
| **Documenten & Presentaties** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, Mermaid-diagrammen, ADR's, runbooks & technisch schrijven |
| **Data & Grafieken** | `data` | 19 | Statistische nauwkeurigheid, dataviz met matplotlib/plotly, PyTorch-patronen, diepgaand onderzoek, Search Console & RevOps |
| **Marketing & Content** | `marketing` | 32 | Technische & AI-SEO, diagnose van betaalde advertenties, conversietracking, copywriting, social- & e-mailflows |
| **Codekwaliteit** | `quality` | 32 | Beveiligingsaudits, testen met Playwright & Vitest, TDD, systematisch debuggen, Go- & Swift-best practices |

*(5 skills bestrijken twee vakgebieden, wat neerkomt op **238 unieke gecontroleerde skills** in totaal.)*

## Ook inbegrepen

### MCP-tools voor agents

| Tool | Wat het doet |
|---|---|
| `maze_find` | Vindt lokaal maximaal 5 passende skills (en doorzoekt optioneel `skills.sh` met `remote: true`). Geeft niets terug als niets past. |
| `maze_inspect` | Toont een voorbeeld van `SKILL.md`, de vastgepinde commit-SHA, de bestandenlijst en de licentie zonder te cachen of opschoning te triggeren. |
| `maze_use` | Downloadt een skill vanaf de vastgepinde commit naar `~/.maze/cache`, scant hem en geeft de instructies terug. |
| `maze_box` | Toont vakgebieden of de beste skills van één vakgebied en slaat de selectie optioneel op in `maze.json`. |
| `maze_compare` | Genereert een blind voor-en-na-rapport uit twee buildresultaten en legt de uitkomst vast. |

### Command-line-interface

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # catalogus doorzoeken (of skills.sh met --remote)
maze inspect <id>                                        # SKILL.md bekijken zonder te cachen
maze use <id> [--unvetted]                               # downloaden naar ~/.maze/cache
maze box [field] [sub...]                                # bladeren door vakgebieden of beste skills
maze ls | keep <id> | rm <id> | cap <MB>                 # lokale cache beheren
maze sync [--dir path]                                   # vastgepinde maze.json-skills installeren in .agents/ & .claude/
maze build "<topic>" --field id [--compare | --enhance]  # een agent-build uitvoeren (met optionele blinde vergelijking)
maze ui [--port n]                                       # het lokale dashboard openen
maze serve [--port n] [--host 127.0.0.1]                 # alleen-lezen Streamable HTTP /mcp-server starten
```

### Draagbare teamconfiguratie (`maze.json` + `maze sync`)

Commit een klein `maze.json`-bestand in elke repository zodat iedereen in het team via `maze sync` precies dezelfde vastgepinde skills krijgt — netjes geplaatst in `.agents/skills/` en `.claude/skills/` zonder megabytes aan skillbestanden te hoeven committen.

## Documentatie

- [Volledige gids](../GUIDE.md): uitgebreid overzicht van het dashboard met 4 tabbladen, `maze sync`, aangepaste skills, Starter Packs en `maze serve`.
- [Bijdragegids](../../CONTRIBUTING.md): lokale installatie, tests uitvoeren, skills toevoegen/beoordelen en pull-request-workflow.
- [Beoordelingsrubriek voor skills](../../scripts/SCOUT.md): hoe cataloguskandidaten worden beoordeeld, gescoord en op veiligheid gecontroleerd.
- [Beveiligingsbeleid](../../SECURITY.md): veiligheidsmodel, scannerregels en verantwoord melden van kwetsbaarheden.

## Bijdragen

Deze repository is momenteel **privé** terwijl we samen met medewerkers itereren vóór de publieke lancering. Zodra je toegang hebt, zie [CONTRIBUTING.md](../../CONTRIBUTING.md) voor lokale installatie, catalogusonderhoud (`node scripts/catalog.js build` / `verify`) en het uitvoeren van de testsuite (`npm test`).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Maze GitHub-sterrengeschiedenis" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Licentie

**Privévoorvertoning — Licentie in afwachting.**

Deze repository is momenteel privé voor interne ontwikkeling en uitgenodigde medewerkers. Er wordt nog geen open-sourcelicentie verleend; een licentie wordt gekozen en toegevoegd zodra Maze klaar is voor publieke vrijgave.
