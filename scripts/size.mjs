/** What a site really ships: minified and gzipped, React excluded. Fails when a budget is passed. */
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cases = [
  ["Button", `export { Button } from "@animesh9893/quoin-react"`, 16],
  ["Badge + Card", `export { Badge, Card } from "@animesh9893/quoin-react"`, 11],
  ["Dialog", `export { Dialog, DialogContent } from "@animesh9893/quoin-react"`, 40],
  ["useFlow", `export { useFlow } from "@animesh9893/quoin-core/react"`, 2],
  ["VideoPlayer", `export { VideoPlayer } from "@animesh9893/quoin-react"`, 20],
  ["Everything", `export * from "@animesh9893/quoin-react"`, 160],
];

let failed = false;
for (const [name, contents, budget] of cases) {
  const result = await build({
    stdin: { contents, resolveDir: join(root, "registry") },
    bundle: true,
    minify: true,
    write: false,
    format: "esm",
    external: ["react", "react-dom", "react/jsx-runtime"],
    define: { "process.env.NODE_ENV": '"production"' },
    logLevel: "error",
  });
  const kb = gzipSync(result.outputFiles[0].contents).length / 1024;
  const over = kb > budget;
  failed ||= over;
  console.log(`${over ? "OVER" : "ok  "}  ${name.padEnd(14)} ${kb.toFixed(1).padStart(6)} kB  (budget ${budget} kB)`);
}
process.exitCode = failed ? 1 : 0;
