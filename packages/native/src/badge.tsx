import { badgeLabelRecipe, badgeRecipe, cn, type Tone } from "@animesh9893/quoin-core";
import { Text, View } from "react-native";

export function Badge({ tone, className, children }: { tone?: Tone; className?: string; children: string }) {
  return (
    <View className={cn(badgeRecipe({ tone }), className)}>
      <Text className={badgeLabelRecipe({ tone })}>{children}</Text>
    </View>
  );
}
