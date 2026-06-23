import { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/colors";

type InfoRowProps = {
  label: string;
  value?: ReactNode;
  light?: boolean;
};

export default function InfoRow({ label, value = "N/A", light = false }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <Text style={[styles.label, light && styles.lightLabel]}>{label}</Text>
      <Text style={[styles.value, light && styles.lightValue]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: 2,
    marginBottom: 8,
  },
  label: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  value: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  lightLabel: {
    color: colors.mutedLight,
  },
  lightValue: {
    color: colors.textLight,
  },
});
