import { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/colors";

type DriverHeaderProps = {
  title: string;
  subtitle?: string;
  note?: string;
  actions?: ReactNode;
};

export default function DriverHeader({ title, subtitle, note, actions }: DriverHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.textBlock}>
        <Text style={styles.title}>{title}</Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        {!!note && <Text style={styles.note}>{note}</Text>}
      </View>
      {!!actions && <View style={styles.actions}>{actions}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 12,
    marginTop: 16,
    marginBottom: 24,
  },
  textBlock: {
    gap: 4,
  },
  title: {
    color: colors.textLight,
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    color: colors.mutedLight,
  },
  note: {
    color: colors.info,
    fontWeight: "700",
  },
  actions: {
    gap: 10,
  },
});
