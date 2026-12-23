import { describe, expect, test } from "vitest";
import { contrast, createTheme, fromHex, springEasing, textPairs, themes, themeToCss, toHex, type Theme } from "../src";

const awkwardBrands = ["#ffe600", "#7fffd4", "#808080", "#ffffff", "#000000", "#ff00ff", "#0000ff"].map(
  (primary, i) => createTheme({ name: `brand-${i}`, primary }),
);

function failures(theme: Theme) {
  return (["light", "dark"] as const).flatMap((mode) => {
    const p = theme[mode];
    const text = textPairs
      .map(([fg, bg]) => [`${mode} ${fg} on ${bg}`, contrast(p[fg], p[bg]), 4.5] as const);
    const controls = [
      ...(["control", "signal", "primary", "ring", "destructive", "success", "warning"] as const).map(
        (n) => [`${mode} ${n} on background`, contrast(p[n], p.background), 3] as const,
      ),
      [`${mode} mark on signal`, contrast(p["signal-foreground"], p.signal), 3] as const,
    ];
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

test("springs start at 0, end at 1, and only the bouncy one overshoots", () => {
  const points = (bounce: number) => springEasing(bounce).slice(7, -1).split(", ").map(Number);
  for (const bounce of [0, 0.32]) {
    expect(points(bounce)[0]).toBe(0);
    expect(points(bounce).at(-1)).toBe(1);
    expect(Math.abs(1 - points(bounce).at(-2)!)).toBeLessThan(0.01);
  }
  expect(Math.max(...points(0))).toBeLessThanOrEqual(1);
  expect(Math.max(...points(0.32))).toBeGreaterThan(1.01);
});
