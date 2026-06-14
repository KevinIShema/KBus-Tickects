// import React, { useState } from "react";
// import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
// import { styles } from "../styles";
// import { API_BASE_URL } from "../config";

// export default function ResetPasswordScreen({ route, navigation }) {
//   const { token } = route.params;

//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [message, setMessage] = useState("");

//   async function resetPassword() {
//     if (password !== confirmPassword) {
//       setMessage("Passwords do not match");
//       return;
//     }

//     setLoading(true);
//     setMessage("");

//     try {
//       const response = await fetch(
//         `${API_BASE_URL}/api/auth/reset-password-email`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             token,
//             newPassword: password
//           })
//         }
//       );

//       const data = await response.json();
//       setMessage(data.message);
//     } catch {
//       setMessage("Failed to reset password");
//     }

//     setLoading(false);
//   }

//   return (
//     <View style={styles.container}>
//       <Text style={styles.appTitle}>Update Password</Text>

//       <View style={styles.card}>
//         <Text style={styles.label}>New Password</Text>
//         <TextInput
//           secureTextEntry
//           value={password}
//           onChangeText={setPassword}
//           style={styles.input}
//         />

//         <Text style={styles.label}>Confirm Password</Text>
//         <TextInput
//           secureTextEntry
//           value={confirmPassword}
//           onChangeText={setConfirmPassword}
//           style={styles.input}
//         />

//         <TouchableOpacity
//           style={[styles.button, loading && styles.buttonDisabled]}
//           onPress={resetPassword}
//           disabled={loading}
//         >
//           {loading ? (
//             <ActivityIndicator color="#fff" />
//           ) : (
//             <Text style={styles.buttonText}>Update Password</Text>
//           )}
//         </TouchableOpacity>

//         {message !== "" && (
//           <Text style={{ marginTop: 12, color: "#22c55e" }}>
//             {message}
//           </Text>
//         )}
//       </View>
//     </View>
//   );
// }
