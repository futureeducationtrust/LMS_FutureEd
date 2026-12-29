import type { NextConfig } from "next";

// Server-only: the browser calls this app's own /api/v1/*, which is rewritten to
// the API, so the API's address never reaches the client bundle.
if (process.env.VERCEL && !process.env.API_URL) {
  throw new Error("API_URL is not set for this Vercel environment.");
}
const apiUrl = (process.env.API_URL ?? "http://localhost:5000").replace(
  /\/+$/,
  "",
);

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.r2.dev",
  "font-src 'self'",
  "connect-src 'self' https://*.r2.dev",
  "media-src 'self' https://*.r2.dev blob:",
]
  .join("; ")
  .replace(/\s+/g, " ")
  .trim();

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/api/v1/:path*", destination: `${apiUrl}/api/v1/:path*` },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
        ],
      },
    ];
  },
};

export default nextConfig;
