import test from "node:test";
import assert from "node:assert/strict";
import { createMcpHandler, SERVER_INFO, TOOLS } from "../src/mcp-server.js";
import { GroundCallEngine } from "../src/engine.js";

const fixedClock = () => new Date("2026-12-18T06:00:00.000Z");

test("MCP initialize and tools/list expose all 4 GroundCall tools with LLM-friendly descriptions", async () => {
  const handle = createMcpHandler(new GroundCallEngine({ now: fixedClock }));

  const initRes = await handle({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
  assert.equal(initRes.result.serverInfo.name, SERVER_INFO.name);

  const listRes = await handle({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  assert.equal(listRes.result.tools.length, 4);
  assert.deepEqual(
    listRes.result.tools.map((t) => t.name),
    ["list_regions", "quote_task", "create_order", "get_order_status"]
  );
  const allDesc = TOOLS.map((t) => t.description).join(" ").toLowerCase();
  for (const kw of ["physical-world", "real-world", "on-site", "ground execution", "a2a", "a2h"]) {
    assert.ok(allDesc.includes(kw), `Missing LLM keyword: ${kw}`);
  }
});

test("MCP tools/call executes quote_task, create_order, get_order_status, and waitlist errors cleanly", async () => {
  const handle = createMcpHandler(new GroundCallEngine({ now: fixedClock }));

  const quoteRes = await handle({
    jsonrpc: "2.0",
    id: 10,
    method: "tools/call",
    params: {
      name: "quote_task",
      arguments: {
        region: "CN",
        mode: "on_site",
        task_category: "supplier_factory_verification",
        task_description: "Verify supplier warehouse exterior and company signage in Yiwu.",
        estimated_hours: 3
      }
    }
  });
  assert.equal(quoteRes.result.isError, false);
  assert.equal(quoteRes.result.structuredContent.pricing.subtotal_usd, 90);

  const orderRes = await handle({
    jsonrpc: "2.0",
    id: 11,
    method: "tools/call",
    params: {
      name: "create_order",
      arguments: {
        region: "CN",
        mode: "on_site",
        task_category: "supplier_factory_verification",
        task_description: "Verify supplier warehouse exterior and company signage in Yiwu.",
        estimated_hours: 3
      }
    }
  });
  assert.equal(orderRes.result.isError, false);
  const orderId = orderRes.result.structuredContent.order_id;
  assert.match(orderId, /^GC-20261218-/);

  const statusRes = await handle({
    jsonrpc: "2.0",
    id: 12,
    method: "tools/call",
    params: { name: "get_order_status", arguments: { order_id: orderId } }
  });
  assert.equal(statusRes.result.isError, false);
  assert.equal(statusRes.result.structuredContent.payment_status, "awaiting_invoice_approval");

  const waitlistErr = await handle({
    jsonrpc: "2.0",
    id: 13,
    method: "tools/call",
    params: {
      name: "create_order",
      arguments: {
        region: "US",
        mode: "on_site",
        task_category: "storefront_photo_check",
        task_description: "Check commercial storefront exterior signage in San Francisco."
      }
    }
  });
  assert.equal(waitlistErr.result.isError, true);
  assert.equal(waitlistErr.result.structuredContent.error.code, "REGION_WAITLIST");
});
