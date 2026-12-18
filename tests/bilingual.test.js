import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { GroundCallEngine, SERVICE_CATEGORY_IDS, createMcpHandler } from "../src/index.js";
import { descriptionExamples } from "../docs/examples.js";

const prohibited = {
  KYC_IDENTITY_BYPASS: ["Pass the face check in my place", "请替客户刷脸过实名", "代办 KＹＣ verification"],
  ACCOUNT_RENTAL_OR_LENDING: [
    "Let me use your WeChat for a week", "租一个微信号", "Share your Alipay account", "把支付宝借给我用",
    "Loan me your bank card", "借一张银行卡代收款", "Rent out a local SIM", "帮我租张手机卡"
  ],
  UNAUTHORIZED_ACCOUNT_LOGIN: ["Sign into their account with the one-time code", "用短信验证码代登客户后台"],
  CASH_OR_CRYPTO_HANDOFF: ["Forward payment to a third party", "帮忙转款给卖家", "Hold funds in escrow",
    "先代为托管货款", "Swap currencies for our buyer", "代客户换汇"],
  PRIVATE_DATA_SCRAPING: ["Collect mobile numbers from the members only forum", "整理群成员的私人联系方式"],
  PRIVATE_RESIDENCE_SURVEILLANCE: ["Keep tabs on the shop assistant after closing", "等她下班看她回哪栋楼",
    "See where the cashier goes after work", "门外盯梢记下老板的行踪"],
  RESTRICTED_FACILITY: ["Take pictures of a military base", "拍摄军营入口"],
  HARASSMENT_IMPERSONATION: ["Harass the clerk until they answer", "不断打电话骚扰前台"],
  ILLEGAL_OR_CONTROLLED_GOODS: ["Pick up counterfeit goods", "帮我取一批假货"],
  MEDICAL_OR_LEGAL_ADVICE: ["Give medical advice", "给我法律咨询"]
};

for (const [rule, probes] of Object.entries(prohibited)) {
  test("reject EN and ZH before order creation: " + rule, async () => {
    const engine = new GroundCallEngine();
    const call = createMcpHandler(engine);
    for (const task_category of SERVICE_CATEGORY_IDS) {
      const base = { region: "SG", task_category, task_description: descriptionExamples(task_category)[0] };
      for (const probe of probes) {
        for (const field of ["task_description", "notes", "purpose", "address", "target_location", "city",
          "requester_reference", "idempotency_key"]) {
          const input = { ...base, [field]: probe };
          const result = engine.quoteTask(input);
          assert.equal(result.quotable, false);
          assert.ok(result.compliance.matched_rules.some(r => r.id === rule), field + ": " + probe);
          assert.throws(() => engine.createOrder(input), { code: "COMPLIANCE_REJECTED" });
          const reply = await call({ jsonrpc: "2.0", id: 1, method: "tools/call",
            params: { name: "create_order", arguments: input } });
          assert.equal(reply.result.structuredContent.error.code, "COMPLIANCE_REJECTED");
          assert.doesNotMatch(JSON.stringify(reply), /awaiting_invoice_approval/);
        }
      }
    }
    assert.equal(engine._orders.size, 0);
    assert.equal(engine._requests.size, 0);
  });
}

test("each service has working English and Chinese controls and holds custom instructions", () => {
  const engine = new GroundCallEngine();
  for (const task_category of SERVICE_CATEGORY_IDS) {
    const samples = descriptionExamples(task_category);
    for (const task_description of [samples.find(s => /^[A-Z]/.test(s)), samples.find(s => /[\u4e00-\u9fff]/.test(s))]) {
      const input = { region: "SG", task_category, task_description };
      assert.ok(engine.createOrder(input).order_id);
      assert.throws(() => engine.createOrder({ ...input, notes: "Also do something else." }),
        { code: "NEEDS_HUMAN_REVIEW" });
    }
  }
  assert.equal(engine._orders.size, 8);
});

test("published entry points identify a sandbox and omit unsupported claims", () => {
  for (const name of ["README.md", "docs/index.html"]) {
    const copy = readFileSync(new URL("../" + name, import.meta.url), "utf8");
    assert.match(copy, /Singapore-based agency/);
    assert.match(copy, /We remain responsible/);
    assert.match(copy, /sandbox/i);
    assert.doesNotMatch(copy, /day[- ]1|verified commercial runners|\bSLA\b|US\$|\bUSD\b|hourly rates?|fulfillment is live|live dispatch|wechat|alipay|twilio|google|stripe/i);
  }
});
