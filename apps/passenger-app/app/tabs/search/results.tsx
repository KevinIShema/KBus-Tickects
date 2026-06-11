import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";

export default function SearchResultsScreen() {
  const router = useRouter();

  function goToCheckout() {
    // later: pass selected trip data
    router.push("/tabs/search/checkout");
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0f172a" }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ color: "#fff", fontSize: 24, fontWeight: "900", marginBottom: 20 }}>
          Available Trips
        </Text>

        {/* Placeholder trip card */}
        <View
          style={{
            backgroundColor: "#1e293b",
            padding: 16,
            borderRadius: 12,
            marginBottom: 16
          }}
        >
          <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700" }}>
            Kigali → Huye
          </Text>
          <Text style={{ color: "#cbd5e1", marginTop: 4 }}>Departure: 10:00 AM</Text>
          <Text style={{ color: "#cbd5e1" }}>Price: 2500 RWF</Text>

          <TouchableOpacity
            onPress={goToCheckout}
            style={{
              backgroundColor: "#2563eb",
              padding: 12,
              borderRadius: 10,
              marginTop: 12,
              alignItems: "center"
            }}
          >
            <Text style={{ color: "#fff", fontWeight: "800" }}>Select Trip</Text>
          </TouchableOpacity>
        </View>

        {/* More placeholder cards can be added later */}
      </ScrollView>
    </View>
  );
}
