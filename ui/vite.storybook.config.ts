import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@ontology": path.resolve(
        __dirname,
        "../skills/service-blueprint-brainstorm/references/design-system-ontology.json",
      ),
    },
  },
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  build: {
    outDir: "dist-storybook",
    emptyOutDir: true,
    cssCodeSplit: false,
    minify: "esbuild",
    rollupOptions: {
      input: path.resolve(__dirname, "src/storybook/main.tsx"),
      output: {
        format: "iife",
        name: "DesignSystemStorybook",
        inlineDynamicImports: true,
        entryFileNames: "storybook.js",
        assetFileNames: "storybook.[ext]",
      },
    },
  },
});
