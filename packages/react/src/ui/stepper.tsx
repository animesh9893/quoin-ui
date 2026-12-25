import { cn, stepMarkerLabelRecipe, stepMarkerRecipe, type StepState } from "@animesh9893/quoin-core";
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
            <span className={cn("flex shrink-0 tabular-nums transition-colors duration-300", stepMarkerRecipe({ state }), stepMarkerLabelRecipe({ state }))}>
              {state === "complete" ? <Check className="size-3.5" strokeWidth={3} /> : index + 1}
            </span>
            <span
              className={cn(
                "truncate text-sm",
                // A phone has room for one name: the step you are on.
                state === "current" ? "font-medium" : "text-muted-foreground max-sm:sr-only",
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
            data-complete={state === "complete" ? "" : undefined}
            className="flex min-w-0 items-center gap-2 not-last:flex-1 not-last:after:h-0.5 not-last:after:min-w-3 not-last:after:flex-1 not-last:after:rounded-full not-last:after:bg-linear-to-r not-last:after:from-signal not-last:after:from-50% not-last:after:to-border not-last:after:to-50% not-last:after:bg-size-[200%_100%] not-last:after:bg-position-[100%_0] not-last:after:transition-[background-position] not-last:after:duration-600 not-last:after:ease-settle data-complete:after:bg-position-[0_0]"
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
