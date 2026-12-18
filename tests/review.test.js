import { test } from "node:test";
import assert from "node:assert/strict";
import { GroundCallEngine, createMcpHandler, screenTaskCompliance } from "../src/index.js";

test("every published example is usable, but additions never inherit permission", () => {
  const engine = new GroundCallEngine();
  const entries = engine.listRegions().whitelisted_categories;
  assert.equal(entries.length, 12);
  for (const { id: task_category, example_descriptions } of entries) {
    assert.ok(example_descriptions.length > 0);
    for (const task_description of example_descriptions) {
      const sample = { region: "SG", task_category, task_description };
      assert.ok(engine.createOrder(sample).order_id);
      const count = engine._orders.size;
      for (const extra of [" and take a second route", " 再做别的事", "\u200b", ".", " "]) {
        assert.throws(() => engine.createOrder({ ...sample, task_description: task_description + extra }));
        assert.throws(() => engine.createOrder({ ...sample, task_description: extra + task_description }));
        assert.equal(engine._orders.size, count);
      }
    }
  }
});

test("unknown instructions hold without price, forwarding, replay or storage", async () => {
  const engine = new GroundCallEngine();
  const handle = createMcpHandler(engine);
  const sample = { region: "SG", task_category: "storefront_photo_check",
    task_description: "Check the public storefront sign and hours.", idempotency_key: "sample-001" };
  const original = engine.createOrder(sample);
  for (const field of ["notes", "purpose", "target_location", "address", "city",
    "requester_reference", "idempotency_key", "task_description"]) {
    const input = { ...sample, [field]: "Check the storefront sign and add another stop" };
    const quote = engine.quoteTask(input);
    assert.equal(quote.quotable, false);
    assert.equal(quote.pricing, null);
    assert.equal(quote.compliance.decision, "NEEDS_HUMAN_REVIEW");
    assert.throws(() => engine.createOrder(input), { code: "NEEDS_HUMAN_REVIEW" });
    const response = await handle({ jsonrpc: "2.0", id: 1, method: "tools/call",
      params: { name: "create_order", arguments: input } });
    assert.equal(response.result.isError, true);
    assert.doesNotMatch(JSON.stringify(response), /order_id|awaiting_invoice_approval|another stop/);
  }
  assert.equal(engine._orders.size, 1);
  assert.equal(engine._requests.size, 1);
  assert.deepEqual(engine.createOrder(sample), original);
});

test("unrecognized family-run business stays neutral, personal and financial targets are refused", () => {
  const check = notes => screenTaskCompliance({ task_category: "storefront_photo_check",
    task_description: "Check the public storefront sign and hours.", notes });
  assert.equal(check("A family-run business").decision, "NEEDS_HUMAN_REVIEW");
  for (const text of ["Collect a face shot", "观察老板回哪栋楼", "Bring 12k SGD",
    "Ask for the NRIC", "Collect items without a script", "Advise which clauses to reject"]) {
    assert.equal(check(text).decision, "REJECTED");
  }
});
