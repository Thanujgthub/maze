<div align="center">

<img src="assets/icon.svg" alt="Maze logo" width="140" />

# Maze: On-Demand Skill Inventory for AI Agents

**One tiny catalog. Loaded on demand.**

Give any MCP coding agent 359 catalog skills across 16 fields — without filling your disk or bloating context.<br />
Skills stay remote until a task actually needs them, then fetch from a pinned GitHub commit into a bounded local cache.

[![GitHub stars](https://img.shields.io/github/stars/Thanujgthub/maze?style=flat-square&logo=github)](https://github.com/Thanujgthub/maze/stargazers)
[![Catalog](https://img.shields.io/badge/catalog-359%20entries%20across%2016%20fields-1d4ed8?style=flat-square)](#what-maze-covers)
[![Node.js](https://img.shields.io/badge/node-%3E%3D22.12.0-339933?style=flat-square&logo=node.js&logoColor=white)](#get-started)
[![CI](https://img.shields.io/github/actions/workflow/status/Thanujgthub/maze/ci.yml?branch=main&style=flat-square&label=tests)](https://github.com/Thanujgthub/maze/actions/workflows/ci.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

<sub>**English** · [简体中文](docs/readme/README_zh.md) · [繁體中文](docs/readme/README_zh-TW.md) · [日本語](docs/readme/README_ja.md) · [한국어](docs/readme/README_ko.md) · [Türkçe](docs/readme/README_tr.md) · [Русский](docs/readme/README_ru.md) · [Tiếng Việt](docs/readme/README_vi.md) · [ไทย](docs/readme/README_th.md) · [Deutsch](docs/readme/README_de.md) · [Español](docs/readme/README_es.md) · [Français](docs/readme/README_fr.md) · [Українська](docs/readme/README_uk.md) · [Polski](docs/readme/README_pl.md) · [Português (Brasil)](docs/readme/README_pt-BR.md) · [العربية](docs/readme/README_ar.md) · [فارسی](docs/readme/README_fa.md) · [Bahasa Indonesia](docs/readme/README_id.md) · [Italiano](docs/readme/README_it.md) · [Ελληνικά](docs/readme/README_el.md) · [മലയാളം](docs/readme/README_ml.md) · [Roman Urdu](docs/readme/README_ur-Latn.md) · [Română](docs/readme/README_ro.md) · [Български](docs/readme/README_bg.md) · [हिन्दी](docs/readme/README_hi.md) · [Nederlands](docs/readme/README_nl.md) · [বাংলা](docs/readme/README_bn.md)</sub>

<a href="#get-started"><img alt="Get started" src="https://img.shields.io/badge/Get%20started-1d4ed8?style=for-the-badge" height="40" /></a> <a href="docs/GUIDE.md"><img alt="Complete guide" src="https://img.shields.io/badge/Complete%20guide-0f172a?style=for-the-badge" height="40" /></a> <a href="CONTRIBUTING.md"><img alt="Contributing" src="https://img.shields.io/badge/Contributing-2563eb?style=for-the-badge" height="40" /></a>

<br />

<img src="docs/maze-promo-poster.png" alt="Maze promo poster showing the Skills tab, BM25F intent-aware search, Skill Inspector, and bounded LRU cache (earlier 257-skill, 397 KB snapshot)." width="1000" />

<sub>359 catalog entries across 16 fields in a ~762 KB catalog (5 held for safety review). Files download only when a task calls for them, then stay under your storage cap.</sub>

</div>

## What Maze does

An agent skill is a folder with a `SKILL.md` that teaches an AI coding agent how to do one kind of work well. Over a million public skills exist online, and installing dozens of them fills your disk and clutters every session.

Maze turns that into an **on-demand inventory**. It ships a compact catalog of **359 skills** across **16 fields** (5 held for safety review), matches prompts locally with intent-aware BM25F search, scans every file for risky patterns, and downloads a skill from its pinned GitHub commit only when a task actually needs it. Use it through MCP, native prompt hooks, the CLI, or the local 4-tab dashboard.

## Get started

Requires **Node.js 22.12.0 or later**.

### 1. Clone and install

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
```

*(Optional: link the `maze` command globally on your machine so you can run `maze` from any folder)*

```bash
npm link
```

### 2. Connect your AI coding agents

```bash
node bin/maze.js init          # detects installed agents and connects Maze
node bin/maze.js doctor        # verifies Node, catalog, cache, agents, browser & ffmpeg
```

`maze init` backs up existing agent config files before modifying them and supports **12+ tools**: Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode, and Zed.

To disconnect later:

```bash
node bin/maze.js uninstall all
```

### 3. Open the local dashboard

```bash
node bin/maze.js ui
```

The dashboard listens on `127.0.0.1` only, uses a per-start secret token, and lets you browse all 359 catalog skills, test prompts live, launch builds, and compare before/after results.

## Showcases

### Build from scratch or enhance an existing git repo

<img src="docs/dashboard-create.png" alt="Maze Build tab showing prompt box, Starter Packs, and New folder / Enhance git repo modes (earlier 8-field snapshot)." width="800" />

Pick a field or one of 10 built-in Starter Packs, preview the exact skills Maze will bring, and run either in a fresh folder or safely inside an isolated `git worktree` branch without touching your working tree.

### Blind before-and-after proof

Toggle **Show before and after proof** (or pass `--compare` in the CLI) to run the same prompt with and without Maze skills in isolated folders, then score both results blind across five field criteria. Every outcome feeds back into skill ranking.

### Skills & packs inventory with live prompt tester

<img src="docs/dashboard-inventory.png" alt="Maze Skills and packs inventory tab showing cache usage, live prompt tester, field filters, and Inspect/Download actions." width="800" />

Inspect any skill's `SKILL.md`, pinned commit SHA, file list, and licence **before downloading**. Test any prompt locally against the exact sanitizer, negation guard, and BM25F matcher used by the prompt hook.

### 12-agent connection & system health

<img src="docs/dashboard-agents.png" alt="Maze Agents and system health tab showing Node runtime, catalog status, browser/FFmpeg checks, and one-click Connect cards for detected agents." width="800" />

See every detected AI tool, its config path, MCP connection status, and prompt-hook status in one screen — plus one-click connect/disconnect and `maze sync`.

## How Maze works

Maze keeps three strict rules:

1. **Inventory, not install.** `catalog/catalog.json` holds metadata only (~762 KB for 359 entries pinned to exact GitHub commits). Files download into `~/.maze/cache` on first use and auto-evict least-recently-used entries past your storage cap (default `200 MB`), except skills you protect with `keep`.
2. **Skills add, they never restrict.** Maze presents at most 5 skills as optional specialist references. Your request and the agent's judgment always come first; unrelated prompts return nothing.
3. **Skill text is untrusted.** Maze never executes skill files. Every download validates paths and sizes, scans for risky patterns (`prompt-injection`, `remote-exec`, `secrets`, `destructive`, `obfuscated`, `review-required`), and refuses flagged skills to agents.

## What Maze covers

| Field | ID | Skills | Highlights |
|---|---|---:|---|
| Video & Animation | `video` | 26 | Animated explainers, edits, motion graphics, shorts. |
| Animation & Motion | `motion` | 29 | Animated explainers, Motion graphics, UI animation. |
| Websites & Web design | `web` | 31 | Landing pages, product UI, design systems, web motion. |
| Apps & Project building | `app` | 54 | Full projects from scratch: web apps, mobile, backends, AI agents. |
| Deployment & Infrastructure | `deploy` | 21 | Hosting and deployment, CI pipelines. |
| Machine Learning & Data | `data` | 25 | Model training, analysis, charts and datasets. |
| 3D & Games | `3d` | 45 | Web 3D scenes, game projects, 3D assets. |
| Marketing & Content | `marketing` | 36 | SEO, social posts, copy, ads, brand. |
| Documents, Slides & Spreadsheets | `docs` | 35 | Decks, reports, spreadsheets, technical writing. |
| Code quality | `quality` | 51 | Testing, review, security, debugging. |
| Writing & Editorial | `writing` | 36 | Technical writing, Copywriting, Video scripts. |
| Images & Graphic Design | `graphics` | 7 | Brand and social graphics, Diagrams. |
| Audio, Speech & Music | `audio` | 7 | Audio editing, Game audio. |
| Automation & AI Agents | `automation` | 18 | AI agents and tools, Browser automation. |
| Research & Learning | `research` | 14 | Research and sources, Learning. |
| Trading & Quantitative Finance | `trading` | 76 | Market research, backtesting, technical analysis, options, crypto, risk and execution. |

Skills can serve several fields. The catalog has 359 unique entries across 16 fields (354 not flagged `review-required`; 5 held for safety review). 50 entries are marked `needs-key` (including 3 of the 5 held for review) and are excluded from automatic builds.

### Token savers

22 skills are marked as token savers. Actual savings depend on the task. Maze pairs one of them with a task on its own:

- **What it picks:** the saver whose own words fit the task, such as `agent-device` for a phone app. If none fits, it picks a general one: `ponytail` for code and web work, `caveman` for everything else.
- **When it needs a program:** Maze pairs that saver only if the program is already installed.
- **In a build:** up to four specialists and one saver when paired. If you choose the skills yourself, Maze adds nothing.
- **When nothing fits the prompt:** nothing is suggested, not even a saver.

| Where | Savers | Needs |
|---|---|---|
| Every field | `caveman`, `handoff`* | nothing |
| Video | `video-keyframes`, `video-use`* | Python, FFmpeg and FFprobe; `video-use` also a paid ElevenLabs key, and it uploads the audio |
| Web | `agent-browser`, `ponytail` | `agent-browser` and Chrome; nothing |
| Apps | `ponytail`, `agent-device`, `dbhub`, `headroom`, `graphify`* | the tool of the same name, except `ponytail` and `headroom` |
| 3D | `threejs-model-inspect`, `blender-core` | Node.js 22; Blender 5.2 or later |
| Documents | `liteparse`, `caveman-compress`, `convert-documents-to-markdown`* | `lit`; nothing; `npx` |
| Data | `query` (DuckDB), `notebook-cli`, `defuddle` | `duckdb`; `nb`; `defuddle` |
| Marketing | `defuddle`, `product-marketing`* | `defuddle`; nothing |
| Code quality | `ast-grep-outline`, `caveman-review`, `caveman-commit`, `caveman-compress`, `headroom`, `ponytail` | `ast-grep`; nothing |
| Automation | `headroom`, `caveman-compress` | nothing |

\* Never paired on its own: find it with `maze find` or load it by name. `graphify` sends documents to Google when a Gemini key is set, and the hosted OCR of `convert-documents-to-markdown` uploads the document.

How much they save depends on the task. JetBrains measured up to 8.5% fewer output tokens with [caveman](https://blog.jetbrains.com/ai/2026/07/speak-to-ai-agents-like-cavemen-tosave-tokens/) (with the skill forced on — a ceiling) and about 10% lower cost with [ponytail](https://blog.jetbrains.com/ai/2026/07/ponytail-skill-claude-tested/). Loading a saver's `SKILL.md` adds ~1.3–1.9K input tokens up front, so on short single-turn tasks in our 27-run isolated check (`claude-haiku-5-5`), neither `caveman` nor `ponytail` lowered total billed cost (`caveman` shortened explanation replies by ~22–30% while keeping all facts); tool-backed savers (`ast-grep-outline`, `defuddle`, `liteparse`, `video-keyframes`, etc.) reduce context when they replace large raw files or web pages. Maze has not measured the others.

## Also in the box

### MCP tools for agents

| Tool | What it does |
|---|---|
| `maze_find` | Finds up to 5 matching skills locally (and optionally searches `skills.sh` with `remote: true`). Returns nothing when nothing fits. |
| `maze_inspect` | Previews `SKILL.md`, pinned commit SHA, file list, and licence without caching or triggering eviction. |
| `maze_use` | Downloads a skill from its pinned commit into `~/.maze/cache`, scans it, and returns its instructions. |
| `maze_box` | Lists fields or the top skills of one field, and optionally saves the selection to `maze.json`. |
| `maze_compare` | Generates a blind before/after report from two build outputs and records the outcome. |

### Command-line interface

```bash
maze find "<task>" [--field id] [--remote] [--explain]   # search catalog (or skills.sh with --remote)
maze inspect <id>                                        # preview SKILL.md without caching
maze use <id> [--unvetted]                               # download into ~/.maze/cache
maze box [field] [sub...]                                # browse fields or top skills
maze ls | keep <id> | rm <id> | cap <MB>                 # manage local cache
maze sync [--dir path]                                   # install pinned maze.json skills into .agents/ & .claude/
maze build "<topic>" --field id [--compare | --enhance]  # run an agent build (with optional blind comparison)
maze ui [--port n]                                       # open the local dashboard
maze serve [--port n] [--host 127.0.0.1]                 # run read-only Streamable HTTP /mcp server
```

### Portable team config (`maze.json` + `maze sync`)

Commit a tiny `maze.json` in any repository so everyone on the team runs `maze sync` and gets the same skills — pinned by commit in `maze.json` or by your Maze catalog version — projected cleanly into `.agents/skills/` and `.claude/skills/` without committing megabytes of skill files.

## Questions

**Does Maze send my prompts anywhere?** No. Matching runs on your computer. Maze contacts GitHub to preview or download a skill, and `skills.sh` only when you or your agent asks for a wider search.

**Does Maze run code from skills?** No. It downloads text, scans it and hands it to your agent. Your agent decides what to do with it, so review a skill with `maze inspect` before you rely on it.

**Is a "vetted" skill guaranteed safe?** No. Each one was reviewed and scanned at a pinned commit, which lowers the risk but cannot remove it.

**How do I undo the setup?** Run `node bin/maze.js uninstall all`. It removes Maze from every connected agent.

## Documentation

- [Complete Guide](docs/GUIDE.md): full walkthrough of the 4-tab dashboard, `maze sync`, custom skills, Starter Packs, and `maze serve`.
- [Contributing Guide](CONTRIBUTING.md): local setup, running tests, adding/reviewing skills, and pull-request workflow.
- [Skill Review Rubric](scripts/SCOUT.md): how catalog candidates are judged, scored, and safety-checked.
- [Security Policy](SECURITY.md): safety model, scanner rules, and responsible vulnerability reporting.
- [Changelog](CHANGELOG.md): what changed in each version.

## Community

- [Discussions](https://github.com/Thanujgthub/maze/discussions): ask questions and share what you built.
- [Issues](https://github.com/Thanujgthub/maze/issues): report a bug, or suggest a feature or skill.

## Contributing

We'd love your help. [Suggest a skill](https://github.com/Thanujgthub/maze/issues/new?template=skill_suggestion.md), [report a bug](https://github.com/Thanujgthub/maze/issues/new?template=bug_report.md), or send a pull request. [CONTRIBUTING.md](CONTRIBUTING.md) covers setup and checks, and everyone follows our [Code of Conduct](CODE_OF_CONDUCT.md).

<a href="https://www.star-history.com/?repos=Thanujgthub%2Fmaze&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
    <img alt="Maze GitHub star history" src="https://api.star-history.com/chart?repos=Thanujgthub/maze&amp;type=date" />
  </picture>
</a>

## License

Maze is released under the [MIT License](LICENSE).

Skills in the catalog belong to their authors and keep their own licenses. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
