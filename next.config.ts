import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // make headers x-frame-options deny and set the content security policy
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
        ],
      },
    ];
  }

};

export default nextConfig;
