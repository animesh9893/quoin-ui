import { contrast, ensureContrast, fromHex, oklch, type Oklch } from "./color";

/**
 * Every semantic colour a component may use. The first block matches shadcn/ui's
 * variable names on purpose: any shadcn-compatible block works with these themes.
 */
export const colorNames = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "destructive-foreground",
  "border",
  "input",
  "ring",
  // Additions
  "signal",
  "signal-foreground",
  "control",
  "success",
  "success-foreground",
  "warning",
  "warning-foreground",
  "primary-soft",
  "primary-soft-foreground",
  "destructive-soft",
  "destructive-soft-foreground",
  "success-soft",
  "success-soft-foreground",
  "warning-soft",
  "warning-soft-foreground",
] as const;

export type ColorName = (typeof colorNames)[number];
export type Palette = Record<ColorName, Oklch>;

export interface Theme {
  name: string;
  light: Palette;
  dark: Palette;
  /** Base corner radius in px. The whole radius scale derives from it. */
  radius: number;
  fontSans: string;
  fontDisplay: string;
}

export interface ThemeOptions {
  /** Lowercase identifier, used as `data-theme="<name>"`. */
  name: string;
  /** Brand colour, as hex or OKLCH. */
  primary: string | Oklch;
  /**
   * Colour of anything switched on, selected or in progress. Defaults to `primary`.
   * Set it apart to keep buttons neutral and let one colour carry state.
   */
  signal?: string | Oklch;
  /** Hue and strength of the tint in greys. Defaults to a trace of the brand hue. */
  neutral?: { hue: number; chroma: number };
  radius?: number;
  fontSans?: string;
  fontDisplay?: string;
  /** Escape hatch: replace individual colours after generation. */
  overrides?: { light?: Partial<Palette>; dark?: Partial<Palette> };
}

const SYSTEM_SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif';

const AA_TEXT = 4.5;
const AA_NON_TEXT = 3;

function onColor(background: Oklch, hue: number): Oklch {
  const light = oklch(0.99, 0.003, hue);
  const dark = oklch(0.18, 0.015, hue);
  return contrast(light, background) >= contrast(dark, background) ? light : dark;
}

