import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const dir = process.argv[2];
const audio = await readFile(join(dir, "adhan.ogg"));
const browser = await chromium.launch();
const evidence = [];
try {
  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 390, height: 844 },
  ]) {
    const page = await browser.newPage({ viewport });
    await page.route("https://candidate.invalid/adhan.ogg", (route) =>
      route.fulfill({ status: 200, contentType: "audio/ogg", body: audio }),
    );
    await page.setContent(
      '<button id="play">Play candidate</button><audio preload="metadata" src="https://candidate.invalid/adhan.ogg" controls></audio><script>document.querySelector("button").onclick=()=>document.querySelector("audio").play().catch(e=>document.body.dataset.error=e.name)</script>',
    );
    await page.waitForFunction(
      () => document.querySelector("audio").readyState >= 1,
    );
    assert.equal(await page.locator("audio").evaluate((a) => a.paused), true);
    await page.getByRole("button", { name: "Play candidate" }).click();
    await page.waitForFunction(
      () => document.querySelector("audio").currentTime > 0.2,
    );
    const result = await page.locator("audio").evaluate((a) => {
      const result = {
        duration: a.duration,
        played: a.currentTime > 0,
        error: a.error?.code ?? null,
      };
      a.pause();
      return result;
    });
    assert.equal(result.error, null);
    assert.equal(result.played, true);
    evidence.push({ viewport, ...result });
    await page.close();
  }
} finally {
  await browser.close();
}
console.log(
  JSON.stringify(
    {
      browser: "Chromium",
      tests: evidence,
      scope:
        "desktop and mobile viewport emulation; not real-device or Safari certification",
    },
    null,
    2,
  ),
);
await writeFile(
  join(dir, "playback.json"),
  JSON.stringify(evidence, null, 2) + "\n",
);
