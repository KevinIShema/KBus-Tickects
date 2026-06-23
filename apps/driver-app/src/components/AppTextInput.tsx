import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { colors } from "../constants/colors";
import { appStyles } from "../styles/appStyles";

type AppTextInputProps = TextInputProps & {
  label: string;
};

export default function AppTextInput({ label, style, ...props }: AppTextInputProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={appStyles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        selectionColor={colors.primary}
        cursorColor={colors.text}
        style={[styles.input, style]}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 10,
  },
  input: {
    minHeight: 58,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: 16,
    backgroundColor: colors.card,
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
});
