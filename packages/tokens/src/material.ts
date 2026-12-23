/**
 * Depth and motion for the web. The whole system is lit from above: raised things have a bright
 * top edge and a shadow below, recessed things have the shadow inside their top edge.
 */

/** A line that is dark on light surfaces and light on dark ones, because it follows the text colour. */
const edge = (percent: number) => `color-mix(in oklab, var(--foreground) ${percent}%, transparent)`;
const black = (alpha: number) => `rgb(0 0 0 / ${alpha})`;
const white = (alpha: number) => `rgb(255 255 255 / ${alpha})`;

export const shadows = {
  /** Neutral buttons, thumbs, selected segments. */
  key: [
    `inset 0 1px 0 ${white(0.07)}`,
    `inset 0 -1px 0 ${black(0.04)}`,
    `0 0 0 1px ${edge(11)}`,
    `0 1px 2px ${black(0.08)}`,
    `0 2px 4px -2px ${black(0.08)}`,
  ],
  /** Coloured buttons. */
  solid: [
    `inset 0 1px 0 ${white(0.2)}`,
    `inset 0 -1px 0 ${black(0.22)}`,
    `0 1px 2px ${black(0.2)}`,
    `0 4px 8px -4px ${black(0.28)}`,
  ],
  /** Any button while held down. */
  pressed: [`inset 0 1px 3px ${black(0.24)}`, `0 0 0 1px ${edge(11)}`],
  /** Text fields and tracks. */
  well: [`inset 0 1px 2px ${black(0.07)}`],
  card: [
    `inset 0 1px 0 ${white(0.05)}`,
    `0 0 0 1px ${edge(7)}`,
    `0 1px 2px ${black(0.04)}`,
    `0 8px 20px -12px ${black(0.12)}`,
  ],
  /** Menus, dialogs, toasts. */
  float: [
    `inset 0 1px 0 ${white(0.06)}`,
    `0 0 0 1px ${edge(9)}`,
    `0 4px 8px -2px ${black(0.07)}`,
    `0 16px 32px -8px ${black(0.16)}`,
    `0 32px 64px -24px ${black(0.24)}`,
  ],
} as const;

/** Sample a damped spring into a CSS `linear()` easing. `bounce` 0 settles, 0.3 overshoots slightly. */
export function springEasing(bounce: number, samples = 28): string {
  const damping = 1 - bounce;
  const omega = 9 / damping;
  const damped = omega * Math.sqrt(1 - Math.min(damping, 0.999) ** 2);
  const at = (t: number) =>
    1 - Math.exp(-damping * omega * t) * (Math.cos(damped * t) + ((damping * omega) / damped) * Math.sin(damped * t));
  const points = Array.from({ length: samples + 1 }, (_, i) =>
    i === 0 ? 0 : i === samples ? 1 : Number(at(i / samples).toFixed(4)),
  );
  return `linear(${points.join(", ")})`;
}

export const easings = { spring: springEasing(0.32), settle: springEasing(0) } as const;
