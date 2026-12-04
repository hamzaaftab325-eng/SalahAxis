import { expect, test } from "@playwright/test";

// Workflow 180 baseline: 532636 and 579256 decoded script bytes.
// Headroom covers build variability and intentional small improvements.
// These are local browser lab guardrails, not field Core Web Vitals.
const budgets = {
  "/": { scriptBytes: 650 * 1024, scripts: 10 },
  "/prayer-times": { scriptBytes: 700 * 1024, scripts: 11 },
} as const;

for (const route of ["/", "/prayer-times"] as const) {
  test(`frontend performance evidence: ${route}`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      const metrics = {
        lcp: null as number | null,
        layoutShiftTotal: 0,
        layoutShifts: [] as {
          value: number;
          at: number;
          sources: {
            element: string;
            previous: DOMRectReadOnly;
            current: DOMRectReadOnly;
          }[];
        }[],
      };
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
              sources?: {
                node: Node | null;
                previousRect: DOMRectReadOnly;
                currentRect: DOMRectReadOnly;
              }[];
            };
            if (shift.hadRecentInput) continue;
            metrics.layoutShiftTotal += shift.value;
            metrics.layoutShifts.push({
              value: shift.value,
              at: shift.startTime,
              sources: (shift.sources ?? []).map((source) => {
                const node = source.node;
                return {
                  element:
                    node instanceof Element
                      ? node.tagName +
                        "." +
                        Array.from(node.classList).join(".")
                      : (node?.nodeName ?? "unknown"),
                  previous: source.previousRect,
                  current: source.currentRect,
                };
              }),
            });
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
    await page.waitForFunction(() => {
      const metrics = (
        window as unknown as { __saPerformance: { lcp: number | null } }
      ).__saPerformance;
      return metrics.lcp !== null;
    });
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
    const budget = budgets[route];
    expect(evidence.scriptCount).toBeGreaterThan(0);
    expect(evidence.scriptCount).toBeLessThanOrEqual(budget.scripts);
    expect(evidence.scriptDecodedBytes).toBeGreaterThan(0);
    expect(evidence.scriptDecodedBytes).toBeLessThanOrEqual(budget.scriptBytes);
    expect(evidence.lcp).not.toBeNull();
    expect(evidence.lcp ?? Infinity).toBeLessThanOrEqual(2500);
    expect(evidence.layoutShiftTotal).toBeLessThanOrEqual(0.1);
  });
}
