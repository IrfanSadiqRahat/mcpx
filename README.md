<div align="center">

<img src="docs/banner.svg" alt="mcpx — universal MCP server manager" width="820"/>

### the universal AI coding stack manager

**One CLI to install MCP servers AND Claude Code skills, sync configs across every AI client, audit security, and bundle entire stacks as one-line profiles.**

[![CI](https://github.com/IrfanSadiqRahat/mcpx/actions/workflows/ci.yml/badge.svg)](https://github.com/IrfanSadiqRahat/mcpx/actions)
[![npm](https://img.shields.io/npm/v/mcpx?color=cb3837)](https://www.npmjs.com/package/mcpx)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![node](https://img.shields.io/node/v/mcpx)](https://nodejs.org)
[![discord](https://img.shields.io/badge/discord-join-5865F2)](https://discord.gg/mcpx)

[Install](#install) · [Quickstart](#quickstart) · [Commands](#commands) · [Profiles](#profiles) · [Security](#security-audit) · [Contributing](CONTRIBUTING.md)

</div>

---

## why mcpx?

2026 reality: every AI coding agent ships with its own config format. **MCP servers** in 6 different JSON files. **Claude Code skills** scattered across `~/.claude/skills/`. **Plugins** managed by a separate command. Smithery is cloud-only. `ccpi`, `antigravity-awesome-skills`, and `awesome-mcp-servers` each solve one slice.

**`mcpx` is the only local-first, terminal-first CLI that unifies MCP servers + Skills + Profiles in one tool.**

```bash
# Install one MCP server into every client you have
mcpx install github --all

# Install a Claude Code skill (Frontend Design, Shannon, Remotion, etc.)
mcpx skill install frontend-design
mcpx skill install shannon

# Activate an entire stack (MCP servers AND skills) with one command
mcpx profile use design     # frontend-design + react + nextjs + excalidraw + remotion
mcpx profile use security   # shannon + security-auditor + code-reviewer
mcpx profile use agent      # ai-engineer + prompt-engineer + mcp-builder + orchestrator

# Sync your Claude Desktop config to every other tool
mcpx sync --from claude-desktop

# Audit before you trust
mcpx info playwright
mcpx skill info shannon
```

---

## features

| | feature | who else does this? |
|---|---|---|
| 🧩 | **MCP + Skills in one CLI** — install both with the same tool | nobody |
| 🎯 | **Multi-client install** — one command, every editor | nobody |
| 🔁 | **Cross-client sync** — keep all your clients in lockstep | nobody |
| ⚡ | **`mcpx run`** — spawn any MCP server, do the real JSON-RPC handshake, list live tools | nobody |
| 🎮 | **`mcpx browse`** — interactive fuzzy autocomplete picker | partial |
| 📦 | **Aggregated registries** — 37 MCP servers + 36 verified skills | Smithery (cloud) |
| 🔒 | **Security audit** — permissions, dangerous patterns, scoring | nobody |
| 🎨 | **Profiles bundle MCP + skills** — `dev`, `design`, `security`, `docs`, `spec`, … | nobody |
| 🩺 | **`doctor`** — diagnose broken setups across all clients | nobody |
| 🧱 | **`init`** — scaffold new MCP servers (TS or Python) | partial |
| 📐 | **JSON Schemas** — CI-validated registry contract, community PRs auto-checked | nobody |
| 💾 | **Local-first** — no account, no cloud, no telemetry | nobody |
| 🪶 | **Tiny** — < 5 MB install, < 200 ms cold start | — |

### Skills shipped (all verified, real upstream repos)

`frontend-design` · `webapp-testing` · `code-review-and-quality` · `code-simplification` · `security-and-hardening` · `performance-optimization` · `test-driven-development` · `spec-driven-development` · `frontend-ui-engineering` · `browser-testing-with-devtools` · `debugging-and-error-recovery` · `api-and-interface-design` · `git-workflow-and-versioning` · `ci-cd-and-automation` · `documentation-and-adrs` · `planning-and-task-breakdown` · `context-engineering` · `remotion` · `valyu` · `antigravity-awesome-skills` (1,400+ meta) · `awesome-agent-skills` (1,000+ meta) · `claude-skills-263` · `planetscale` · `shannon` · `excalidraw` · `mermaid` · `mcp-excalidraw` · `anthropics-docx` · `anthropics-pdf` · `anthropics-pptx` · `anthropics-xlsx` · `anthropics-canvas-design` · `anthropics-algorithmic-art` · `shipping-and-launch` · `using-agent-skills`

Sources: `anthropics/skills` (official), `addyosmani/agent-skills`, `remotion-dev/skills`, `valyuAI/skills`, `planetscale/claude-plugin`, `unicodeveloper/shannon`, `coleam00/excalidraw-diagram-skill`, `mgranberry/mermaid-diagram-skill`, `VoltAgent/awesome-agent-skills`, `sickn33/antigravity-awesome-skills`, `alirezarezvani/claude-skills`, `yctimlin/mcp_excalidraw`.

---

## install

```bash
# npm
npm install -g mcpx

# pnpm
pnpm add -g mcpx

# yarn
yarn global add mcpx

# bun
bun install -g mcpx
```

> Requires Node ≥ 18. Most servers also need `npx`/`uvx`/`docker` — run `mcpx doctor` to check.

---

## quickstart

### 1. See what's on your system

```bash
mcpx doctor
```

```
Runtime checks
┌────────┬───────────────────────────────────┬──────────┐
│ Tool   │ Path                              │ Status   │
├────────┼───────────────────────────────────┼──────────┤
│ node   │ /usr/local/bin/node               │ ok       │
│ npx    │ /usr/local/bin/npx                │ ok       │
│ uvx    │ /home/me/.local/bin/uvx           │ ok       │
│ docker │ /usr/bin/docker                   │ ok       │
└────────┴───────────────────────────────────┴──────────┘

Client configs
┌────────────────┬──────────┬─────────┬────────────────────────────┐
│ Client         │ Detected │ Servers │ Config                     │
├────────────────┼──────────┼─────────┼────────────────────────────┤
│ Claude Desktop │ yes      │ 3       │ ~/Library/.../claude_...   │
│ Claude Code    │ yes      │ 1       │ ~/.claude.json             │
│ Cursor         │ yes      │ 2       │ ~/.cursor/mcp.json         │
│ Windsurf       │ no       │ 0       │ ~/.codeium/...             │
│ VS Code        │ yes      │ 0       │ ~/.config/Code/.../...     │
│ Zed            │ no       │ 0       │ ~/.config/zed/...          │
└────────────────┴──────────┴─────────┴────────────────────────────┘
```

### 2. Find a server

```bash
mcpx search filesystem
mcpx search --category database
mcpx search github
```

### 3. Install across all your clients

```bash
mcpx install github --all
# Or pick clients interactively:
mcpx install postgres
```

### 4. Activate a profile

```bash
mcpx profile use dev      # filesystem + git + github + context7 + fetch
mcpx profile use scrape   # playwright + puppeteer + firecrawl + fetch
mcpx profile use ops      # docker + k8s + aws + cloudflare + sentry
```

### 5. Sync between clients

Already perfected Claude Desktop? Mirror it everywhere:

```bash
mcpx sync --from claude-desktop --dry   # preview
mcpx sync --from claude-desktop          # apply
```

---

## commands

### `mcpx search [query]`

Fuzzy search the aggregated registry.

```bash
mcpx search                          # popular servers
mcpx search github                   # match by name/tag
mcpx search --category browser       # filter
mcpx search --json | jq .            # pipe to jq
```

### `mcpx info <id>`

Server details + full security audit.

```bash
mcpx info playwright
```

### `mcpx install <id>`

Install into one or many clients.

```bash
mcpx install github                              # interactive picker
mcpx install github --all                        # all detected clients
mcpx install github -c claude-code -c cursor     # specific clients
mcpx install postgres -e POSTGRES_URL=postgres://localhost/x -y
```

### `mcpx list`

Show what's configured per client.

```bash
mcpx list
mcpx list -c cursor
mcpx list --json
```

### `mcpx remove <id>`

```bash
mcpx remove github            # ask first
mcpx remove github --all -y   # nuke from everywhere
```

### `mcpx sync`

Copy/merge server configs between clients.

```bash
mcpx sync --from claude-desktop --to cursor windsurf
mcpx sync --from cursor --dry        # show diff only
```

### `mcpx profile <action> [name]`

```bash
mcpx profile list
mcpx profile show dev
mcpx profile use dev
mcpx profile save my-stack -c claude-desktop   # snapshot current config
mcpx profile delete my-stack
```

### `mcpx audit [server]`

Run the security audit. Without args, audits everything currently installed.

```bash
mcpx audit                # all installed servers
mcpx audit github         # a single registry entry
mcpx audit --json
```

### `mcpx init [name]`

Scaffold a new MCP server.

```bash
mcpx init my-server                       # interactive
mcpx init my-server -t typescript
mcpx init my-server -t python
```

### `mcpx doctor`

Diagnose everything.

### `mcpx update`

Refresh the registry cache.

### `mcpx run <id>` *(also aliased as `mcpx test`)*

Spawns the MCP server, sends a real JSON-RPC `initialize` request, calls `tools/list`, prints the tool inventory, then kills the process. Validates that a server actually works — without committing to install it into any client.

```bash
$ mcpx run memory
✓ Memory online — 9 tool(s)
  create_entities — Create multiple new entities in the knowledge graph
  create_relations — Create multiple new relations between entities
  add_observations — Add new observations to existing entities
  delete_entities — Delete multiple entities and their associated relations
  ...
```

Useful for: triaging credentials, verifying tool surface before install, checking new servers from PRs, smoke-testing your own MCP server in development.

### `mcpx browse` *(alias `mcpx b`)*

Interactive fuzzy autocomplete picker. Start typing — narrow down — pick — install.

```bash
mcpx browse              # MCP servers
mcpx browse --skills     # Claude Code skills
```

### `mcpx skill <action> [id]`

Manage Claude Code skills. All install actions clone the **real upstream repo** into `~/.claude/skills/<id>/` (user scope) or `./.claude/skills/<id>/` (project scope) — no fake stubs, no fabricated metadata.

```bash
mcpx skill search                          # popular skills
mcpx skill search diagram                  # fuzzy
mcpx skill search -c security              # filter by category
mcpx skill info shannon                    # show details + source repo
mcpx skill install shannon                 # user scope (default)
mcpx skill install frontend-design --project    # project scope
mcpx skill list                            # what's installed (user)
mcpx skill list -s project                 # what's installed (project)
mcpx skill remove shannon -y
```

Internally `git clone --depth 1` runs against the verified repo (with optional `subdir` for monorepo skill folders like `anthropics/skills/skills/frontend-design`). A `SKILL.md` is guaranteed at the destination.

---

## profiles

Built-in profiles bundle **MCP servers + skills** so a single command sets up an entire stack:

| profile | MCP servers | skills |
|---|---|---|
| **`dev`** | filesystem, git, github, context7, fetch | code-review-and-quality, test-driven-development, debugging-and-error-recovery |
| **`research`** | brave-search, exa, tavily, firecrawl, fetch, memory | valyu, context-engineering |
| **`data`** | postgres, sqlite, filesystem, git | planetscale, performance-optimization |
| **`ops`** | docker, kubernetes, aws, cloudflare, sentry | ci-cd-and-automation, git-workflow-and-versioning, shipping-and-launch |
| **`scrape`** | playwright, puppeteer, firecrawl, fetch | webapp-testing, browser-testing-with-devtools |
| **`design`** | filesystem, github | frontend-design, frontend-ui-engineering, excalidraw, mermaid, remotion |
| **`security`** | filesystem, github | shannon, security-and-hardening, code-review-and-quality |
| **`docs`** | filesystem, github | anthropics-docx, anthropics-pdf, anthropics-pptx, anthropics-xlsx, documentation-and-adrs |
| **`spec`** | filesystem, git, github, context7 | spec-driven-development, planning-and-task-breakdown, api-and-interface-design |

Custom profiles are JSON files under `~/.mcpx/profiles/`. Save the current state of any client:

```bash
mcpx profile save mine -c claude-desktop
```

---

## security audit

Every install runs an audit. Findings have four severities — **critical**, **high**, **warn**, **info** — and feed into a 0–100 score.

What the audit checks:

- `shell-exec`, `filesystem-write`, `credential-access` permissions
- Raw shell commands in the server spec (`bash`, `curl`, `wget`, …)
- Non-HTTPS remote transports
- Missing license / repository
- Unverified author
- Bonus: official servers get +10, verified +5

The `mcpx audit` command produces a one-line summary per server. `mcpx info <id>` shows full findings before you install.

```bash
$ mcpx info github
...
Security score: 100/100
  [HIGH] credential-access: Server requires API credentials and can access secrets.
```

---

## supported clients

| client | path | notes |
|---|---|---|
| Claude Desktop | `~/Library/.../claude_desktop_config.json` (macOS), `%APPDATA%/Claude/claude_desktop_config.json` (Windows), `~/.config/Claude/...` (Linux) | |
| Claude Code | `~/.claude.json` or `./.mcp.json` (project) | project file preferred when present |
| Cursor | `~/.cursor/mcp.json` or `./.cursor/mcp.json` | |
| Windsurf | `~/.codeium/windsurf/mcp_config.json` | |
| VS Code | `./.vscode/mcp.json` (project) or user `settings.json` | uses native MCP support |
| Zed | `~/.config/zed/settings.json` (`context_servers` key) | |

Every write is **backed up** to `<config>.mcpx-bak` first. Roll back anytime.

---

## the registry

The bundled registry ships with **30+ verified servers** — the entire official `modelcontextprotocol/servers` collection, plus the most-loved community servers (Context7, Exa, Tavily, Firecrawl, Notion, Linear, Stripe, Supabase, Cloudflare, Sentry, AWS, Docker, Kubernetes, Obsidian, …).

It blends multiple upstream sources:

- `modelcontextprotocol/servers` (official reference)
- GitHub's MCP Registry
- `punkpeye/awesome-mcp-servers`
- Community contributions via PR

Adding a server? Open an issue with the [server request template](.github/ISSUE_TEMPLATE/server_request.yml) or send a PR against `data/registry.bundled.json`.

---

## why "mcpx"?

- **mcp** — the protocol
- **x** — cross-client, multiplexed, terminal-first

Pronounced *em-see-pee-ex*. Or just type it; nobody's listening.

---

## comparison

|  | mcpx | Smithery | mcp-get | mcp.so | awesome-mcp-servers |
|---|---|---|---|---|---|
| Multi-client install | ✅ 6 clients | partial | ❌ | ❌ | ❌ |
| Cross-client sync | ✅ | ❌ | ❌ | ❌ | ❌ |
| Local-first / no account | ✅ | ❌ | ✅ | ❌ | ✅ |
| Security audit | ✅ | partial | ❌ | ❌ | ❌ |
| Profiles | ✅ | ❌ | ❌ | ❌ | ❌ |
| Scaffold new servers | ✅ | ❌ | ❌ | ❌ | ❌ |
| Built-in `doctor` | ✅ | ❌ | ❌ | ❌ | ❌ |
| Live MCP handshake (`run`) | ✅ | ❌ | ❌ | ❌ | ❌ |
| JSON Schema enforced | ✅ | ❌ | ❌ | ❌ | ❌ |
| Catalog size | 37 MCP + 36 skills, curated & verified | 5k+ | small | 17k+ | 200+ |

We're not trying to be the biggest catalog — we're the **trusted, terminal-first, multi-client power tool**.

---

## contributing

We love PRs. See [CONTRIBUTING.md](CONTRIBUTING.md). Quick wins:

- 🐛 file bugs with `mcpx doctor` output
- 📦 add servers to the registry
- 🧩 add a new client adapter
- 🎨 improve the TUI
- ⭐ star the repo if `mcpx` saves you 5 minutes — that's the only metric we track

---

## roadmap

- [ ] Interactive TUI mode (`mcpx tui`) — lazygit-style browser
- [ ] OAuth flow helpers for credentialed servers
- [ ] HTTP/SSE transport support in install
- [ ] Container sandboxing for risky servers (opt-in)
- [ ] Plugin system for custom registry sources
- [ ] Web UI (`mcpx serve`) — manage your stack from localhost
- [ ] Sign-and-verify with Sigstore

---

## license

MIT © 2026 Irfan Sadiq Rahat and mcpx contributors
