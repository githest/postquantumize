import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      // The widget is meant to be framed by any site.
      { source: "/embed/:path*", headers: [{ key: "Content-Security-Policy", value: "frame-ancestors *" }] },
    ];
  },
};

export default nextConfig;
