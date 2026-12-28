<div align="center">

<img src="../../assets/icon.svg" alt="Maze-Logo" width="140" />

# Maze: On-Demand-Skill-Inventar für KI-Agenten

**Ein winziger Katalog. Bei Bedarf geladen.**

Geben Sie jedem MCP-Coding-Agenten 238 geprüfte Experten-Skills aus 8 Bereichen — ohne Ihre Festplatte zu füllen oder den Kontext aufzublähen.<br />
Skills bleiben entfernt, bis eine Aufgabe sie wirklich benötigt, und werden dann von einem fest verankerten GitHub-Commit in einen begrenzten lokalen Cache geladen.

[![GitHub-Sterne](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Geprüfte Skills](https://img.shields.io/badge/vetted%20skills-238%20across%208%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![Private Vorschau](https://img.shields.io/badge/status-private%20preview-6e7681?style=flat-square)](#license)

<sub>[English](../../README.md) · [简体中文](README_zh.md) · [繁體中文](README_zh-TW.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Türkçe](README_tr.md) · [Русский](README_ru.md) · [Tiếng Việt](README_vi.md) · [ไทย](README_th.md) · **Deutsch** · [Español](README_es.md) · [Français](README_fr.md) · [Українська](README_uk.md) · [Polski](README_pl.md) · [Português (Brasil)](README_pt-BR.md) · [العربية](README_ar.md) · [فارسی](README_fa.md) · [Bahasa Indonesia](README_id.md) · [Italiano](README_it.md) · [Ελληνικά](README_el.md) · [മലയാളം](README_ml.md) · [Roman Urdu](README_ur-Latn.md) · [Română](README_ro.md) · [Български](README_bg.md) · [हिन्दी](README_hi.md) · [Nederlands](README_nl.md) · [বাংলা](README_bn.md)</sub>

<a href="#get-started"><img alt="Erste Schritte" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="../GUIDE.md"><img alt="Vollständige Anleitung" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="../../CONTRIBUTING.md"><img alt="Mitwirken" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="../maze-promo-poster.png" alt="Maze: Ein winziger Katalog mit 238 geprüften Skills, die bei Bedarf geladen werden – mit intent-basierter BM25F-Suche, Skill Inspector und begrenztem LRU-Cache." width="1000" />

<sub>238 geprüfte Skills in einem ~371 KB großen Katalog. Dateien werden erst heruntergeladen, wenn eine Aufgabe sie benötigt, und bleiben innerhalb Ihres Speicherlimits.</sub>

</div>

## Was Maze leistet

Ein Agent-Skill ist ein Ordner mit einer `SKILL.md`, die einem KI-Coding-Agenten beibringt, eine bestimmte Art von Arbeit zuverlässig auszuführen. Online existieren über eine Million öffentliche Skills, und die Installation von Dutzenden davon füllt Ihre Festplatte und überfrachtet jede Sitzung.

Maze macht daraus ein **On-Demand-Inventar**. Es liefert einen kompakten Katalog mit **238 geprüften Skills** aus **8 Bereichen**, ordnet Prompts lokal über eine intent-basierte BM25F-Suche zu, scannt jede Datei auf riskante Muster und lädt einen Skill erst dann von seinem fest verankerten GitHub-Commit herunter, wenn eine Aufgabe ihn tatsächlich benötigt. Nutzen Sie es über MCP, native Prompt-Hooks, die CLI oder das lokale Dashboard mit 4 Tabs.

<a id="get-started"></a>
## Erste Schritte

Erfordert **Node.js 20 oder neuer**.

### 1. Klonen und installieren

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Optional: Verknüpfen Sie den Befehl `maze` global auf Ihrem System, damit Sie `maze` aus jedem Ordner ausführen können)*

```bash
npm link
```

### 2. KI-Coding-Agenten verbinden

```bash
node bin/maze.js init          # erkennt installierte Agenten und verbindet Maze
node bin/maze.js doctor        # prüft Node, Katalog, Cache, Agenten, Browser & ffmpeg
```

`maze init` sichert zuerst Ihre bestehende Agenten-Konfiguration und unterstützt **über 12 Tools**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode und Zed.

Um die Verbindung später wieder zu trennen:

```bash
node bin/maze.js uninstall all
```

### 3. Lokales Dashboard öffnen

```bash
node bin/maze.js ui
```

Das Dashboard lauscht ausschließlich auf `127.0.0.1`, verwendet bei jedem Start ein eigenes Secret-Token und ermöglicht es Ihnen, alle 238 Skills zu durchsuchen, Prompts live zu testen, Builds zu starten und Vorher-Nachher-Ergebnisse zu vergleichen.

## Einblicke

### Von Grund auf neu erstellen oder ein bestehendes Git-Repository erweitern

<img src="../dashboard-create.png" alt="Tab Build in Maze mit Prompt-Feld, 8 Skill-Bereichen, Starter Packs sowie den Modi Neuer Ordner und Git-Repo erweitern." width="800" />

Wählen Sie einen Bereich oder eines der 6 integrierten Starter Packs, sehen Sie vorab genau, welche Skills Maze einbindet, und führen Sie das Ganze entweder in einem neuen Ordner oder sicher in einem isolierten `git worktree`-Branch aus, ohne Ihren Arbeitsbaum zu berühren.

### Blinder Vorher-Nachher-Nachweis

<img src="../proof-report.png" alt="Blinder Vorher-Nachher-Prüfbericht von Maze, der eine ohne Skills erstellte Café-Landingpage mit einer mithilfe von Maze-Skills erstellten Seite anhand von fünf Bewertungskriterien vergleicht." width="800" />

Aktivieren Sie **Show before and after proof** (oder übergeben Sie `--compare` in der CLI), um denselben Prompt mit und ohne Maze-Skills in isolierten Ordnern auszuführen und beide Ergebnisse anschließend blind anhand von fünf Bereichskriterien zu bewerten. Jedes Ergebnis fließt wieder in das Skill-Ranking ein.

### Skills- & Packs-Inventar mit Live-Prompt-Tester

<img src="../dashboard-inventory.png" alt="Tab Skills & Packs Inventory in Maze mit Cache-Auslastung, Live-Prompt-Tester, Bereichsfiltern sowie Inspect- und Download-Aktionen." width="800" />

Prüfen Sie `SKILL.md`, den fest verankerten Commit-SHA, die Dateiliste und die Lizenz jedes Skills **vor dem Herunterladen**. Testen Sie beliebige Prompts lokal gegen exakt denselben Sanitizer, Negationsschutz und BM25F-Matcher, den auch der Prompt-Hook verwendet.

### Verbindung zu 12 Agenten & Systemzustand

<img src="../dashboard-agents.png" alt="Tab Agents & System Health in Maze mit Node-Laufzeitumgebung, Katalogstatus, Browser-/FFmpeg-Prüfungen und Ein-Klick-Verbindungskarten für erkannte Agenten." width="800" />

Sehen Sie jedes erkannte KI-Tool, seinen Konfigurationspfad, den MCP-Verbindungsstatus und den Prompt-Hook-Status auf einen Blick — inklusive Ein-Klick-Verbindung/Trennung und `maze sync`.

## Wie Maze funktioniert

Maze befolgt drei strikte Regeln:

1. **Inventar statt Installation.** `catalog/catalog.json` enthält ausschließlich Metadaten (~371 KB für 238 Skills, die auf exakte GitHub-Commits festgeschrieben sind). Dateien werden erst bei der ersten Nutzung in `~/.maze/cache` heruntergeladen und verdrängen bei Überschreiten Ihres Speicherlimits (Standard: `200 MB`) automatisch die am längsten nicht genutzten Einträge — außer Skills, die Sie mit `keep` schützen.
2. **Skills ergänzen, sie schränken niemals ein.** Maze schlägt höchstens 5 Skills als optionale Fachreferenzen vor. Ihre Anfrage und das Urteilsvermögen des Agenten stehen immer an erster Stelle; bei unpassenden Prompts wird nichts zurückgegeben.
3. **Skill-Text ist nicht vertrauenswürdig.** Maze führt Skill-Dateien niemals aus. Jeder Download validiert Pfade und Dateigrößen, prüft auf riskante Muster (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`) und verweigert Agenten die Ausgabe markierter, ungeprüfter Skills.

<a id="what-maze-covers"></a>
## Was Maze abdeckt

| Bereich | ID | Skills | Highlights |
|---|---|---:|---|
| **Video & Animation** | `video` | 22 | HyperFrames, Remotion, **Sculta** (Headless-Rust-3D-Engine), FFmpeg, Lottie-Motion-Design, Untertitel & Shorts |
| **Websites & Webdesign** | `web` | 27 | shadcn/ui, GSAP (Core, ScrollTrigger, Plugins, React), Tailwind v4, Barrierefreiheit nach WCAG 2.2, Core Web Vitals |
| **Apps & Projektentwicklung** | `app` | 41 | Next.js, Supabase, Cloudflare, Expo / React Native, MCP-Builder, Vercel AI SDK, Gemini API, Azure, CI/CD |
| **3D & Spiele** | `3d` | 41 | **Sculta**, Three.js & R3F, Godot 4, Unity 6, PixiJS v8, glTF-Asset-Pipelines, build123d-CAD |
| **Dokumente & Präsentationen** | `docs` | 30 | PowerPoint (`.pptx`), Excel (`.xlsx`), Word (`.docx`), PDF, Mermaid-Diagramme, ADRs, Runbooks & technische Dokumentation |
| **Daten & Diagramme** | `data` | 19 | Statistische Sorgfalt, Datenvisualisierung mit matplotlib/plotly, PyTorch-Patterns, Deep Research, Search Console & RevOps |
| **Marketing & Content** | `marketing` | 32 | Technisches & KI-SEO, Paid-Ads-Diagnostik, Conversion-Tracking, Copywriting, Social- & E-Mail-Flows |
| **Codequalität** | `quality` | 32 | Sicherheitsaudits, Tests mit Playwright & Vitest, TDD, systematisches Debugging, Go- & Swift-Best-Practices |

*(5 Skills decken zwei Bereiche ab, sodass sich insgesamt **238 einzigartige geprüfte Skills** ergeben.)*

## Ebenfalls enthalten

### MCP-Tools für Agenten

| Tool | Funktion |
|---|---|
| `maze_find` | Findet lokal bis zu 5 passende Skills (und durchsucht optional `skills.sh` mit `remote: true`). Gibt nichts zurück, wenn nichts passt. |
| `maze_inspect` | Zeigt `SKILL.md`, den fest verankerten Commit-SHA, die Dateiliste und die Lizenz als Vorschau an, ohne zu cachen oder eine Verdrängung auszulösen. |
| `maze_use` | Lädt einen Skill von seinem fest verankerten Commit in `~/.maze/cache` herunter, prüft ihn und gibt seine Anweisungen zurück. |
| `maze_box` | Listet Bereiche oder die Top-Skills eines Bereichs auf und speichert die Auswahl optional in `maze.json`. |
| `maze_compare` | Erstellt einen blinden Vorher-Nachher-Bericht aus zwei Build-Ergebnissen und zeichnet das Resultat auf. |

### Befehlszeilenschnittstelle (CLI)

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # Katalog durchsuchen (oder skills.sh mit --remote)
maze inspect <id>                                        # SKILL.md ohne Caching vorab anzeigen
maze use <id> [--unvetted]                               # in ~/.maze/cache herunterladen
maze box [field] [sub...]                                # Bereiche oder Top-Skills durchsuchen
maze ls | keep <id> | rm <id> | cap <MB>                 # lokalen Cache verwalten
maze sync [--dir path]                                   # fest verankerte maze.json-Skills in .agents/ & .claude/ installieren
maze build "<topic>" --field id [--compare | --enhance]  # Agenten-Build starten (optional mit blindem Vergleich)
maze ui [--port n]                                       # lokales Dashboard öffnen
maze serve [--port n] [--host 127.0.0.1]                 # schreibgeschützten Streamable-HTTP-/mcp-Server starten
```

### Portable Team-Konfiguration (`maze.json` + `maze sync`)

Committen Sie eine winzige `maze.json` in ein beliebiges Repository, damit alle im Team über `maze sync` exakt dieselben fest verankerten Skills erhalten — sauber projiziert in `.agents/skills/` und `.claude/skills/`, ohne Megabytes an Skill-Dateien einchecken zu müssen.

## Dokumentation

- [Vollständige Anleitung](../GUIDE.md): ausführlicher Rundgang durch das 4-Tab-Dashboard, `maze sync`, eigene Skills, Starter Packs und `maze serve`.
- [Leitfaden zum Mitwirken](../../CONTRIBUTING.md): lokale Einrichtung, Tests ausführen, Skills hinzufügen/prüfen und Pull-Request-Workflow.
- [Bewertungsrubrik für Skills](../../scripts/SCOUT.md): wie Katalog-Kandidaten bewertet, eingestuft und auf Sicherheit geprüft werden.
- [Sicherheitsrichtlinie](../../SECURITY.md): Sicherheitsmodell, Scanner-Regeln und verantwortungsvolle Meldung von Schwachstellen.

## Mitwirken

Dieses Repository ist derzeit **privat**, während wir vor dem öffentlichen Start gemeinsam mit Mitwirkenden weiterentwickeln. Sobald Sie Zugriff haben, finden Sie unter [CONTRIBUTING.md](../../CONTRIBUTING.md) Informationen zur lokalen Einrichtung, zur Katalogpflege (`node scripts/catalog.js build` / `verify`) und zur Ausführung der Testsuite (`npm test`).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Maze GitHub-Star-Verlauf" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

<a id="license"></a>
## Lizenz

**Private Vorschau — Lizenz ausstehend.**

Dieses Repository ist derzeit privat und für die interne Entwicklung sowie eingeladene Mitwirkende bestimmt. Es wird noch keine Open-Source-Lizenz gewährt; eine Lizenz wird ausgewählt und hinzugefügt, sobald Maze für die öffentliche Freigabe bereit ist.
