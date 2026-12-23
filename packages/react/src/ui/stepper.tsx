import { cn, stepMarkerLabelRecipe, stepMarkerRecipe, type StepState } from "@quoin-ui/core";
import { Check } from "lucide-react";
import { focusRing } from "./styles";

export interface StepperProps {
  steps: ReadonlyArray<{ id: string; label: string }>;
  /** Index of the current step. */
  current: number;
  /** Makes finished steps clickable. */
  onStepSelect?: (id: string) => void;
  className?: string;
}

export function Stepper({ steps, current, onStepSelect, className }: StepperProps) {
  return (
    <ol aria-label="Progress" className={cn("flex items-center gap-2", className)}>
      {steps.map((step, index) => {
        const state: StepState = index < current ? "complete" : index === current ? "current" : "upcoming";
        const content = (
          <>
            <span className={cn("flex shrink-0", stepMarkerRecipe({ state }), stepMarkerLabelRecipe({ state }))}>
              {state === "complete" ? <Check className="size-3.5" strokeWidth={3} /> : index + 1}
            </span>
            <span
              className={cn(
                "truncate text-sm max-sm:sr-only",
                state === "current" ? "font-medium" : "text-muted-foreground",
              )}
            >
              {step.label}
            </span>
          </>
        );
        return (
          <li
            key={step.id}
            aria-current={state === "current" ? "step" : undefined}
            className="flex min-w-0 items-center gap-2 not-last:flex-1 not-last:after:h-px not-last:after:min-w-3 not-last:after:flex-1 not-last:after:bg-border"
          >
            {state === "complete" && onStepSelect ? (
              <button
                type="button"
                onClick={() => onStepSelect(step.id)}
                className={cn("flex min-w-0 cursor-pointer items-center gap-2 rounded-full hover:underline", focusRing)}
              >
                {content}
              </button>
            ) : (
              content
            )}
          </li>
        );
      })}
    </ol>
  );
}
