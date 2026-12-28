import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The terminal shows this without loading the 3D library itself
const three = JSON.parse(
  readFileSync(new URL("./node_modules/three/package.json", import.meta.url)),
);

export default defineConfig({
  define: { __THREE_REVISION__: JSON.stringify(three.version.split(".")[1]) },
  root: ".",
  base: "/",
  publicDir: "public",
  plugins: [react()],
  build: {
    outDir: "dist",
    assetsInlineLimit: 0,
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: "index.html",
        ydd: "ydd/index.html",
      },
    },
  },
  server: {
    port: 3000,
    open: false,
  },
});

