import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { PrimaryButton, TextField } from "../../components";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { styles } from "../../styles/appStyles";
import type { RootStackParamList } from "../../types/navigation";
import {
  cleanEmail,
  cleanLocalPhoneInput,
  cleanName,
  cleanPassword,
  isValidEmail,
  isValidName,
  isValidPassword,
  validatePhoneNumber
} from "../../utils/validators";

type Props = NativeStackScreenProps<RootStackParamList, "Register">;

export function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  async function handleRegister() {
    const fullName = cleanName(form.fullName).trim();
    const phoneNumber = cleanLocalPhoneInput(form.phoneNumber, "RW");
    const phoneValidation = validatePhoneNumber(phoneNumber, "RW");
    const email = cleanEmail(form.email);
    const password = cleanPassword(form.password);
    const confirmPassword = cleanPassword(form.confirmPassword);

    if (!fullName || !phoneNumber || !email || !password || !confirmPassword) {
      showToast("Fill all registration fields.", "ERROR");
      return;
    }

    if (!isValidName(fullName)) {
      showToast("Enter a valid full name.", "ERROR");
      return;
    }

    if (!phoneValidation.isValid) {
      showToast(phoneValidation.message || "Enter a valid phone number.", "ERROR");
      return;
    }

    if (!isValidEmail(email)) {
      showToast("Enter a valid email address.", "ERROR");
      return;
    }

    if (!isValidPassword(password)) {
      showToast("Password must be at least 8 characters.", "ERROR");
      return;
    }

    if (password !== confirmPassword) {
      showToast("Passwords do not match.", "ERROR");
      return;
    }

    try {
      setSubmitting(true);
      await register({
        fullName,
        phoneNumber: phoneValidation.localPhone,
        email,
        password,
        confirmPassword
      });
      showToast("Account created successfully.", "SUCCESS");
      navigation.navigate("MainTabs", { screen: "Search" });
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not create account.", "ERROR");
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

        <Text style={styles.appTitle}>Create Account</Text>
        <Text style={styles.subtitle}>Save your details and manage your tickets.</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Passenger Details</Text>

          <TextField
            label="Full Name"
            value={form.fullName}
            onChangeText={(value: string) => setForm({ ...form, fullName: cleanName(value) })}
            placeholder="Your full name"
          />

          <TextField
            label="Phone Number"
            value={form.phoneNumber}
            onChangeText={(value: string) =>
              setForm({ ...form, phoneNumber: cleanLocalPhoneInput(value, "RW") })
            }
            placeholder="0788001236"
            keyboardType="phone-pad"
          />

          <TextField
            label="Email"
            value={form.email}
            onChangeText={(value: string) => setForm({ ...form, email: cleanEmail(value) })}
            placeholder="email@example.com"
            keyboardType="email-address"
          />

          <TextField
            label="Password"
            value={form.password}
            onChangeText={(value: string) => setForm({ ...form, password: cleanPassword(value) })}
            placeholder="Minimum 8 characters"
            secureTextEntry
          />

          <TextField
            label="Confirm Password"
            value={form.confirmPassword}
            onChangeText={(value: string) =>
              setForm({ ...form, confirmPassword: cleanPassword(value) })
            }
            placeholder="Confirm password"
            secureTextEntry
          />

          <PrimaryButton
            label="Create Account"
            onPress={handleRegister}
            loading={submitting}
            disabled={submitting}
          />

          <Text style={styles.switchText} onPress={() => navigation.navigate("Login")}>
            Already have an account? Login
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
