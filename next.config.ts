import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/api/health": ["./generated/geography/**/*", "./generated/calendar/**/*"],
    "/v1/timings/*": ["./generated/geography/**/*"],
    "/v1/timingsByCity/*": ["./generated/geography/**/*"],
    "/v1/calendar/*": ["./generated/geography/**/*"],
    "/v1/calendarByCity/*": ["./generated/geography/**/*"],
    "/v1/nextPrayer/*": ["./generated/geography/**/*"],
  },
};
export default config;
