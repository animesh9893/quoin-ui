"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { useRender } from "@base-ui/react/use-render";
import { buttonLabelRecipe, buttonRecipe, cn, type ButtonVariants } from "@animesh9893/quoin-core";
import type { ComponentProps } from "react";
import { Spinner } from "./spinner";
import { disabledStyle, focusRing } from "./styles";

const solid =
  "border-0 bg-linear-to-b from-white/14 to-white/0 shadow-solid hover:brightness-110 active:shadow-pressed active:brightness-95";
const quiet = "border-0 hover:bg-foreground/7 data-popup-open:bg-foreground/7";

const material = {
  primary: solid,
  destructive: solid,
  outline: "border-0 shadow-key hover:bg-accent active:shadow-pressed data-popup-open:bg-accent",
  secondary: "border-0 bg-foreground/7 hover:bg-foreground/11 data-popup-open:bg-foreground/11",
  ghost: quiet,
} as const;

function buttonStyle({ variant, size, fullWidth }: ButtonVariants, className?: string) {
  return cn(
    buttonRecipe({ variant, size, fullWidth }),
    buttonLabelRecipe({ variant, size }),
    material[variant ?? "primary"],
    "shrink-0 cursor-pointer select-none whitespace-nowrap transition-[background-color,box-shadow,filter,scale] duration-200 ease-settle active:scale-[0.97] active:duration-75 [&_svg]:size-4 [&_svg]:shrink-0",
    focusRing,
    disabledStyle,
    className,
  );
}

export interface ButtonProps extends Omit<ComponentProps<"button">, "color">, ButtonVariants {
  /** Shows a spinner and blocks clicks while keeping focus, so keyboard users are not thrown away. */
  loading?: boolean;
}

export function Button({
  variant,
  size,
  fullWidth,
  loading = false,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      disabled={disabled || loading}
      focusableWhenDisabled={loading}
      aria-busy={loading || undefined}
      className={buttonStyle({ variant, size, fullWidth }, className)}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </BaseButton>
  );
}

export interface ButtonLinkProps extends useRender.ComponentProps<"a">, ButtonVariants {}

/** A link that looks like a button. Pass `render={<NextLink />}` to use a router link. */
export function ButtonLink({ variant, size, fullWidth, className, render, ...props }: ButtonLinkProps) {
  return useRender({
    defaultTagName: "a",
    render,
    props: { className: buttonStyle({ variant, size, fullWidth }, className), ...props },
  });
}
