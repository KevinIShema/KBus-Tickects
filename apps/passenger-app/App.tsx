import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import QRCode from "react-native-qrcode-svg";

type TicketResponse = {
  id: string;
  bookingId: string;
  tripId: string;
  ticketRef: string;
  qrPayload: string;
  status: string;
  usedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  booking: {
    id: string;
    bookingRef: string;
    passengerName: string;
    phoneNumber: string;
    email?: string | null;
    passengerCount: number;
    totalAmountRwf: number;
    status: string;
  };
  trip: {
    id: string;
    departureTime: string;
    bookingClosesAt: string;
    priceRwf: number;
    capacity: number;
    status: string;
    operator: {
      tradingName: string;
    };
    route: {
      origin: string;
      destination: string;
      boardingPoint: string;
      dropoffPoint: string;
      estimatedMinutes?: number | null;
    };
    bus: {
      plateNumber: string;
      busType?: string | null;
      amenities: string[];
    };
  };
};

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:4000";

export default function App() {
  const [ticketRef, setTicketRef] = useState("");
  const [loading, setLoading] = useState(false);
  const [ticket, setTicket] = useState<TicketResponse | null>(null);

  async function loadTicket() {
    const cleanedTicketRef = ticketRef.trim();

    if (!cleanedTicketRef) {
      Alert.alert("Missing ticket reference", "Enter your ticket reference.");
      return;
    }

    setLoading(true);
    setTicket(null);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/tickets/${encodeURIComponent(cleanedTicketRef)}`
      );

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Ticket not found", JSON.stringify(data));
        return;
      }

      setTicket(data);
    } catch (error) {
      Alert.alert(
        "Connection error",
        "Could not connect to the K-BUS API. Check API server, Wi-Fi, IP address, and Windows Firewall."
      );
    } finally {
      setLoading(false);
    }
  }

  const qrValue = ticket?.qrPayload || ticket?.ticketRef || "";

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.appTitle}>K-BUS Passenger Ticket</Text>
        <Text style={styles.subtitle}>View your bus ticket and boarding QR code</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Ticket Reference</Text>

          <TextInput
            value={ticketRef}
            onChangeText={setTicketRef}
            placeholder="Example: TKT-MPH..."
            autoCapitalize="characters"
            style={styles.input}
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={loadTicket}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>Load Ticket</Text>
            )}
          </TouchableOpacity>
        </View>

        {ticket && (
          <View style={styles.ticketCard}>
            <View style={styles.ticketHeader}>
              <View>
                <Text style={styles.ticketTitle}>
                  {ticket.trip.route.origin} → {ticket.trip.route.destination}
                </Text>
                <Text style={styles.ticketSubtitle}>
                  {ticket.trip.operator.tradingName}
                </Text>
              </View>

              <View
                style={[
                  styles.statusBadge,
                  ticket.status === "VALID"
                    ? styles.statusValid
                    : styles.statusInvalid
                ]}
              >
                <Text style={styles.statusText}>{ticket.status}</Text>
              </View>
            </View>

            <View style={styles.qrBox}>
              <QRCode value={qrValue} size={220} />
              <Text style={styles.scanHint}>Show this QR code to the driver</Text>
            </View>

            <View style={styles.details}>
              <Text style={styles.detailLabel}>Passenger</Text>
              <Text style={styles.detailValue}>{ticket.booking.passengerName}</Text>

              <Text style={styles.detailLabel}>Passenger Count</Text>
              <Text style={styles.detailValue}>{ticket.booking.passengerCount}</Text>

              <Text style={styles.detailLabel}>Departure</Text>
              <Text style={styles.detailValue}>
                {new Date(ticket.trip.departureTime).toLocaleString()}
              </Text>

              <Text style={styles.detailLabel}>Boarding Point</Text>
              <Text style={styles.detailValue}>
                {ticket.trip.route.boardingPoint}
              </Text>

              <Text style={styles.detailLabel}>Drop-off Point</Text>
              <Text style={styles.detailValue}>
                {ticket.trip.route.dropoffPoint}
              </Text>

              <Text style={styles.detailLabel}>Bus</Text>
              <Text style={styles.detailValue}>
                {ticket.trip.bus.plateNumber}
                {ticket.trip.bus.busType ? ` · ${ticket.trip.bus.busType}` : ""}
              </Text>

              <Text style={styles.detailLabel}>Total Paid</Text>
              <Text style={styles.detailValue}>
                {ticket.booking.totalAmountRwf.toLocaleString()} RWF
              </Text>

              <Text style={styles.detailLabel}>Booking Reference</Text>
              <Text style={styles.detailValue}>{ticket.booking.bookingRef}</Text>

              <Text style={styles.detailLabel}>Ticket Reference</Text>
              <Text style={styles.detailValue}>{ticket.ticketRef}</Text>
            </View>
          </View>
        )}

        <Text style={styles.footer}>API: {API_BASE_URL}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a"
  },
  content: {
    padding: 20,
    paddingBottom: 40
  },
  appTitle: {
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "800",
    marginTop: 16
  },
  subtitle: {
    color: "#cbd5e1",
    marginTop: 6,
    marginBottom: 24
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 18,
    marginBottom: 20
  },
  label: {
    color: "#0f172a",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 14
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 12,
    alignItems: "center"
  },
  buttonDisabled: {
    opacity: 0.7
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700"
  },
  ticketCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 18
  },
  ticketHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 18
  },
  ticketTitle: {
    color: "#0f172a",
    fontSize: 22,
    fontWeight: "900"
  },
  ticketSubtitle: {
    color: "#64748b",
    marginTop: 4
  },
  statusBadge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6
  },
  statusValid: {
    backgroundColor: "#dcfce7"
  },
  statusInvalid: {
    backgroundColor: "#fee2e2"
  },
  statusText: {
    color: "#0f172a",
    fontWeight: "800"
  },
  qrBox: {
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 18,
    padding: 20,
    marginBottom: 18
  },
  scanHint: {
    color: "#475569",
    marginTop: 12,
    fontWeight: "600"
  },
  details: {
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingTop: 14
  },
  detailLabel: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    marginTop: 10
  },
  detailValue: {
    color: "#0f172a",
    fontSize: 16,
    marginTop: 3
  },
  footer: {
    color: "#94a3b8",
    fontSize: 12,
    marginTop: 24,
    textAlign: "center"
  }
});
