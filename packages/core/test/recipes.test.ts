import { expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { buttonRecipe, cn } from "../src";

const source = readFileSync(new URL("../src/recipes.ts", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const classes = [...source.matchAll(/"([^"]*)"/g)].flatMap((m) => m[1]!.split(/\s+/).filter(Boolean));

test("recipes stay inside the cross-platform class subset", () => {
  expect(classes.length).toBeGreaterThan(100);
  const webOnly = /^(hover|focus|focus-visible|focus-within|group|peer|dark|data|aria|has|sm|md|lg|before|after)[-:]|^(grid|inline|cursor|ring|outline|transition|animate|select|space-|divide-)|\[/;
  expect(classes.filter((c) => webOnly.test(c) && c !== "outline")).toEqual([]);
});

test("recipes use semantic colours, never raw palette steps", () => {
  expect(classes.filter((c) => /-(\d{2,3}|white|black)$/.test(c) && /^(bg|text|border)-/.test(c))).toEqual([]);
});

test("consumer classes override recipe classes", () => {
  expect(cn(buttonRecipe(), "bg-success").split(" ")).not.toContain("bg-primary");
  expect(cn("shadow-raised", "shadow-overlay")).toBe("shadow-overlay");
});
