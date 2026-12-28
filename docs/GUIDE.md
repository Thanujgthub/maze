# Maze v0.2.0 — Complete Guide

## What Maze Is

An agent skill is a folder containing a `SKILL.md` that teaches an AI coding agent how to perform one kind of work at an expert level. Over a million public skills exist online, and installing many of them fills your disk and clutters every agent session.

Maze turns that problem into an **on-demand inventory**:

- A compact catalog of **238 reviewed skills** across **8 fields** (`~370 KB` total) lives inside Maze.
- Skill files stay on the internet until a task actually needs them, then download into `~/.maze/cache`.
- Storage stays bounded (default **200 MB** cap with automatic least-recently-used eviction, plus **Keep** pinning).
- Agents discover and load the right skill automatically through **MCP tools**, **native prompt hooks**, or **`maze sync`**.

## Quick Setup

### Prerequisites
- Node.js **20 or later**
- Any supported AI coding agent or IDE (Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode, or Zed)
- Microsoft Edge or Google Chrome *(optional, for PNG report images)*
- FFmpeg *(optional, for video preview frames)*

### Install & Connect
```bash
npm install -g maze-skills
maze init            # detects installed tools and connects Maze
maze doctor          # checks Node, catalog, cache, agents, browser & ffmpeg
```

To undo everything later: `maze uninstall all`.

## The 4-Tab Dashboard (`maze ui`)

Launch with `maze ui` (or `node bin/maze.js ui` from a source checkout). The dashboard runs locally on `127.0.0.1` with a fresh random port and secret token each start.

### 1. Build
![Maze Build tab](dashboard-create.png)

- **Prompt-first workflow:** Describe what you want built, or click one of the starter examples.
- **8 Fields & Starter Packs:** Pick a field (Video & Animation, Websites & Web design, Apps & Project building, 3D & Games, Documents & Slides, Data & Charts, Marketing & Content, Code quality), narrow by sub-category, or apply one of **6 built-in Starter Packs** (`Next.js SaaS Launch Pack`, `Animated Explainer Video Pack`, `High-Converting Landing Page Pack`, `Data Analysis & Executive Deck Pack`, `Interactive 3D Web Experience Pack`, `Security & Code Quality Audit Pack`).
- **Control exact skills:** Uncheck any skill in the preview sidebar, or click its name to read its `SKILL.md` in the **Skill Inspector** before running.
- **Two modes:**
  - **New folder:** Builds from scratch into a fresh folder (automatically increments `-2`, `-3` on repeated topics and cleans `.maze/` for easy retries).
  - **Enhance git repo:** Runs safely inside an isolated `git worktree` branch (`maze/...`) and shows the resulting `git diff` — your original working tree is never touched.
- **Transparent consent:** Clearly warns that autonomous builds can edit files and run shell commands in the target folder.
- **Optional proof:** Toggle **Show before and after proof** to run bare vs. Maze skills and compare them blind (uses ~2x tokens).

### 2. Results
- Durable job history stored under `~/.maze/jobs/<id>/` — reload the browser or restart the server anytime without losing track of builds.
- Live phase stepper (`Preparing → Building → Judging → Reporting → Done`) and **Cancel build** button (terminates the full process tree on Windows, macOS, and Linux).
- One-click **Open folder**, **Open result**, and **Download main file**.
- Interactive **Before/After** viewer with tabs:
  - **Side-by-side report**
  - **Interactive drag slider**
  - **Rubric scores**

### 3. Skills & Packs
![Maze Skills inventory tab](dashboard-inventory.png)

