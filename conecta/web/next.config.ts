import type { NextConfig } from "next";

// Ledgra Conecta — intranet. Endereço previsto: https://conecta.ledgra.com.br (a confirmar).
// Pode abrir dentro do HUB, do EXato e do Ledgra (frame-ancestors abaixo); fora deles, só no próprio domínio.
const ORIGENS = [
  "'self'",
  "https://hub.mdcassessoria.com",
  "https://*.mdcassessoria.com",
  "https://exato.ledgra.com.br",
  "https://*.ledgra.com.br",
  "https://*.vercel.app",
].join(" ");

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Content-Security-Policy", value: `frame-ancestors ${ORIGENS}` },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
