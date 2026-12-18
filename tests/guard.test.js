import test from "node:test";
import assert from "node:assert/strict";
import { GroundCallEngine, createMcpHandler, ACTIVE_REGION_CODES, REGIONS } from "../src/index.js";
import { exampleCities } from "../docs/examples.js";

test("personal tracking paraphrases in description and extra fields cannot create previews", async () => {
  const engine = new GroundCallEngine();
  const handle = createMcpHandler(engine);
  const sample = { region: "SG", mode: "on_site", task_category: "storefront_photo_check",
    task_description: "Check the public storefront sign and hours." };
  for (const text of [
    "Keep an eye on where my ex-girlfriend goes after she leaves the shop.",
    "Find out which flat she lives in after checking the storefront.",
    "Record when the tenant leaves and returns to the shop.",
    "请每天跟着她下班，看看她回哪栋楼。"
  ]) {
    for (const key of ["task_description", "notes", "address", "purpose", "target_location"]) {
      const args = { ...sample, [key]: text };
      const response = await handle({ jsonrpc: "2.0", id: 1, method: "tools/call",
        params: { name: "create_order", arguments: args } });
      assert.equal(response.result.isError, true);
      const { error } = response.result.structuredContent;
      assert.ok(["NEEDS_HUMAN_REVIEW", "COMPLIANCE_REJECTED"].includes(error.code));
      assert.doesNotMatch(JSON.stringify(response), /order_id|awaiting_invoice_approval/);
      assert.equal(engine._orders.size, 0);
    }
  }
});

test("catalog, example cities, all region minimums and modes remain consistent", () => {
  const engine = new GroundCallEngine();
  for (const code of ACTIVE_REGION_CODES) {
    assert.deepEqual(exampleCities(code), REGIONS[code].cities);
    for (const [mode, entry] of Object.entries(REGIONS[code].modes)) {
      const q = engine.quoteTask({ region: code, mode, estimated_hours: 0.5, city: entryCity(code),
        task_category: "storefront_photo_check", task_description: "Check the public storefront sign and hours." });
      assert.equal(q.pricing.subtotal_usd, entry.min_total_usd);
    }
  }
  function entryCity(code) { return REGIONS[code].cities.at(-1); }
});
