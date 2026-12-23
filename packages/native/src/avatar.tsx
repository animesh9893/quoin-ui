import { avatarLabelRecipe, avatarRecipe, cn, type AvatarVariants } from "@animesh9893/quoin-core";
import { useState } from "react";
import { Image, Text, View } from "react-native";

export interface AvatarProps extends AvatarVariants {
  name: string;
  src?: string;
  className?: string;
}

export function Avatar({ name, src, size, className }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words.at(-1) : undefined].map((w) => [...(w ?? "")][0] ?? "").join("");
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={name} className={cn(avatarRecipe({ size }), className)}>
      {src && src !== failedSrc ? (
        <Image source={{ uri: src }} onError={() => setFailedSrc(src)} className="h-full w-full" />
      ) : (
        <Text className={avatarLabelRecipe({ size })}>{initials.toUpperCase()}</Text>
      )}
    </View>
  );
}
