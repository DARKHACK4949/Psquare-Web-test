// Fails when a margin, padding or gap is off the 8px grid (multiples of 4px
// allowed for tight UI; 1–2px hairlines pass), or when a font size, line
// height or letter spacing is not a theme.css token (mark real exceptions
// with a "type-exempt" comment saying why).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const SPACING =
  /^\s*((?:margin|padding|gap|row-gap|column-gap|scroll-padding|scroll-margin)(?:-(?:top|bottom|left|right|block|inline)(?:-start|-end)?)?)\s*:\s*([^;]+);/;
// Type: sizes, line heights and letter spacing come from the theme.css tokens.
const TYPE = /^\s*(font-size|line-height|letter-spacing)\s*:\s*([^;]+);/;
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith(".css") && !p.endsWith("theme.css")) files.push(p);
  }
};
walk("src");

const bad = [];
for (const file of files) {
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      const t = line.match(TYPE);
      if (t && !t[2].trim().startsWith("var(--") && !line.includes("type-exempt"))
        bad.push(`${file}:${i + 1}  ${t[1]}: ${t[2].trim()} (use a type token)`);
      const m = line.match(SPACING);
      if (!m) return;
      for (const [, v] of m[2].matchAll(/(?<![\w.])(\d+(?:\.\d+)?)px/g)) {
        const x = Number(v);
        if (x > 2 && x % 4 !== 0) bad.push(`${file}:${i + 1}  ${m[1]}: ${m[2].trim()}`);
      }
    });
}
if (bad.length) {
  console.error(`Off the spacing grid or type scale (${bad.length}):\n${bad.join("\n")}`);
  process.exit(1);
}
console.log(`${files.length} stylesheets on the 8px grid and the type scale.`);
