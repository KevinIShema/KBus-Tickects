import { useMemo, useState } from "react";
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

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:4000";

type TripSearchResult = {
  id: string;
  operator: {
    id: string;
    tradingName: string;
  };
  route: {
    id: string;
    origin: string;
    destination: string;
    boardingPoint: string;
    dropoffPoint: string;
    estimatedMinutes?: number | null;
  };
  bus: {
    id: string;
    busType?: string | null;
    amenities: string[];
  };
  departureTime: string;
  bookingClosesAt: string;
  priceRwf: number;
  capacity: number;
  availableSeats: number;
  status: string;
};

// passenger tickect validation response

type PassengerTicket = {
  ticketNumber?: string | null;
  bookingNumber?: string | null;
  passengerName: string;
  phoneNumber: string;
  email?: string | null;
  passengerCount: number;
  totalAmountRwf: number;
  qrPayload: string;
  status: string;
  route: {
    origin: string;
    destination: string;
    boardingPoint: string;
    dropoffPoint: string;
  };
  trip: {
    departureTime: string;
    bookingClosesAt: string;
    busPlateNumber: string;
    busType?: string | null;
  };
  operator: {
    id: string;
    tradingName: string;
    legalName: string;
    phoneNumber?: string | null;
  };
  operatorReceipt: {
    receiptNumber: string;
    verificationCode: string;
    sellerName: string;
    sellerTin: string;
    amountRwf: number;
    taxCategory: string;
  };
  smsFallback: {
    phoneNumber: string;
    message: string;
  };
};





type CheckoutResponse = {
  booking: {
    id: string;
    bookingNumber?: string | null;
    bookingRef?: string;
    passengerName: string;
    phoneNumber: string;
    passengerCount: number;
    totalAmountRwf: number;
    status: string;
  };
  payment: {
    id: string;
    provider: string;
    providerRef: string;
    amountRwf: number;
    status: string;
  };
  ticket: {
    id: string;
    ticketNumber?: string | null;
    ticketRef?: string;
    qrPayload: string;
    status: string;
  };
  passengerReceipt?: {
    invoiceNumber: string;
    verificationCode: string;
    sellerName: string;
    sellerTin: string;
    amountRwf: number;
    taxCategory: string;
  };
  passengerTicket?: PassengerTicket;
  message: string;
};

type Step = "SEARCH" | "CHECKOUT" | "TICKET";

function formatRwf(amount: number) {
  return `${amount.toLocaleString()} RWF`;
}

function formatPublicNumber(value?: string | null) {
  if (!value) {
    return "Pending";
  }

  if (value.length === 8) {
    return `${value.slice(0, 4)} ${value.slice(4)}`;
  }

  return value;
}

// Helper functions 

function getTicketNumber(result: CheckoutResponse | null) {
  return (
    result?.passengerTicket?.ticketNumber ||
    result?.ticket?.ticketNumber ||
    "Pending"
  );
}

function getBookingNumber(result: CheckoutResponse | null) {
  return (
    result?.passengerTicket?.bookingNumber ||
    result?.booking?.bookingNumber ||
    "Pending"
  );
}

function getReceiptNumber(result: CheckoutResponse | null) {
  return (
    result?.passengerTicket?.operatorReceipt?.receiptNumber ||
    result?.passengerReceipt?.invoiceNumber ||
    "Pending"
  );
}


