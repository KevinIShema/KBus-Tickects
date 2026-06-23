import { useState } from "react";
import { Alert, StyleSheet, Text } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import AppButton from "../../components/AppButton";
import AppCard from "../../components/AppCard";
import AppTextInput from "../../components/AppTextInput";
import Screen from "../../components/Screen";
import { useAuth } from "../../context/AuthContext";
import { appStyles } from "../../styles/appStyles";
import type { RootStackParamList } from "../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "ChangePassword">;

export default function ChangePasswordScreen({ navigation }: Props) {
  const { changePassword, changingPassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  async function handleChangePassword() {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      Alert.alert("Missing details", "Enter your current password, new password, and confirm password.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      Alert.alert("Password mismatch", "New password and confirm password do not match.");
      return;
    }

    const result = await changePassword({ currentPassword, newPassword });

    if (!result.ok) {
      Alert.alert("Could not change password", result.message || "Try again.");
      return;
    }

    Alert.alert("Password changed", result.message || "Your password was changed successfully.");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmNewPassword("");
    navigation.goBack();
  }

  return (
    <Screen centered>
      <Text style={appStyles.title}>Change Password</Text>
      <Text style={appStyles.subtitle}>Use a private password that only you know.</Text>

      <AppCard style={styles.card}>
        <AppTextInput
          label="Current Password"
          placeholder="********"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          secureTextEntry
          autoComplete="password"
        />

        <AppTextInput
          label="New Password"
          placeholder="********"
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry
          autoComplete="new-password"
        />

        <AppTextInput
          label="Confirm New Password"
          placeholder="********"
          value={confirmNewPassword}
          onChangeText={setConfirmNewPassword}
          secureTextEntry
          autoComplete="new-password"
        />

        <AppButton title="Change Password" onPress={handleChangePassword} loading={changingPassword} />
        <AppButton title="Cancel" variant="outline" onPress={() => navigation.goBack()} style={styles.cancelButton} />
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 24,
  },
  cancelButton: {
    marginTop: 12,
  },
});
