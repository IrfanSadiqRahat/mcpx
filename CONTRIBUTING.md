# Contributing to mcpx

Welcome. Bug reports, server submissions, and PRs all wanted.

## Quick start

```bash
git clone https://github.com/mcpx/mcpx
cd mcpx
npm install
npm run build
npm test
node dist/cli.js doctor
```

## Project layout

```
src/
  cli.ts              entrypoint (commander)
  config.ts           paths, env, constants
  types.ts            shared types
  ui.ts               kleur + ora helpers
  audit.ts            security scoring
  profiles.ts         profile load/save
  registry/           registry loader + search
  clients/            client adapters (claude-desktop, cursor, ...)
  commands/           one file per CLI verb
data/
  registry.bundled.json  source of truth for the registry
test/                 node:test specs
```

## Adding a server to the registry

Edit `data/registry.bundled.json`. Minimal entry:

```json
{
  "id": "my-server",
  "name": "My Server",
  "description": "One sentence.",
  "author": "you",
  "repository": "https://github.com/you/my-server",
  "license": "MIT",
  "tags": ["thing"],
  "category": "other",
  "install": { "npm": { "package": "my-mcp-server" } },
  "spec": { "command": "npx", "args": ["-y", "my-mcp-server"] },
  "permissions": ["network"],
  "popularity": 50,
  "source": "awesome"
}
```

Run `npm test` — registry tests will validate shape.

## Adding a client adapter

1. Create `src/clients/<id>.ts` exporting a `ClientAdapter`.
2. Implement `configPath`, `detect`, `read`, `write`.
3. Register in `src/clients/index.ts`.
4. Add an entry to the supported-clients table in `README.md`.

Adapters must be **idempotent** and **non-destructive** — always back up the file before writing.

## Style

- TypeScript strict, no `any` unless commented why.
- Small files, single responsibility.
- Tests for new logic in `test/`.
- `npm run lint` (tsc --noEmit) must pass.

## Commit convention

`<type>: <subject>` — types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`.

## Releasing

Maintainers only. Push a `vX.Y.Z` tag — `release.yml` does the rest.
