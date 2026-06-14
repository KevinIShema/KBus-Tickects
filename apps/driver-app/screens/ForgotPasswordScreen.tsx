// import React, { useState } from "react";
// import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
// import { styles } from "../styles";
// import { API_BASE_URL } from "../config";

// export default function ForgotPasswordScreen({ navigation }) {
//   const [email, setEmail] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [message, setMessage] = useState("");

//   async function sendResetLink() {
//     setLoading(true);
//     setMessage("");

//     try {
//       const response = await fetch(
//         `${API_BASE_URL}/api/auth/forgot-password-email`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ email })
//         }
//       );

//       const data = await response.json();

//       setMessage(
//         data.message ||
//         "If the email exists, a reset link has been sent."
//       );
//     } catch {
//       setMessage("Failed to send reset email");
//     }

//     setLoading(false);
//   }

//   return (
//     <View style={styles.container}>
//       <Text style={styles.appTitle}>Reset Driver Password</Text>

//       <View style={styles.card}>
//         <Text style={styles.label}>Email Address</Text>

//         <TextInput
//           value={email}
//           onChangeText={setEmail}
//           autoCapitalize="none"
//           keyboardType="email-address"
//           style={styles.input}
//         />

//         <TouchableOpacity
//           style={[styles.button, loading && styles.buttonDisabled]}
//           onPress={sendResetLink}
//           disabled={loading}
//         >
//           {loading ? (
//             <ActivityIndicator color="#fff" />
//           ) : (
//             <Text style={styles.buttonText}>Send Reset Link</Text>
//           )}
//         </TouchableOpacity>

//         {message !== "" && (
//           <Text style={{ marginTop: 12, color: "#22c55e" }}>
//             {message}
//           </Text>
//         )}
//       </View>

//       <TouchableOpacity onPress={() => navigation.goBack()}>
//         <Text style={{ color: "#2563EB", marginTop: 20 }}>Back to Login</Text>
//       </TouchableOpacity>
//     </View>
//   );
// }
