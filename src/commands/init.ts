import prompts from "prompts";
import { writeFile } from "node:fs/promises";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { c, error, info, success } from "../ui.js";

const TEMPLATES: Record<string, (name: string) => Record<string, string>> = {
  typescript: (name) => ({
    "package.json": JSON.stringify({
      name,
      version: "0.0.1",
      type: "module",
      bin: { [name]: "dist/server.js" },
      scripts: { build: "tsc", dev: "tsx src/server.ts" },
      dependencies: { "@modelcontextprotocol/sdk": "^1.0.0", zod: "^3.23.0" },
      devDependencies: { typescript: "^5.6.0", tsx: "^4.19.0", "@types/node": "^22.0.0" },
    }, null, 2),
    "tsconfig.json": JSON.stringify({
      compilerOptions: { target: "ES2022", module: "ESNext", moduleResolution: "Bundler", outDir: "dist", rootDir: "src", strict: true, esModuleInterop: true, declaration: true },
      include: ["src"],
    }, null, 2),
    "src/server.ts": `import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({ name: "${name}", version: "0.0.1" });

server.tool(
  "echo",
  { message: z.string().describe("Text to echo") },
  async ({ message }) => ({ content: [{ type: "text", text: message }] }),
);

const transport = new StdioServerTransport();
await server.connect(transport);
`,
    "README.md": `# ${name}\n\nMCP server scaffolded with mcpx.\n\n## Run\n\n\`\`\`bash\nnpm install && npm run build && node dist/server.js\n\`\`\`\n`,
    ".gitignore": "node_modules/\ndist/\n*.log\n",
  }),
  python: (name) => ({
    "pyproject.toml": `[project]\nname = "${name}"\nversion = "0.0.1"\ndependencies = ["mcp>=1.0.0"]\n\n[project.scripts]\n${name} = "${name.replace(/-/g, "_")}.server:main"\n`,
    [`${name.replace(/-/g, "_")}/server.py`]: `from mcp.server.fastmcp import FastMCP\n\nmcp = FastMCP("${name}")\n\n@mcp.tool()\ndef echo(message: str) -> str:\n    """Echo input back."""\n    return message\n\ndef main():\n    mcp.run()\n\nif __name__ == "__main__":\n    main()\n`,
    "README.md": `# ${name}\n\nMCP server scaffolded with mcpx.\n\n## Run\n\n\`\`\`bash\nuv run python -m ${name.replace(/-/g, "_")}.server\n\`\`\`\n`,
    ".gitignore": "__pycache__/\n*.pyc\n.venv/\n",
  }),
};

export async function initCmd(name: string | undefined, opts: { template?: string; dir?: string }): Promise<void> {
  if (!name) {
    const { val } = await prompts({ type: "text", name: "val", message: "Server name:", initial: "my-mcp-server" });
    name = val;
  }
  if (!name) { error("Name required"); return; }

  let tpl = opts.template;
  if (!tpl) {
    const { val } = await prompts({
      type: "select",
      name: "val",
      message: "Template:",
      choices: [
        { title: "TypeScript (Node.js)", value: "typescript" },
        { title: "Python", value: "python" },
      ],
    });
    tpl = val;
  }
  if (!tpl || !TEMPLATES[tpl]) { error(`Unknown template: ${tpl}`); return; }

  const dir = opts.dir ?? name;
  if (existsSync(dir)) { error(`Directory already exists: ${dir}`); return; }
  mkdirSync(dir, { recursive: true });

  const files = TEMPLATES[tpl](name);
  for (const [rel, content] of Object.entries(files)) {
    const full = join(dir, rel);
    mkdirSync(join(dir, rel, "..").replace(/\.\.$/, ""), { recursive: true });
    await writeFile(full, content);
  }

  success(`Scaffolded ${c.bold(name)} (${tpl}) in ${c.cyan(dir)}/`);
  info(`Next: cd ${dir} && ${tpl === "typescript" ? "npm install" : "uv sync"}`);
}
