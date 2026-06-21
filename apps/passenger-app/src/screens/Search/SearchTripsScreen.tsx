import DateTimePicker from "@react-native-community/datetimepicker";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useState } from "react";
import { Alert, SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { API_BASE_URL } from "../../constants/config";
import { PrimaryButton, TextField } from "../../components";
import { StopSearchField, type StopOption } from "../../components/StopSearchField";
import { useAuth } from "../../context/AuthContext";
import { useToast, type ToastType } from "../../context/ToastContext";
import { styles } from "../../styles/appStyles";
import type { RootStackParamList } from "../../types/navigation";
import type { TripSearchResult } from "../../types/passenger";
import { getReadableApiError } from "../../utils/apiError";
import { formatDateTime, formatRwf } from "../../utils/formatters";
import { cleanPassengerCount, validatePassengerCount } from "../../utils/validators";

export function SearchTripsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { passengerToken } = useAuth();
  const { showToast } = useToast();

  const [origin, setOrigin] = useState("");
  const [originStopId, setOriginStopId] = useState("");
  const [destination, setDestination] = useState("");
  const [destinationStopId, setDestinationStopId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [passengers, setPassengers] = useState("1");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [trips, setTrips] = useState<TripSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<ToastType>("INFO");

  const passengerCount = Math.max(Number(passengers) || 1, 1);

  function setScreenMessage(nextMessage: string, nextType: ToastType = "INFO") {
    setMessage(nextMessage);
    setMessageType(nextType);
    showToast(nextMessage, nextType);
  }

  async function searchTrips() {
    if (searching) return;

    const passengerTotal = Number(passengers || "1");
    const finalOrigin = origin.trim();
    const finalDestination = destination.trim();

    if (!finalOrigin || !finalDestination || !date) {
      setScreenMessage("Choose origin, destination and travel date.", "ERROR");
      return;
    }

    if (!originStopId || !destinationStopId) {
      setScreenMessage("Please choose From and To from the suggestions.", "ERROR");
      return;
    }

    if (originStopId === destinationStopId || finalOrigin.toLowerCase() === finalDestination.toLowerCase()) {
      setScreenMessage("From and To cannot be the same.", "ERROR");
      return;
    }

    if (!Number.isFinite(passengerTotal) || passengerTotal <= 0) {
      setScreenMessage("Enter a valid passenger count.", "ERROR");
      return;
    }

    const passengerCountError = validatePassengerCount(passengerTotal, 999);

    if (passengerCountError) {
      setScreenMessage(passengerCountError, "ERROR");
      return;
    }

    setSearching(true);
    setTrips([]);
    setMessage("Searching...");
    setMessageType("INFO");

    try {
      const params = new URLSearchParams({
        origin: finalOrigin,
        originStopId,
        destination: finalDestination,
        destinationStopId,
        date,
        passengers: String(passengerTotal)
      });

      const response = await fetch(`${API_BASE_URL}/api/search/trips?${params.toString()}`);
      const responseText = await response.text();
      let data: any = null;

      try {
        data = responseText ? JSON.parse(responseText) : null;
      } catch {
        data = null;
      }

      if (!response.ok) {
        setTrips([]);

        if (response.status >= 500) {
          setScreenMessage("Could not search trips. Please try again.", "ERROR");
        } else {
          setScreenMessage(getReadableApiError(data) || "No trips found", "INFO");
        }

        return;
      }

      const foundTrips = Array.isArray(data) ? data : data?.trips || [];
      setTrips(foundTrips);

      if (foundTrips.length === 0) {
        setScreenMessage("No trips found", "INFO");
        return;
      }

      setScreenMessage(`${foundTrips.length} trip${foundTrips.length === 1 ? "" : "s"} found`, "SUCCESS");
    } catch {
      setTrips([]);
      setScreenMessage("Could not connect to the server. Check your network.", "ERROR");
    } finally {
      setSearching(false);
    }
  }

  function selectTrip(trip: TripSearchResult) {
    if (!passengerToken) {
      setScreenMessage("Please login or create an account before booking.", "ERROR");
      navigation.navigate("Login");
      return;
    }

    navigation.navigate("Checkout", { trip, passengerCount });
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.appTitle}>K-BUS Tickets</Text>
        <Text style={styles.subtitle}>Book bus tickets before reaching the station</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Search Trips</Text>

          <StopSearchField
            label="From"
            value={origin}
            selectedStopId={originStopId}
            apiBaseUrl={API_BASE_URL}
            placeholder="Example: Kigali"
            helperText="Search by town, terminal"
            onChange={(value: string, stop: StopOption | null) => {
              setOrigin(value);
              setOriginStopId(stop?.id || "");
            }}
            onFocus={() => setOriginStopId("")}
          />

          <StopSearchField
            label="To"
            value={destination}
            selectedStopId={destinationStopId}
            apiBaseUrl={API_BASE_URL}
            placeholder="Example: Musanze, Rubavu"
            helperText="Choose where you want to go."
            onChange={(value: string, stop: StopOption | null) => {
              setDestination(value);
              setDestinationStopId(stop?.id || "");
            }}
            onFocus={() => setDestinationStopId("")}
          />

          <Text style={styles.label}>Travel Date</Text>
          <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
            <Text style={styles.dateButtonText}>{date}</Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={new Date(`${date}T12:00:00`)}
              mode="date"
              minimumDate={new Date()}
              onChange={(_, selectedDate) => {
                setShowDatePicker(false);

                if (selectedDate) {
                  setDate(selectedDate.toISOString().slice(0, 10));
                }
              }}
            />
          )}

          <TextField
            label="Passengers"
            value={passengers}
            onChangeText={(value: string) => setPassengers(cleanPassengerCount(value))}
            keyboardType="number-pad"
          />

          <PrimaryButton
            label="Search Available Buses"
            onPress={searchTrips}
            loading={searching}
            disabled={searching}
          />

          {message && (
            <View
              style={[
                styles.searchMessage,
                messageType === "SUCCESS" && styles.searchMessageSuccess,
                messageType === "ERROR" && styles.searchMessageError
              ]}
            >
              <Text style={styles.searchMessageText}>{message}</Text>
            </View>
          )}
        </View>

        {trips.length > 0 && (
          <View style={styles.resultsContainer}>
            <Text style={styles.resultsTitle}>{trips.length} trip(s) found</Text>

            {trips.map((trip) => (
              <TouchableOpacity
                key={trip.id}
                style={[styles.tripCard, trip.canBook === false && styles.tripCardDisabled]}
                onPress={() => {
                  if (trip.canBook === false) {
                    Alert.alert("Trip full", "This trip is full and cannot be booked.");
                    return;
                  }

                  selectTrip(trip);
                }}
                disabled={trip.canBook === false}
              >
                <View style={styles.tripHeader}>
                  <Text style={styles.tripTitle}>
                    {trip.route.origin} → {trip.route.destination}
                  </Text>
                  <Text style={styles.price}>{formatRwf(trip.priceRwf)}</Text>
                </View>

                {trip.canBook === false && <Text style={styles.fullBadge}>FULL</Text>}

                <Text style={styles.tripText}>Operator: {trip.operator.tradingName}</Text>
                <Text style={styles.tripText}>Departure: {formatDateTime(trip.departureTime)}</Text>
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
      </ScrollView>
    </SafeAreaView>
  );
}
