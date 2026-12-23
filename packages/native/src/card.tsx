import { cardRecipe, cn } from "@animesh9893/quoin-core";
import { View, type ViewProps } from "react-native";

export function Card({ className, ...props }: ViewProps) {
  return <View className={cn(cardRecipe(), "gap-3 p-4", className)} {...props} />;
}

export function Separator({ className }: { className?: string }) {
  return <View className={cn("h-px w-full bg-border", className)} />;
}
