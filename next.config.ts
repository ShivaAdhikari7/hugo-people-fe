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
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'self' https://hugoassist.no https://www.hugoassist.no https://*.hugoassist.no https://sakardroogie.wixsite.com https://www.startupfollo.no https://www.startupromerike.no",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
