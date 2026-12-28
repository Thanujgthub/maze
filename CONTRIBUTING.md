# Contributing to Maze

Thank you for helping build Maze! While the repository is in **private preview**, collaborators can clone, branch, test, and open pull requests using the workflow below.

## Development setup

Requires **Node.js 20+**.

```bash
git clone https://github.com/Thanujgthub/maze.git
cd maze
npm install
npm test
```

Launch the local dashboard from your working copy:

```bash
node bin/maze.js ui
```

Run system diagnostics:

```bash
node bin/maze.js doctor
```

## Project layout

- `bin/maze.js` — CLI entry point
- `src/domain/` — search (BM25F + intent/negation), safety scanner, Starter Packs, stack detection
- `src/infra/` — 12+ agent adapters, locked cache storage, GitHub/skills.sh networking
- `src/services/` — custom skills, doctor checks, durable jobs, `maze sync`
- `src/interfaces/cli.js` — CLI command router
- `src/mcp.js` — stdio and Streamable HTTP MCP server
- `src/ui.js` & `ui/` — local 4-tab dashboard
- `catalog/` — `fields.json` and curated `catalog.json` (238 vetted skills)
- `scripts/` — `catalog.js` (`collect`, `build`, `verify`) and `SCOUT.md` reviewer rubric
- `docs/` — guides, screenshots, and multilingual READMEs (`docs/readme/`)
- `test/` — Node built-in test runner suite (`npm test`)

## Adding or updating catalog skills

1. Read [scripts/SCOUT.md](scripts/SCOUT.md) for the quality bar, scoring rubric (60+ to keep), and safety flags.
2. Collect or add candidates under `catalog/work/candidates/<field>.json`, save their `SKILL.md` copy under `catalog/work/skills/<field>/`, and record the verdict in `catalog/work/verdicts/<field>.json`.
3. Rebuild and verify the catalog:
   ```bash
   node scripts/catalog.js build
   node scripts/catalog.js verify
   ```
   `verify` must report **0 errors** and **0 scanner warnings**.

## Pull request checklist

- Create a feature branch (`git checkout -b feat/your-change`)
- Keep changes focused and clear
- Run `node scripts/catalog.js verify` if you touched `catalog/`
- Run `npm test` and note any failures or platform notes in your PR description
- Never commit secrets, `.env` files, or downloaded cache directories (`.maze/`, `catalog/work/` are gitignored)