export default function App() {
  const [step, setStep] = useState<Step>("SEARCH");

  const [origin, setOrigin] = useState("Kigali");
  const [destination, setDestination] = useState("Musanze");
  const [date, setDate] = useState("2026-06-01");
  const [passengers, setPassengers] = useState("1");

  const [searching, setSearching] = useState(false);
  const [trips, setTrips] = useState<TripSearchResult[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<TripSearchResult | null>(null);

  const [passengerName, setPassengerName] = useState("Test Passenger");
  const [phoneNumber, setPhoneNumber] = useState("0788000000");
  const [email, setEmail] = useState("passenger@example.test");
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState<CheckoutResponse | null>(null);

  const passengerCount = useMemo(() => {
    const parsed = Number(passengers);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  }, [passengers]);

  async function searchTrips() {
    if (!origin.trim() || !destination.trim() || !date.trim()) {
      Alert.alert("Missing search info", "Enter origin, destination, and date.");
      return;
    }

    setSearching(true);
    setTrips([]);
    setSelectedTrip(null);
    setCheckoutResult(null);

    try {
      const query = new URLSearchParams({
        origin: origin.trim(),
        destination: destination.trim(),
        date: date.trim(),
        passengers: String(passengerCount)
      });

      const response = await fetch(`${API_BASE_URL}/api/search/trips?${query.toString()}`);
      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Search failed", JSON.stringify(data));
        return;
      }

      setTrips(data);
    } catch {
      Alert.alert(
        "Connection error",
        "Could not connect to the API. Make sure API is running and your phone is on the same Wi-Fi."
      );
    } finally {
      setSearching(false);
    }
  }

  function selectTrip(trip: TripSearchResult) {
    setSelectedTrip(trip);
    setStep("CHECKOUT");
  }

  async function completeCheckout() {
    if (!selectedTrip) {
      Alert.alert("No trip selected", "Select a trip first.");
      return;
    }

    if (!passengerName.trim() || !phoneNumber.trim()) {
      Alert.alert("Missing passenger info", "Enter passenger name and phone number.");
      return;
    }

    setCheckingOut(true);

    try {
      const seatHoldResponse = await fetch(`${API_BASE_URL}/api/seat-holds`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          tripId: selectedTrip.id,
          phoneNumber: phoneNumber.trim(),
          passengerCount
        })
      });

      const seatHoldData = await seatHoldResponse.json();

      if (!seatHoldResponse.ok) {
        Alert.alert("Seat hold failed", JSON.stringify(seatHoldData));
        return;
      }

      const checkoutResponse = await fetch(`${API_BASE_URL}/api/checkout/confirm`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          seatHoldId: seatHoldData.id,
          passengerName: passengerName.trim(),
          phoneNumber: phoneNumber.trim(),
          email: email.trim() || undefined
        })
      });

      const checkoutData = await checkoutResponse.json();

      if (!checkoutResponse.ok) {
        Alert.alert("Checkout failed", JSON.stringify(checkoutData));
        return;
      }

      setCheckoutResult(checkoutData);
      setStep("TICKET");
    } catch {
      Alert.alert(
        "Connection error",
        "Could not complete checkout. Check API server and Wi-Fi connection."
      );
    } finally {
      setCheckingOut(false);
    }
  }

  function resetFlow() {
    setStep("SEARCH");
    setSelectedTrip(null);
    setCheckoutResult(null);
    setTrips([]);
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.appTitle}>K-BUS Tickets</Text>
        <Text style={styles.subtitle}>Book bus tickets before reaching the station</Text>

        {step === "SEARCH" && (
          <>
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Search Trips</Text>

              <Text style={styles.label}>From</Text>
              <TextInput value={origin} onChangeText={setOrigin} style={styles.input} />

              <Text style={styles.label}>To</Text>
              <TextInput value={destination} onChangeText={setDestination} style={styles.input} />

              <Text style={styles.label}>Date</Text>
              <TextInput
                value={date}
                onChangeText={setDate}
                placeholder="YYYY-MM-DD"
                style={styles.input}
              />

              <Text style={styles.label}>Passengers</Text>
              <TextInput
                value={passengers}
                onChangeText={setPassengers}
                keyboardType="number-pad"
                style={styles.input}
              />

              <TouchableOpacity
                style={[styles.button, searching && styles.buttonDisabled]}
                onPress={searchTrips}
                disabled={searching}
              >
                {searching ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.buttonText}>Search Available Buses</Text>
                )}
              </TouchableOpacity>
            </View>

            {trips.length > 0 && (
              <View style={styles.resultsContainer}>
                <Text style={styles.resultsTitle}>{trips.length} trip(s) found</Text>

                {trips.map((trip) => (
                  <TouchableOpacity
                    key={trip.id}
                    style={styles.tripCard}
                    onPress={() => selectTrip(trip)}
                  >
                    <View style={styles.tripHeader}>
                      <Text style={styles.tripTitle}>
                        {trip.route.origin} → {trip.route.destination}
                      </Text>
                      <Text style={styles.price}>{formatRwf(trip.priceRwf)}</Text>
                    </View>

                    <Text style={styles.tripText}>Operator: {trip.operator.tradingName}</Text>
                    <Text style={styles.tripText}>
                      Departure: {new Date(trip.departureTime).toLocaleString()}
                    </Text>
                    <Text style={styles.tripText}>Boarding: {trip.route.boardingPoint}</Text>
                    <Text style={styles.tripText}>Drop-off: {trip.route.dropoffPoint}</Text>
                    <Text style={styles.tripText}>Seats left: {trip.availableSeats}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {!searching && trips.length === 0 && (
              <Text style={styles.emptyText}>Search for trips posted by operators.</Text>
            )}
          </>
        )}

        {step === "CHECKOUT" && selectedTrip && (
          <>
            <TouchableOpacity style={styles.backButton} onPress={() => setStep("SEARCH")}>
              <Text style={styles.backButtonText}>← Back to search</Text>
            </TouchableOpacity>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Confirm Booking</Text>

              <View style={styles.summaryBox}>
                <Text style={styles.summaryTitle}>
                  {selectedTrip.route.origin} → {selectedTrip.route.destination}
                </Text>
                <Text style={styles.summaryText}>
                  {new Date(selectedTrip.departureTime).toLocaleString()}
                </Text>
                <Text style={styles.summaryText}>{selectedTrip.operator.tradingName}</Text>
                <Text style={styles.summaryText}>
                  {passengerCount} passenger(s) × {formatRwf(selectedTrip.priceRwf)}
                </Text>
                <Text style={styles.totalText}>
                  Total: {formatRwf(selectedTrip.priceRwf * passengerCount)}
                </Text>
              </View>

              <Text style={styles.label}>Passenger Name</Text>
              <TextInput
                value={passengerName}
                onChangeText={setPassengerName}
                style={styles.input}
              />

              <Text style={styles.label}>Phone Number</Text>
              <TextInput
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
                style={styles.input}
              />

              <Text style={styles.label}>Email Optional</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />

              <TouchableOpacity
                style={[styles.payButton, checkingOut && styles.buttonDisabled]}
                onPress={completeCheckout}
                disabled={checkingOut}
              >
                {checkingOut ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.buttonText}>Mock Pay with MoMo & Get Ticket</Text>
                )}
              </TouchableOpacity>

              <Text style={styles.smallNote}>
                In production, this button will trigger the MoMo PIN prompt.
              </Text>
            </View>
          </>
        )}

        {step === "TICKET" && checkoutResult && selectedTrip && (
          <>
            <View style={styles.ticketCard}>
              <Text style={styles.ticketTitle}>Ticket Confirmed</Text>
              <Text style={styles.ticketSubtitle}>{checkoutResult.message}</Text>

              <View style={styles.qrBox}>
                <QRCode value={checkoutResult.ticket.qrPayload} size={220} />
                <Text style={styles.scanHint}>Show this QR code to the driver</Text>
              </View>

              <View style={styles.details}>
                <Text style={styles.detailLabel}>Passenger</Text>
                <Text style={styles.detailValue}>{checkoutResult.booking.passengerName}</Text>

                <Text style={styles.detailLabel}>Route</Text>
                <Text style={styles.detailValue}>
                  {selectedTrip.route.origin} → {selectedTrip.route.destination}
                </Text>

                <Text style={styles.detailLabel}>Departure</Text>
                <Text style={styles.detailValue}>
                  {new Date(selectedTrip.departureTime).toLocaleString()}
                </Text>

                <Text style={styles.detailLabel}>Passenger Count</Text>
                <Text style={styles.detailValue}>{checkoutResult.booking.passengerCount}</Text>

                <Text style={styles.detailLabel}>Total Fare Paid</Text>
                <Text style={styles.detailValue}>
                  {formatRwf(checkoutResult.booking.totalAmountRwf)}
                </Text>

                <Text style={styles.detailLabel}>Operator / Seller</Text>
                <Text style={styles.detailValue}>
                  {checkoutResult.passengerReceipt?.sellerName || selectedTrip.operator.tradingName}
                </Text>

                {checkoutResult.passengerReceipt && (
                  <>
                    <Text style={styles.detailLabel}>Seller TIN</Text>
                    <Text style={styles.detailValue}>
                      {checkoutResult.passengerReceipt.sellerTin}
                    </Text>

                    <Text style={styles.detailLabel}>EBM Receipt Number</Text>
                    <Text style={styles.detailValue}>
                      {checkoutResult.passengerReceipt.invoiceNumber}
                    </Text>

                    <Text style={styles.detailLabel}>EBM Verification Code</Text>
                    <Text style={styles.detailValue}>
                      {checkoutResult.passengerReceipt.verificationCode}
                    </Text>

                    <Text style={styles.detailLabel}>Tax Category</Text>
                    <Text style={styles.detailValue}>
                      {checkoutResult.passengerReceipt.taxCategory}
                    </Text>
                  </>
                )}

                <Text style={styles.detailLabel}>Booking No.</Text>
                <Text style={styles.detailValue}>{formatPublicNumber(checkoutResult.booking.bookingNumber)}</Text>

                <Text style={styles.detailLabel}>Ticket No.</Text>
                <Text style={styles.detailValue}>{formatPublicNumber(checkoutResult.ticket.ticketNumber)}</Text>
              </View>

              <TouchableOpacity style={styles.button} onPress={resetFlow}>
                <Text style={styles.buttonText}>Book Another Ticket</Text>
              </TouchableOpacity>
            </View>
          </>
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
    fontSize: 30,
    fontWeight: "900",
    marginTop: 16
  },
  subtitle: {
    color: "#cbd5e1",
    marginTop: 6,
    marginBottom: 24
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 22,
    padding: 18
  },
  sectionTitle: {
    color: "#0f172a",
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 14
  },
  label: {
    color: "#0f172a",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 6,
    marginTop: 10
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 14,
    fontSize: 16
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16
  },
  payButton: {
    backgroundColor: "#16a34a",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16
  },
  buttonDisabled: {
    opacity: 0.7
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "800"
  },
  resultsContainer: {
    marginTop: 20
  },
  resultsTitle: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 10
  },
  tripCard: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12
  },
  tripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12
  },
  tripTitle: {
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "900",
    flex: 1
  },
  price: {
    color: "#16a34a",
    fontSize: 16,
    fontWeight: "900"
  },
  tripText: {
    color: "#334155",
    marginTop: 6
  },
  emptyText: {
    color: "#94a3b8",
    marginTop: 20,
    textAlign: "center"
  },
  backButton: {
    marginBottom: 14
  },
  backButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700"
  },
  summaryBox: {
    backgroundColor: "#f8fafc",
    borderRadius: 16,
    padding: 14,
    marginBottom: 8
  },
  summaryTitle: {
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "900"
  },
  summaryText: {
    color: "#475569",
    marginTop: 5
  },
  totalText: {
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "900",
    marginTop: 8
  },
  smallNote: {
    color: "#64748b",
    fontSize: 12,
    marginTop: 10,
    textAlign: "center"
  },
  ticketCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 18
  },
  ticketTitle: {
    color: "#0f172a",
    fontSize: 26,
    fontWeight: "900"
  },
  ticketSubtitle: {
    color: "#64748b",
    marginTop: 5,
    marginBottom: 18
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
    fontWeight: "700"
  },
  details: {
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingTop: 12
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
