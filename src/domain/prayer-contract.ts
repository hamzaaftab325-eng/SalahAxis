// Documentation-derived baseline. Exact runtime behavior is not yet verified.
export const timingFields = [
  "Fajr",
  "Sunrise",
  "Dhuhr",
  "Asr",
  "Sunset",
  "Maghrib",
  "Isha",
  "Imsak",
  "Midnight",
  "Firstthird",
  "Lastthird",
] as const;
export const tuneOrder = [
  "Imsak",
  "Fajr",
  "Sunrise",
  "Dhuhr",
  "Asr",
  "Maghrib",
  "Sunset",
  "Isha",
  "Midnight",
] as const;
export type TimingField = (typeof timingFields)[number];
export type TuneField = (typeof tuneOrder)[number];
export type AsrSchool = 0 | 1;
export type MidnightMode = 0 | 1;
export type LatitudeAdjustmentMethod = 1 | 2 | 3;
export type TimingResult =
  | { status: "calculated"; instant: string }
  | { status: "unavailable"; reason: string };
