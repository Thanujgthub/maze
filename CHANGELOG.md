# Changelog

Notable changes to Maze. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- 19 token savers in the catalog, at least one for every field. Maze pairs one with a task in builds, in `maze_find` and in the prompt hook, and only when the program it needs is installed.
- MIT License, code of conduct and third-party notices.
- Each catalog skill now records its license, checked at the pinned commit with `node scripts/catalog.js licenses`. `maze inspect` and the dashboard show it.
- Automatic tests on Windows, macOS and Linux for every pull request.

### Fixed

- The guide told people to install an npm package that is not published yet. It now installs from source.

### Removed

- The sample before/after score in the README and guide. It had no recorded run behind it.

## [0.2.0] - 2026-12-28

### Added

- Catalog of 238 reviewed skills in 8 fields, each pinned to a GitHub commit.
- MCP server, prompt hook, command line and local dashboard.
- Setup for 12 AI coding tools, with `maze init` and `maze doctor`.
- Custom skills, Starter Packs and `maze sync` for sharing pinned skills with a team.
- README in 27 languages.

[Unreleased]: https://github.com/Thanujgthub/maze/commits/main
[0.2.0]: https://github.com/Thanujgthub/maze/commit/683b5bd
