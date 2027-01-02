# Maze v0.2.0 — Complete Guide

## What Maze Is

An agent skill is a folder containing a `SKILL.md` that teaches an AI coding agent how to perform one kind of work at an expert level. Over a million public skills exist online, and installing many of them fills your disk and clutters every agent session.

Maze turns that problem into an **on-demand inventory**:

- A compact catalog of **359 entries** across **16 fields** (5 held for review) lives inside Maze.
- Skill files stay on the internet until a task actually needs them, then download into `~/.maze/cache`.
- Storage stays bounded (default **200 MB** cap with automatic least-recently-used eviction, plus **Keep** pinning).
- Agents discover and load the right skill automatically through **MCP tools**, **native prompt hooks**, or **`maze sync`**.

## Quick Setup

### Prerequisites
- Node.js **22.12.0 or later**
- Any supported AI coding agent or IDE (Claude Code, Codex CLI, Claude Desktop, Cursor / Grok Build, Windsurf / Devin Desktop, VS Code Copilot, Antigravity, Gemini CLI, Cline, Roo Code, OpenCode, or Zed)
- Microsoft Edge or Google Chrome *(optional, for PNG report images)*
- FFmpeg *(optional, for video preview frames)*

### Install & Connect
```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
npm link             # makes the `maze` command available everywhere
maze init            # detects installed tools and connects Maze
maze doctor          # checks Node, catalog, cache, agents, browser & ffmpeg
```

To undo everything later: `maze uninstall all`.

## The 4-Tab Dashboard (`maze ui`)

Launch with `maze ui` (or `node bin/maze.js ui` from a source checkout). The dashboard runs locally on `127.0.0.1` with a fresh random port and secret token each start.

### 1. Build
![Maze Build tab](dashboard-create.png)

- **Prompt-first workflow:** Describe what you want built, or click one of the starter examples.
- **16 Fields & Starter Packs:** Pick a field from the [field inventory](../catalog/fields.json), narrow by sub-category, or apply one of **10 built-in Starter Packs** including `Next.js SaaS Launch Pack`, `Animated Explainer Video Pack`, `High-Converting Landing Page Pack`, `Data Analysis & Executive Deck Pack`, `Interactive 3D Web Experience Pack`, `Security & Code Quality Audit Pack`.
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

Selecting subcategories limits suggested specialists to those categories. A shared token saver can still be included. Packs store up to 12 members. Choose at most five per build. An explicitly empty selection stays empty.

Use `maze jobs cancel <id>` or the dashboard to cancel a running job. Maze waits up to three seconds for another process to acknowledge the request. Check job status if the owner did not respond.

## Portable Project Setup (`maze.json` + `maze sync`)

Commit a tiny `maze.json` in any project repository so teammates share the same skills (pinned by commit in a `"pins"` map in `maze.json` or by your Maze catalog version) without committing megabytes of skill files:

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

Use `maze sync --dir <project> --clean` to remove managed copies in another project. A positional path is rejected. Updates stage both copies before replacement and attempt rollback on failure. If recovery fails, preserve the reported backup for manual recovery.

## Reviewing a large package

Run `maze extract owner/repo/skill --include SKILL.md --include references/` to copy only selected files to a fresh review directory. The command always includes SKILL.md, retains the 5 MiB and 400-file limits and reports the resolved commit and number of omissions. It does not install the package. Check licenses, scripts, assets and unresolved references before importing a complete reviewed subset with `maze add <folder> --field <id>`.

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

`maze pack import` accepts both UTF-8 and PowerShell UTF-16 JSON files.

## Remote / Streamable HTTP MCP (`maze serve`)

Start a stateless, read-only Streamable HTTP `/mcp` endpoint (exposing reviewed catalog skills only via `maze_find`, `maze_inspect`, `maze_use`, and `maze_box`):

```bash
maze serve --port 3777 --host 127.0.0.1
```

## Measuring Results

Turn on **Show before and after proof** in the Build tab, or pass `--compare`:

```bash
maze build "a landing page for a coffee shop" --field web --compare
```

Maze builds the task twice in separate folders, with and without skills. A judge then scores both results without being told which is which. A comparison uses about twice the tokens.

One run shows what happened once. It does not prove that skills always help, and Maze records losses as well as wins.

## Catalog Maintenance

```bash
node scripts/catalog.js collect [field...]   # fetch & pin candidates (requires gh CLI auth)
node scripts/catalog.js build                # merge verdicts with cross-field safety-flag union
node scripts/catalog.js licenses             # record each skill's license and rebuild THIRD_PARTY_NOTICES.md
node scripts/catalog.js verify               # validate schema, SHAs, and scanner hygiene
```

## Running Tests

```bash
npm test
```

Maze includes 70+ automated unit and integration tests covering search intent/negation, scanner safety & padding defenses, prototype-pollution protection, locked cache storage, custom skills & packs, `maze sync`, hermetic 12-agent config adapters, durable jobs/cancellation, git-worktree enhance mode, CLI validation, dashboard security headers, and Streamable HTTP MCP.
