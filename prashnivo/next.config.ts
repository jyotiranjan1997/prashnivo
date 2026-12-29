import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These read files from disk at run time, so they must not be bundled.
  serverExternalPackages: ["pdfkit", "unpdf"],
  outputFileTracingIncludes: { "/api/attempts/[id]/pdf": ["./assets/fonts/*"] },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
