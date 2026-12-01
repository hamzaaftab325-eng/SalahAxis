import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/api/health": ["./generated/geography/**/*", "./generated/calendar/**/*"],
    "/v1/**": ["./generated/geography/**/*", "./generated/calendar/**/*"],
  },
};
export default config;
