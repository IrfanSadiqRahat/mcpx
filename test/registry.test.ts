import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getById, loadRegistry, search } from "../src/registry/index.ts";

describe("registry", () => {
  it("loads bundled registry", async () => {
    const all = await loadRegistry();
    assert.ok(all.length > 20);
    assert.ok(all.every((s) => s.id && s.name && s.spec));
  });

  it("getById returns entry", async () => {
    const e = await getById("github");
    assert.ok(e);
    assert.equal(e!.category, "developer");
  });

  it("search ranks fuzzy matches", async () => {
    const r = await search("gith");
    assert.ok(r.length > 0);
    assert.equal(r[0].id, "github");
  });

  it("search filters by category", async () => {
    const r = await search("", { category: "database" });
    assert.ok(r.length >= 2);
    assert.ok(r.every((s) => s.category === "database"));
  });

  it("empty query returns popular first", async () => {
    const r = await search("");
    assert.ok((r[0].popularity ?? 0) >= (r[1].popularity ?? 0));
  });
});
