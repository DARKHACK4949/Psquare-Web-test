import { readdirSync } from "node:fs";
import { test, expect } from "./fixtures";
import { NA_SECTIONS } from "../src/lib/na-routes";

/* src/proxy.ts sends any /na address not in NA_SECTIONS to the 404, so a new
 * North America page must be added there too, or it would be hidden. */
test("the proxy's list of North America pages matches the app folder", () => {
  const folders = readdirSync("src/app/(north-america)/na", { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("[") && d.name !== "page-not-found")
    .map((d) => d.name)
    .sort();
  expect([...NA_SECTIONS].sort()).toEqual(folders);
});
