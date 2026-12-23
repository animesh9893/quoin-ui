import { cn, textRecipe } from "@animesh9893/quoin-core";
import { Pressable, Text, View } from "react-native";

export interface RadioGroupProps<Value extends string> {
  label: string;
  options: ReadonlyArray<{ value: Value; label: string; description?: string }>;
  value: Value;
  onValueChange: (value: Value) => void;
  className?: string;
}

export function RadioGroup<Value extends string>({ label, options, value, onValueChange, className }: RadioGroupProps<Value>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} className={cn("gap-3", className)}>
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityHint={option.description}
            accessibilityState={{ checked }}
            onPress={() => onValueChange(option.value)}
            className={cn("flex-row gap-3 rounded-lg border p-4", checked ? "border-signal bg-primary-soft" : "border-border bg-card")}
          >
            <View className={cn("h-5 w-5 items-center justify-center rounded-full border", checked ? "border-signal bg-signal" : "border-control bg-card")}>
              {checked && <View className="h-2 w-2 rounded-full bg-signal-foreground" />}
            </View>
            <View className="flex-1 gap-0.5">
              <Text className={textRecipe({ variant: "label" })}>{option.label}</Text>
              {option.description && <Text className={textRecipe({ variant: "small", muted: true })}>{option.description}</Text>}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
