import React from "react";
import { StyleSheet, Text, View } from "react-native";

export function TicketNumber({
  label,
  value
}: {
  label: string;
  value?: string | null;
}) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{formatPublicNumber(value)}</Text>
    </View>
  );
}

function formatPublicNumber(value?: string | null) {
  if (!value) return "N/A";

  const clean = value.replace(/\D/g, "");

  if (clean.length === 8) {
    return `${clean.slice(0, 4)} ${clean.slice(4)}`;
  }

  return value;
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 10
  },
  label: {
    color: "#64748b",
    fontSize: 13,
    fontWeight: "800"
  },
  value: {
    color: "#0f172a",
    fontSize: 20,
    fontWeight: "900",
    marginTop: 3
  }
});
