import { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import AppButton from "../../components/AppButton";
import AppCard from "../../components/AppCard";
import AppTextInput from "../../components/AppTextInput";
import Screen from "../../components/Screen";
import { API_BASE_URL } from "../../constants/config";
import { useAuth } from "../../context/AuthContext";
import { appStyles } from "../../styles/appStyles";
import type { RootStackParamList } from "../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const { login, loggingIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert("Login required", "Enter your email and password.");
      return;
    }

    const result = await login({ email, password });

    if (!result.ok) {
      Alert.alert("Login failed", result.message || "Could not login.");
    }
  }

  return (
    <Screen centered>
      <Text style={appStyles.title}>K-BUS Driver Scanner</Text>
      <Text style={appStyles.subtitle}>Login to verify passenger boarding</Text>

      <AppCard style={styles.card}>
        <AppTextInput
          label="Email Address"
          placeholder="Your Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />

        <AppTextInput
          label="Password"
          placeholder="********"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password"
        />

        <AppButton title="Login" onPress={handleLogin} loading={loggingIn} style={styles.button} />

        <AppButton
          title="Forgot Password?"
          variant="outline"
          onPress={() => navigation.navigate("ForgotPassword")}
          style={styles.secondaryButton}
        />
      </AppCard>

    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 24,
  },
  button: {
    marginTop: 10,
  },
  secondaryButton: {
    marginTop: 12,
  },
});
