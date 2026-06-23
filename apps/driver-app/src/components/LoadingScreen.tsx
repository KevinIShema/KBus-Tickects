import { ActivityIndicator, StyleSheet, Text } from "react-native";
import Screen from "./Screen";
import { colors } from "../constants/colors";

export default function LoadingScreen() {
  return (
    <Screen centered>
      <ActivityIndicator color={colors.textLight} size="large" />
      <Text style={styles.text}>Restoring driver session...</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: {
    color: colors.textLight,
    textAlign: "center",
    marginTop: 14,
  },
});
