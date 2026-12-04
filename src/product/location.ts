export type Location =
  | { kind: "city"; city: string; country: string; cityId?: number }
  | {
      kind: "coordinates";
      latitude: number;
      longitude: number;
      city?: string;
      country?: string;
      cityId?: number;
    };

export const defaultLocation: Location = {
  kind: "city",
  city: "Islamabad",
  country: "PK",
};
export const defaultPrayerConventions = { method: "3", school: "0" } as const;