function buildPalette(
  mode: "light" | "dark",
  primary: Oklch,
  signal: Oklch,
  hue: number,
  tint: number,
): Palette {
  const isLight = mode === "light";
  const grey = (l: number, strength = 1) => oklch(l, tint * strength, hue);

  const background = isLight ? grey(0.966, 0.5) : grey(0.165);
  const foreground = isLight ? grey(0.22, 1.6) : grey(0.95, 0.5);
  const card = isLight ? grey(1, 0) : grey(0.215);
  const popover = isLight ? grey(1, 0) : grey(0.245);
  const muted = isLight ? grey(0.945, 0.7) : grey(0.255);

  // A fill must stand out from the page (3:1) and carry readable text (4.5:1).
  const fill = (color: Oklch) => {
    const visible = ensureContrast(color, background, AA_NON_TEXT);
    const text = onColor(visible, hue);
    return [ensureContrast(visible, text, AA_TEXT), text] as const;
  };
  const soft = (color: Oklch) => {
    const bg = isLight
      ? oklch(0.95, Math.min(color.c, 0.035), color.h)
      : oklch(0.29, Math.min(color.c, 0.055), color.h);
    const fg = oklch(isLight ? 0.42 : 0.86, Math.min(color.c, isLight ? 0.14 : 0.09), color.h);
    return [bg, ensureContrast(fg, bg, AA_TEXT)] as const;
  };

  // Dark mode needs a lighter brand colour to keep its presence on a dark page.
  // A near-neutral brand flips instead: ink buttons on light, chalk buttons on dark.
  const forMode = (color: Oklch): Oklch => {
    if (isLight) return color;
    return color.c < 0.04 ? { ...color, l: 0.94, c: color.c * 0.35 } : { ...color, l: Math.max(color.l, 0.7), c: color.c * 0.9 };
  };
  const [primaryFill, primaryText] = fill(forMode(primary));
  // Signal carries marks such as ticks, never words, so 3:1 is enough on both sides.
  const signalFill = ensureContrast(forMode(signal), background, AA_NON_TEXT);
  const signalMark = isLight && contrast(oklch(1), signalFill) >= AA_NON_TEXT ? oklch(1) : onColor(signalFill, hue);
  const [dangerFill, dangerText] = fill(isLight ? oklch(0.54, 0.2, 27) : oklch(0.7, 0.17, 24));
  const [successFill, successText] = fill(isLight ? oklch(0.52, 0.12, 152) : oklch(0.75, 0.14, 153));
  const [warningFill, warningText] = fill(isLight ? oklch(0.68, 0.14, 65) : oklch(0.81, 0.14, 78));
  const [primarySoft, primarySoftText] = soft(signalFill);
  const [dangerSoft, dangerSoftText] = soft(dangerFill);
  const [successSoft, successSoftText] = soft(successFill);
  const [warningSoft, warningSoftText] = soft(warningFill);

  return {
    background,
    foreground,
    card,
    "card-foreground": foreground,
    popover,
    "popover-foreground": foreground,
    primary: primaryFill,
    "primary-foreground": primaryText,
    secondary: isLight ? grey(0.925, 0.9) : grey(0.295),
    "secondary-foreground": foreground,
    muted,
    "muted-foreground": ensureContrast(isLight ? grey(0.5, 1.5) : grey(0.72), muted, AA_TEXT),
    accent: isLight ? grey(0.94, 0.9) : grey(0.285),
    "accent-foreground": foreground,
    destructive: dangerFill,
    "destructive-foreground": dangerText,
    border: isLight ? grey(0.905) : grey(0.305),
    // Text fields also have a recessed fill and a label, so their outline can stay quiet.
    input: isLight ? grey(0.84) : grey(0.37),
    ring: signalFill,
    signal: signalFill,
    "signal-foreground": signalMark,
    // An empty checkbox is nothing but its outline, so this one must pass 3:1.
    control: ensureContrast(isLight ? grey(0.66) : grey(0.52), isLight ? background : card, AA_NON_TEXT),
    success: successFill,
    "success-foreground": successText,
    warning: warningFill,
    "warning-foreground": warningText,
    "primary-soft": primarySoft,
    "primary-soft-foreground": primarySoftText,
    "destructive-soft": dangerSoft,
    "destructive-soft-foreground": dangerSoftText,
    "success-soft": successSoft,
    "success-soft-foreground": successSoftText,
    "warning-soft": warningSoft,
    "warning-soft-foreground": warningSoftText,
  };
}

/** Turn one brand colour into a complete, contrast-checked light and dark theme. */
export function createTheme(options: ThemeOptions): Theme {
  if (!/^[a-z][a-z0-9-]*$/.test(options.name)) {
    throw new Error(`Theme name must be lowercase letters, digits and dashes: "${options.name}"`);
  }
  const primary = typeof options.primary === "string" ? fromHex(options.primary) : options.primary;
  const signal =
    typeof options.signal === "string" ? fromHex(options.signal) : (options.signal ?? primary);
  const { hue, chroma } = options.neutral ?? { hue: primary.h, chroma: primary.c > 0.02 ? 0.01 : 0 };
  const fontSans = options.fontSans ?? SYSTEM_SANS;
  return {
    name: options.name,
    light: { ...buildPalette("light", primary, signal, hue, chroma), ...options.overrides?.light },
    dark: { ...buildPalette("dark", primary, signal, hue, chroma), ...options.overrides?.dark },
    radius: options.radius ?? 10,
    fontSans,
    fontDisplay: options.fontDisplay ?? fontSans,
  };
}

/** Text/background pairs every theme must keep at 4.5:1. Checked in tests. */
export const textPairs: ReadonlyArray<readonly [ColorName, ColorName]> = [
  ["foreground", "background"],
  ["card-foreground", "card"],
  ["popover-foreground", "popover"],
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary"],
  ["muted-foreground", "muted"],
  ["muted-foreground", "background"],
  ["muted-foreground", "card"],
  ["accent-foreground", "accent"],
  ["destructive-foreground", "destructive"],
  ["success-foreground", "success"],
  ["warning-foreground", "warning"],
  ["primary-soft-foreground", "primary-soft"],
  ["destructive-soft-foreground", "destructive-soft"],
  ["success-soft-foreground", "success-soft"],
  ["warning-soft-foreground", "warning-soft"],
];
