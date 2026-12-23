import { cn, inputRecipe, textRecipe } from "@animesh9893/quoin-core";
import { useState } from "react";
import { Text, TextInput, View, type TextInputProps } from "react-native";

export interface TextFieldProps extends Omit<TextInputProps, "editable"> {
  label: string;
  description?: string;
  error?: string;
  disabled?: boolean;
}

/**
 * Label, input and message in one. React Native cannot link a label to an input the way
 * the web does, so keeping them together is what makes the field readable by screen readers.
 */
export function TextField({ label, description, error, disabled, multiline, className, onFocus, onBlur, ...props }: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View className={cn("gap-1.5", disabled && "opacity-50")}>
      <Text className={textRecipe({ variant: "label" })}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error ?? description}
        accessibilityState={{ disabled }}
        editable={!disabled}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        placeholderTextColorClassName="accent-muted-foreground"
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        className={cn(
          inputRecipe({ size: "lg", invalid: Boolean(error) }),
          multiline && "h-28 py-3",
          focused && !error && "border-ring",
          className,
        )}
        {...props}
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" className="text-sm text-destructive-soft-foreground">
          {error}
        </Text>
      ) : (
        description && <Text className={textRecipe({ variant: "small", muted: true })}>{description}</Text>
      )}
    </View>
  );
}
