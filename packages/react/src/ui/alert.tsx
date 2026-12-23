import { cn, type Tone } from "@animesh9893/quoin-core";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

export interface AlertProps extends Omit<ComponentProps<"div">, "title"> {
  tone?: Tone;
  title?: ReactNode;
  /** Replaces the default icon for the tone. */
  icon?: ReactNode;
  /** Buttons shown at the end. */
  actions?: ReactNode;
}

const toneStyle: Record<Tone, { tile: string; icon: ReactNode }> = {
  neutral: { tile: "bg-secondary text-secondary-foreground", icon: <Info /> },
  primary: { tile: "bg-primary-soft text-primary-soft-foreground", icon: <Info /> },
  success: { tile: "bg-success-soft text-success-soft-foreground", icon: <CircleCheck /> },
  warning: { tile: "bg-warning-soft text-warning-soft-foreground", icon: <TriangleAlert /> },
  destructive: { tile: "bg-destructive-soft text-destructive-soft-foreground", icon: <CircleAlert /> },
};

/** Destructive alerts interrupt screen readers; other tones wait their turn. */
export function Alert({ tone = "neutral", title, icon, actions, className, children, ...props }: AlertProps) {
  return (
    <div
      role={tone === "destructive" ? "alert" : "status"}
      className={cn("flex flex-wrap items-center gap-3 rounded-xl bg-card p-3 text-sm shadow-card", className)}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-9 shrink-0 items-center justify-center self-start rounded-lg [&_svg]:size-4.5",
          toneStyle[tone].tile,
        )}
      >
        {icon ?? toneStyle[tone].icon}
      </span>
      <div className="min-w-40 flex-1">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={title ? "text-muted-foreground" : undefined}>{children}</div>}
      </div>
      {actions}
    </div>
  );
}
