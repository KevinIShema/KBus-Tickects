import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { apiRequest } from "../../api/passengerApi";
import { PrimaryButton, TextField } from "../../components";
import { useToast } from "../../context/ToastContext";
import { styles } from "../../styles/appStyles";
import type { RootStackParamList } from "../../types/navigation";
import { cleanPassword, isValidPassword } from "../../utils/validators";

type Props = NativeStackScreenProps<RootStackParamList, "ResetPassword">;

export function ResetPasswordScreen({ navigation, route }: Props) {
  const { showToast } = useToast();
  const { phoneNumber, code, resetToken } = route.params;

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function changePassword() {
    const cleanedPassword = cleanPassword(newPassword);
    const cleanedConfirmPassword = cleanPassword(confirmPassword);

    if (!cleanedPassword || !cleanedConfirmPassword) {
      showToast("Enter and confirm your new password.", "ERROR");
      return;
    }

    if (!isValidPassword(cleanedPassword)) {
      showToast("Password must be at least 8 characters.", "ERROR");
      return;
    }

    if (cleanedPassword !== cleanedConfirmPassword) {
      showToast("Passwords do not match.", "ERROR");
      return;
    }

    try {
      setSubmitting(true);

      await apiRequest("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify(
          resetToken
            ? {
                phoneNumber,
                resetToken,
                newPassword: cleanedPassword
              }
            : {
                phoneNumber,
                code,
                newPassword: cleanedPassword
              }
        )
      });

      showToast("Password changed successfully. Please login.", "SUCCESS");

      navigation.reset({
        index: 0,
        routes: [{ name: "Login" }]
      });
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Password reset failed.", "ERROR");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.authContent}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.authHeader}>
          <Text style={styles.authTitle}>Create new password</Text>

          <View style={styles.progressDots}>
            <View style={[styles.progressDot, styles.progressDotActive]} />
            <View style={[styles.progressDot, styles.progressDotActive]} />
            <View style={[styles.progressDot, styles.progressDotActive]} />
          </View>

          <Text style={styles.authSubtitle}>
            Your OTP is verified. Now set a secure password for your account.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Set Password</Text>

          <TextField
            label="New Password"
            value={newPassword}
            onChangeText={(value: string) => setNewPassword(cleanPassword(value))}
            placeholder="Minimum 8 characters"
            secureTextEntry
          />

          <TextField
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={(value: string) => setConfirmPassword(cleanPassword(value))}
            placeholder="Confirm password"
            secureTextEntry
          />

          <PrimaryButton
            label="Save New Password"
            onPress={changePassword}
            loading={submitting}
            disabled={submitting}
          />

          <Text style={styles.stepHint}>Step 3 of 3 · Password reset</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
