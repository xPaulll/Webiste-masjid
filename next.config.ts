import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Data keuangan selalu dirender dinamis per request (cacheComponents dimatikan),
  // supaya saldo dan transaksi yang tampil tidak pernah basi.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  serverExternalPackages: ["@react-pdf/renderer", "exceljs"],
};

export default nextConfig;
