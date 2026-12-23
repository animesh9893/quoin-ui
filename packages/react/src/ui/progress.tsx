import { Progress as BaseProgress } from "@base-ui/react/progress";
import { cn, progressFillRecipe, progressTrackRecipe } from "@animesh9893/quoin-core";

export interface ProgressProps {
  /** 0–100, or `null` while the amount is unknown. */
  value: number | null;
  label: string;
  /** Show the label and percentage above the bar. */
  showLabel?: boolean;
  className?: string;
}

export function Progress({ value, label, showLabel = false, className }: ProgressProps) {
  return (
    <BaseProgress.Root value={value} className={cn("flex flex-col gap-1.5", className)}>
      <div className={showLabel ? "flex justify-between text-sm" : "sr-only"}>
        <BaseProgress.Label className="font-medium">{label}</BaseProgress.Label>
        <BaseProgress.Value className="tabular-nums text-muted-foreground" />
      </div>
      <BaseProgress.Track className={cn(progressTrackRecipe(), "shadow-well")}>
        <BaseProgress.Indicator
          className={cn(
            progressFillRecipe(),
            "transition-[width] duration-700 ease-settle data-indeterminate:w-1/3 data-indeterminate:animate-pulse",
          )}
        />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}
