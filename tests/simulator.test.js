import { readLegacy } from "./legacy.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GroundCallEngine } from "../src/index.js";

// Exercise the actual UI handlers without a browser dependency. Real layout is not tested here.
test("Historical snapshot: simulator presets and order previews agree with the engine", async t => {
  const html = readLegacy("docs/index.html");
  const elements = new Map();
  const element = () => ({
    value: "", dataset: {}, setAttribute(name, value) { this[name] = value; },
    addEventListener(name, callback) { this[name] = callback; },
    appendChild(option) { if (option.selected) this.value = option.value; }
  });
  for (const [, id] of html.matchAll(/\bid="([^"]+)"/g)) elements.set(id, element());
  const presets = Array.from(html.matchAll(/data-preset="([^"]+)"/g), ([, preset]) =>
    ({ ...element(), dataset: { preset } }));
  assert.equal(presets.length, 11);
  const get = id => elements.get(id);
  const output = element();
  const previous = globalThis.document;
  t.after(() => {
    if (previous === undefined) delete globalThis.document;
    else globalThis.document = previous;
  });
  globalThis.document = {
    addEventListener() {}, getElementById: get, createElement: element,
    querySelector: selector => selector === "#json-output code" ? output : null,
    querySelectorAll: selector => selector === ".preset-btn" ? presets : []
  };
  await import("./fixtures/legacy/app.js");
  function checkPublicResult() {
    const summary = get("quote-summary");
    const visible = [summary.textContent, summary.innerHTML, output.textContent].join(" ");
    assert.doesNotMatch(visible, /pricing|simulated total|US\$|\bUSD\b|subtotal|hourly_rate|example window|window_hours|\d+\s*hours?\b/i);
  }
  const engine = new GroundCallEngine();
  for (const button of presets) {
    button.click();
    const quote = JSON.parse(output.textContent);
    const expected = engine.quoteTask({
      region: get("region").value, city: get("city").value, mode: get("mode").value,
      task_category: get("category").value,
      task_description: get("description").value, target_location: get("location").value,
      notes: get("notes").value
    });
    assert.equal(quote.quotable, !button.dataset.preset.startsWith("blocked"));
    assert.deepEqual(quote.compliance, expected.compliance);
    checkPublicResult();
    assert.deepEqual(quote.required_evidence, expected.required_evidence);
    get("simulate-order-btn").click();
    checkPublicResult();
    const preview = JSON.parse(output.textContent);
    assert.equal(Boolean(preview.order_id), expected.quotable);
    if (expected.quotable) {
      get("notes").value = "Add a second stop";
      get("simulate-order-btn").click();
      checkPublicResult();
      const held = JSON.parse(output.textContent);
      assert.equal(held.compliance.decision, "NEEDS_HUMAN_REVIEW");
      assert.equal(held.order_id, undefined);
      assert.equal(held.payment_status, undefined);
    } else {
      assert.equal(preview.compliance.decision, "REJECTED");
      assert.equal(preview.payment_status, undefined);
    }
  }
});

test("Historical snapshot: static simulator ships no rate table or turnaround estimates", () => {
  for (const file of ["app.js", "index.html"]) {
    const source = file === "app.js"
      ? readFileSync(new URL("./fixtures/legacy/app.js", import.meta.url), "utf8")
      : readLegacy("docs", file);
    assert.doesNotMatch(source, /simulated total|example window|hourly_rate|_usd|window_hours|estimated hours|time ranges/i);
  }
});
