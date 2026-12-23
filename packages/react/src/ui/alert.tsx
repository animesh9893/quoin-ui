import { alertRecipe, alertTextRecipe, cn, type Tone } from "@quoin-ui/core";
import type { ComponentProps, ReactNode } from "react";

export interface AlertProps extends Omit<ComponentProps<"div">, "title"> {
  tone?: Tone;
  title?: ReactNode;
  icon?: ReactNode;
  /** Buttons shown at the end. */
  actions?: ReactNode;
}

/** Destructive alerts interrupt screen readers; other tones wait their turn. */
export function Alert({ tone, title, icon, actions, className, children, ...props }: AlertProps) {
  return (
    <div
      role={tone === "destructive" ? "alert" : "status"}
      className={cn(alertRecipe({ tone }), alertTextRecipe({ tone }), className)}
      {...props}
    >
      {icon && <span className="mt-0.5 shrink-0 [&_svg]:size-4">{icon}</span>}
      <div className="min-w-0 flex-1">
        {title && <p className={alertTextRecipe({ tone, part: "title" })}>{title}</p>}
        {children}
      </div>
      {actions}
    </div>
  );
}
