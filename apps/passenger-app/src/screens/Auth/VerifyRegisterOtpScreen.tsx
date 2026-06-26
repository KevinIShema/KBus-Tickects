import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useRef, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { apiRequest } from "../../api/passengerApi";
import { PrimaryButton } from "../../components";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { styles } from "../../styles/appStyles";
import type { RootStackParamList } from "../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "VerifyRegisterOtp">;

const OTP_LENGTH = 6;
const RESEND_SECONDS = 180;

export function VerifyRegisterOtpScreen({ navigation, route }: Props) {
  const { register } = useAuth();
  const { showToast } = useToast();
  const { registration } = route.params;
  const { phoneNumber } = registration;

  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(""));
  const [submitting, setSubmitting] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(RESEND_SECONDS);

  const inputs = useRef<Array<TextInput | null>>([]);

  const code = digits.join("");
  const canVerify = code.length === OTP_LENGTH && digits.every(Boolean);

  useEffect(() => {
    if (resendSeconds <= 0) return;

    const timer = setTimeout(() => {
      setResendSeconds((current) => current - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [resendSeconds]);

  function updateDigit(value: string, index: number) {
    const cleanValue = value.replace(/\D/g, "").slice(-1);

    const nextDigits = [...digits];
    nextDigits[index] = cleanValue;
    setDigits(nextDigits);

    if (cleanValue && index < OTP_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }
  }

  function handleBackspace(value: string, index: number) {
    if (value || index === 0) return;

    inputs.current[index - 1]?.focus();

    const nextDigits = [...digits];
    nextDigits[index - 1] = "";
    setDigits(nextDigits);
  }

  async function resendOtp() {
    if (resendSeconds > 0 || submitting) return;

    try {
      setSubmitting(true);

      await apiRequest("/api/verification/send-register-otp", {
        method: "POST",
        body: JSON.stringify({ phoneNumber })
      });

      setDigits(Array(OTP_LENGTH).fill(""));
      setResendSeconds(RESEND_SECONDS);
      inputs.current[0]?.focus();

      showToast("OTP resent successfully.", "SUCCESS");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not resend OTP.", "ERROR");
    } finally {
      setSubmitting(false);
    }
  }

  async function verifyOtpAndCreateAccount() {
    if (!canVerify) {
      showToast("Enter the 6-digit OTP code.", "ERROR");
      return;
    }

    try {
      setSubmitting(true);

      await apiRequest("/api/verification/verify-register-otp", {
        method: "POST",
        body: JSON.stringify({
          phoneNumber,
          code
        })
      });

      await register(registration);

      showToast("Account created successfully.", "SUCCESS");

      navigation.navigate("MainTabs", {
        screen: "Search"
      });
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Could not verify OTP or create account.",
        "ERROR"
      );
    } finally {
      setSubmitting(false);
    }
  }

  const hiddenPhone =
    phoneNumber.length >= 4
      ? `${phoneNumber.slice(0, 4)} ... ${phoneNumber.slice(-3)}`
      : phoneNumber;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.authContent}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.authHeader}>
          <Text style={styles.authTitle}>Verify phone number</Text>

          <View style={styles.progressDots}>
            <View style={[styles.progressDot, styles.progressDotActive]} />
            <View style={[styles.progressDot, styles.progressDotActive]} />
          </View>
        </View>

        <View style={styles.otpCard}>
          <Text style={styles.sectionTitle}>Enter the OTP sent to your phone</Text>

          <Text style={styles.mutedText}>
            We sent a 6-digit code to <Text style={styles.boldText}>{hiddenPhone}</Text>
          </Text>

          <View style={styles.otpRow}>
            {digits.map((digit, index) => (
              <TextInput
                key={index}
                ref={(input) => {
                  inputs.current[index] = input;
                }}
                value={digit}
                onChangeText={(value) => updateDigit(value, index)}
                onKeyPress={({ nativeEvent }) => {
                  if (nativeEvent.key === "Backspace") {
                    handleBackspace(digit, index);
                  }
                }}
                keyboardType="number-pad"
                maxLength={1}
                style={[styles.otpInput, digit ? styles.otpInputFilled : undefined]}
                textAlign="center"
              />
            ))}
          </View>

          <Text style={styles.resendText}>
            Didn’t get it?{" "}
            {resendSeconds > 0 ? (
              <Text style={styles.resendDisabled}>
                Resend in {Math.floor(resendSeconds / 60)}:{String(resendSeconds % 60).padStart(2, "0")}
              </Text>
            ) : (
              <Text style={styles.resendLink} onPress={resendOtp}>
                Resend code
              </Text>
            )}
          </Text>

          <PrimaryButton
            label="Verify OTP & Create Account"
            onPress={verifyOtpAndCreateAccount}
            loading={submitting}
            disabled={submitting || !canVerify}
          />

          <Text style={styles.stepHint}>Step 2 of 2 · Verify phone → Create account</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
