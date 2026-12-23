import { buttonLabelRecipe, buttonRecipe, cn, type ButtonVariants } from "@animesh9893/quoin-core";
import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, type PressableProps } from "react-native";

const spinnerColor = {
  primary: "accent-primary-foreground",
  secondary: "accent-secondary-foreground",
  outline: "accent-foreground",
  ghost: "accent-foreground",
  destructive: "accent-destructive-foreground",
} as const;

export interface ButtonProps extends Omit<PressableProps, "children">, ButtonVariants {
  /** Button text. For an icon-only button, pass `icon` and `accessibilityLabel` instead. */
  children?: string;
  icon?: ReactNode;
  loading?: boolean;
}

/** Same variants as the web button. Defaults to `lg`, which clears the 44pt touch target. */
export function Button({
  variant,
  size = "lg",
  fullWidth,
  loading = false,
  disabled,
  icon,
  className,
  children,
  ...props
}: ButtonProps) {
  const blocked = Boolean(disabled) || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: blocked, busy: loading }}
      disabled={blocked}
      hitSlop={size === "lg" ? 0 : 8}
      className={cn(buttonRecipe({ variant, size, fullWidth }), "active:opacity-80", blocked && "opacity-50", className)}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" colorClassName={spinnerColor[variant ?? "primary"]} />
      ) : (
        icon
      )}
      {children !== undefined && <Text className={buttonLabelRecipe({ variant, size })}>{children}</Text>}
    </Pressable>
  );
}
