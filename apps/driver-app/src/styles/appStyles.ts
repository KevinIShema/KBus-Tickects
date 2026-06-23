import { StyleSheet } from "react-native";
import { colors } from "../constants/colors";

export const appStyles = StyleSheet.create({
  title: {
    color: colors.textLight,
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.mutedLight,
    marginTop: 6,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 8,
  },
  helperText: {
    color: colors.muted,
    fontSize: 12,
    textAlign: "center",
    marginTop: 14,
  },
  footer: {
    color: colors.footer,
    fontSize: 12,
    marginTop: 24,
    textAlign: "center",
  },
});
