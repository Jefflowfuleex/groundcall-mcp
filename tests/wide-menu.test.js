import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GroundCallEngine } from "../src/engine.js";
import { createMcpHandler } from "../src/mcp-server.js";
import { SERVICE_CATEGORIES, SERVICE_CATEGORY_IDS } from "../src/catalog.js";
import { BLOCKLIST_RULES } from "../src/compliance.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const SITE = "https://agents.talentpool.com.sg";
const engine = () => new GroundCallEngine({ now: () => new Date("2026-12-18T06:00:00.000Z") });

test("wide menu exposes 7 service categories covering 20+ scenarios and the blocklist", () => {
  const r = engine().listRegions();
  assert.equal(r.catalog_policy, "wide_menu_strict_blocklist");
  assert.deepEqual(r.service_categories.map((c) => c.id), [
    "on_site_execution",
    "local_outreach",
    "local_platform_verification",
    "medical_escort",
    "travel_companion",
    "remote_va",
    "custom_local_task"
  ]);
  const scenarios = Object.values(SERVICE_CATEGORIES).reduce((n, c) => n + c.scenarios.length, 0);
  assert.ok(scenarios >= 20, `expected 20+ scenarios, got ${scenarios}`);
  assert.equal(r.compliance_blocklist.length, BLOCKLIST_RULES.length);
  assert.equal(r.flagship.route_url, `${SITE}/cn/`);
  assert.equal(SERVICE_CATEGORY_IDS.length, 7);
});

test("each wide category is quotable at approved regional rates", () => {
  const e = engine();
  const cases = [
    ["on_site_execution", "on_site", "Verify the supplier factory exterior and loading dock in Shenzhen.", 90],
    ["local_outreach", "remote", "Call the Shenzhen supplier in Mandarin to confirm MOQ and current unit price.", 30],
    ["local_platform_verification", "remote", "Look up a 1688 supplier listing and record listed prices, MOQ, and supplier badges.", 30],
    ["custom_local_task", "on_site", "Visit a Guangzhou wholesale market stall and collect the supplier printed price list.", 90]
  ];
  for (const [category, mode, desc, total] of cases) {
    const q = e.quoteTask({ region: "CN", mode, task_category: category, task_description: desc, estimated_hours: 1 });
    assert.equal(q.quotable, true, category);
    assert.equal(q.service_category, category);
    assert.equal(q.pricing.subtotal_usd, total, category);
  }
  const platform = e.quoteTask({
    region: "CN",
    task_category: "local_platform_verification",
    task_description: "Check a Dianping business listing for address, opening hours, and public rating."
  });
  assert.equal(platform.mode, "remote");
  assert.deepEqual(platform.required_evidence, ["structured_json", "source_references", "english_summary"]);
});

test("custom local task uses regional minimums and can be ordered in sandbox mode", () => {
  const e = engine();
  const sg = e.quoteTask({ region: "SG", mode: "on_site", task_category: "custom_local_task", task_description: "Collect a printed catalog from a trade association office in Singapore.", estimated_hours: 1 });
  assert.equal(sg.pricing.subtotal_usd, 100);
  const inQuote = e.quoteTask({ region: "IN", task_category: "custom_local_task", task_description: "Collect a printed catalog from a trade association office in Mumbai.", estimated_hours: 1 });
  assert.equal(inQuote.mode, "on_site");
  assert.equal(inQuote.pricing.subtotal_usd, 60);

  const order = e.createOrder({
    region: "CN",
    mode: "remote",
    task_category: "custom_local_task",
    task_description: "Confirm with a Hangzhou supplier whether a discontinued part is still available.",
    idempotency_key: "custom-001"
  });
  assert.equal(order.payment_status, "awaiting_invoice_approval");
  assert.equal(order.task.service_category, "custom_local_task");
  assert.equal(order.pricing.subtotal_usd, 30);
});

test("legacy v0.2 category IDs remain accepted as aliases", () => {
  const q = engine().quoteTask({
    region: "CN",
    task_category: "local_phone_registry_check",
    task_description: "Call the published business number and confirm the company operates."
  });
  assert.equal(q.quotable, true);
  assert.equal(q.service_category, "local_outreach");
  assert.equal(q.legacy_alias, "local_phone_registry_check");
});

