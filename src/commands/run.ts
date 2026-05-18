import { spawn } from "node:child_process";
import { getById } from "../registry/index.js";
import { c, dim, error, info, spinner, success, warn } from "../ui.js";

interface RunOpts {
  timeout?: number;
  env?: string[];
  json?: boolean;
}

interface JsonRpcResponse {
  jsonrpc: "2.0";
  id?: number;
  result?: unknown;
  error?: { code: number; message: string };
}

interface ToolDef {
  name: string;
  description?: string;
}

function parseEnvList(list: string[] = []): Record<string, string> {
  const out: Record<string, string> = {};
  for (const item of list) {
    const idx = item.indexOf("=");
    if (idx === -1) continue;
    out[item.slice(0, idx)] = item.slice(idx + 1);
  }
  return out;
}

interface RpcClient {
  send: (method: string, params?: unknown) => Promise<JsonRpcResponse>;
  notify: (method: string, params?: unknown) => void;
  kill: () => void;
}

function startServer(command: string, args: string[], env: Record<string, string>, timeoutMs: number): Promise<RpcClient> {
  return new Promise((resolve, reject) => {
    const onWindows = process.platform === "win32";
    const quote = (s: string): string => (/[\s"&|<>]/.test(s) ? `"${s.replace(/"/g, '\\"')}"` : s);
    const cmd = onWindows ? [command, ...args.map(quote)].join(" ") : command;
    const child = spawn(cmd, onWindows ? [] : args, {
      env: { ...process.env, ...env },
      stdio: ["pipe", "pipe", "pipe"],
      shell: onWindows,
    });

    const pending = new Map<number, (r: JsonRpcResponse) => void>();
    let buf = "";
    let nextId = 1;
    let killed = false;

    const killTimer = setTimeout(() => {
      killed = true;
      child.kill();
      reject(new Error(`server did not respond within ${timeoutMs}ms`));
    }, timeoutMs);

    child.on("error", (e) => {
      clearTimeout(killTimer);
      reject(e);
    });
    child.on("exit", (code, signal) => {
      clearTimeout(killTimer);
      if (!killed && pending.size > 0) {
        const err = new Error(`server exited (code=${code}, signal=${signal}) before responding`);
        for (const fn of pending.values()) fn({ jsonrpc: "2.0", error: { code: -32099, message: err.message } });
      }
    });

    child.stdout.on("data", (chunk: Buffer) => {
      buf += chunk.toString("utf8");
      let idx: number;
      while ((idx = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, idx).trim();
        buf = buf.slice(idx + 1);
        if (!line) continue;
        try {
          const msg = JSON.parse(line) as JsonRpcResponse;
          if (typeof msg.id === "number" && pending.has(msg.id)) {
            const fn = pending.get(msg.id)!;
            pending.delete(msg.id);
            fn(msg);
          }
        } catch {
        }
      }
    });

    const send = (method: string, params?: unknown): Promise<JsonRpcResponse> => {
      const id = nextId++;
      return new Promise<JsonRpcResponse>((res, rej) => {
        pending.set(id, res);
        const payload = JSON.stringify({ jsonrpc: "2.0", id, method, params: params ?? {} });
        try {
          child.stdin.write(`${payload}\n`);
        } catch (e) {
          rej(e);
        }
      });
    };

    const notify = (method: string, params?: unknown): void => {
      const payload = JSON.stringify({ jsonrpc: "2.0", method, params: params ?? {} });
      try { child.stdin.write(`${payload}\n`); } catch {}
    };

    const kill = (): void => {
      clearTimeout(killTimer);
      killed = true;
      child.kill();
    };

    resolve({ send, notify, kill });
  });
}

export async function runCmd(id: string, opts: RunOpts): Promise<void> {
  const entry = await getById(id);
  if (!entry) { error(`Server not found: ${id}`); process.exit(1); }
  if (!entry.spec.command) {
    error(`Server ${id} has no stdio command (remote-only).`);
    process.exit(1);
  }

  const env = { ...(entry.spec.env ?? {}), ...parseEnvList(opts.env) };
  const missing = (entry.requires?.env ?? []).filter((k) => !env[k] && !process.env[k]);
  if (missing.length && !opts.json) {
    warn(`Required env vars missing (server may fail): ${missing.join(", ")}`);
  }

  const timeoutMs = opts.timeout ?? 8000;
  const spin = !opts.json ? spinner(`Starting ${entry.name}…`) : null;

  let client: RpcClient | null = null;
  try {
    client = await startServer(entry.spec.command, entry.spec.args ?? [], env, timeoutMs);

    const init = await client.send("initialize", {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "mcpx", version: "0.3.0" },
    });
    if (init.error) throw new Error(`initialize: ${init.error.message}`);
    client.notify("notifications/initialized");

    const tools = await client.send("tools/list");
    if (tools.error) throw new Error(`tools/list: ${tools.error.message}`);

    spin?.stop();
    const result = (tools.result ?? {}) as { tools?: ToolDef[] };
    const list = result.tools ?? [];

    if (opts.json) {
      console.log(JSON.stringify({ id, server: entry.name, initialize: init.result, tools: list }, null, 2));
      return;
    }

    success(`${entry.name} online — ${list.length} tool(s)`);
    if (list.length === 0) {
      dim("  (server registered zero tools)");
    } else {
      for (const t of list) {
        const desc = t.description ? c.dim(` — ${t.description.split("\n")[0].slice(0, 100)}`) : "";
        console.log(`  ${c.cyan(t.name)}${desc}`);
      }
    }
  } catch (e) {
    spin?.stop();
    error(`${id}: ${(e as Error).message}`);
    process.exit(1);
  } finally {
    client?.kill();
  }
}
