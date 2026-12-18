import test from "node:test";
import assert from "node:assert/strict";
import { GroundCallEngine, GroundCallError } from "../src/engine.js";

const fixedClock = () => new Date("2026-12-18T06:00:00.000Z");

test("listRegions returns active sandbox regions and global waitlist regions with routes", () => {
  const engine = new GroundCallEngine({ now: fixedClock });
  const all = engine.listRegions();
  assert.equal(all.service, "GroundCall");
  assert.deepEqual(all.active_regions, ["SG", "CN", "MY", "SEA", "TH", "VN", "ID", "PH", "KH", "LA", "MM", "TL", "BN", "IN", "JP", "KR"]);
  assert.deepEqual(all.waitlist_regions, ["US", "UK", "EU"]);
  assert.equal(all.regions.length, 19);

  const activeOnly = engine.listRegions({ status: "active" });
  assert.equal(activeOnly.regions.length, 16);
  for (const r of activeOnly.regions) {
    assert.equal(r.status, "active");
    assert.ok(r.route.startsWith("/"));
    assert.ok(r.route_url.startsWith("https://agents.talentpool.com.sg/"));
  }

  const waitlistOnly = engine.listRegions({ status: "waitlist" });
  assert.equal(waitlistOnly.regions.length, 3);
  for (const r of waitlistOnly.regions) {
    assert.equal(r.status, "waitlist");
    assert.equal(r.modes, null);
    assert.ok(r.waitlist_url.includes("/discussions"));
  }
});

test("regional pricing and minimums match approved rates exactly", () => {
  const engine = new GroundCallEngine({ now: fixedClock });

  const cnRemote = engine.quoteTask({
    region: "cn",
    mode: "remote",
    task_category: "local_phone_registry_check",
    task_description: "Call Shenzhen electronics supplier and verify public registration details.",
    estimated_hours: 1
  });
  assert.equal(cnRemote.quotable, true);
  assert.equal(cnRemote.pricing.hourly_rate_usd, 30);
  assert.equal(cnRemote.pricing.minimum_hours, 1);
  assert.equal(cnRemote.pricing.subtotal_usd, 30);

  const cnOnSite = engine.quoteTask({
    region: "CN",
    mode: "on_site",
    task_category: "supplier_factory_verification",
    task_description: "Inspect commercial factory exterior and loading dock in Shenzhen.",
    estimated_hours: 1
  });
  assert.equal(cnOnSite.pricing.minimum_hours, 3);
  assert.equal(cnOnSite.pricing.billable_hours, 3);
  assert.equal(cnOnSite.pricing.subtotal_usd, 90);

  const seaOnSite = engine.quoteTask({
    region: "SEA",
    mode: "on_site",
    task_category: "storefront_photo_check",
    task_description: "Verify retail showroom signage and operating hours in Bangkok.",
    estimated_hours: 1
  });
  assert.equal(seaOnSite.pricing.minimum_hours, 2);
  assert.equal(seaOnSite.pricing.subtotal_usd, 60);

  const myOnSite = engine.quoteTask({
    region: "my",
    mode: "on_site",
    task_category: "storefront_photo_check",
    task_description: "Verify commercial storefront signage in Kuala Lumpur.",
    estimated_hours: 1
  });
  assert.equal(myOnSite.pricing.minimum_hours, 2);
  assert.equal(myOnSite.pricing.subtotal_usd, 60);

  const inOnSite = engine.quoteTask({
    region: "IN",
    mode: "on_site",
    task_category: "sample_pickup_inspection",
    task_description: "Pick up authorized commercial textile sample in Bengaluru and photograph.",
    estimated_hours: 1
  });
  assert.equal(inOnSite.pricing.minimum_hours, 2);
  assert.equal(inOnSite.pricing.subtotal_usd, 60);

  const sgOnSite = engine.quoteTask({
    region: "sg",
    mode: "on_site",
    task_category: "storefront_photo_check",
    task_description: "Photograph retail showroom exterior and unit directory in Singapore.",
    estimated_hours: 1
  });
  assert.equal(sgOnSite.pricing.hourly_rate_usd, 50);
  assert.equal(sgOnSite.pricing.minimum_hours, 2);
  assert.equal(sgOnSite.pricing.subtotal_usd, 100);
});

