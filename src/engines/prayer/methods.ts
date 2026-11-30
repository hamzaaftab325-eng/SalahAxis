/** Numeric parameters are facts from the published AlAdhan method registry.
 * The implementation is independent; registry coverage is not verified parity.
 */
export type Twilight = Readonly<{ angle: number } | { minutes: number }>;
export type Method = Readonly<{
  id: number;
  name: string;
  fajr: number;
  isha: Twilight;
  maghrib: Twilight;
  midnight: 0 | 1;
  seasonal?: true;
  experimental?: true;
}>;
const angle = (n: number): Twilight => ({ angle: n });
const minutes = (n: number): Twilight => ({ minutes: n });
const entry = (
  id: number,
  name: string,
  fajr: number,
  isha: Twilight,
  maghrib: Twilight = minutes(0),
  midnight: 0 | 1 = 0,
): Method => ({ id, name, fajr, isha, maghrib, midnight });
const presets: readonly Method[] = [
  entry(0, "Jafari", 16, angle(14), angle(4), 1),
  entry(1, "Karachi", 18, angle(18)),
  entry(2, "ISNA", 15, angle(15)),
  entry(3, "Muslim World League", 18, angle(17)),
  entry(4, "Umm al-Qura", 18.5, minutes(90)),
  entry(5, "Egyptian", 19.5, angle(17.5)),
  entry(7, "Tehran", 17.7, angle(14), angle(4.5), 1),
  entry(8, "Gulf", 19.5, minutes(90)),
  entry(9, "Kuwait", 18, angle(17.5)),
  entry(10, "Qatar", 18, minutes(90)),
  entry(11, "Singapore", 20, angle(18)),
  entry(12, "France", 12, angle(12)),
  { ...entry(13, "Diyanet", 18, angle(17)), experimental: true },
  entry(14, "Russia", 16, angle(15)),
  {
    ...entry(15, "Moonsighting Committee", 18, angle(18), minutes(3)),
    seasonal: true,
  },
  { ...entry(16, "Dubai", 18.2, angle(18.2)), experimental: true },
  entry(17, "JAKIM", 20, angle(18)),
  entry(18, "Tunisia", 18, angle(18)),
  entry(19, "Algeria", 18, angle(17)),
  entry(20, "KEMENAG", 20, angle(18)),
  entry(21, "Morocco", 19, angle(17)),
  entry(22, "Portugal", 18, minutes(77), minutes(3)),
  entry(23, "Jordan", 18, angle(18), minutes(5)),
];
export const METHOD_IDS = Object.freeze([...presets.map((p) => p.id), 99]);
export type CustomMethod = Readonly<{
  fajr: number;
  isha: Twilight;
  maghrib?: Twilight;
  midnight?: 0 | 1;
}>;
function validAngle(n: number) {
  return Number.isFinite(n) && n > 0 && n <= 30;
}
function validate(rule: Twilight) {
  if (!rule || typeof rule !== "object")
    throw new RangeError("Invalid twilight rule");
  if ("angle" in rule && !("minutes" in rule) && validAngle(rule.angle)) return;
  if (
    "minutes" in rule &&
    !("angle" in rule) &&
    Number.isFinite(rule.minutes) &&
    rule.minutes >= 0 &&
    rule.minutes <= 240
  )
    return;
  throw new RangeError("Invalid twilight rule");
}
export function resolveMethod(id: number, custom?: CustomMethod): Method {
  if (id === 99) {
    if (!custom || !validAngle(custom.fajr))
      throw new RangeError("Custom Fajr angle required");
    validate(custom.isha);
    const maghrib = custom.maghrib ?? minutes(0);
    validate(maghrib);
    if (
      custom.midnight !== undefined &&
      custom.midnight !== 0 &&
      custom.midnight !== 1
    )
      throw new RangeError("Invalid midnight mode");
    return entry(
      99,
      "Custom",
      custom.fajr,
      { ...custom.isha },
      { ...maghrib },
      custom.midnight ?? 0,
    );
  }
  if (custom !== undefined)
    throw new RangeError("Custom settings require method 99");
  const method = presets.find((p) => p.id === id);
  if (!method) throw new RangeError("Unknown method");
  return {
    ...method,
    isha: { ...method.isha },
    maghrib: { ...method.maghrib },
  };
}
