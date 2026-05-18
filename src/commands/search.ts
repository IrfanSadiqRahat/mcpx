import Table from "cli-table3";
import { search } from "../registry/index.js";
import { c, dim } from "../ui.js";
import type { ServerCategory } from "../types.js";

interface SearchOpts {
  category?: ServerCategory;
  limit?: number;
  json?: boolean;
}

export async function searchCmd(query: string | undefined, opts: SearchOpts): Promise<void> {
  const results = await search(query ?? "", { category: opts.category, limit: opts.limit });

  if (opts.json) {
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  if (results.length === 0) {
    console.log(c.yellow("No servers matched."));
    return;
  }

  const table = new Table({
    head: [c.bold("ID"), c.bold("Name"), c.bold("Category"), c.bold("★"), c.bold("Description")],
    colWidths: [20, 22, 14, 5, 50],
    wordWrap: true,
    style: { head: [], border: ["grey"] },
  });

  for (const r of results) {
    const star = r.official ? c.cyan("◆") : r.verified ? c.green("✓") : " ";
    table.push([
      `${star} ${r.id}`,
      r.name,
      c.dim(r.category),
      String(r.popularity ?? "-"),
      r.description,
    ]);
  }
  console.log(table.toString());
  dim(`\n${results.length} server(s). ◆ official  ✓ verified`);
}