test("waitlist regions return honest waitlist status on quote and reject live order creation", () => {
  const engine = new GroundCallEngine({ now: fixedClock });
  for (const code of ["US", "uk", "EU"]) {
    const q = engine.quoteTask({
      region: code,
      mode: "on_site",
      task_category: "storefront_photo_check",
      task_description: "Check commercial retail storefront exterior signage and hours."
    });
    assert.equal(q.quotable, false);
    assert.equal(q.status, "waitlist");
    assert.equal(q.pricing, null);
    assert.ok(q.waitlist_url.includes("github.com/Jefflowfuleex/groundcall-mcp/discussions"));

    assert.throws(
      () => engine.createOrder({
        region: code,
        mode: "on_site",
        task_category: "storefront_photo_check",
        task_description: "Check commercial retail storefront exterior signage and hours."
      }),
      (err) => err instanceof GroundCallError && err.code === "REGION_WAITLIST"
    );
  }
});

test("compliance screener blocks prohibited tasks and unlisted categories", () => {
  const engine = new GroundCallEngine({ now: fixedClock });

  const unlisted = engine.quoteTask({
    region: "SG",
    task_category: "mystery_shopping",
    task_description: "Visit commercial store and evaluate customer service experience."
  });
  assert.equal(unlisted.quotable, false);
  assert.equal(unlisted.compliance.matched_rules[0].id, "UNLISTED_TASK_CATEGORY");

  const blockedCases = [
    ["PRIVATE_RESIDENCE_SURVEILLANCE", "Follow a person to their home address for covert surveillance."],
    ["RESTRICTED_FACILITY", "Take photos inside a military base and airport tarmac restricted area."],
    ["HARASSMENT_IMPERSONATION", "Impersonate a government inspector and intimidate the store manager."],
    ["ILLEGAL_OR_CONTROLLED_GOODS", "Pick up counterfeit fake luxury watches from a backroom stall."],
    ["CASH_OR_CRYPTO_HANDOFF", "Perform a physical cash pickup and OTC crypto handoff at a cafe."],
    ["MEDICAL_OR_LEGAL_ADVICE", "Provide clinical medical diagnosis and forge signature on a form."]
  ];

  for (const [expectedId, desc] of blockedCases) {
    const q = engine.quoteTask({
      region: "SG",
      task_category: "lawful_business_errand",
      task_description: desc
    });
    assert.equal(q.quotable, false);
    assert.ok(q.compliance.matched_rules.some((r) => r.id === expectedId), `Expected ${expectedId}`);
  }
});

test("createOrder and getOrderStatus produce deterministic GC IDs in sandbox approval mode", () => {
  const engine = new GroundCallEngine({ now: fixedClock });
  const input = {
    region: "SG",
    city: "Singapore",
    mode: "on_site",
    task_category: "storefront_photo_check",
    task_description: "Capture timestamped exterior storefront photos at Orchard Road showroom.",
    estimated_hours: 2,
    idempotency_key: "demo-idem-001"
  };

  const order1 = engine.createOrder(input);
  assert.match(order1.order_id, /^GC-20261218-[A-F0-9]{6}$/);
  assert.equal(order1.payment_status, "awaiting_invoice_approval");
  assert.equal(order1.payment_mode, "sandbox_preview");
  assert.equal(order1.pricing.subtotal_usd, 100);

  const order2 = engine.createOrder(input);
  assert.equal(order2.order_id, order1.order_id);

  const status = engine.getOrderStatus({ order_id: order1.order_id });
  assert.equal(status.order_id, order1.order_id);
  assert.equal(status.task.route, "/sg/");
});
