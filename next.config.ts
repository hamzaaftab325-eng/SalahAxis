import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/api/health": ["./generated/geography/**/*", "./generated/calendar/**/*"],
    "/v1/timings/*": ["./generated/geography/**/*"],
    "/v1/timingsByCity/*": ["./generated/geography/**/*"],
  },
};
export default config;
