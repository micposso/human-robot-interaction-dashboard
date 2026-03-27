import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "reachy-mini-emotions": new URL(
        "../../packages/reachy-mini-emotions/src/index.ts",
        import.meta.url
      ).pathname,
    },
  },
});
