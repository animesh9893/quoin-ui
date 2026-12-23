"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { useRender } from "@base-ui/react/use-render";
import { buttonLabelRecipe, buttonRecipe, cn, type ButtonVariants } from "@quoin-ui/core";
import type { ComponentProps } from "react";
import { Spinner } from "./spinner";
import { disabledStyle, focusRing } from "./styles";

const interaction = {
  primary: "hover:bg-primary/90",
  secondary: "hover:bg-secondary/70 data-popup-open:bg-secondary/70",
  outline: "hover:bg-accent data-popup-open:bg-accent",
  ghost: "hover:bg-accent data-popup-open:bg-accent",
  destructive: "hover:bg-destructive/90",
} as const;

function buttonStyle({ variant, size, fullWidth }: ButtonVariants, className?: string) {
  return cn(
    buttonRecipe({ variant, size, fullWidth }),
    buttonLabelRecipe({ variant, size }),
    interaction[variant ?? "primary"],
    "shrink-0 cursor-pointer select-none whitespace-nowrap transition-[background-color,scale] duration-150 active:scale-98 [&_svg]:size-4 [&_svg]:shrink-0",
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
