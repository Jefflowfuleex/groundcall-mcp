import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { TASK_CATEGORY_IDS } from "./catalog.js";

const card = JSON.parse(readFileSync(new URL("../docs/.well-known/agent-card.json", import.meta.url), "utf8"));
const limit = 8192;

function dispatch(call) {
  const validId = Number.isSafeInteger(call?.id) || typeof call?.id === "string";
  const id = validId ? call.id : null;
  const fail = (code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });
  if (!validId || call.jsonrpc !== "2.0" || typeof call.method !== "string") {
    return fail(-32600, "Invalid request");
  }
  if (call.method !== "SendMessage") return fail(-32601, "Method not found");
  const message = call.params?.message;
  const parts = message?.parts;
  if (message?.role !== "ROLE_USER" || typeof message.messageId !== "string" ||
      !message.messageId.trim() || !Array.isArray(parts) || parts.length !== 1 ||
      parts[0]?.text !== "list_categories" || Object.keys(parts[0]).length !== 1) {
    return fail(-32602, "Only a single list_categories text part is supported");
  }
  return { jsonrpc: "2.0", id, result: { message: {
    messageId: randomUUID(), contextId: randomUUID(), role: "ROLE_AGENT",
    parts: [{ text: TASK_CATEGORY_IDS.join("\n") }]
  } } };
}

// Deliberately separate from the order engine. Never forward, log or store the request.
export function startCatalog(port = 47831) {
  const server = createServer({ requestTimeout: 5000, headersTimeout: 5000 }, async (req, res) => {
    const host = "127.0.0.1:" + server.address().port;
    const reply = (status, data) => {
      res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff" });
      res.end(JSON.stringify(data));
    };
    if (req.headers.host !== host || req.headers.origin) return reply(403, { error: "Local clients only" });
    if (req.method === "GET" && req.url === "/.well-known/agent-card.json") {
      const descriptor = structuredClone(card);
      descriptor.supportedInterfaces[0].url = "http://" + host + "/a2a";
      return reply(200, descriptor);
    }
    if (req.url !== "/a2a" || req.method !== "POST") return reply(404, { error: "Not found" });
    if (req.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return reply(415, { error: "Expected application/json" });
    }
    if (req.headers["a2a-version"] !== "1.0") {
      return reply(400, { error: "Send A2A-Version: 1.0" });
    }
    if (Number(req.headers["content-length"]) > limit) return reply(413, { error: "Body too large" });
    const chunks = [];
    let size = 0;
    try {
      for await (const chunk of req) {
        size += chunk.length;
        if (size > limit) return reply(413, { error: "Body too large" });
        chunks.push(chunk);
      }
      return reply(200, dispatch(JSON.parse(Buffer.concat(chunks).toString("utf8"))));
    } catch {
      if (!res.headersSent) reply(200, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    }
  });
  return server.listen(port, "127.0.0.1");
}
