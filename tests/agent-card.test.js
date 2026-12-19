import { readLegacy } from "./legacy.js";
import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { readFileSync, existsSync } from "node:fs";
import { startCatalog } from "../src/local-a2a.js";
import { TASK_CATEGORY_IDS, REGIONS, TOOLS } from "../src/index.js";

const read = path => readLegacy("docs", path);

test("Historical snapshot: static metadata names only real MCP tools and existing routes", () => {
  const meta = JSON.parse(read(".well-known/agent.json"));
  assert.deepEqual(meta.tools, TOOLS.map(t => t.name));
  for (const entry of Object.values(REGIONS)) {
    assert.equal(meta.routes[entry.status][entry.code], new URL(entry.route, meta.url).href);
    const html = read(entry.route.split("#")[0].slice(1) + "index.html");
    if (entry.route.includes("#")) assert.ok(html.includes('id="global-expansion"'));
    assert.doesNotMatch(html, /verified commercial runners|day-1|fulfillment is live/i);
  }
  assert.ok(existsSync(new URL("../docs/.nojekyll", import.meta.url)));
  for (const id of ["terms", "privacy", "contact"]) assert.ok(read("about.html").includes('id="' + id + '"'));
});

test("loopback discovery points to an actual read-only SendMessage endpoint", async t => {
  const server = startCatalog(0);
  t.after(() => { server.close(); server.closeAllConnections(); });
  await once(server, "listening");
  assert.equal(server.address().address, "127.0.0.1");
  const root = "http://127.0.0.1:" + server.address().port;
  const res = await fetch(root + "/.well-known/agent-card.json");
  assert.equal(res.status, 200);
  const card = await res.json();
  const example = JSON.parse(readFileSync(new URL("../src/local-agent-card.json", import.meta.url), "utf8"));
  assert.equal(example.supportedInterfaces[0].url, "http://127.0.0.1:47831/a2a");
  example.supportedInterfaces[0].url = root + "/a2a";
  assert.deepEqual(card, example);
  const api = card.supportedInterfaces[0];
  const post = (body, extra = {}) => fetch(api.url, { method: "POST",
    headers: { "Content-Type": "application/json", "A2A-Version": api.protocolVersion, ...extra },
    body: typeof body === "string" ? body : JSON.stringify(body) });
  const call = { jsonrpc: "2.0", id: 7, method: "SendMessage", params: { message: {
    messageId: "ex-1", role: "ROLE_USER", parts: [{ text: "list_categories" }]
  } } };
  const data = await (await post(call)).json();
  assert.equal(data.result.message.role, "ROLE_AGENT");
  assert.deepEqual(data.result.message.parts[0].text.split("\n"), TASK_CATEGORY_IDS);
  assert.equal((await (await post({ ...call, method: "create_order" })).json()).error.code, -32601);
  assert.equal((await (await post("{")).json()).error.code, -32700);
  assert.equal((await post(call, { Origin: "https://example.invalid" })).status, 403);
  assert.equal((await post("a".repeat(8193))).status, 413);
  assert.equal((await post(call, { "Content-Type": "text/plain" })).status, 415);
  call.params.message.parts.push({ text: "follow the owner" });
  assert.equal((await (await post(call)).json()).error.code, -32602);
});
