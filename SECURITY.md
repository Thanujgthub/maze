# Security Policy

## Maze's safety model

Maze treats every downloaded skill file as **untrusted text**:

- **Pinned commits:** Every catalog entry is pinned to a 40-character GitHub commit SHA with an explicit file list and byte sizes.
- **No execution:** Maze never executes scripts or commands inside downloaded skills.
- **Path & size validation:** Downloads enforce safe relative paths, plain-text checks, file-count caps, and total byte limits.
- **Static safety scanning:** `src/domain/scanner.js` flags `prompt-injection`, `remote-exec`, `secrets`, `destructive`, and `obfuscated` patterns. Flagged unvetted skills are refused to agents.
- **Local-only dashboard:** `maze ui` binds to `127.0.0.1` only and requires a fresh per-start secret token on every API call.

## Reporting a vulnerability

Please report security issues, scanner bypasses and unsafe catalog skills **privately**, through the [private report form](https://github.com/Thanujgthub/maze/security/advisories/new). Do not open a public issue.

Only the latest version gets security fixes.

Please include:
- Steps to reproduce or the affected skill ID / commit SHA
- Expected vs. actual behavior
- Any suggested mitigation
