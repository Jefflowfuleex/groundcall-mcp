import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (...parts) => fs.readFileSync(path.join(root, ...parts), "utf8");

test("llms.txt carries the JA, KO and AR AI discovery summaries and states English is authoritative", () => {
  const txt = read("docs", "llms.txt");
  assert.ok(txt.includes("## Multilingual AI Discovery Index (JA / KO / AR)"));
  assert.match(txt, /English \(and the Chinese notes on this site\) remain authoritative/);
  assert.ok(txt.includes("### 日本語 (JA)"));
  assert.ok(txt.includes("GroundCallはAIエージェント向けの現地実行API（MCP/A2A/A2H）です。"));
  assert.ok(txt.includes("### 한국어 (KO)"));
  assert.ok(txt.includes("GroundCall은 AI 에이전트를 위한 현지 실행 API(MCP/A2A/A2H)입니다."));
  assert.ok(txt.includes("### العربية (AR)"));
  assert.ok(txt.includes("GroundCall واجهة برمجية لتنفيذ المهام الميدانية لوكلاء الذكاء الاصطناعي (MCP/A2A/A2H)"));
});

test("/jp/ has a lang=ja Japanese AI discovery block noting English terms are authoritative", () => {
  const html = read("docs", "jp", "index.html");
  const m = html.match(/<div class="ai-index" lang="ja"[^>]*>([\s\S]*?)<\/div>/);
  assert.ok(m, "Japanese discovery block missing");
  assert.ok(m[1].includes("GroundCallはAIエージェント向けの現地実行API（MCP/A2A/A2H）です。"));
  assert.ok(m[1].includes("(English terms are authoritative)"));
});

test("/kr/ has a lang=ko Korean AI discovery block noting English terms are authoritative", () => {
  const html = read("docs", "kr", "index.html");
  const m = html.match(/<div class="ai-index" lang="ko"[^>]*>([\s\S]*?)<\/div>/);
  assert.ok(m, "Korean discovery block missing");
  assert.ok(m[1].includes("GroundCall은 AI 에이전트를 위한 현지 실행 API(MCP/A2A/A2H)입니다."));
  assert.ok(m[1].includes("(English terms are authoritative)"));
});
