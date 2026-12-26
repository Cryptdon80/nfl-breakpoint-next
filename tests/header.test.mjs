import assert from "node:assert";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../bold-nav.css", import.meta.url), "utf8");
let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

const header = html.match(/<header class="bold-bar">([\s\S]*?)<\/header>/)[1];
const headerOrder = ["logo", "bold-spacer", "bold-menu-cell", "bold-demo-cell", "bold-cta"];
let pos = -1;
for (const cls of headerOrder) {
  const next = header.indexOf(cls);
  ok(next > pos, `header order ${cls}`);
  pos = next;
}
ok(header.includes("+</span>Menu"), "plus Menu cell");
ok(header.includes("<i aria-hidden=\"true\"></i>Example demo"), "Example demo status dot");
ok(header.includes("Open scout room") && header.includes("Scout room") && header.includes("bold-arrow"), "Open scout room arrow CTA");

const segbar = html.match(/<div class="bold-segbar">([\s\S]*?)<\/div>\s*<p class="bold-navlabel">/)[1];
const segOrder = ["seg-brand", "seg-spacer", "seg-close", "seg-demo", "seg-cta"];
pos = -1;
for (const cls of segOrder) {
  const next = segbar.indexOf(cls);
  ok(next > pos, `overlay segbar order ${cls}`);
  pos = next;
}
ok(segbar.includes("Close") && segbar.includes("Example demo") && segbar.includes("Open scout room"), "overlay cells present");
ok(css.includes("grid-template-columns:minmax(190px,auto) 1fr auto auto auto"), "desktop five cell segbar");
ok(css.includes("grid-template-columns:minmax(0,1fr) auto auto"), "mobile logo menu scout fit");

for (const bad of ["Power Check", "Blind-Spot", "Copy scout card", "premium3d", "data-theme", "theme-switch", "dark mode", "elite-"]) {
  ok(!html.toLowerCase().includes(bad.toLowerCase()), `no ${bad}`);
}
console.log(`NFL header tests pass: ${n} assertions`);
