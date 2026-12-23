import { alertRecipe, alertTextRecipe, cn, type Tone } from "@animesh9893/quoin-core";
import { Text, View } from "react-native";

export interface AlertProps {
  tone?: Tone;
  title?: string;
  className?: string;
  children?: string;
}

export function Alert({ tone, title, className, children }: AlertProps) {
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" className={cn(alertRecipe({ tone }), className)}>
      <View className="flex-1 gap-0.5">
        {title && <Text className={alertTextRecipe({ tone, part: "title" })}>{title}</Text>}
        {children && <Text className={alertTextRecipe({ tone })}>{children}</Text>}
      </View>
    </View>
  );
}
