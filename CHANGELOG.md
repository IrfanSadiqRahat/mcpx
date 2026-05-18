# Changelog

All notable changes to mcpx will be documented in this file. Format follows [Keep a Changelog](https://keepachangelog.com); versioning follows [SemVer](https://semver.org).

## [0.1.0] - 2026-05-18

Initial public release.

### Added
- Universal CLI with `search`, `info`, `install`, `list`, `remove`, `sync`, `profile`, `audit`, `init`, `doctor`, `update`
- Client adapters: Claude Desktop, Claude Code, Cursor, Windsurf, VS Code, Zed
- Aggregated registry (30+ curated servers) bundled offline
- Five built-in profiles: `dev`, `research`, `data`, `ops`, `scrape`
- Security audit engine with 0–100 score and severity-tagged findings
- Project scaffolder (TypeScript & Python templates)
- Automatic config backups (`*.mcpx-bak`) before every write
- CI matrix: Node 18 / 20 / 22 × Linux / macOS / Windows
