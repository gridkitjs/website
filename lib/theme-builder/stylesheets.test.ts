import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { describe, test } from "node:test";
import {
  FLAVOURS,
  STYLESHEETS,
  stylesheetImports,
  type Flavour,
  type StylesheetScope,
} from "./stylesheets.ts";

const NODE_MODULES = new URL("../../node_modules/", import.meta.url);

/** A package's `exports`, subpath to file, such as `./styles.css`. */
async function exportsOf(pkg: string): Promise<Record<string, unknown>> {
  const json = JSON.parse(
    await readFile(new URL(`${pkg}/package.json`, NODE_MODULES), "utf8"),
  );
  return json.exports;
}

const flavours = Object.keys(FLAVOURS) as Flavour[];
const scopes = Object.keys(STYLESHEETS) as StylesheetScope[];

describe("stylesheetImports", () => {
  for (const flavour of flavours) {
    const { pkg } = FLAVOURS[flavour];

    test(`imports only what ${pkg} exports`, async () => {
      const exported = Object.keys(await exportsOf(pkg));
      for (const scope of scopes) {
        const sheet = stylesheetImports(flavour, scope).at(-1) ?? "";
        assert.ok(sheet.startsWith(`${pkg}/`), `${scope}: ${sheet}`);
        assert.ok(
          exported.includes(`./${sheet.slice(pkg.length + 1)}`),
          `${pkg} doesn't export ${sheet}`,
        );
      }
    });

    test(`finds the forms stylesheet in ${pkg}'s grid stylesheet`, async () => {
      const file = (await exportsOf(pkg))[`./${STYLESHEETS.grid}`];
      assert.equal(typeof file, "string");
      const css = await readFile(
        new URL(`${pkg}/${file}`, NODE_MODULES),
        "utf8",
      );
      assert.match(css, new RegExp(`@import "\\./${STYLESHEETS.forms}";`));
    });
  }

  test("puts Tailwind before the Tailwind theme, and nothing before plain CSS", () => {
    assert.deepEqual(stylesheetImports("tailwind", "forms"), [
      "tailwindcss",
      "@gridkitjs/theme-tailwind/forms.css",
    ]);
    assert.deepEqual(stylesheetImports("css", "grid"), [
      "@gridkitjs/theme-css/styles.css",
    ]);
  });
});
