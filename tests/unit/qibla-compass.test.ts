import { describe, expect, it } from "vitest";
import { compassPoint, dialPoint, turnFromTrueHeading } from "../../src/engines/qibla/compass";
import { qiblaSvg } from "../../src/server/qibla-svg";

describe("Qibla compass presentation", () => {
  it("keeps north up and east right", () => {
    expect(dialPoint(0, 10)).toEqual({ x: 160, y: 122 });
    expect(dialPoint(90, 10)).toEqual({ x: 170, y: 132 });
    expect(compassPoint(255.9122004612)).toBe("WSW");
  });
  it("computes shortest signed turns across north", () => {
    expect(turnFromTrueHeading(5, 355)).toBe(10);
    expect(turnFromTrueHeading(355, 5)).toBe(-10);
    expect(turnFromTrueHeading(255.9122004612, 270)).toBeCloseTo(-14.0877995388);
    expect(() => turnFromTrueHeading(10, 360)).toThrow();
  });
  it("labels the static SVG without pretending to track the device", () => {
    const svg = qiblaSvg(255.9122004612, 512);
    expect(svg).toContain('width="512"');
    expect(svg).toContain("255.91° · WSW");
    expect(svg).toContain("not a live device compass");
    expect(svg).toContain('rotate(255.912200 160 132)');
  });
});
