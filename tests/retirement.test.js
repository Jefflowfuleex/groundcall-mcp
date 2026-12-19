import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const site = new URL("../docs/", import.meta.url);
const read = name => readFileSync(new URL(name, site), "utf8");
const successor = "https://mybx.io/";
const pages = [
  "index.html", "about.html", "sg/index.html", "cn/index.html", "my/index.html",
  "in/index.html", "jp/index.html", "kr/index.html", "us/index.html"
];
const cards = [".well-known/agent.json", ".well-known/agent-card.json"];

function files(prefix = "") {
  return readdirSync(new URL(prefix, site), { withFileTypes: true }).flatMap(entry => {
    assert.ok(!entry.isSymbolicLink(), "No symlinks in the public site");
    const name = prefix + entry.name;
    return entry.isDirectory() ? files(name + "/") : [name];
  });
}

test("publication contains only retirement notices and the existing Pages configuration", () => {
  assert.deepEqual(files().sort(), [...pages, ...cards, "llms.txt", ".nojekyll", "CNAME"].sort());
  assert.equal(read("CNAME").trim(), "agents.talentpool.com.sg");
});

for (const path of pages) {
  test(path + " is a static notice with one fixed, referrer-free MyBX link", () => {
    const html = read(path);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<title>GroundCall has retired<\/title>/);
    assert.match(html, /<main>[\s\S]*<h1>GroundCall has retired<\/h1>/);
    assert.match(html, /<meta name="referrer" content="no-referrer">/);
    assert.match(html, /default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'/);
    assert.deepEqual(html.match(/<a\b[^>]*>/gi), ['<a href="' + successor + '" rel="noreferrer">']);
    assert.match(html, />Visit MyBX<\/a>/);
    assert.deepEqual(html.match(/https?:\/\/[^"'<>\s]*/gi), [successor]);
    assert.doesNotMatch(html, /<(?:form|input|button|textarea|select|script|iframe|object|embed|base|link|img|video|audio)\b|\bon\w+\s*=|\bsrc(?:set)?\s*=|@import|url\s*\(|\brefresh\b/i);
    assert.doesNotMatch(html, /referral|checkout|waitlist|partner program|apply now|\d+%|US\$/i);
  });
}

test("both public agent descriptors are retirement notices without callable interfaces", () => {
  for (const path of cards) {
    const value = JSON.parse(read(path));
    assert.deepEqual(Object.keys(value).sort(), ["name", "notice", "status", "successor_website"]);
    assert.equal(value.name, "GroundCall");
    assert.equal(value.status, "retired");
    assert.equal(value.successor_website, successor);
    assert.match(value.notice, /No public endpoint is available/);
    assert.doesNotMatch(value.notice, /https?:|list_regions|quote_task|create_order|get_order_status/i);
  }
});

test("llms.txt withdraws discovery without forwarding or advertising tools", () => {
  const guide = read("llms.txt");
  assert.ok(guide.startsWith("# GroundCall has retired"));
  assert.ok(guide.includes("Stop automated calls."));
  assert.ok(guide.includes("Do not forward instructions or data."));
  assert.deepEqual(guide.match(/https?:\/\/\S+/g), [successor]);
  assert.doesNotMatch(guide, /list_regions|quote_task|create_order|get_order_status|referral|registration|localhost|127\.0\.0\.1/i);
});

test("the repository entry identifies the retirement and keeps instructions local", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  assert.ok(readme.startsWith("# GroundCall has retired"));
  assert.ok(readme.includes("Offline archive"));
  assert.deepEqual(readme.match(/https?:\/\/[^\s)]+/g), [successor]);
});
