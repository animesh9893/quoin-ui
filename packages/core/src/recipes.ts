/**
 * Style recipes shared by web and React Native.
 *
 * Rules (enforced by test/recipes.test.ts):
 * - Only classes that work on both platforms: no hover, focus-visible, grid, or child selectors.
 *   Web-only states live in @animesh9893/quoin-react.
 * - Colours come from semantic tokens only, so no `dark:` and no `blue-500`.
 * - Text styles are separate recipes, because text does not inherit styles in React Native.
 */
import { cva, type VariantProps } from "class-variance-authority";

export const buttonRecipe = cva(
  "flex flex-row items-center justify-center gap-2 rounded-lg border border-transparent",
  {
    variants: {
      variant: {
        primary: "bg-primary",
        secondary: "bg-secondary",
        outline: "border-input bg-card",
        ghost: "bg-transparent",
        destructive: "bg-destructive",
      },
      size: {
        sm: "h-8 px-3",
        md: "h-10 px-4",
        lg: "h-12 px-5",
        "icon-sm": "h-8 w-8",
        icon: "h-10 w-10",
      },
      fullWidth: { true: "w-full" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export const buttonLabelRecipe = cva("font-medium", {
  variants: {
    variant: {
      primary: "text-primary-foreground",
      secondary: "text-secondary-foreground",
      outline: "text-foreground",
      ghost: "text-foreground",
      destructive: "text-destructive-foreground",
    },
    size: { sm: "text-sm", md: "text-sm", lg: "text-base", "icon-sm": "text-sm", icon: "text-sm" },
  },
  defaultVariants: { variant: "primary", size: "md" },
});

const toneSurface = {
  neutral: "bg-secondary",
  primary: "bg-primary-soft",
  success: "bg-success-soft",
  warning: "bg-warning-soft",
  destructive: "bg-destructive-soft",
} as const;

const toneText = {
  neutral: "text-secondary-foreground",
  primary: "text-primary-soft-foreground",
  success: "text-success-soft-foreground",
  warning: "text-warning-soft-foreground",
  destructive: "text-destructive-soft-foreground",
} as const;

export type Tone = keyof typeof toneSurface;

export const badgeRecipe = cva("flex flex-row items-center gap-1 self-start rounded-md px-2 py-0.5", {
  variants: { tone: toneSurface },
  defaultVariants: { tone: "neutral" },
});

export const badgeLabelRecipe = cva("text-xs font-medium", {
  variants: { tone: toneText },
  defaultVariants: { tone: "neutral" },
});

export const alertRecipe = cva("flex flex-row items-start gap-3 rounded-lg p-4", {
  variants: { tone: toneSurface },
  defaultVariants: { tone: "neutral" },
});

export const alertTextRecipe = cva("text-sm", {
  variants: { tone: toneText, part: { title: "font-semibold", body: "" } },
  defaultVariants: { tone: "neutral", part: "body" },
});

export const inputRecipe = cva("w-full rounded-lg border bg-card px-3 text-foreground", {
  variants: {
    size: { md: "h-10 text-sm", lg: "h-12 text-base" },
    invalid: { true: "border-destructive", false: "border-input" },
  },
  defaultVariants: { size: "md", invalid: false },
});

export const textRecipe = cva("text-foreground", {
  variants: {
    variant: {
      display: "font-display text-4xl font-semibold tracking-tight",
      title: "font-display text-2xl font-semibold tracking-tight",
      heading: "text-lg font-semibold",
      body: "text-base",
      small: "text-sm",
      label: "text-sm font-medium",
    },
    muted: { true: "text-muted-foreground" },
  },
  defaultVariants: { variant: "body" },
});

export const cardRecipe = cva("flex flex-col rounded-xl border border-border bg-card");

export const avatarRecipe = cva("items-center justify-center overflow-hidden rounded-full bg-secondary", {
  variants: { size: { sm: "h-8 w-8", md: "h-10 w-10", lg: "h-14 w-14" } },
  defaultVariants: { size: "md" },
});

export const avatarLabelRecipe = cva("font-medium text-secondary-foreground", {
  variants: { size: { sm: "text-xs", md: "text-sm", lg: "text-lg" } },
  defaultVariants: { size: "md" },
});

export const progressTrackRecipe = cva("h-1.5 w-full overflow-hidden rounded-full bg-secondary");
export const progressFillRecipe = cva("h-full rounded-full bg-signal");

export type StepState = "complete" | "current" | "upcoming";

export const stepMarkerRecipe = cva("h-7 w-7 items-center justify-center rounded-full border", {
  variants: {
    state: {
      complete: "border-signal bg-signal",
      current: "border-signal bg-card",
      upcoming: "border-input bg-transparent",
    },
  },
});

export const stepMarkerLabelRecipe = cva("text-xs font-semibold", {
  variants: {
    state: {
      complete: "text-signal-foreground",
      current: "text-foreground",
      upcoming: "text-muted-foreground",
    },
  },
});

export type ButtonVariants = VariantProps<typeof buttonRecipe>;
export type InputVariants = VariantProps<typeof inputRecipe>;
export type TextVariants = VariantProps<typeof textRecipe>;
export type AvatarVariants = VariantProps<typeof avatarRecipe>;
