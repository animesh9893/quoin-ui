import { describe, expect, test } from "vitest";
import { contrast, createTheme, fromHex, textPairs, themes, themeToCss, toHex, type Theme } from "../src";

const awkwardBrands = ["#ffe600", "#7fffd4", "#808080", "#ffffff", "#000000", "#ff00ff", "#0000ff"].map(
  (primary, i) => createTheme({ name: `brand-${i}`, primary }),
);

function failures(theme: Theme) {
  return (["light", "dark"] as const).flatMap((mode) => {
    const p = theme[mode];
    const text = textPairs
      .map(([fg, bg]) => [`${mode} ${fg} on ${bg}`, contrast(p[fg], p[bg]), 4.5] as const);
    const controls = (["input", "primary", "ring", "destructive", "success", "warning"] as const).map(
      (n) => [`${mode} ${n} on background`, contrast(p[n], p.background), 3] as const,
    );
    return [...text, ...controls].filter(([, ratio, min]) => ratio < min - 0.01);
  });
}

describe("contrast", () => {
  test.each(themes.map((t) => [t.name, t] as const))("built-in theme %s passes WCAG AA", (_, theme) => {
    expect(failures(theme)).toEqual([]);
  });
  test.each(awkwardBrands.map((t) => [t.name, t] as const))("generated theme %s passes WCAG AA", (_, theme) => {
    expect(failures(theme)).toEqual([]);
  });
});

test("hex survives a round trip", () => {
  for (const hex of ["#1f5fd0", "#ff0000", "#00ff00", "#0000ff", "#808080", "#000000", "#ffffff"]) {
    expect(toHex(fromHex(hex))).toBe(hex);
  }
});

test("bad input is rejected instead of producing broken CSS", () => {
  expect(() => fromHex("tomato")).toThrow(/hex colour/);
  expect(() => createTheme({ name: 'x"] {', primary: "#000" })).toThrow(/Theme name/);
});

test("only the default theme claims :root", () => {
  expect(themeToCss(themes[0], true)).toContain(":root");
  expect(themeToCss(themes[1])).not.toContain(":root");
});
