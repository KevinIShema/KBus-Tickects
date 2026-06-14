import { View, Text, TouchableOpacity } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function TicketDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  function goBack() {
    router.back();
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0f172a", padding: 20 }}>
      <Text style={{ color: "#fff", fontSize: 26, fontWeight: "900", marginBottom: 20 }}>
        Ticket Details
      </Text>

      <View
        style={{
          backgroundColor: "#1e293b",
          padding: 20,
          borderRadius: 16,
          marginBottom: 30
        }}
      >
        <Text style={{ color: "#fff", fontSize: 18, fontWeight: "800" }}>
          Ticket ID: {id}
        </Text>

        <Text style={{ color: "#cbd5e1", marginTop: 8 }}>
          Kigali → Huye
        </Text>

        <Text style={{ color: "#cbd5e1", marginTop: 4 }}>
          Date: 2024-06-10
        </Text>

        <Text style={{ color: "#cbd5e1", marginTop: 4 }}>
          Seat: 12A
        </Text>

        <Text style={{ color: "#cbd5e1", marginTop: 4 }}>
          Price: 2500 RWF
        </Text>

        {/* QR placeholder */}
        <View
          style={{
            backgroundColor: "#0f172a",
            height: 160,
            borderRadius: 12,
            marginTop: 20,
            justifyContent: "center",
            alignItems: "center"
          }}
        >
          <Text style={{ color: "#64748b" }}>QR CODE</Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={goBack}
        style={{
          backgroundColor: "#2563eb",
          padding: 15,
          borderRadius: 12,
          alignItems: "center"
        }}
      >
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "800" }}>
          Back
        </Text>
      </TouchableOpacity>
    </View>
  );
}
