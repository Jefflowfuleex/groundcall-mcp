import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

test("Google A2A Agent Card is valid JSON with all 4 skills and active/waitlist routes", () => {
  const cardPath = path.join(root, "docs", ".well-known", "agent.json");
  const raw = fs.readFileSync(cardPath, "utf8");
  const card = JSON.parse(raw);

  assert.equal(card.name, "GroundCall");
  assert.equal(card.url, "https://jefflowfuleex.github.io/groundcall-mcp/");
  assert.equal(card.skills.length, 4);
  assert.deepEqual(
    card.skills.map((s) => s.id),
    ["list_regions", "quote_task", "create_order", "get_order_status"]
  );
  assert.ok(card.routes.active.SG.endsWith("/sg/"));
  assert.ok(card.routes.active.CN.endsWith("/cn/"));
  assert.ok(card.routes.active.IN.endsWith("/in/"));
  assert.ok(card.routes.active.MY.endsWith("/my/"));
  assert.ok(card.routes.waitlist.US.endsWith("/us/"));
});

test("static site includes .nojekyll, index, and all country routing subpages without email forms", () => {
  assert.ok(fs.existsSync(path.join(root, "docs", ".nojekyll")));
  const pages = [
    "docs/index.html",
    "docs/sg/index.html",
    "docs/cn/index.html",
    "docs/in/index.html",
    "docs/my/index.html",
    "docs/us/index.html"
  ];
  for (const rel of pages) {
    const content = fs.readFileSync(path.join(root, rel), "utf8");
    assert.ok(content.includes("GroundCall"), `Missing GroundCall brand in ${rel}`);
    assert.ok(!/type=["']email["']/i.test(content), `Email collection input forbidden in ${rel}`);
  }
});
