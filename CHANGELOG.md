# Changelog

All notable changes to mcpx will be documented in this file. Format follows [Keep a Changelog](https://keepachangelog.com); versioning follows [SemVer](https://semver.org).

## [0.3.0] - 2026-05-18

### Added
- `mcpx run <id>` — spawns the MCP server, performs the real JSON-RPC `initialize` handshake, calls `tools/list`, prints the live tool inventory, then kills the process. End-to-end validation without committing to install.
- `mcpx browse` — interactive fuzzy autocomplete picker for MCP servers (use `--skills` for skills)
- JSON Schemas (`data/registry.schema.json`, `data/skills.schema.json`) — CI-enforced contract for community PRs
- `test/schema.test.ts` — validator runs against both bundled registries on every push
- 8 more verified MCP servers: Chrome DevTools (official), Redis, MongoDB, Linear (official remote SSE), Atlassian (official remote SSE), Perplexity Ask, Neon Postgres, Discord
- `Formula/mcpx.rb` — Homebrew formula stub
- `docs/demo.cast` — asciinema demo recording
- 10/10 must-have skills complete (added `google-workspace` from `andmarios/google-workspace-skill`)

### Changed
- 37 MCP servers + 36 skills bundled, all verified against real upstream sources
- Stable `spawn` strategy on Windows (no more DEP0190 deprecation warning)

## [0.2.0] - 2026-05-18

### Added
- `mcpx skill <action>` namespace: search, info, install, list, remove
- Skill registry (35 entries, every source URL verified as a real GitHub repo): anthropics/skills (frontend-design, webapp-testing, docx, pdf, pptx, xlsx, canvas-design, algorithmic-art), addyosmani/agent-skills (16 lifecycle skills), remotion-dev/skills, valyuAI/skills, planetscale/claude-plugin, unicodeveloper/shannon, coleam00/excalidraw-diagram-skill, mgranberry/mermaid-diagram-skill, yctimlin/mcp_excalidraw, sickn33/antigravity-awesome-skills, VoltAgent/awesome-agent-skills, alirezarezvani/claude-skills
- Real `git clone --depth 1` installer with `subdir` support for monorepo skill folders
- Two scopes: `user` (`~/.claude/skills/`) and `project` (`./.claude/skills/`)
- `Profile.skills` field — profiles now bundle MCP servers AND skills
- Four new profiles: `design`, `security`, `docs`, `spec` (plus skill additions to existing dev/research/data/ops/scrape)
- Test enforcing every git URL is a valid GitHub `.git` URL (no fakes)

### Changed
- Positioning: from "MCP server manager" to "universal AI coding stack manager"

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
