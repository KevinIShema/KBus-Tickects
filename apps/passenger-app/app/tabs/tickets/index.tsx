import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";

export default function MyTicketsScreen() {
  const router = useRouter();

  function openTicket(id: string) {
    router.push(`/tabs/tickets/${id}`);
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0f172a" }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ color: "#fff", fontSize: 24, fontWeight: "900", marginBottom: 20 }}>
          My Tickets
        </Text>

        {/* Placeholder ticket card */}
        <TouchableOpacity
          onPress={() => openTicket("123")}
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
          <Text style={{ color: "#cbd5e1", marginTop: 4 }}>Date: 2024-06-10</Text>
          <Text style={{ color: "#cbd5e1" }}>Seat: 12A</Text>
        </TouchableOpacity>

        {/* More placeholder cards can be added later */}
      </ScrollView>
    </View>
  );
}
