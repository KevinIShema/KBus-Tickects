import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { PrimaryButton, TextField } from "../../components";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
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
    const password   = cleanPassword(form.password);

    if (!identifier || !password) {
      showToast("Enter your phone/email and password.", "ERROR");
      return;
    }

    try {
      setSubmitting(true);
      await login(identifier, password);
      showToast("Signed in successfully.", "SUCCESS");
      navigation.navigate("MainTabs", { screen: "Search" });
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Sign in failed.", "ERROR");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={s.container}>
      <ScrollView
        contentContainerStyle={s.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Back ───────────────────────────────────────────────────── */}
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Text style={s.backBtnText}>← Back</Text>
        </TouchableOpacity>

        {/* ── Logo + heading ─────────────────────────────────────────── */}
        <View style={s.heroZone}>
          <View style={s.logoMark}>
            <Text style={s.logoMarkText}>K</Text>
          </View>
          <Text style={s.pageTitle}>Welcome back</Text>
          <Text style={s.pageSub}>Sign in to book and manage your tickets</Text>
        </View>

        {/* ── Form card ──────────────────────────────────────────────── */}
        <View style={s.card}>
          <TextField
            label="Phone number"
            keyboardType="default"
            value={form.identifier}
            onChangeText={(v) => setForm({ ...form, identifier: cleanLoginIdentifier(v) })}
            placeholder="0788 001 236"
            leftIcon="👤"
            autoFill="email"
          />

          <TextField
            label="Password"
            value={form.password}
            onChangeText={(v) => setForm({ ...form, password: cleanPassword(v) })}
            placeholder="Enter your password"
            secureTextEntry
            showSecureToggle
            leftIcon="🔒"
            autoFill="password"
          />

          {/* Forgot password — sits right under the password field */}
          <TouchableOpacity
            style={s.forgotRow}
            onPress={() => navigation.navigate("ForgotPassword")}
            activeOpacity={0.7}
          >
            <Text style={s.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <PrimaryButton
            label={submitting ? "Signing in…" : "Sign in"}
            onPress={handleLogin}
            loading={submitting}
            disabled={submitting}
            variant="primary"
          />

          {/* Divider */}
          <View style={s.dividerRow}>
            <View style={s.dividerLine} />
            <Text style={s.dividerText}>or</Text>
            <View style={s.dividerLine} />
          </View>

          {/* Register link */}
          <TouchableOpacity
            style={s.registerBtn}
            onPress={() => navigation.navigate("Register")}
            activeOpacity={0.8}
          >
            <Text style={s.registerBtnText}>Create a new account</Text>
          </TouchableOpacity>
        </View>

        <Text style={s.guestHint}>
          Just browsing?{" "}
          <Text
            style={s.guestHintLink}
            onPress={() => navigation.navigate("MainTabs", { screen: "Search" })}
          >
            Search trips as guest →
          </Text>
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f1923" },
  scroll:    { paddingHorizontal: 24, paddingBottom: 48 },

  backBtn:     { marginTop: 12, alignSelf: "flex-start" },
  backBtnText: { fontSize: 15, fontWeight: "700", color: "rgba(255,255,255,0.6)" },

  heroZone: { alignItems: "center", paddingTop: 28, paddingBottom: 28 },
  logoMark: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: "#1D4ED8",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.12)",
  },
  logoMarkText: { fontSize: 28, fontWeight: "900", color: "#ffffff" },
  pageTitle:    { fontSize: 24, fontWeight: "900", color: "#ffffff", letterSpacing: -0.5 },
  pageSub:      { fontSize: 13, color: "rgba(255,255,255,0.45)", marginTop: 6, textAlign: "center" },

  card: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
  },

  forgotRow: { alignSelf: "flex-end", marginTop: 8 },
  forgotText: { fontSize: 13, fontWeight: "700", color: "#2563EB" },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 4,
    gap: 10,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: "#E2E8F0" },
  dividerText: { fontSize: 13, color: "#94a3b8", fontWeight: "600" },

  registerBtn: {
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 8,
  },
  registerBtnText: { fontSize: 14, fontWeight: "700", color: "#1D4ED8" },

  guestHint: {
    fontSize: 13,
    color: "rgba(255,255,255,0.35)",
    textAlign: "center",
    marginTop: 4,
  },
  guestHintLink: { color: "#3EB97A", fontWeight: "700" },
});
