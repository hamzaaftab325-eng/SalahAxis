import { expect, test } from "@playwright/test";

for (const route of ["/", "/prayer-times"]) {
  test(`frontend performance evidence: ${route}`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      const metrics = { lcp: null as number | null, layoutShiftTotal: 0 };
      Object.defineProperty(window, "__saPerformance", { value: metrics });
      if (
        PerformanceObserver.supportedEntryTypes.includes(
          "largest-contentful-paint",
        )
      ) {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          metrics.lcp = entries.at(-1)?.startTime ?? metrics.lcp;
        }).observe({ type: "largest-contentful-paint", buffered: true });
      }
      if (PerformanceObserver.supportedEntryTypes.includes("layout-shift")) {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const shift = entry as PerformanceEntry & {
              value: number;
              hadRecentInput: boolean;
            };
            if (!shift.hadRecentInput) metrics.layoutShiftTotal += shift.value;
          }
        }).observe({ type: "layout-shift", buffered: true });
      }
    });
    await page.goto(route);
    const schedule = page.locator(
      route === "/" ? ".lp-prayer-tile strong" : ".pt-prayer-row time",
    );
    await expect(schedule.first()).toHaveText(/\d{2}:\d{2}/);
    await page.evaluate(() => document.fonts.ready);
    const evidence = await page.evaluate(() => {
      const resources = performance.getEntriesByType(
        "resource",
      ) as PerformanceResourceTiming[];
      const navigation = performance.getEntriesByType(
        "navigation",
      )[0] as PerformanceNavigationTiming;
      const scripts = resources.filter(
        (entry) =>
          entry.initiatorType === "script" || /\.js(?:\?|$)/.test(entry.name),
      );
      const metrics = (
        window as unknown as {
          __saPerformance: { lcp: number | null; layoutShiftTotal: number };
        }
      ).__saPerformance;
      return {
        ...metrics,
        viewport: { width: innerWidth, height: innerHeight },
        responseStart: navigation.responseStart,
        domContentLoaded: navigation.domContentLoadedEventEnd,
        resourceCount: resources.length,
        scriptCount: scripts.length,
        scriptDecodedBytes: scripts.reduce(
          (sum, entry) => sum + entry.decodedBodySize,
          0,
        ),
        imageDecodedBytes: resources
          .filter((entry) => entry.initiatorType === "img")
          .reduce((sum, entry) => sum + entry.decodedBodySize, 0),
      };
    });
    console.log(
      "FRONTEND_PERFORMANCE " +
        JSON.stringify({ route, project: info.project.name, ...evidence }),
    );
    await info.attach("frontend-performance", {
      body: JSON.stringify(evidence, null, 2),
      contentType: "application/json",
    });
    expect(evidence.scriptCount).toBeGreaterThan(0);
  });
}
