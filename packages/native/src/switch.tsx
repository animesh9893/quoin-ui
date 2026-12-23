import { cn, textRecipe } from "@animesh9893/quoin-core";
import { Pressable, Text, View } from "react-native";

export interface SwitchProps {
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/** The whole row is the touch target. */
export function Switch({ label, description, checked, onCheckedChange, disabled, className }: SwitchProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={description}
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={() => onCheckedChange(!checked)}
      className={cn("min-h-11 flex-row items-center gap-3", disabled && "opacity-50", className)}
    >
      <View className="flex-1">
        <Text className={textRecipe({ variant: "label" })}>{label}</Text>
        {description && <Text className={textRecipe({ variant: "small", muted: true })}>{description}</Text>}
      </View>
      <View className={cn("h-7 w-12 justify-center rounded-full p-0.5", checked ? "items-end bg-signal" : "items-start bg-control")}>
        <View className="h-6 w-6 rounded-full bg-card" />
      </View>
    </Pressable>
  );
}
