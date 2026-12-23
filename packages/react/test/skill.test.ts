import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";
import * as library from "../src";

const root = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");
const names = (folder: string) =>
  readdirSync(new URL(folder, root)).map((file) => file.replace(/\.tsx?$/, ""));

it("documents every export in the Claude skill", () => {
  const skill = read("skills/quoin-ui/references/components.md");
  expect(Object.keys(library).filter((name) => !skill.includes(`\`${name}\``) && !skill.includes(`\`${name}()\``))).toEqual([]);
});

it("documents every block and flow in the Claude skill", () => {
  const skill = read("skills/quoin-ui/references/blocks-and-flows.md");
  // Parts that arrive together with another item, so nobody installs them by name.
  const parts = ["onboarding-definition", "data-table-columns", "data-table-header"];
  const items = [...names("registry/blocks/"), ...names("registry/flows/")].filter((name) => !parts.includes(name));
  expect(items.filter((name) => !skill.includes(`| \`${name}\` |`))).toEqual([]);
});
