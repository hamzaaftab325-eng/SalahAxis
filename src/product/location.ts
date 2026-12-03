export type Location =
  | { kind: "city"; city: string; country: string }
  | {
      kind: "coordinates";
      latitude: number;
      longitude: number;
      city?: string;
      country?: string;
    };
