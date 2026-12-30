import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// "preview" mode builds a copy that runs from any folder, with #hash addresses.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === "preview" ? "./" : "/",
  build: { outDir: mode === "preview" ? "dist-preview" : "dist", assetsInlineLimit: 0 },
}));
