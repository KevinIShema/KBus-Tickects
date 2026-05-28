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

  const clean = String(value).replace(/\D/g, "");

  if (clean.length === 8) {
    return `${clean.slice(0, 4)} ${clean.slice(4)}`;
  }

  return String(value);
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 10,
    alignItems: "center"
  },
  label: {
    color: "#94a3b8",
    fontSize: 15,
    fontWeight: "900"
  },
  value: {
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "900",
    marginTop: 8,
    letterSpacing: 2
  }
});