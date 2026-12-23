import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/index.ts", "src/build-css.ts"],
  format: "esm",
  fixedExtension: false,
  dts: true,
});
