import { oklch } from "./color";
import { createTheme } from "./theme";

/** Cool stone greys with cobalt. The default. */
export const quarry = createTheme({
  name: "quarry",
  primary: oklch(0.5, 0.19, 261),
  neutral: { hue: 255, chroma: 0.009 },
  radius: 10,
});

/** Deep green on faintly green greys, tighter corners. */
export const moss = createTheme({
  name: "moss",
  primary: oklch(0.44, 0.095, 158),
  neutral: { hue: 150, chroma: 0.008 },
  radius: 6,
});

/** Pure greyscale and square corners, for editorial and brand-led sites. */
export const mono = createTheme({
  name: "mono",
  primary: oklch(0.2),
  neutral: { hue: 0, chroma: 0 },
  radius: 0,
  overrides: { dark: { primary: oklch(0.95), "primary-foreground": oklch(0.18), ring: oklch(0.95) } },
});

/** Raspberry with generous rounding, for consumer products. */
export const plum = createTheme({
  name: "plum",
  primary: oklch(0.53, 0.2, 358),
  neutral: { hue: 330, chroma: 0.009 },
  radius: 16,
});

export const defaultTheme = quarry;
export const themes = [quarry, moss, mono, plum] as const;
