import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { PrimaryButton, TextField } from "../../components";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { styles } from "../../styles/appStyles";
import type { RootStackParamList } from "../../types/navigation";
import { cleanLoginIdentifier, cleanPassword } from "../../utils/validators";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ identifier: "", password: "" });

  async function handleLogin() {
    const identifier = cleanLoginIdentifier(form.identifier);
    const password = cleanPassword(form.password);

    if (!identifier || !password) {
      showToast("Enter phone/email and password.", "ERROR");
      return;
    }

    try {
      setSubmitting(true);
      await login(identifier, password);
      showToast("Logged in successfully.", "SUCCESS");
      navigation.navigate("MainTabs", { screen: "Search" });
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Login failed.", "ERROR");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.appTitle}>Passenger Login</Text>
        <Text style={styles.subtitle}>Login before booking your bus ticket.</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Login</Text>

          <TextField
            label="Phone Number or Email"
            keyboardType="default"
            value={form.identifier}
            onChangeText={(value: string) =>
              setForm({ ...form, identifier: cleanLoginIdentifier(value) })
            }
            placeholder="0788001236"
          />

          <TextField
            label="Password"
            value={form.password}
            onChangeText={(value: string) =>
              setForm({ ...form, password: cleanPassword(value) })
            }
            placeholder="Enter password"
            secureTextEntry
          />

          <PrimaryButton
            label="Login"
            onPress={handleLogin}
            loading={submitting}
            disabled={submitting}
          />

          <Text style={styles.switchText} onPress={() => navigation.navigate("ForgotPassword")}>
            Forgot Password?
          </Text>

          <Text style={styles.switchText} onPress={() => navigation.navigate("Register")}>
            New passenger? Create account
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
