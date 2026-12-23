/** Minimal OKLCH maths. Kept in-house so tokens ship with zero dependencies. */

export interface Oklch {
  /** Lightness, 0–1 */
  l: number;
  /** Chroma, 0–~0.37 */
  c: number;
  /** Hue, 0–360 */
  h: number;
}

type Rgb = [number, number, number];

export const oklch = (l: number, c = 0, h = 0): Oklch => ({ l, c, h });

function toLinearRgb({ l, c, h }: Oklch): Rgb {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

const inGamut = (rgb: Rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);

/** Reduce chroma until the colour is displayable in sRGB, so web and native match. */
export function clampToSrgb(color: Oklch): Oklch {
  if (inGamut(toLinearRgb(color))) return color;
  let lo = 0;
  let hi = color.c;
  for (let i = 0; i < 20; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(toLinearRgb({ ...color, c: mid }))) lo = mid;
    else hi = mid;
  }
  return { ...color, c: lo };
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const encode = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const decode = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

export function toHex(color: Oklch): string {
  return `#${toLinearRgb(clampToSrgb(color))
    .map((v) =>
      Math.round(encode(clamp01(v)) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

export function fromHex(hex: string): Oklch {
  let digits = hex.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(digits)) digits = digits.replace(/./g, "$&$&");
  if (!/^[0-9a-f]{6}$/i.test(digits)) {
    throw new Error(`Expected a hex colour such as "#1f5fd0", received "${hex}"`);
  }
  const [r, g, b] = [0, 2, 4].map((i) => decode(parseInt(digits.slice(i, i + 2), 16) / 255)) as Rgb;
  const L = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const M = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const S = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const l = 0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S;
  const a = 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S;
  const bb = 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S;
  const c = Math.hypot(a, bb);
  return { l, c, h: c < 0.0005 ? 0 : ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 };
}

function luminance(color: Oklch): number {
  const [r, g, b] = toLinearRgb(clampToSrgb(color)).map(clamp01) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio, 1–21. */
export function contrast(a: Oklch, b: Oklch): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Move `color` lighter or darker, only as far as needed to reach `min` against `against`. */
export function ensureContrast(color: Oklch, against: Oklch, min: number): Oklch {
  const step = luminance(against) > 0.18 ? -0.005 : 0.005;
  let next = color;
  while (contrast(next, against) < min && next.l > 0 && next.l < 1) {
    next = { ...next, l: clamp01(next.l + step) };
  }
  return next;
}

const round = (v: number, places: number) => Number(v.toFixed(places));

export function toCssColor(color: Oklch): string {
  const { l, c, h } = clampToSrgb(color);
  return `oklch(${round(l, 4)} ${round(c, 4)} ${round(h, 2)})`;
}
