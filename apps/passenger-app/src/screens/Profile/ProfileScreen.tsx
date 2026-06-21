import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import { SafeAreaView, ScrollView, Text, View } from "react-native";
import { PrimaryButton, TextField } from "../../components";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { styles } from "../../styles/appStyles";
import type { RootStackParamList } from "../../types/navigation";
import {
  cleanEmail,
  cleanLocalPhoneInput,
  cleanName,
  isValidEmail,
  isValidName,
  validatePhoneNumber
} from "../../utils/validators";

export function ProfileScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { passengerUser, updateProfile, logout } = useAuth();
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ fullName: "", phoneNumber: "", email: "" });

  useEffect(() => {
    if (passengerUser) {
      setForm({
        fullName: passengerUser.fullName || "",
        phoneNumber: passengerUser.phoneNumber,
        email: passengerUser.email || ""
      });
    }
  }, [passengerUser]);

  async function handleUpdateProfile() {
    if (!passengerUser) return;

    const fullName = cleanName(form.fullName).trim();
    const phoneNumber = cleanLocalPhoneInput(form.phoneNumber, "RW");
    const phoneValidation = validatePhoneNumber(phoneNumber, "RW");
    const email = cleanEmail(form.email);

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

    try {
      setSaving(true);
      await updateProfile({
        fullName,
        phoneNumber: phoneValidation.localPhone,
        email
      });
      setEditing(false);
      showToast("Profile updated.", "SUCCESS");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not update profile.", "ERROR");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logout();
    showToast("Logged out.", "INFO");
    navigation.navigate("MainTabs", { screen: "Search" });
  }

  if (!passengerUser) {
    return (
      <SafeAreaView style={styles.centeredContainer}>
        <Text style={styles.authPromptTitle}>Passenger Profile</Text>
        <Text style={styles.authPromptText}>Login or create an account to manage your profile.</Text>
        <PrimaryButton label="Login" onPress={() => navigation.navigate("Login")} />
        <Text style={styles.switchText} onPress={() => navigation.navigate("Register")}>
          Create account
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.appTitle}>Profile</Text>
        <Text style={styles.subtitle}>Manage your passenger account.</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            Welcome, {passengerUser.fullName || passengerUser.phoneNumber}
          </Text>

          <Text style={styles.mutedText}>Payment prompts will use: {passengerUser.phoneNumber}</Text>
          {passengerUser.email ? <Text style={styles.mutedText}>Email: {passengerUser.email}</Text> : null}

          <View style={styles.rowGap}>
            <PrimaryButton
              label={editing ? "Cancel Edit" : "Edit Profile"}
              onPress={() => setEditing(!editing)}
            />
            <PrimaryButton label="Logout" onPress={handleLogout} />
          </View>

          {editing && (
            <View style={styles.profileEditBox}>
              <TextField
                label="Full Name"
                value={form.fullName}
                onChangeText={(value: string) => setForm({ ...form, fullName: cleanName(value) })}
              />

              <TextField
                label="Phone Number"
                value={form.phoneNumber}
                onChangeText={(value: string) =>
                  setForm({ ...form, phoneNumber: cleanLocalPhoneInput(value, "RW") })
                }
                keyboardType="phone-pad"
              />

              <TextField
                label="Email"
                value={form.email}
                onChangeText={(value: string) => setForm({ ...form, email: cleanEmail(value) })}
                keyboardType="email-address"
              />

              <PrimaryButton
                label="Save Profile"
                onPress={handleUpdateProfile}
                loading={saving}
                disabled={saving}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
