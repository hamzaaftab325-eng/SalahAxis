import { describe, expect, it } from "vitest";
import { calculateQibla, KAABA } from "../../src/engines/qibla";

describe("Qibla initial bearing", () => {
  it("uses true north and cardinal directions on the Kaaba meridian", () => {
    expect(
      calculateQibla({ latitude: 0, longitude: KAABA.longitude }),
    ).toMatchObject({
      status: "calculated",
      direction: 0,
      northReference: "true",
    });
    expect(
      calculateQibla({ latitude: 50, longitude: KAABA.longitude }),
    ).toMatchObject({
      status: "calculated",
      direction: 180,
    });
  });

  it("rejects invalid or indeterminate locations without inventing a bearing", () => {
    expect(calculateQibla(KAABA)).toEqual({
      status: "unavailable",
      reason: "coincident",
    });
    expect(
      calculateQibla({
        latitude: -KAABA.latitude,
        longitude: KAABA.longitude - 180,
      }),
    ).toEqual({
      status: "unavailable",
      reason: "antipodal",
    });
    expect(calculateQibla({ latitude: 90, longitude: 0 })).toEqual({
      status: "unavailable",
      reason: "geographic-pole",
    });
    expect(() => calculateQibla({ latitude: NaN, longitude: 0 })).toThrow(
      RangeError,
    );
    expect(() => calculateQibla({ latitude: 0, longitude: 181 })).toThrow(
      RangeError,
    );
  });
});
