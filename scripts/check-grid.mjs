// Fails when a margin, padding or gap in the CSS is off the 8px grid
// (multiples of 4px allowed for tight UI). 1–2px values are hairlines and pass.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const SPACING =
  /^\s*((?:margin|padding|gap|row-gap|column-gap|scroll-padding|scroll-margin)(?:-(?:top|bottom|left|right|block|inline)(?:-start|-end)?)?)\s*:\s*([^;]+);/;
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith(".css")) files.push(p);
  }
};
walk("src");

const bad = [];
for (const file of files) {
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      const m = line.match(SPACING);
      if (!m) return;
      for (const [, v] of m[2].matchAll(/(?<![\w.])(\d+(?:\.\d+)?)px/g)) {
        const x = Number(v);
        if (x > 2 && x % 4 !== 0) bad.push(`${file}:${i + 1}  ${m[1]}: ${m[2].trim()}`);
      }
    });
}
if (bad.length) {
  console.error(`Off the 8px grid (${bad.length}):\n${bad.join("\n")}`);
  process.exit(1);
}
console.log(`Spacing grid: ${files.length} stylesheets on the 8px grid.`);
