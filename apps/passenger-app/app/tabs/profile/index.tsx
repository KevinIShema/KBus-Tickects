import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";

export default function ProfileScreen() {
  const router = useRouter();

  function goToEdit() {
    router.push("/tabs/profile/edit");
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0f172a", padding: 20 }}>
      <Text style={{ color: "#fff", fontSize: 26, fontWeight: "900", marginBottom: 20 }}>
        Profile
      </Text>

      {/* Placeholder user info */}
      <View
        style={{
          backgroundColor: "#1e293b",
          padding: 20,
          borderRadius: 16,
          marginBottom: 30
        }}
      >
        <Text style={{ color: "#fff", fontSize: 18, fontWeight: "800" }}>
          Full Name: John Doe
        </Text>

        <Text style={{ color: "#cbd5e1", marginTop: 8 }}>
          Phone: 0788000000
        </Text>

        <Text style={{ color: "#cbd5e1", marginTop: 4 }}>
          Email: johndoe@example.com
        </Text>
      </View>

      {/* Edit button */}
      <TouchableOpacity
        onPress={goToEdit}
        style={{
          backgroundColor: "#2563eb",
          padding: 15,
          borderRadius: 12,
          alignItems: "center"
        }}
      >
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "800" }}>
          Edit Profile
        </Text>
      </TouchableOpacity>
    </View>
  );
}
