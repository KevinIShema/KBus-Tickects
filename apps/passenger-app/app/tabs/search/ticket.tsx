import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";

export default function TicketScreen() {
  const router = useRouter();

  function goBackHome() {
    router.replace("/tabs/search");
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0f172a", padding: 20 }}>
      <Text style={{ color: "#fff", fontSize: 26, fontWeight: "900", marginBottom: 20 }}>
        Your Ticket
      </Text>

      {/* Ticket container */}
      <View
        style={{
          backgroundColor: "#1e293b",
          padding: 20,
          borderRadius: 16,
          marginBottom: 30
        }}
      >
        <Text style={{ color: "#fff", fontSize: 20, fontWeight: "800" }}>
          Kigali → Huye
        </Text>

        <Text style={{ color: "#cbd5e1", marginTop: 8 }}>
          Departure: 10:00 AM
        </Text>

        <Text style={{ color: "#cbd5e1", marginTop: 4 }}>
          Seat: 12A
        </Text>

        <Text style={{ color: "#cbd5e1", marginTop: 4 }}>
          Price: 2500 RWF
        </Text>

        <Text style={{ color: "#cbd5e1", marginTop: 4 }}>
          Booking Ref: KBUS-123456
        </Text>

        {/* Placeholder QR box */}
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

      {/* Back to home */}
      <TouchableOpacity
        onPress={goBackHome}
        style={{
          backgroundColor: "#2563eb",
          padding: 15,
          borderRadius: 12,
          alignItems: "center"
        }}
      >
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "800" }}>
          Back to Search
        </Text>
      </TouchableOpacity>
    </View>
  );
}
