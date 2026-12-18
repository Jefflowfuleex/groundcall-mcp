import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GroundCallEngine, GroundCallError } from "../src/engine.js";
import { TOP_SERVICES_BY_MARKET } from "../src/catalog.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const SEA = { MY: "Malaysia", TH: "Thailand", VN: "Vietnam", ID: "Indonesia", PH: "Philippines", KH: "Cambodia", LA: "Laos", MM: "Myanmar", TL: "Timor-Leste", BN: "Brunei" };
const MARKETS = ["CN", "SG", "SEA", "IN", "JP", "KR"];
const storefront = { mode: "on_site", task_category: "storefront_photo_check", task_description: "Check commercial retail storefront exterior signage and hours.", estimated_hours: 1 };

test("all 10 Southeast Asian countries quote on-site at US$30/hr, 2h minimum (US$60)", () => {
  const e = new GroundCallEngine();
  for (const code of [...Object.keys(SEA), "SEA"]) {
    const q = e.quoteTask({ ...storefront, region: code.toLowerCase() });
    assert.equal(q.quotable, true, code);
    assert.equal(q.pricing.hourly_rate_usd, 30, code);
    assert.equal(q.pricing.minimum_hours, 2, code);
    assert.equal(q.pricing.subtotal_usd, 60, code);
    const o = e.createOrder({ ...storefront, region: code });
    assert.equal(o.task.region, code);
    assert.equal(o.pricing.subtotal_usd, 60);
  }
  const sea = e.listRegions({ region: "SEA" }).regions[0];
  assert.deepEqual(sea.country_codes, Object.keys(SEA));
  assert.match(sea.name, /MY, TH, VN, ID, PH, KH, LA, MM, TL, BN/);
});

test("Singapore, Japan and South Korea are live on-site at US$50/hr, 2h minimum (US$100)", () => {
  const e = new GroundCallEngine();
  for (const code of ["SG", "JP", "KR"]) {
    const q = e.quoteTask({ ...storefront, region: code });
    assert.equal(q.quotable, true, code);
    assert.notEqual(q.status, "waitlist", code);
    assert.equal(q.pricing.hourly_rate_usd, 50, code);
    assert.equal(q.pricing.minimum_hours, 2, code);
    assert.equal(q.pricing.subtotal_usd, 100, code);
  }
  const all = e.listRegions();
  assert.deepEqual(all.waitlist_regions, ["US", "UK", "EU"]);
  for (const code of ["US", "UK", "EU"]) {
    assert.equal(e.quoteTask({ ...storefront, region: code }).status, "waitlist", code);
  }
});

test("remote VA quoting: 1h minimum, US$30 in CN/SEA/IN and US$50 in SG/JP/KR; on-site minimums unchanged", () => {
  const e = new GroundCallEngine();
  const va = { task_category: "remote_va", task_description: "Follow up with the Shenzhen supplier by email on the pending written quote and update the order schedule.", estimated_hours: 1 };
  const remote = { PH: 30, IN: 30, CN: 30, VN: 30, KH: 30, SEA: 30, SG: 50, JP: 50, KR: 50 };
  for (const [region, rate] of Object.entries(remote)) {
    const q = e.quoteTask({ ...va, region, mode: "remote" });
    assert.equal(q.quotable, true, region);
    assert.equal(q.mode, "remote", region);
    assert.equal(q.pricing.hourly_rate_usd, rate, region);
    assert.equal(q.pricing.minimum_hours, 1, region);
    assert.equal(q.pricing.subtotal_usd, rate, region);
  }
  const dflt = e.quoteTask({ ...va, region: "PH" });
  assert.equal(dflt.mode, "remote");
  assert.equal(dflt.pricing.subtotal_usd, 30);
  const onsite = { CN: [3, 90], SEA: [2, 60], PH: [2, 60], IN: [2, 60], SG: [2, 100], JP: [2, 100], KR: [2, 100] };
  for (const [region, [min, total]] of Object.entries(onsite)) {
    const q = e.quoteTask({ ...storefront, region });
    assert.equal(q.pricing.minimum_hours, min, region);
    assert.equal(q.pricing.subtotal_usd, total, region);
  }
});

test("non-clinical medical escort is allowed while clinical advice and medical sign-off are blocked", () => {
  const e = new GroundCallEngine();
  for (const task_description of [
    "Accompany a visiting client to a hospital appointment in Guangzhou, help with registration logistics, and interpret between Mandarin and English.",
    "陪同客户到广州医院就诊，协助挂号流程并提供普通话翻译。",
    "Pick up an authorized over-the-counter item from a pharmacy for a visiting client."
  ]) {
    const q = e.quoteTask({ region: "CN", task_category: "medical_escort", task_description });
    assert.equal(q.quotable, true, task_description);
    assert.equal(q.compliance.decision, "APPROVED", task_description);
  }
  for (const task_description of [
    "Provide medical sign-off for the hospital discharge.",
    "Give the client clinical advice on the diagnosis.",
    "Advise the client on treatment options at the hospital."
  ]) {
    const q = e.quoteTask({ region: "CN", task_category: "medical_escort", task_description });
    assert.equal(q.quotable, false, task_description);
    assert.equal(q.compliance.decision, "REJECTED", task_description);
    assert.ok(q.compliance.matched_rules.some((r) => r.id === "MEDICAL_OR_LEGAL_ADVICE"), task_description);
    assert.throws(() => e.createOrder({ region: "CN", task_category: "medical_escort", task_description }),
      (err) => err instanceof GroundCallError && err.code === "COMPLIANCE_REJECTED");
  }
});

