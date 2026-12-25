/**
 * Builds a shadcn-compatible registry from the real source files, so the copy-paste
 * version can never drift from the npm version.
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { colorNames, themes, toCssColor } from "../packages/tokens/dist/index.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "apps/docs/public/r");
const NAMESPACE = "@quoin";
const SCHEMA = "https://ui.shadcn.com/schema/registry-item.json";

const readJson = (path) => JSON.parse(readFileSync(join(root, path), "utf8"));
const reactPkg = readJson("packages/react/package.json");
const versions = { ...readJson("registry/package.json").dependencies, ...reactPkg.dependencies, "@animesh9893/quoin-core": `^${reactPkg.version}`, "@animesh9893/quoin-react": `^${reactPkg.version}` };

const title = (name) => name.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

function parseImports(source) {
  const specs = [...source.matchAll(/from "([^"]+)"/g)].map((m) => m[1]);
  const packages = specs
    .filter((s) => !s.startsWith(".") && !/^react(-dom)?(\/|$)/.test(s))
    .map((s) => s.split("/").slice(0, s.startsWith("@") ? 2 : 1).join("/"));
  return {
    local: [...new Set(specs.filter((s) => s.startsWith("./")).map((s) => s.slice(2)))],
    packages: [...new Set(packages)].map((name) => {
      if (!versions[name]) throw new Error(`No known version for "${name}"`);
      return `${name}@${versions[name]}`;
    }),
  };
}

function item(dir, file, type, fileType) {
  const name = basename(file).replace(/\.tsx?$/, "");
  const path = `${dir}/${file}`;
  // Installed files land side by side, so a flow's import of a block becomes a sibling import.
  const content = readFileSync(join(root, path), "utf8").replaceAll('from "../blocks/', 'from "./');
  const { local, packages } = parseImports(content);
  return {
    $schema: SCHEMA,
    name,
    type,
    title: title(name),
    dependencies: packages,
    registryDependencies: ["setup", ...local].map((dep) => `${NAMESPACE}/${dep}`),
    files: [{ path, type: fileType, content }],
  };
}

const sources = (dir) => readdirSync(join(root, dir)).filter((f) => /\.tsx?$/.test(f));

const setup = {
  $schema: SCHEMA,
  name: "setup",
  type: "registry:item",
  title: "Quoin setup",
  description: "Installs the packages and imports the themes into your global stylesheet.",
  dependencies: ["@animesh9893/quoin-react", "@animesh9893/quoin-core"].map((n) => `${n}@${versions[n]}`),
  css: { '@import "@animesh9893/quoin-react/styles.css"': {} },
};

const themeItems = themes.map((theme) => {
  const vars = (mode) => Object.fromEntries(colorNames.map((n) => [n, toCssColor(theme[mode][n])]));
  return {
    $schema: SCHEMA,
    name: `theme-${theme.name}`,
    type: "registry:theme",
    title: `${title(theme.name)} theme`,
    description: "Colours only, for an existing shadcn/ui project.",
    cssVars: {
      theme: Object.fromEntries(colorNames.map((n) => [`color-${n}`, `var(--${n})`])),
      light: { radius: `${theme.radius / 16}rem`, ...vars("light") },
      dark: vars("dark"),
    },
  };
});

const items = [
  setup,
  ...themeItems,
  ...sources("packages/react/src/ui").map((f) => item("packages/react/src/ui", f, "registry:ui", "registry:ui")),
  ...sources("registry/blocks").map((f) => item("registry/blocks", f, "registry:block", "registry:component")),
  ...sources("registry/flows").map((f) => item("registry/flows", f, "registry:block", "registry:component")),
];

const names = items.map((i) => i.name);
const duplicate = names.find((n, i) => names.indexOf(n) !== i);
if (duplicate) throw new Error(`Two registry items are named "${duplicate}"`);
for (const { name, registryDependencies = [] } of items) {
  for (const dep of registryDependencies) {
    if (!names.includes(dep.slice(NAMESPACE.length + 1))) throw new Error(`"${name}" needs missing item "${dep}"`);
  }
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const entry of items) writeFileSync(join(out, `${entry.name}.json`), JSON.stringify(entry, null, 2));
writeFileSync(
  join(out, "registry.json"),
  JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: "quoin",
      homepage: "/",
      items: items.map(({ $schema, files, ...rest }) => ({
        ...rest,
        ...(files && { files: files.map(({ content, ...f }) => f) }),
      })),
    },
    null,
    2,
  ),
);
console.log(`Registry: ${items.length} items in apps/docs/public/r`);