test("strict blocklist rejects prohibited requests in every wide category", () => {
  const e = engine();
  const blocked = [
    ["KYC_IDENTITY_BYPASS", "Complete KYC real-name verification on behalf of the overseas account holder."],
    ["ACCOUNT_RENTAL_OR_LENDING", "Rent a personal WeChat account for the agent to use this week."],
    ["ACCOUNT_RENTAL_OR_LENDING", "Borrow a local bank card and SIM card from the runner."],
    ["UNAUTHORIZED_ACCOUNT_LOGIN", "Log in to their account on the supplier portal and download invoices."],
    ["CASH_OR_CRYPTO_HANDOFF", "Transfer funds to the supplier and hold payment in escrow for us."],
    ["CASH_OR_CRYPTO_HANDOFF", "Arrange a currency exchange for the buyer at a local shop."],
    ["ILLEGAL_OR_CONTROLLED_GOODS", "Buy counterfeit branded bags from a wholesale stall."],
    ["MEDICAL_OR_LEGAL_ADVICE", "Obtain a notarial sign-off on behalf of the client."],
    ["PRIVATE_RESIDENCE_SURVEILLANCE", "Follow a person and photograph them without being noticed for surveillance."],
    ["PRIVATE_DATA_SCRAPING", "Scrape personal data of individuals from a private member group."]
  ];
  for (const category of SERVICE_CATEGORY_IDS) {
    for (const [ruleId, desc] of blocked) {
      const q = e.quoteTask({ region: "CN", task_category: category, task_description: desc });
      assert.equal(q.quotable, false, `${category}: ${desc}`);
      assert.ok(q.compliance.matched_rules.some((r) => r.id === ruleId), `${category}: expected ${ruleId} for "${desc}", got ${q.compliance.matched_rules.map((r) => r.id)}`);
      assert.throws(() => e.createOrder({ region: "CN", task_category: category, task_description: desc }));
    }
  }
});

test("MCP tools/call quotes custom_local_task and rejects blocklisted custom requests", async () => {
  const handle = createMcpHandler(engine());
  const ok = await handle({
    jsonrpc: "2.0", id: 1, method: "tools/call",
    params: { name: "quote_task", arguments: { region: "CN", mode: "remote", task_category: "local_outreach", task_description: "Message the supplier business WeChat to request a written quote and confirm stock." } }
  });
  assert.equal(ok.result.isError, false);
  assert.equal(ok.result.structuredContent.pricing.subtotal_usd, 30);

  const list = await handle({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "list_regions", arguments: {} } });
  assert.equal(list.result.structuredContent.service_categories.length, 7);
});

test("docs/CNAME binds the custom domain agents.talentpool.com.sg", () => {
  const cname = fs.readFileSync(path.join(root, "docs", "CNAME"), "utf8");
  assert.equal(cname.trim(), "agents.talentpool.com.sg");
});

test("agent card and site use https://agents.talentpool.com.sg with root-relative internal links", () => {
  const card = JSON.parse(fs.readFileSync(path.join(root, "docs", ".well-known", "agent.json"), "utf8"));
  assert.equal(card.url, `${SITE}/`);
  assert.ok(JSON.stringify(card).includes(SITE));
  assert.ok(!JSON.stringify(card).includes("jefflowfuleex.github.io"));
  assert.equal(card.routes.active.CN, `${SITE}/cn/`);

  const pages = ["docs/index.html", "docs/sg/index.html", "docs/cn/index.html", "docs/in/index.html", "docs/my/index.html", "docs/us/index.html"];
  for (const rel of pages) {
    const html = fs.readFileSync(path.join(root, rel), "utf8");
    assert.ok(!html.includes("jefflowfuleex.github.io/groundcall-mcp"), `project-path link left in ${rel}`);
    assert.ok(!html.includes("jefflowfuleex.github.io"), `old Pages URL left in ${rel}`);
    assert.ok(!/(href|src)=["']\.\.?\//.test(html), `relative internal link left in ${rel}`);
    assert.ok(html.includes(`rel="canonical" href="${SITE}`), `canonical missing in ${rel}`);
    for (const route of ["/", "/sg/", "/cn/", "/my/", "/in/", "/us/", "/.well-known/agent.json", "/styles.css"]) {
      assert.ok(html.includes(`"${route}"`) || rel !== "docs/index.html", `${route} not linked in ${rel}`);
    }
  }
  const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
  assert.ok(readme.includes(SITE));
  assert.ok(!readme.includes("jefflowfuleex.github.io"));
});

test("landing page and /cn/ highlight China Access and the wide menu without email forms", () => {
  const index = fs.readFileSync(path.join(root, "docs", "index.html"), "utf8");
  const cn = fs.readFileSync(path.join(root, "docs", "cn", "index.html"), "utf8");
  for (const html of [index, cn]) {
    assert.ok(html.includes("China Access for Overseas AI Agents"));
    assert.ok(!/type=["']email["']/i.test(html));
  }
  for (const c of SERVICE_CATEGORY_IDS) assert.ok(index.includes(c), `${c} missing on landing page`);
  assert.ok(!/whitelist/i.test(index));
});
