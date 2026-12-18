import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("docs/llms.txt is a machine-readable guide with endpoints, tools, sandbox boundaries, catalog, regions, and blocklist", () => {
  const p = path.join(root, "docs", "llms.txt");
  assert.ok(fs.existsSync(p), "docs/llms.txt missing");
  const txt = fs.readFileSync(p, "utf8");
  assert.ok(txt.startsWith("# GroundCall"), "llms.txt must start with the H1 title");
  for (const needle of [
    "https://agents.talentpool.com.sg/.well-known/agent.json",
    "https://agents.talentpool.com.sg/llms.txt",
    "list_regions",
    "quote_task",
    "create_order",
    "get_order_status",
    "awaiting_invoice_approval"
  ]) {
    assert.ok(txt.includes(needle), `llms.txt missing: ${needle}`);
  }
  assert.doesNotMatch(txt, /US\$|\bUSD\b|\bSLA\b|Day-1|verified commercial runners|live fulfillment/i);
  for (const c of ["on_site_execution", "local_outreach", "local_platform_verification", "custom_local_task"]) {
    assert.ok(txt.includes(c), `llms.txt missing category ${c}`);
  }
  const scenarioLines = txt.split("\n").filter((l) => /^- [a-z0-9_]+: /.test(l));
  assert.equal(scenarioLines.length, 21, "llms.txt must list exactly 21 scenarios");
  assert.ok(/Active: SG/.test(txt) && /Waitlist: US/.test(txt), "llms.txt must state active vs waitlist regions");
  for (const rule of ["KYC_IDENTITY_BYPASS", "ACCOUNT_RENTAL_OR_LENDING", "UNAUTHORIZED_ACCOUNT_LOGIN", "PRIVATE_DATA_SCRAPING", "CASH_OR_CRYPTO_HANDOFF"]) {
    assert.ok(txt.includes(rule), `llms.txt missing blocklist rule ${rule}`);
  }
  assert.ok(!/@[a-z0-9-]+\.(com|sg)/i.test(txt), "llms.txt must not collect or list email addresses");
});

test("landing page exposes the Human | Agent view toggle and links llms.txt", () => {
  const html = fs.readFileSync(path.join(root, "docs", "index.html"), "utf8");
  assert.ok(html.includes('data-view="human"') && html.includes('data-view="agent"'), "view toggle missing");
  assert.ok(html.includes('id="agent-view"'), "agent view section missing");
  assert.ok(html.includes('href="/llms.txt"'), "llms.txt link missing");
  assert.ok(!/type=["']email["']/i.test(html));
});
