import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  type ViewStyle,
  type TextStyle,
} from "react-native";

// ─── Variant definitions ───────────────────────────────────────────────────
//
//  primary  → blue  — default for Login, Register, Confirm, Submit
//  success  → green — Search buses CTA, main booking action
//  momo     → amber — Pay with MoMo (matches MTN MoMo brand colour)
//  danger   → red   — Destructive actions e.g. Cancel booking
//  ghost    → outline only — secondary / lower-emphasis actions
//
// All existing <PrimaryButton> calls without a variant= prop keep working
// exactly as before (falls through to 'primary').
// ──────────────────────────────────────────────────────────────────────────

export type ButtonVariant = "primary" | "success" | "momo" | "danger" | "ghost";

interface Props {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  /** Override margin/width from the call-site when needed */
  style?: ViewStyle;
}

export function PrimaryButton({
  label,
  onPress,
  variant = "primary",
  disabled,
  loading,
  style,
}: Props) {
  const isGhost = variant === "ghost";

  return (
    <TouchableOpacity
      style={[
        styles.base,
        variantButton[variant],
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={isGhost ? "#1D4ED8" : "#ffffff"} />
      ) : (
        <Text style={[styles.label, variantLabel[variant]]}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}

// ─── Base styles shared by every variant ──────────────────────────────────
const styles = StyleSheet.create({
  base: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 14,
    minHeight: 52,
  } as ViewStyle,

  label: {
    fontWeight: "900",
    fontSize: 16,
    letterSpacing: 0.2,
  } as TextStyle,

  disabled: {
    opacity: 0.55,
  } as ViewStyle,
});

// ─── Per-variant button backgrounds ───────────────────────────────────────
const variantButton: Record<ButtonVariant, ViewStyle> = {
  primary: {
    backgroundColor: "#1D4ED8",                      // blue
  },
  success: {
    backgroundColor: "#3EB97A",                      // green
  },
  momo: {
    backgroundColor: "#F59E0B",                      // MTN amber
    // Subtle shadow to make it feel like a payment CTA
    shadowColor: "#F59E0B",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 5,
  },
  danger: {
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  ghost: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.22)",
  },
};

// ─── Per-variant label colours ─────────────────────────────────────────────
const variantLabel: Record<ButtonVariant, TextStyle> = {
  primary: { color: "#ffffff" },
  success: { color: "#ffffff" },
  momo:    { color: "#431407" },    // dark brown on amber — better contrast
  danger:  { color: "#DC2626" },
  ghost:   { color: "#ffffff" },
};
