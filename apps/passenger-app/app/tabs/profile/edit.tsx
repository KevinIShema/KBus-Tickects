import { View, Text, TextInput, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";

export default function EditProfileScreen() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");

  function saveChanges() {
    // later: update profile logic
    router.back();
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0f172a" }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ color: "#fff", fontSize: 26, fontWeight: "900", marginBottom: 20 }}>
          Edit Profile
        </Text>

        {/* Full name */}
        <Text style={{ color: "#fff", marginBottom: 6 }}>Full Name</Text>
        <TextInput
          style={{
            backgroundColor: "#fff",
            borderRadius: 10,
            padding: 12,
            marginBottom: 14
          }}
          placeholder="Enter full name"
          value={fullName}
          onChangeText={setFullName}
        />

        {/* Phone number */}
        <Text style={{ color: "#fff", marginBottom: 6 }}>Phone Number</Text>
        <TextInput
          style={{
            backgroundColor: "#fff",
            borderRadius: 10,
            padding: 12,
            marginBottom: 14
          }}
          placeholder="07xxxxxxxx"
          keyboardType="phone-pad"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
        />

        {/* Email */}
        <Text style={{ color: "#fff", marginBottom: 6 }}>Email</Text>
        <TextInput
          style={{
            backgroundColor: "#fff",
            borderRadius: 10,
            padding: 12,
            marginBottom: 20
          }}
          placeholder="email@example.com"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        {/* Save button */}
        <TouchableOpacity
          onPress={saveChanges}
          style={{
            backgroundColor: "#16a34a",
            padding: 15,
            borderRadius: 12,
            alignItems: "center"
          }}
        >
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "800" }}>
            Save Changes
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
