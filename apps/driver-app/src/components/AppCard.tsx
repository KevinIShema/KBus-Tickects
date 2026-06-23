import { ReactNode } from "react";
import { StyleSheet, View, ViewProps } from "react-native";
import { colors } from "../constants/colors";

export default function AppCard({ children, style, ...props }: ViewProps & { children: ReactNode }) {
  return (
    <View style={[styles.card, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 18,
  },
});