- Filter pills: **All**, **On this computer**, **Kept**, **Custom**, and **Starter packs**.
- **BM25F ranked search** that understands intent, preserves `Next.js`/`Three.js`/`UI/UX`, masks non-software idioms (`code of conduct`), and suppresses negated phrases (`no code review needed`).
- **Clear badges:** **Paid API key** (`needs-key`) is shown separately from security risk flags.
- **Skill Inspector drawer:** Preview `SKILL.md`, file list, licence, pinned commit SHA, GitHub link, and win/loss record **without downloading the full skill or triggering eviction**.
- **Live Prompt Tester:** Test any prompt locally using the exact same sanitizer, negation guard, and matcher as the real prompt hook.
- **Custom skills:** Import a local folder containing `SKILL.md` or any `owner/repo/skill` from GitHub. Local custom skills live in `~/.maze/custom/` and are never removed by cache eviction.
- **Wider search:** Search public `skills.sh` explicitly when you want unreviewed skills outside the curated catalog.

### 4. Agents & System Health
![Maze Agents & Health tab](dashboard-agents.png)

- Displays system checks (Node runtime, install location, catalog count, cache writability, headless browser, FFmpeg).
- Shows every detected AI tool with its exact config path, connection status, and prompt-hook status.
- One-click **Connect / Disconnect** and **Sync project** (`maze sync`).

## Portable Project Setup (`maze.json` + `maze sync`)

Commit a tiny `maze.json` in any project repository so teammates share the exact same pinned skills without committing megabytes of skill files:

```json
{
  "version": 1,
  "field": "web",
  "subs": ["landing-page"],
  "skills": [
    "anthropics/skills/frontend-design",
    "shadcn-ui/ui/shadcn"
  ]
}
```

Then anyone on the team runs:

```bash
maze sync
```

Maze downloads each pinned skill and copies it into both `.agents/skills/` (read natively by Codex, Cursor, Windsurf, Antigravity, Gemini CLI, Copilot, Cline, Roo, OpenCode, and Zed) and `.claude/skills/` (read by Claude Code). Existing folders not managed by Maze are never overwritten.

## Custom Skills & Shareable Packs

```bash
# Create a portable SKILL.md scaffold
maze create "API Style Guide" --dir ./my-api-skill --field app

# Scan, snapshot, and register it outside cache eviction
maze add ./my-api-skill

# Inspect and share Packs
maze pack list
maze pack show nextjs-saas
maze pack export nextjs-saas > team-pack.json
maze pack import team-pack.json
```

## Remote / Streamable HTTP MCP (`maze serve`)

Start a stateless, read-only Streamable HTTP `/mcp` endpoint (exposing reviewed catalog skills only via `maze_find`, `maze_inspect`, `maze_use`, and `maze_box`):

```bash
maze serve --port 3777 --host 127.0.0.1
```

## Proof & Measured Results

![Blind before/after proof report for Aether M1 landing page](proof-report.png)

In Maze's reference web comparison — a product launch landing page for **Aether M1** (a tactile desktop spatial synthesizer by Aether Audio) built twice from the same prompt and scored across Maze's five web rubric criteria using `frontend-design`, `impeccable`, and `emil-design-eng`:

| Metric | Without skills | With Maze skills | Change |
|---|---:|---:|---:|
| Visual design | 6 | 9 | +3 |
| Layout and hierarchy | 6 | 9 | +3 |
| Typography | 6 | 9 | +3 |
| Responsiveness and accessibility | 7 | 10 | +3 |
| Professional finish | 6 | 9 | +3 |
| **Total** | **31** | **46** | **+15 (+48.4%)** |

A single run is a concrete reference point, not a universal guarantee. Maze credits outcomes strictly based on blind evaluation and surfaces losses honestly alongside wins.

## Catalog Maintenance

```bash
node scripts/catalog.js collect [field...]   # fetch & pin candidates (requires gh CLI auth)
node scripts/catalog.js build                # merge verdicts with cross-field safety-flag union
node scripts/catalog.js verify               # validate schema, SHAs, and scanner hygiene
```

## Running Tests

```bash
npm test
```

Maze includes 70+ automated unit and integration tests covering search intent/negation, scanner safety & padding defenses, prototype-pollution protection, locked cache storage, custom skills & packs, `maze sync`, hermetic 12-agent config adapters, durable jobs/cancellation, git-worktree enhance mode, CLI validation, dashboard security headers, and Streamable HTTP MCP.
