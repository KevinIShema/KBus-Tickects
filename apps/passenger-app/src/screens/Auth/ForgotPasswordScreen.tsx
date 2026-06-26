// import type { NativeStackScreenProps } from "@react-navigation/native-stack";
// import { useState } from "react";
// import { SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
// import { apiRequest } from "../../api/passengerApi";
// import { PrimaryButton, TextField } from "../../components";
// import { useToast } from "../../context/ToastContext";
// import { styles } from "../../styles/appStyles";
// import type { RootStackParamList } from "../../types/navigation";
// import { cleanLocalPhoneInput, validatePhoneNumber } from "../../utils/validators";

// type Props = NativeStackScreenProps<RootStackParamList, "ForgotPassword">;

// export function ForgotPasswordScreen({ navigation }: Props) {
//   const { showToast } = useToast();
//   const [phoneNumber, setPhoneNumber] = useState("");
//   const [submitting, setSubmitting] = useState(false);

//   async function sendOtp() {
//     const cleanedPhone = cleanLocalPhoneInput(phoneNumber, "RW");
//     const phoneValidation = validatePhoneNumber(cleanedPhone, "RW");

//     if (!phoneValidation.isValid) {
//       showToast(
//         phoneValidation.message || "Enter a valid phone number.",
//         "ERROR"
//       );
//       return;
//     }

//     try {
//       setSubmitting(true);

//       await apiRequest("/api/verification/send-reset-otp", {
//         method: "POST",
//         body: JSON.stringify({
//           phoneNumber: phoneValidation.localPhone
//         })
//       });

//       showToast("OTP sent successfully.", "SUCCESS");

//       navigation.navigate("VerifyResetOtp", {
//         phoneNumber: phoneValidation.localPhone
//       });
//     } catch (error) {
//       showToast(
//         error instanceof Error ? error.message : "Failed to send OTP.",
//         "ERROR"
//       );
//     } finally {
//       setSubmitting(false);
//     }
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView contentContainerStyle={styles.authContent}>
//         <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
//           <Text style={styles.backButtonText}>← Back</Text>
//         </TouchableOpacity>

//         <View style={styles.authHeader}>
//           <Text style={styles.authTitle}>Reset password</Text>
//           <Text style={styles.authSubtitle}>
//             Enter your phone number and we will send you a verification code.
//           </Text>
//         </View>

//         <View style={styles.card}>
//           <Text style={styles.sectionTitle}>Forgot Password</Text>

//           <TextField
//             label="Phone Number"
//             value={phoneNumber}
//             onChangeText={(value: string) =>
//               setPhoneNumber(cleanLocalPhoneInput(value, "RW"))
//             }
//             placeholder="0788001236"
//             keyboardType="phone-pad"
//           />

//           <PrimaryButton
//             label="Send OTP"
//             onPress={sendOtp}
//             loading={submitting}
//             disabled={submitting}
//           />

//           <Text style={styles.stepHint}>Step 1 of 3 · Phone verification</Text>

//           <Text style={styles.switchText} onPress={() => navigation.navigate("Login")}>
//             Back to Login
//           </Text>
//         </View>
//       </ScrollView>
//     </SafeAreaView>
//   );
// }




import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { apiRequest } from "../../api/passengerApi";
import { PrimaryButton, TextField } from "../../components";
import { useToast } from "../../context/ToastContext";
import { styles } from "../../styles/appStyles";
import type { RootStackParamList } from "../../types/navigation";
import { cleanLocalPhoneInput, validatePhoneNumber } from "../../utils/validators";

type Props = NativeStackScreenProps<RootStackParamList, "ForgotPassword">;

export function ForgotPasswordScreen({ navigation }: Props) {
  const { showToast } = useToast();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function sendOtp() {
    const cleanedPhone = cleanLocalPhoneInput(phoneNumber, "RW");
    const phoneValidation = validatePhoneNumber(cleanedPhone, "RW");

    if (!phoneValidation.isValid) {
      showToast(phoneValidation.message || "Enter a valid phone number.", "ERROR");
      return;
    }

    try {
      setSubmitting(true);

      await apiRequest("/api/verification/send-reset-otp", {
        method: "POST",
        body: JSON.stringify({
          phoneNumber: phoneValidation.localPhone
        })
      });

      showToast("OTP sent successfully.", "SUCCESS");

      navigation.navigate("VerifyResetOtp", {
        phoneNumber: phoneValidation.localPhone
      });
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Failed to send OTP.", "ERROR");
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
          <Text style={styles.authTitle}>Reset password</Text>
          <Text style={styles.authSubtitle}>
            Enter your phone number and we will send you a verification code.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Forgot Password</Text>

          <TextField
            label="Phone Number"
            value={phoneNumber}
            onChangeText={(value: string) =>
              setPhoneNumber(cleanLocalPhoneInput(value, "RW"))
            }
            placeholder="0788001236"
            keyboardType="phone-pad"
          />

          <PrimaryButton
            label="Send OTP"
            onPress={sendOtp}
            loading={submitting}
            disabled={submitting}
          />

          <Text style={styles.stepHint}>Step 1 of 3 · Phone verification</Text>

          <Text style={styles.switchText} onPress={() => navigation.navigate("Login")}>
            Back to Login
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
