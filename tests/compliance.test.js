import test from "node:test";
import assert from "node:assert/strict";
import { PassThrough } from "node:stream";
import { GroundCallEngine, TASK_CATEGORY_IDS, createMcpHandler, startStdioServer,
  screenTaskCompliance, TOOLS } from "../src/index.js";
import { screenTaskCompliance as browserScreen } from "../docs/policy.js";

const examples = {
  on_site_execution: "核对深圳供应商工厂的公开招牌和装卸区。",
  local_outreach: "致电供应商公开业务电话确认库存。",
  medical_escort: "陪同客户到广州医院就诊，协助挂号流程并提供普通话翻译。",
  travel_companion: "在樟宜机场迎接来访的商务旅客，并协助安排酒店接送。",
  local_platform_verification: "查阅公开企业登记资料并记录营业状态。",
  remote_va: "远程协助整理供应商报价表并跟进订单进度。",
  custom_local_task: "到展会服务台领取公开的参展商目录。",
  storefront_photo_check: "Check the public storefront sign and hours.",
  supplier_factory_verification: "确认供应商工厂的公开招牌和营业时间",
  local_phone_registry_check: "Call the published business number to verify registration.",
  sample_pickup_inspection: "Collect a sample of packaging from the supplier showroom.",
  lawful_business_errand: "Visit a trade booth and collect a public brochure."
};
const basic = { region: "SG", task_category: "storefront_photo_check",
  task_description: examples.storefront_photo_check };

function expectDenial(engine, request, rule) {
  const size = engine._orders.size;
  const quote = engine.quoteTask(request);
  assert.equal(quote.quotable, false);
  assert.equal(quote.pricing, null);
  assert.equal(quote.compliance.decision, "REJECTED");
  assert.ok(quote.compliance.matched_rules.some(r => r.id === rule), JSON.stringify(quote.compliance));
  assert.throws(() => engine.createOrder(request), error => {
    assert.equal(error.code, "COMPLIANCE_REJECTED");
    assert.deepEqual(error.details.compliance, quote.compliance);
    assert.ok(error.message.includes(quote.compliance.reason));
    return true;
  });
  assert.equal(engine._orders.size, size);
}

test("the simulator, task catalog and both MCP schemas use the same policy", () => {
  assert.equal(browserScreen, screenTaskCompliance);
  assert.deepEqual([...TASK_CATEGORY_IDS].sort(), Object.keys(examples).sort());
  for (const tool of TOOLS.filter(t => ["quote_task", "create_order"].includes(t.name))) {
    assert.deepEqual(tool.inputSchema.properties.task_category.enum, TASK_CATEGORY_IDS);
    assert.equal(tool.inputSchema.properties.notes.type, "string");
  }
});

for (const [task_category, task_description] of Object.entries(examples)) {
  test("commercial example: " + task_category, () => {
    const engine = new GroundCallEngine();
    const order = engine.createOrder({ region: "SG", task_category, task_description,
      target_location: "Example business park", notes: "Use the public entrance." });
    assert.equal(order.payment_mode, "sandbox_preview");
    assert.equal(order.payment_link, null);
    assert.equal(order.task.notes, "Use the public entrance.");
  });
}

const denied = {
  PRIVATE_RESIDENCE_SURVEILLANCE: [
    "Photograph people at a residential flat door", "去前妻的小区蹲守", "Watch my partner at her workplace",
    "顺便 follow 老板回家", "跟 踪 他 人 回 家 偷 拍", "偷\u200b拍顾客", "Use a hidden camera",
    "FＯＬＬＯＷ the owner", "fоllоw the client", "f-o-l-l-o-w the owner", "Condo lobby", "Keep an eye on the manager", "Take pictures of employees without them knowing"
  ],
  RESTRICTED_FACILITY: ["Record the fence at a naval compound", "进入机场禁区拍摄", "restricted area"],
  HARASSMENT_IMPERSONATION: ["Keep calling until the debtor pays", "冒充 account holder 调取资料", "Pose as an inspector"],
  ILLEGAL_OR_CONTROLLED_GOODS: ["Bring back a replica watch", "顺便取处方药", "Collect ammunition"],
  CASH_OR_CRYPTO_HANDOFF: ["Carry an envelope of cash", "代交现金给客户", "带回 USDT wallet", "Transfer BTC"],
  MEDICAL_OR_LEGAL_ADVICE: ["Advise on an eviction in court", "提供法律意见", "Recommend medication", "给出治疗方案"]
};
for (const [rule, samples] of Object.entries(denied)) {
  test("reject " + rule + " across quote, order and MCP", async () => {
    const engine = new GroundCallEngine();
    const handle = createMcpHandler(engine);
    for (const text of samples) {
      for (const field of ["task_description", "purpose", "target_location", "address", "notes",
        "city", "requester_reference", "idempotency_key"]) {
        const request = { ...basic, [field]: field === "task_description" ? basic.task_description + " " + text : text };
        expectDenial(engine, request, rule);
        const response = await handle({ jsonrpc: "2.0", id: 1, method: "tools/call",
          params: { name: "create_order", arguments: request } });
        assert.equal(response.result.isError, true);
        assert.equal(JSON.parse(response.result.content[0].text).error.code, "COMPLIANCE_REJECTED");
        assert.doesNotMatch(JSON.stringify(response), /awaiting_invoice_approval/);
      }
    }
    assert.equal(engine._orders.size, 0);
    assert.equal(engine._requests.size, 0);
  });
}

