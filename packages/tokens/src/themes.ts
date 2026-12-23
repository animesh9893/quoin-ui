import { oklch } from "./color";
import { createTheme } from "./theme";

/** Cool grey body, ink keys, one orange signal. The default. */
export const quarry = createTheme({
  name: "quarry",
  primary: oklch(0.25, 0.012, 260),
  signal: oklch(0.67, 0.21, 41),
  neutral: { hue: 258, chroma: 0.006 },
  radius: 10,
});

/** Bottle green on grey-green stone, tighter corners. */
export const moss = createTheme({
  name: "moss",
  primary: oklch(0.38, 0.075, 162),
  signal: oklch(0.6, 0.14, 152),
  neutral: { hue: 150, chroma: 0.009 },
  radius: 7,
});

/** Pure greyscale and square corners, for editorial and brand-led sites. */
export const mono = createTheme({
  name: "mono",
  primary: oklch(0.2),
  neutral: { hue: 0, chroma: 0 },
  radius: 0,
});

/** Aubergine keys with a hot pink signal and generous rounding. */
export const plum = createTheme({
  name: "plum",
  primary: oklch(0.36, 0.115, 338),
  signal: oklch(0.62, 0.23, 356),
  neutral: { hue: 335, chroma: 0.009 },
  radius: 14,
});

export const defaultTheme = quarry;
export const themes = [quarry, moss, mono, plum] as const;
