import { useState } from "react";
import { Alert, StyleSheet, Text } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { sendForgotPasswordEmail } from "../../api/driverApi";
import AppButton from "../../components/AppButton";
import AppCard from "../../components/AppCard";
import AppTextInput from "../../components/AppTextInput";
import Screen from "../../components/Screen";
import { colors } from "../../constants/colors";
import { getReadableApiError } from "../../utils/apiError";
import { appStyles } from "../../styles/appStyles";
import type { RootStackParamList } from "../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "ForgotPassword">;

export default function ForgotPasswordScreen({ navigation }: Props) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSendResetEmail() {
    if (!email.trim()) {
      Alert.alert("Email required", "Enter your account email.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      await sendForgotPasswordEmail(email);
      setMessage("Password reset link sent to your email.");
      Alert.alert("Email Sent", "Check your inbox for the password reset link.");
    } catch (error) {
      Alert.alert("Error", getReadableApiError((error as { data?: unknown })?.data));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen centered>
      <Text style={appStyles.title}>Forgot Password</Text>
      <Text style={appStyles.subtitle}>Enter your account email to receive a reset link.</Text>

      <AppCard style={styles.card}>
        <AppTextInput
          label="Account Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />

        <AppButton title="Send Reset Email" onPress={handleSendResetEmail} loading={loading} />

        {!!message && <Text style={styles.successMessage}>{message}</Text>}

        <AppButton
          title="Back To Login"
          variant="outline"
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        />
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 24,
  },
  successMessage: {
    color: colors.success,
    textAlign: "center",
    marginTop: 12,
    fontWeight: "700",
  },
  backButton: {
    marginTop: 12,
  },
});