test("six markets each have 10 distinct tailored Top 10 services in src and agent.json", () => {
  const meta = JSON.parse(read("docs/.well-known/agent.json"));
  const listed = new GroundCallEngine().listRegions();
  assert.deepEqual(Object.keys(TOP_SERVICES_BY_MARKET), MARKETS);
  const signatures = new Set();
  for (const k of MARKETS) {
    const src = TOP_SERVICES_BY_MARKET[k].map((s) => s.name);
    const doc = meta.top_10_services_by_market[k].map((s) => s.name);
    assert.equal(src.length, 10, k);
    assert.equal(new Set(src).size, 10, k);
    assert.deepEqual(doc, src, k);
    assert.deepEqual(listed.top_10_services_by_market[k].map((s) => s.name), src, k);
    signatures.add(src.join("|"));
    const llms = read("docs/llms.txt");
    const readme = read("README.md");
    for (const name of src) {
      assert.ok(llms.includes(name), `llms.txt missing ${k}: ${name}`);
      assert.ok(readme.includes(name), `README missing ${k}: ${name}`);
    }
  }
  assert.equal(signatures.size, 6, "market lists must be distinct");
  for (const r of listed.regions.filter((r) => r.status === "active")) {
    assert.equal(r.top_10_services.length, 10, r.code);
  }
  const index = read("docs/index.html");
  for (const k of MARKETS) {
    assert.ok(index.includes(`data-market="${k}"`), `tab ${k}`);
    const panel = index.slice(index.indexOf(`id="top-${k.toLowerCase()}"`));
    for (const s of TOP_SERVICES_BY_MARKET[k]) assert.ok(panel.slice(0, panel.indexOf("</ol>")).includes(s.name.replace(/&/g, "&amp;")), `index panel ${k}: ${s.name}`);
  }
});

test("/jp/ and /kr/ exist, render the market Top 10, and region pages show their own Top 10", () => {
  for (const [k, dir] of [["JP", "jp"], ["KR", "kr"], ["CN", "cn"], ["SG", "sg"], ["SEA", "my"], ["IN", "in"]]) {
    const html = read(`docs/${dir}/index.html`);
    assert.ok(html.includes(`rel="canonical" href="https://agents.talentpool.com.sg/${dir}/"`), dir);
    assert.ok(html.includes('href="/styles.css"'), dir);
    assert.ok(html.includes('id="top-services"'), dir);
    assert.ok(!/<form/i.test(html), `${dir} has a form`);
    for (const s of TOP_SERVICES_BY_MARKET[k]) assert.ok(html.includes(s.name.replace(/&/g, "&amp;")), `/${dir}/ missing ${s.name}`);
  }
  const meta = JSON.parse(read("docs/.well-known/agent.json"));
  assert.equal(meta.routes.active.JP, "https://agents.talentpool.com.sg/jp/");
  assert.equal(meta.routes.active.KR, "https://agents.talentpool.com.sg/kr/");
});

test("SEA list, partner program, licensed-provider rule, VA and hospitality services are published; no email collection", () => {
  const files = ["docs/index.html", "docs/llms.txt", "docs/.well-known/agent.json", "README.md"];
  for (const f of files) {
    const t = read(f);
    for (const name of Object.values(SEA)) assert.ok(t.includes(name), `${f} missing ${name}`);
    assert.ok((/30%/.test(t) && /70%/.test(t)) || (/"platform_fee_percent": 30/.test(t) && /"runner_payout_percent": 70/.test(t)), `${f} missing 30/70 split`);
    assert.ok(t.includes("Runners & Local Partners") || t.includes("Runners &amp; Local Partners") || t.includes("Runner or Local Partner"), `${f} missing partner program`);
    assert.ok(t.includes("github.com/Jefflowfuleex/groundcall-mcp/discussions"), `${f} missing Discussions link`);
    assert.ok(t.includes("Licensed Providers Only for Regulated Services"), `${f} missing licensed rule`);
    assert.ok(/Virtual Assistants/.test(t), `${f} missing VA`);
    for (const term of ["接机", "地陪", "导游", "导购", "酒店"]) assert.ok(t.includes(term), `${f} missing ${term}`);
    assert.ok(!/type=["']email["']/i.test(t) && !/<input[^>]*email/i.test(t), `${f} collects email`);
    assert.ok(!/waitlist[^\n]{0,30}\bJP\b|\bJP\b[^\n.]{0,20}(is |are )?(on the )?waitlist|EU,? (and )?JP/i.test(t), `${f} still lists JP as waitlist`);
  }
  const meta = JSON.parse(read("docs/.well-known/agent.json"));
  assert.equal(meta.partner_program.platform_fee_percent, 30);
  assert.equal(meta.partner_program.runner_payout_percent, 70);
  assert.deepEqual(meta.partner_program.payout_examples_per_hour, { china_sea_india: 21, singapore_japan_south_korea: 35 });
  assert.deepEqual(Object.keys(meta.routes.waitlist), ["US", "UK", "EU"]);
  assert.equal(meta.remote_pricing.rates_per_hour.JP, 50);
  const index = read("docs/index.html");
  assert.ok(index.includes('id="partners"'));
  for (const code of Object.keys(SEA)) assert.ok(index.includes(`<option value="${code}"`), `simulator option ${code}`);
  for (const code of ["JP", "KR"]) assert.ok(index.includes(`<option value="${code}"`), `simulator option ${code}`);
});
