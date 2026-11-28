import { randomUUID } from "node:crypto";
import { createSerwistRoute } from "@serwist/turbopack";

const revision = randomUUID();

export const {
  dynamic,
  dynamicParams,
  revalidate,
  generateStaticParams,
  GET,
} = createSerwistRoute({
  swSrc: "src/app/sw.ts",
  additionalPrecacheEntries: [
    { url: "/manifest.json", revision },
    { url: "/icon-192x192.png", revision },
    { url: "/icon-512x512.png", revision },
    { url: "/apple-touch-icon.png", revision },
  ],
  useNativeEsbuild: true,
});
