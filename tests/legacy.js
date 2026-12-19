// Historical bytes only. The public retirement pages have their own tests.
import { readFileSync } from "node:fs";

export function readLegacy(...parts) {
  const name = parts.join("/");
  return readFileSync(new URL(`./fixtures/legacy/${name}.snapshot`, import.meta.url), "utf8");
}
