import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";

export default function SearchScreen() {
  const router = useRouter();

  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");

  async function handleSearch() {
    if (!origin || !destination || !date) {
      Alert.alert("Missing fields", "Please fill all fields before searching.");
      return;
    }

    // ⭐ THIS IS WHERE YOUR REAL API LOGIC WILL GO
    // Example:
    // const trips = await searchTrips(origin, destination, date);

    // For now, navigate to results
    router.push("/tabs/search/results");
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0f172a", padding: 20 }}>
      <Text style={{ color: "#fff", fontSize: 24, fontWeight: "900", marginBottom: 20 }}>
        Search Trips
      </Text>

      <Text style={{ color: "#fff", marginBottom: 6 }}>From</Text>
      <TextInput
        style={{
          backgroundColor: "#fff",
          borderRadius: 10,
          padding: 12,
          marginBottom: 14
        }}
        placeholder="Origin"
        value={origin}
        onChangeText={setOrigin}
      />

      <Text style={{ color: "#fff", marginBottom: 6 }}>To</Text>
      <TextInput
        style={{
          backgroundColor: "#fff",
          borderRadius: 10,
          padding: 12,
          marginBottom: 14
        }}
        placeholder="Destination"
        value={destination}
        onChangeText={setDestination}
      />

      <Text style={{ color: "#fff", marginBottom: 6 }}>Date</Text>
      <TextInput
        style={{
          backgroundColor: "#fff",
          borderRadius: 10,
          padding: 12,
          marginBottom: 20
        }}
        placeholder="YYYY-MM-DD"
        value={date}
        onChangeText={setDate}
      />

      <TouchableOpacity
        onPress={handleSearch}
        style={{
          backgroundColor: "#2563eb",
          padding: 15,
          borderRadius: 12,
          alignItems: "center"
        }}
      >
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "800" }}>
          Search
        </Text>
      </TouchableOpacity>
    </View>
  );
}
