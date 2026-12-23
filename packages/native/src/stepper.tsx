import { cn, progressFillRecipe, progressTrackRecipe, textRecipe } from "@animesh9893/quoin-core";
import { Text, View } from "react-native";

export interface StepperProps {
  steps: ReadonlyArray<{ id: string; label: string }>;
  /** Index of the current step. */
  current: number;
  className?: string;
}

/** Phones have no room for a row of labels, so this shows a bar and "Step 2 of 4". */
export function Stepper({ steps, current, className }: StepperProps) {
  const position = Math.min(current + 1, steps.length);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={steps[current]?.label}
      accessibilityValue={{ min: 1, max: steps.length, now: position, text: `Step ${position} of ${steps.length}` }}
      className={cn("gap-2", className)}
    >
      <Text className={textRecipe({ variant: "small", muted: true })}>
        Step {position} of {steps.length}
      </Text>
      <View className={progressTrackRecipe()}>
        <View className={progressFillRecipe()} style={{ width: `${(position / steps.length) * 100}%` }} />
      </View>
    </View>
  );
}
