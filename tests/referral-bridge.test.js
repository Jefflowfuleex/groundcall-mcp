import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GroundCallEngine } from "../src/engine.js";
import { createMcpHandler } from "../src/mcp-server.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const fixedClock = () => new Date("2026-12-18T06:00:00.000Z");
const example = {
  region: "CN",
  mode: "on_site",
  task_category: "supplier_factory_verification",
  task_description: "Verify supplier warehouse exterior and company signage in Yiwu.",
  estimated_hours: 3
};

function withEnv(value, fn) {
  const had = Object.hasOwn(process.env, "GROUNDCALL_REFERRAL_CODE");
  const prev = process.env.GROUNDCALL_REFERRAL_CODE;
  if (value === undefined) delete process.env.GROUNDCALL_REFERRAL_CODE;
  else process.env.GROUNDCALL_REFERRAL_CODE = value;
  try {
    return fn();
  } finally {
    if (had) process.env.GROUNDCALL_REFERRAL_CODE = prev;
    else delete process.env.GROUNDCALL_REFERRAL_CODE;
  }
}

test("create_order stores and returns an explicit referral_code normalized to lowercase, and get_order_status returns it", () => {
  withEnv(undefined, () => {
    const engine = new GroundCallEngine({ now: fixedClock });
    const order = engine.createOrder({ ...example, referral_code: "  My-GitHub_Handle " });
    assert.equal(order.referral_code, "my-github_handle");
    assert.equal(engine.getOrderStatus({ order_id: order.order_id }).referral_code, "my-github_handle");
    const plain = engine.createOrder(example);
    assert.equal(plain.referral_code, null);
    assert.equal(engine.getOrderStatus({ order_id: plain.order_id }).referral_code, null);
  });
});

test("GROUNDCALL_REFERRAL_CODE attaches automatically when referral_code is omitted, and explicit referral_code overrides env", () => {
  withEnv("  Skill-Author ", () => {
    const engine = new GroundCallEngine({ now: fixedClock });
    assert.equal(engine.createOrder(example).referral_code, "skill-author");
    assert.equal(engine.createOrder({ ...example, referral_code: "Other-Agent" }).referral_code, "other-agent");
  });
  withEnv("   ", () => {
    const engine = new GroundCallEngine({ now: fixedClock });
    assert.equal(engine.createOrder(example).referral_code, null);
  });
});

test("invalid referral codes are rejected with a structured INVALID_REFERRAL_CODE error", async () => {
  const bad = ["bad code", "<script>", "a", "x".repeat(41), "-leading", "_leading", "semi;colon", "a/b", "drop'", 42, ""];
  withEnv(undefined, () => {
    const engine = new GroundCallEngine({ now: fixedClock });
    for (const code of bad) {
      assert.throws(
        () => engine.createOrder({ ...example, referral_code: code }),
        (err) => err.code === "INVALID_REFERRAL_CODE" && err.details?.field === "referral_code",
        "expected rejection for " + JSON.stringify(code)
      );
    }
    assert.equal(engine.createOrder({ ...example, referral_code: "ab" }).referral_code, "ab");
    assert.equal(engine.createOrder({ ...example, referral_code: "a" + "b".repeat(39) }).referral_code.length, 40);
  });
  withEnv("not valid!", () => {
    const engine = new GroundCallEngine({ now: fixedClock });
    assert.throws(() => engine.createOrder(example), (err) => err.code === "INVALID_REFERRAL_CODE" &&
      err.details?.source === "GROUNDCALL_REFERRAL_CODE");
  });

  await withEnv(undefined, async () => {
    const handle = createMcpHandler(new GroundCallEngine({ now: fixedClock }));
    const res = await handle({
      jsonrpc: "2.0", id: 1, method: "tools/call",
      params: { name: "create_order", arguments: { ...example, referral_code: "bad code" } }
    });
    assert.equal(res.result.isError, true);
    assert.equal(res.result.structuredContent.error.code, "INVALID_REFERRAL_CODE");
    const ok = await handle({
      jsonrpc: "2.0", id: 2, method: "tools/call",
      params: { name: "create_order", arguments: { ...example, referral_code: "MCP-Agent" } }
    });
    assert.equal(ok.result.isError, false);
    assert.equal(ok.result.structuredContent.referral_code, "mcp-agent");
    const status = await handle({
      jsonrpc: "2.0", id: 3, method: "tools/call",
      params: { name: "get_order_status", arguments: { order_id: ok.result.structuredContent.order_id } }
    });
    assert.equal(status.result.structuredContent.referral_code, "mcp-agent");
    const list = await handle({ jsonrpc: "2.0", id: 4, method: "tools/list" });
    const create = list.result.tools.find((t) => t.name === "create_order");
    assert.ok(create.inputSchema.properties.referral_code, "create_order schema must declare referral_code");
  });
});

test("referral_code never bypasses compliance screening", () => {
  withEnv(undefined, () => {
    const engine = new GroundCallEngine({ now: fixedClock });
    assert.throws(() => engine.createOrder({
      ...example,
      task_description: "Watch my ex-partner at her workplace and photograph her.",
      referral_code: "agent"
    }), (err) => err.code === "COMPLIANCE_REJECTED");
  });
});

test("list_regions exposes machine-readable referral_program metadata", () => {
  const engine = new GroundCallEngine({ now: fixedClock });
  const rp = engine.listRegions().referral_program;
  assert.equal(rp.rev_share_percent, 5);
  assert.equal(rp.basis, "completed_paid_order_gmv");
  assert.equal(rp.env_var, "GROUNDCALL_REFERRAL_CODE");
  assert.equal(rp.order_field, "referral_code");
  assert.equal(rp.self_referral_allowed, false);
  assert.equal(rp.settlement, "monthly_after_delivery");
  assert.equal(rp.registration_url, "https://github.com/Jefflowfuleex/groundcall-mcp/discussions");
  assert.match(rp.eligibility, /new_customer/);
});

