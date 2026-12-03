import { readFileSync } from "node:fs";
import postcss from "postcss";
import { expect, test } from "vitest";

const stylesheets = [
  "src/design/product-shell.css",
  "src/design/primitives.css",
  "src/design/system.css",
  "src/design/completion.css",
  "src/design/site.css",
  "src/design/studio.css",
  "src/landing/landing.css",
  "src/prayer-times/prayer-times.css",
  "src/home/home.css",
  "src/app/status/status.css",
];

test("shared and product screen typography uses relative sizes", () => {
  const violations: string[] = [];
  for (const path of stylesheets) {
    const root = postcss.parse(readFileSync(path, "utf8"), { from: path });
    root.walkDecls(/^(font|font-size)$/, (decl) => {
      const media = decl.parent?.parent;
      if (
        media?.type === "atrule" &&
        media.name === "media" &&
        media.params === "print"
      )
        return;
      if (/\b\d+(?:\.\d+)?px\b/.test(decl.value))
        violations.push(path + ": " + decl.toString());
    });
  }
  expect(violations).toEqual([]);
});
