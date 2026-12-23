import { Field as BaseField } from "@base-ui/react/field";
import { cn } from "@animesh9893/quoin-core";
import type { ReactNode } from "react";

export interface FieldProps {
  label: ReactNode;
  description?: ReactNode;
  /** Error message. Marks the control invalid and links the message to it. */
  error?: ReactNode;
  name?: string;
  disabled?: boolean;
  /** `inline` puts the control before its label, for checkboxes and switches. */
  layout?: "stacked" | "inline";
  className?: string;
  children: ReactNode;
}

/** Label, help text and error for any single control. Ids and ARIA are wired automatically. */
export function Field({
  label,
  description,
  error,
  name,
  disabled,
  layout = "stacked",
  className,
  children,
}: FieldProps) {
  const labelNode = <BaseField.Label className={cn("text-sm font-medium", layout === "inline" && "leading-6")}>{label}</BaseField.Label>;
  const descriptionNode = description && (
    <BaseField.Description className="text-sm text-muted-foreground">{description}</BaseField.Description>
  );
  const errorNode = (
    <BaseField.Error match={Boolean(error)} className="text-sm text-destructive-soft-foreground transition-[opacity,translate] duration-300 ease-settle data-starting-style:-translate-y-1 data-starting-style:opacity-0">
      {error}
    </BaseField.Error>
  );
  return (
    <BaseField.Root
      name={name}
      disabled={disabled}
      invalid={Boolean(error)}
      className={cn("data-disabled:opacity-60", layout === "stacked" ? "flex flex-col gap-1.5" : "flex items-start gap-3", className)}
    >
      {layout === "stacked" ? (
        <>
          {labelNode}
          {children}
          {descriptionNode}
          {errorNode}
        </>
      ) : (
        <>
          <div className="flex h-6 items-center">{children}</div>
          <div className="flex flex-col">
            {labelNode}
            {descriptionNode}
            {errorNode}
          </div>
        </>
      )}
    </BaseField.Root>
  );
}
