import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";
import { withSerwist } from "@serwist/turbopack";

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

const private172Origins = Array.from(
  { length: 16 },
  (_, index) => `172.${16 + index}.*.*`
);

const nextConfig: NextConfig = {
  outputFileTracingRoot: projectRoot,
  allowedDevOrigins: [
    "127.0.0.1",
    "*.local",
    "192.168.*.*",
    "10.*.*.*",
    ...private172Origins,
  ],
  async headers() {
    return [
      {
        source: "/serwist/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
        ],
      },
    ];
  },
};

export default withSerwist(nextConfig);
