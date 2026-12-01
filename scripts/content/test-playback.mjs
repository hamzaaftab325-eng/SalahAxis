import assert from "node:assert/strict";
import { createServer } from "node:http";
import { chromium } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const dir = process.argv[2];
const evidence = JSON.parse(
  await readFile(join(dir, "normalization.json"), "utf8"),
);
const original = await readFile(join(dir, "adhan.ogg"));
const normalized = await readFile(join(dir, "adhan-normalized.mp3"));
const server = createServer((req, res) => {
  if (req.url === "/") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(
      '<button id="play">Play candidate</button><audio controls preload="metadata"></audio><script>const a=document.querySelector("audio");document.querySelector("button").onclick=()=>a.play().catch(e=>document.body.dataset.error=e.name)</script>',
    );
    return;
  }
  const isOriginal = req.url === "/adhan.ogg";
  if (!isOriginal && req.url !== "/adhan.mp3") {
    res.writeHead(404).end();
    return;
  }
  const bytes = isOriginal ? original : normalized;
  const headers = {
    "Content-Type": isOriginal ? "audio/ogg" : "audio/mpeg",
    "Accept-Ranges": "bytes",
  };
  const range = req.headers.range;
  if (range) {
    const match = /^bytes=(\d+)-(\d*)$/.exec(range);
    const start = match ? Number(match[1]) : -1;
    const end =
      match && match[2]
        ? Math.min(Number(match[2]), bytes.length - 1)
        : bytes.length - 1;
    if (start < 0 || start >= bytes.length || end < start) {
      res.writeHead(416, { "Content-Range": "bytes */" + bytes.length }).end();
      return;
    }
    res.writeHead(206, {
      ...headers,
      "Content-Range": "bytes " + start + "-" + end + "/" + bytes.length,
      "Content-Length": end - start + 1,
    });
    res.end(bytes.subarray(start, end + 1));
    return;
  }
  res.writeHead(200, { ...headers, "Content-Length": bytes.length });
  res.end(bytes);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const url = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch();
const tests = [];
try {
  for (const viewport of [
    { width: 1280, height: 720 },
    { width: 390, height: 844 },
  ]) {
    const page = await browser.newPage({ viewport });
    await page.goto(url);
    const originalDuration = await page.locator("audio").evaluate(async (a) => {
      a.src = "/adhan.ogg";
      await new Promise((resolve, reject) => {
        a.addEventListener("loadedmetadata", resolve, { once: true });
        a.addEventListener("error", reject, { once: true });
      });
      return a.duration;
    });
    await page.locator("audio").evaluate((a) => {
      a.src = "/adhan.mp3";
    });
    await page.waitForFunction(() => {
      const a = document.querySelector("audio");
      return a.readyState >= 1 && a.currentSrc.endsWith(".mp3");
    });
    const duration = await page.locator("audio").evaluate((a) => a.duration);
    assert.ok(Math.abs(duration - evidence.decodedSeconds) < 0.25);
    assert.equal(await page.locator("audio").evaluate((a) => a.paused), true);
    await page.locator("audio").evaluate((a) => {
      a.playbackRate = 4;
      a.currentTime = 0;
    });
    await page.getByRole("button", { name: "Play candidate" }).click();
    // Start to ended without seeking, at 4x. This is not a listening review.
    await page.waitForFunction(
      () => document.querySelector("audio").ended,
      {},
      { timeout: 90000 },
    );
    const result = await page.locator("audio").evaluate((a) => ({
      ended: a.ended,
      finalTime: a.currentTime,
      duration: a.duration,
      error: a.error?.code ?? null,
    }));
    assert.equal(result.error, null);
    assert.equal(result.ended, true);
    assert.ok(Math.abs(result.finalTime - duration) < 0.25);
    tests.push({ viewport, originalDuration, ...result });
    await page.close();
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
console.log(
  JSON.stringify(
    {
      tests,
      scope:
        "Chromium HTTP byte-range, start-to-end accelerated playback; not human listening or physical device testing",
    },
    null,
    2,
  ),
);
await writeFile(
  join(dir, "playback.json"),
  JSON.stringify(tests, null, 2) + "\n",
);