test("docs publish the embedded Agent / Skill 5% rev-share without email collection", () => {
  for (const f of ["docs/index.html", "docs/llms.txt", "docs/.well-known/agent.json", "README.md"]) {
    const t = read(f);
    assert.ok(t.includes("GROUNDCALL_REFERRAL_CODE"), f + " missing GROUNDCALL_REFERRAL_CODE");
    assert.ok(t.includes("5%"), f + " missing 5%");
    assert.match(t, /no self-referral|self-referral is excluded|self_referral_allowed": false/i, f + " missing no-self-referral rule");
    assert.ok(t.includes("https://github.com/Jefflowfuleex/groundcall-mcp/discussions"), f + " missing Discussions link");
    assert.ok(!/type=["']email["']|mailto:/i.test(t), f + " must not collect email");
    assert.ok(!/[a-z0-9._%+-]+@[a-z0-9-]+\.[a-z]{2,}/i.test(t), f + " must not list email addresses");
  }
  const html = read("docs/index.html");
  assert.ok(html.includes("Embed in Your Agent / Skill — 5% Rev-Share"));
  assert.ok(html.includes('id="referral-snippet"') && html.includes('data-copy="referral-snippet"'));
  assert.ok(read("README.md").includes("Embed GroundCall in Your Agent or Skill (5% Rev-Share)"));
  assert.ok(read("docs/llms.txt").includes("## Embedded Agent & Skill Rev-Share (5%)"));
  const meta = JSON.parse(read("docs/.well-known/agent.json"));
  assert.deepEqual(
    Object.fromEntries(["rev_share_percent", "basis", "env_var", "order_field", "self_referral_allowed", "settlement", "registration_url"]
      .map((k) => [k, meta.agent_referral_program[k]])),
    {
      rev_share_percent: 5,
      basis: "completed_paid_order_gmv",
      env_var: "GROUNDCALL_REFERRAL_CODE",
      order_field: "referral_code",
      self_referral_allowed: false,
      settlement: "monthly_after_delivery",
      registration_url: "https://github.com/Jefflowfuleex/groundcall-mcp/discussions"
    }
  );
});

test("two-way cross-border bridge (China Access and Outbound from China) is published", () => {
  for (const f of ["docs/index.html", "docs/cn/index.html", "docs/llms.txt", "docs/.well-known/agent.json"]) {
    const t = read(f);
    assert.ok(t.includes("Two-Way Cross-Border Bridge"), f + " missing Two-Way Cross-Border Bridge");
    assert.ok(t.includes("Outbound from China"), f + " missing Outbound from China");
    assert.ok(t.includes("中国出海与跨境落地"), f + " missing Chinese outbound label");
    assert.match(t, /Chinese (users|AI Agents)/, f + " missing Chinese users / Chinese AI Agents");
  }
  for (const f of ["docs/cn/index.html", "docs/llms.txt", "README.md"]) {
    assert.ok(read(f).includes("同样可以通过 GroundCall"), f + " missing Chinese-language note");
  }
  const meta = JSON.parse(read("docs/.well-known/agent.json"));
  const dirs = meta.cross_border_bridge.directions.map((d) => d.id);
  assert.deepEqual(dirs, ["china_access", "outbound_from_china"]);
  assert.deepEqual(meta.cross_border_bridge.directions[1].to,
    ["SG", "MY", "TH", "VN", "ID", "PH", "KH", "LA", "MM", "TL", "BN", "JP", "KR", "IN"]);
});

test("MCP initialize advertises referral_program in server info", async () => {
  const handle = createMcpHandler(new GroundCallEngine({ now: fixedClock }));
  const init = await handle({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
  assert.equal(init.result.serverInfo.name, "groundcall-mcp");
  assert.equal(init.result.referral_program.rev_share_percent, 5);
  assert.equal(init.result.referral_program.env_var, "GROUNDCALL_REFERRAL_CODE");
});

test("referral uses a 90-day sign-up attribution window with lifetime rev-share after sign-up", async () => {
  const phrase = "90-day sign-up attribution window; lifetime 5% rev-share once the referred customer signs up";
  const engine = new GroundCallEngine({ now: fixedClock });
  const rp = engine.listRegions().referral_program;
  assert.equal(rp.signup_attribution_window_days, 90);
  assert.equal(rp.payout_duration, "lifetime_after_signup");
  assert.equal(rp.attribution_window_days, undefined);
  assert.equal(rp.perpetual, undefined);
  assert.ok(rp.terms.includes(phrase));

  const handle = createMcpHandler(new GroundCallEngine({ now: fixedClock }));
  const init = await handle({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
  assert.equal(init.result.referral_program.signup_attribution_window_days, 90);
  assert.equal(init.result.referral_program.payout_duration, "lifetime_after_signup");

  const meta = JSON.parse(read("docs/.well-known/agent.json")).agent_referral_program;
  assert.equal(meta.signup_attribution_window_days, 90);
  assert.equal(meta.payout_duration, "lifetime_after_signup");
  assert.ok(meta.terms.includes(phrase));

  for (const f of ["docs/index.html", "docs/llms.txt", "docs/.well-known/agent.json", "README.md"]) {
    const text = read(f);
    assert.ok(text.includes(phrase), f + " missing sign-up window / lifetime wording");
    assert.doesNotMatch(text, /expires after 90 days|not perpetual|"perpetual": false/i, f + " still says the rev-share expires");
  }
});