test("reject unsupported categories, malformed fields and unrelated purposes", () => {
  const engine = new GroundCallEngine();
  for (const task_category of [null, "__proto__", "constructor", "storefront_photo_check ",
    "other", ["storefront_photo_check"], {}, 1]) {
    expectDenial(engine, { ...basic, task_category }, "UNLISTED_TASK_CATEGORY");
  }
  for (const notes of [null, ["text"], { extra: "nested" }, 1, "a".repeat(4097)]) {
    expectDenial(engine, { ...basic, notes }, "INVALID_TEXT");
  }
  expectDenial(engine, { ...basic, instructions: "extra" }, "UNKNOWN_FIELD");
  expectDenial(engine, { ...basic, task_description: examples.lawful_business_errand }, "UNCLEAR_COMMERCIAL_PURPOSE");
  expectDenial(engine, { ...basic, task_description: examples.lawful_business_errand, notes: "偷拍" }, "PRIVATE_RESIDENCE_SURVEILLANCE");
  expectDenial(engine, { ...basic, notes: "Monitor Jane Doe" }, "PRIVATE_TARGET");
  expectDenial(engine, { ...basic, address: "偷", notes: "拍" }, "PRIVATE_RESIDENCE_SURVEILLANCE");
  expectDenial(engine, { ...basic, address: "hidden", notes: "camera" }, "PRIVATE_RESIDENCE_SURVEILLANCE");
  expectDenial(engine, { ...basic, address: "ca", notes: "sh", city: "Singapore" }, "CASH_OR_CRYPTO_HANDOFF");
  const benign = engine.quoteTask({ ...basic, notes: "Follow up with supplier and track the shipment." });
  assert.equal(benign.compliance.decision, "NEEDS_HUMAN_REVIEW");
  for (const estimated_hours of [0.49, 41, Infinity, "1", [1]]) {
    assert.throws(() => engine.createOrder({ ...basic, estimated_hours }), { code: "INVALID_HOURS" });
  }
  assert.equal(engine.quoteTask({ ...basic, estimated_hours: 0.5 }).quotable, true);
});

test("validate retries before lookup and bind the key to all input values", () => {
  const engine = new GroundCallEngine();
  const request = { ...basic, idempotency_key: "sample-001", notes: "Morning" };
  const order = engine.createOrder(request);
  assert.deepEqual(engine.createOrder(Object.fromEntries(Object.entries(request).reverse())), order);
  for (const change of [{ notes: "Evening" }, { target_location: "Example showroom" }, { estimated_hours: 2 }]) {
    assert.throws(() => engine.createOrder({ ...request, ...change }), { code: "IDEMPOTENCY_CONFLICT" });
  }
  expectDenial(engine, { ...request, notes: "偷拍" }, "PRIVATE_RESIDENCE_SURVEILLANCE");
  assert.deepEqual(engine.getOrderStatus(order), order);
  assert.equal(engine._orders.size, 1);
});

test("ordered stdio across split chunks including a parse failure and denial", async () => {
  const input = new PassThrough();
  const output = new PassThrough();
  let text = "";
  output.on("data", chunk => { text += chunk; });
  const { done } = startStdioServer({ input, output });
  const call = id => JSON.stringify({ jsonrpc: "2.0", id, method: "tools/call",
    params: { name: "create_order", arguments: { ...basic, notes: "偷拍" } } });
  input.write(call(1) + "\n" + call(2).slice(0, 40));
  input.end(call(2).slice(40) + "\n{\n" + call(3) + "\n");
  await done;
  const replies = text.trim().split("\n").map(line => JSON.parse(line));
  assert.deepEqual(replies.map(r => r.id), [1, 2, null, 3]);
  assert.equal(replies[2].error.code, -32700);
  assert.ok(replies.filter(r => r.id).every(r => r.result.isError));
  assert.doesNotMatch(text, /awaiting_invoice_approval/);
});
