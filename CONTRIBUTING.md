# Contributing to Maze

Thank you for helping build Maze! Bug reports, skill suggestions, translations and code are all welcome. Everyone taking part follows our [Code of Conduct](CODE_OF_CONDUCT.md).

## Development setup

Requires **Node.js 22.12.0+**.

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
- `catalog/` — `fields.json` and curated `catalog.json`
- `scripts/` — `catalog.js` (`collect`, `build`, `licenses`, `verify`) and `SCOUT.md` reviewer rubric
- `docs/` — guides, screenshots, and multilingual READMEs (`docs/readme/`)
- `test/` — Node built-in test runner suite (`npm test`)

## Adding or updating catalog skills

**To suggest a skill,** open a [skill suggestion](https://github.com/Thanujgthub/maze/issues/new?template=skill_suggestion.md). You don't need to edit the catalog. [scripts/SCOUT.md](scripts/SCOUT.md) explains the quality bar, the score (60+ to keep) and the safety flags.

**Maintainers** add it with the review files in `catalog/work/`. In a fresh clone run `node scripts/catalog.js seed` once to recreate accepted candidates and verdicts from the published catalog. This refuses to overwrite existing reviews. Rejected submissions and original guide bodies require separate review records.

1. Add the candidate to `catalog/work/candidates/<field>.json`, its `SKILL.md` to `catalog/work/skills/<field>/` and the verdict to `catalog/work/verdicts/<field>.json`.
2. Rebuild, record licenses and verify:
   ```bash
   node scripts/catalog.js build
   node scripts/catalog.js licenses
   node scripts/catalog.js verify
   ```
   `verify` must report **0 errors** and **0 scanner warnings**.

## Pull request checklist

- Create a feature branch (`git checkout -b feat/your-change`)
- Keep changes focused and clear
- Run `node scripts/catalog.js verify` if you touched `catalog/`
- Run `npm test` and note any failures or platform notes in your PR description
- Your contribution is released under the project's [MIT License](LICENSE)
- Never commit secrets, `.env` files, or downloaded cache directories (`.maze/`, `catalog/work/` are gitignored)
