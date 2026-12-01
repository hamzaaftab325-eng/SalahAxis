import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { chromium } from "@playwright/test";

const require = createRequire(import.meta.url);
const { validateNamesSnapshot, NamesEngine } = require(
  join(resolve(process.argv[2]), "engines/names/index.js"),
);
const evidence = JSON.parse(
  await readFile("docs/phase-06-content-evidence.json", "utf8"),
);
const pin = evidence.names.preferredCandidate;
const bytes = await readFile("/tmp/numroq-names.json");
assert.equal(bytes.length, pin.bytes);
const records = await validateNamesSnapshot(bytes, pin.candidateSha256);
assert.equal(records.length, 99);
assert.equal(new NamesEngine().all().status, "unavailable");
const browser = await chromium.launch();
const checks = [];
try {
  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 390, height: 844 },
  ]) {
    const page = await browser.newPage({ viewport });
    await page.setContent(
      '<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:16px;font-family:system-ui,sans-serif}article{padding:8px;border-bottom:1px solid #aaa;overflow-wrap:anywhere}p{margin:4px 0}p[lang=ar]{font-size:24px}</style><main></main>',
    );
    await page.evaluate((rows) => {
      const main = document.querySelector("main");
      for (const row of rows) {
        const article = document.createElement("article");
        const arabic = document.createElement("p");
        arabic.lang = "ar";
        arabic.dir = "rtl";
        arabic.textContent = row.arabic;
        const transliteration = document.createElement("p");
        transliteration.dir = "ltr";
        transliteration.textContent = row.transliteration;
        const meaning = document.createElement("p");
        meaning.lang = "en";
        meaning.dir = "ltr";
        meaning.textContent = row.meaningEn;
        article.append(arabic, transliteration, meaning);
        main.append(article);
      }
    }, records);
    const result = await page.evaluate(() => ({
      rows: document.querySelectorAll("article").length,
      rtl: [...document.querySelectorAll("p[lang=ar]")].every(
        (node) =>
          getComputedStyle(node).direction === "rtl" &&
          node.getBoundingClientRect().width > 0 &&
          !!node.textContent,
      ),
      fits: document.documentElement.scrollWidth <= window.innerWidth,
    }));
    assert.deepEqual(result, { rows: 99, rtl: true, fits: true });
    assert.deepEqual(
      await page.locator("p[lang=ar]").allTextContents(),
      records.map((row) => row.arabic),
    );
    checks.push({ viewport, ...result });
    await page.close();
  }
} finally {
  await browser.close();
}
const report = {
  candidateSha256: pin.candidateSha256,
  runtimeSchemaRecords: records.length,
  runtimeUnavailableUntilApproval: true,
  rendering: checks,
  scope:
    "research-only Chromium DOM and layout checks; not qualified religious or typography review",
};
console.log(JSON.stringify(report, null, 2));
await writeFile(process.argv[3], JSON.stringify(report, null, 2) + "\n");
