import type { NextConfig } from "next";
import { EMBED_PROVIDERS } from "./src/lib/stream-sources";

const frameSrc = [
  "'self'",
  ...EMBED_PROVIDERS.map((p) => `https://${p.host}`),
].join(" ");

const csp = [
  `default-src 'self'`,
  `script-src 'self' 'unsafe-inline'`,
  `style-src 'self' 'unsafe-inline'`,
  `img-src 'self' https://image.tmdb.org data: blob:`,
  `font-src 'self' data:`,
  `media-src 'self' blob: https:`,
  `connect-src 'self' https://api.themoviedb.org`,
  `frame-src ${frameSrc}`,
  `frame-ancestors 'none'`,
  `base-uri 'self'`,
  `form-action 'self'`,
  `object-src 'none'`,
].join("; ");

const config: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "image.tmdb.org" },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default config;
