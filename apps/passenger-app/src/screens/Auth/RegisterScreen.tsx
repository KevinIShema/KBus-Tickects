import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { apiRequest } from "../../api/passengerApi";
import { PrimaryButton, TextField } from "../../components";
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

type RegistrationPayload = {
  fullName: string;
  phoneNumber: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export function RegisterScreen({ navigation }: Props) {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  function validateForm(): RegistrationPayload | null {
    const fullName = cleanName(form.fullName).trim();
    const phoneNumber = cleanLocalPhoneInput(form.phoneNumber, "RW");
    const phoneValidation = validatePhoneNumber(phoneNumber, "RW");
    const email = cleanEmail(form.email);
    const password = cleanPassword(form.password);
    const confirmPassword = cleanPassword(form.confirmPassword);

    if (!fullName || !phoneNumber || !email || !password || !confirmPassword) {
      showToast("Fill all registration fields.", "ERROR");
      return null;
    }

    if (!isValidName(fullName)) {
      showToast("Enter a valid full name.", "ERROR");
      return null;
    }

    if (!phoneValidation.isValid) {
      showToast(phoneValidation.message || "Enter a valid phone number.", "ERROR");
      return null;
    }

    if (!isValidEmail(email)) {
      showToast("Enter a valid email address.", "ERROR");
      return null;
    }

    if (!isValidPassword(password)) {
      showToast("Password must be at least 8 characters.", "ERROR");
      return null;
    }

    if (password !== confirmPassword) {
      showToast("Passwords do not match.", "ERROR");
      return null;
    }

    return {
      fullName,
      phoneNumber: phoneValidation.localPhone,
      email,
      password,
      confirmPassword
    };
  }

  async function handleCreateAccount() {
    const registration = validateForm();

    if (!registration) return;

    try {
      setSubmitting(true);

      await apiRequest("/api/verification/send-register-otp", {
        method: "POST",
        body: JSON.stringify({
          phoneNumber: registration.phoneNumber
        })
      });

      showToast("OTP sent successfully.", "SUCCESS");

      navigation.navigate("VerifyRegisterOtp", {
        registration
      });
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not send OTP.", "ERROR");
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
        <Text style={styles.subtitle}>
          Fill your details. We will verify your phone number before creating your account.
        </Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Passenger Details</Text>

          <TextField
            label="Full Name"
            value={form.fullName}
            onChangeText={(value: string) =>
              setForm({
                ...form,
                fullName: cleanName(value)
              })
            }
            placeholder="Your full name"
          />

          <TextField
            label="Phone Number"
            value={form.phoneNumber}
            onChangeText={(value: string) =>
              setForm({
                ...form,
                phoneNumber: cleanLocalPhoneInput(value, "RW")
              })
            }
            placeholder="0788001236"
            keyboardType="phone-pad"
          />

          <TextField
            label="Email"
            value={form.email}
            onChangeText={(value: string) =>
              setForm({
                ...form,
                email: cleanEmail(value)
              })
            }
            placeholder="email@example.com"
            keyboardType="email-address"
          />

          <TextField
            label="Password"
            value={form.password}
            onChangeText={(value: string) =>
              setForm({
                ...form,
                password: cleanPassword(value)
              })
            }
            placeholder="Minimum 8 characters"
            secureTextEntry
          />

          <TextField
            label="Confirm Password"
            value={form.confirmPassword}
            onChangeText={(value: string) =>
              setForm({
                ...form,
                confirmPassword: cleanPassword(value)
              })
            }
            placeholder="Confirm password"
            secureTextEntry
          />

          <PrimaryButton
            label="Create Account"
            onPress={handleCreateAccount}
            loading={submitting}
            disabled={submitting}
          />

          <Text style={styles.stepHint}>Step 1 of 2 · Details → Phone verification</Text>

          <Text style={styles.switchText} onPress={() => navigation.navigate("Login")}>
            Already have an account? Login
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
