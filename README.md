<div align="center">

<img src="docs/banner.svg" alt="mcpx — universal MCP server manager" width="820"/>

### the universal MCP server manager

**One CLI to install, sync, audit, and orchestrate Model Context Protocol servers across every AI client.**

[![CI](https://github.com/IrfanSadiqRahat/mcpx/actions/workflows/ci.yml/badge.svg)](https://github.com/IrfanSadiqRahat/mcpx/actions)
[![npm](https://img.shields.io/npm/v/mcpx?color=cb3837)](https://www.npmjs.com/package/mcpx)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![node](https://img.shields.io/node/v/mcpx)](https://nodejs.org)
[![discord](https://img.shields.io/badge/discord-join-5865F2)](https://discord.gg/mcpx)

[Install](#install) · [Quickstart](#quickstart) · [Commands](#commands) · [Profiles](#profiles) · [Security](#security-audit) · [Contributing](CONTRIBUTING.md)

</div>

---

## why mcpx?

MCP exploded. Now you've got server configs scattered across **6 different JSON files** in **6 different formats** across **Claude Desktop, Claude Code, Cursor, Windsurf, VS Code, and Zed**. Smithery wants you to use their cloud. mcp-get only handles one client. `awesome-mcp-servers` is just a list.

**`mcpx` is the local-first, terminal-first, no-account CLI that does it all.**

```bash
# Install one server into every client you have
mcpx install github --all

# Sync your Claude Desktop config to every other tool
mcpx sync --from claude-desktop

# Activate an entire dev stack with one command
mcpx profile use dev

# Audit a server before you trust it
mcpx info playwright
```

---

## features

| | feature | who else does this? |
|---|---|---|
| 🎯 | **Multi-client install** — one command, every editor | nobody |
| 🔁 | **Cross-client sync** — keep all your clients in lockstep | nobody |
| 📦 | **Aggregated registry** — official + community + GitHub, dedupe & rank | Smithery (cloud) |
| 🔒 | **Security audit** — permissions, signatures, dangerous patterns | nobody |
| 🎨 | **Profiles** — `dev`, `research`, `data`, `ops`, `scrape` presets | nobody |
| 🩺 | **`doctor`** — diagnose broken setups across all clients | nobody |
| 🧱 | **`init`** — scaffold new MCP servers (TS or Python) | partial |
| 💾 | **Local-first** — no account, no cloud, no telemetry | nobody |
| 🪶 | **Tiny** — < 5 MB install, < 200 ms cold start | — |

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

---

## profiles

Built-in profiles ready to go:

| profile | servers |
|---|---|
| **`dev`** | filesystem, git, github, context7, fetch |
| **`research`** | brave-search, exa, tavily, firecrawl, fetch, memory |
| **`data`** | postgres, sqlite, filesystem, git |
| **`ops`** | docker, kubernetes, aws, cloudflare, sentry |
| **`scrape`** | playwright, puppeteer, firecrawl, fetch |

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
| Catalog size | 30+ curated | 5k+ | small | 17k+ | 200+ |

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
