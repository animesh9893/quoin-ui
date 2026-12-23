import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts"],
  format: "esm",
  fixedExtension: false,
  platform: "neutral",
  // One output file per component: keeps "use client" boundaries and tree-shaking intact.
  unbundle: true,
  dts: true,
});
