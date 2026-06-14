import { View, Text, TextInput, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";

export default function CheckoutScreen() {
  const router = useRouter();

  const [passengerName, setPassengerName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  function handleConfirm() {
    // later: seat hold + checkout logic
    router.push("/tabs/search/ticket");
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#0f172a" }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ color: "#fff", fontSize: 24, fontWeight: "900", marginBottom: 20 }}>
          Checkout
        </Text>

        {/* Trip summary placeholder */}
        <View
          style={{
            backgroundColor: "#1e293b",
            padding: 16,
            borderRadius: 12,
            marginBottom: 20
          }}
        >
          <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700" }}>
            Kigali → Huye
          </Text>
          <Text style={{ color: "#cbd5e1", marginTop: 4 }}>Departure: 10:00 AM</Text>
          <Text style={{ color: "#cbd5e1" }}>Price: 2500 RWF</Text>
        </View>

        {/* Passenger name */}
        <Text style={{ color: "#fff", marginBottom: 6 }}>Passenger Name</Text>
        <TextInput
          style={{
            backgroundColor: "#fff",
            borderRadius: 10,
            padding: 12,
            marginBottom: 14
          }}
          placeholder="Enter passenger name"
          value={passengerName}
          onChangeText={setPassengerName}
        />

        {/* Phone number */}
        <Text style={{ color: "#fff", marginBottom: 6 }}>Phone Number</Text>
        <TextInput
          style={{
            backgroundColor: "#fff",
            borderRadius: 10,
            padding: 12,
            marginBottom: 20
          }}
          placeholder="07xxxxxxxx"
          keyboardType="phone-pad"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
        />

        {/* Confirm button */}
        <TouchableOpacity
          onPress={handleConfirm}
          style={{
            backgroundColor: "#16a34a",
            padding: 15,
            borderRadius: 12,
            alignItems: "center"
          }}
        >
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "800" }}>
            Confirm Booking
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
