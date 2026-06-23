import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, TouchableOpacityProps } from "react-native";
import { colors } from "../constants/colors";

type ButtonVariant = "primary" | "secondary" | "success" | "danger" | "slate" | "outline";

type AppButtonProps = TouchableOpacityProps & {
  title: string;
  variant?: ButtonVariant;
  loading?: boolean;
};

const variantStyles: Record<ButtonVariant, { backgroundColor: string; borderColor?: string }> = {
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.secondary },
  success: { backgroundColor: colors.success },
  danger: { backgroundColor: colors.danger },
  slate: { backgroundColor: colors.slate },
  outline: { backgroundColor: "transparent", borderColor: colors.primary },
};

export default function AppButton({
  title,
  variant = "primary",
  loading = false,
  disabled,
  style,
  ...props
}: AppButtonProps) {
  const isDisabled = disabled || loading;
  const currentVariant = variantStyles[variant];
  const isOutline = variant === "outline";

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={[
        styles.button,
        currentVariant,
        isOutline && styles.outline,
        isDisabled && styles.disabled,
        style,
      ]}
      disabled={isDisabled}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={isOutline ? colors.primary : colors.textLight} />
      ) : (
        <Text style={[styles.text, isOutline && styles.outlineText]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  text: {
    color: colors.textLight,
    fontSize: 16,
    fontWeight: "700",
  },
  outline: {
    backgroundColor: "transparent",
  },
  outlineText: {
    color: colors.primary,
  },
  disabled: {
    opacity: 0.7,
  },
});
