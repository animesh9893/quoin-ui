import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts", "src/react.ts"],
  format: "esm",
  fixedExtension: false,
  platform: "neutral",
  unbundle: true,
  dts: true,
});
