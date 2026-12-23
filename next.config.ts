import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // Aset slide (galeri, event, story) diambil dari repo remote
  // — wajib didaftarkan biar next/image mau mengoptimalkannya.
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        pathname: "/Redpannnn/aset-memoraa/**",
      },
    ],
  },
  // Driver adapter libsql (Turso) punya native binding — jangan di-bundle,
  // biarin di-require langsung dari node_modules saat runtime.
  serverExternalPackages: ["@libsql/client", "@prisma/adapter-libsql"],
};

export default nextConfig;
