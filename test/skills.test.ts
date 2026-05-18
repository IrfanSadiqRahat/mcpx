import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getSkillById, loadSkills, searchSkills } from "../src/skills/registry.ts";

describe("skill registry", () => {
  it("loads bundled skills", async () => {
    const all = await loadSkills();
    assert.ok(all.length >= 25);
    assert.ok(all.every((s) => s.id && s.name && s.source));
  });

  it("getSkillById finds entries", async () => {
    const e = await getSkillById("shannon");
    assert.ok(e);
    assert.equal(e!.category, "security");
  });

  it("includes the 10 must-haves", async () => {
    const must = [
      "frontend-design",
      "webapp-testing",
      "code-review-and-quality",
      "remotion",
      "google-workspace",
      "valyu",
      "antigravity-awesome-skills",
      "planetscale",
      "shannon",
      "excalidraw",
    ];
    for (const id of must) {
      const e = await getSkillById(id);
      assert.ok(e, `missing skill: ${id}`);
    }
  });

  it("every git source URL is on github.com", async () => {
    const all = await loadSkills();
    for (const s of all) {
      if (s.source.type === "git") {
        assert.ok(s.source.url, `${s.id} missing git url`);
        assert.ok(s.source.url!.startsWith("https://github.com/"), `${s.id} has non-github url: ${s.source.url}`);
        assert.ok(s.source.url!.endsWith(".git"), `${s.id} url not .git: ${s.source.url}`);
      }
    }
  });

  it("search ranks by fuzzy match", async () => {
    const r = await searchSkills("front");
    assert.ok(r.length > 0);
    assert.equal(r[0].id, "frontend-design");
  });

  it("filters by category", async () => {
    const r = await searchSkills("", { category: "security" });
    assert.ok(r.every((s) => s.category === "security"));
    assert.ok(r.some((s) => s.id === "shannon"));
  });
});
