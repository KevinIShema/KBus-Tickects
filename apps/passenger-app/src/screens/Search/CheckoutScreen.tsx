import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import { Alert, SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { API_BASE_URL } from "../../constants/config";
import { PrimaryButton, TextField } from "../../components";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { styles } from "../../styles/appStyles";
import type { RootStackParamList } from "../../types/navigation";
import type { CheckoutResponse, SeatHold } from "../../types/passenger";
import { getReadableApiError } from "../../utils/apiError";
import { formatDateTime, formatRwf } from "../../utils/formatters";
import {
  cleanEmail,
  cleanLocalPhoneInput,
  cleanName,
  isValidEmail,
  isValidName,
  validatePassengerCount,
  validatePhoneNumber
} from "../../utils/validators";

type Props = NativeStackScreenProps<RootStackParamList, "Checkout">;

const delay = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

export function CheckoutScreen({ navigation, route }: Props) {
  const { trip, passengerCount } = route.params;
  const { passengerToken, passengerUser, loadMyTickets } = useAuth();
  const { showToast } = useToast();

  const [passengerName, setPassengerName] = useState(passengerUser?.fullName || "");
  const [phoneNumber, setPhoneNumber] = useState(passengerUser?.phoneNumber || "");
  const [email, setEmail] = useState(passengerUser?.email || "");
  const [checkingOut, setCheckingOut] = useState(false);
  const [activeSeatHold, setActiveSeatHold] = useState<SeatHold | null>(null);

  async function releaseSeatHold(seatHoldId?: string | null) {
    if (!seatHoldId) return;

    try {
      await fetch(`${API_BASE_URL}/api/seat-holds/${seatHoldId}/release`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
    } catch {
      // Cleanup cron can still release it later, so do not block the passenger.
    }
  }

  async function waitForPaymentVerification(paymentId: string) {
    showToast("Processing payment... Please approve the MoMo prompt.", "INFO");

    let attempts = 0;

    while (attempts < 10) {
      attempts += 1;

      try {
        const response = await fetch(`${API_BASE_URL}/api/payments/${paymentId}/status`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${passengerToken}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          showToast("Could not verify payment. Please try again.", "ERROR");
          return;
        }

        if (data.payment?.status === "PENDING") {
          await delay(3000);
          continue;
        }

        if (data.payment?.status === "FAILED") {
          Alert.alert("Payment not approved", "Your MoMo payment was not approved. Please try again.");
          return;
        }

        await loadMyTickets();
        Alert.alert("Payment Successful", "Your ticket has been confirmed.");
        navigation.replace("Ticket", {
          checkoutResult: data as CheckoutResponse,
          selectedTrip: trip,
          source: "CHECKOUT"
        });
        return;
      } catch {
        showToast("Could not verify payment. Please try again.", "ERROR");
        return;
      }
    }

    showToast("Payment is taking too long. Please try again.", "ERROR");
  }

  async function completeCheckout() {
    if (checkingOut) return;

    if (!passengerToken || !passengerUser) {
      showToast("Please login or create an account before booking.", "ERROR");
      navigation.navigate("Login");
      return;
    }

    const cleanedPassengerName = cleanName(passengerName).trim();
    const cleanedPhoneNumber = cleanLocalPhoneInput(phoneNumber, "RW");
    const checkoutPhoneValidation = validatePhoneNumber(cleanedPhoneNumber, "RW");
    const cleanedEmail = cleanEmail(email);

    if (!isValidName(cleanedPassengerName)) {
      Alert.alert("Invalid passenger name", "Enter a valid passenger name.");
      return;
    }

    if (!checkoutPhoneValidation.isValid) {
      Alert.alert(
        "Invalid phone number",
        checkoutPhoneValidation.message || "Enter a valid phone number."
      );
      return;
    }

    if (cleanedEmail && !isValidEmail(cleanedEmail)) {
      Alert.alert("Invalid email", "Enter a valid email address.");
      return;
    }

    if (!Number.isFinite(passengerCount) || passengerCount < 1) {
      Alert.alert("Invalid passenger count", "Passenger count must be at least 1.");
      return;
    }

    const passengerCountError = validatePassengerCount(passengerCount, trip.availableSeats);

    if (passengerCountError) {
      Alert.alert("Invalid passenger count", passengerCountError);
      return;
    }

    setCheckingOut(true);

    try {
      let seatHoldData = activeSeatHold;

      const activeHoldIsStillUsable =
        seatHoldData &&
        seatHoldData.tripId === trip.id &&
        seatHoldData.passengerCount === passengerCount &&
        new Date(seatHoldData.expiresAt).getTime() > Date.now();

      if (!activeHoldIsStillUsable) {
        const seatHoldResponse = await fetch(`${API_BASE_URL}/api/seat-holds`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tripId: trip.id,
            phoneNumber: checkoutPhoneValidation.localPhone,
            passengerCount
          })
        });

        const newSeatHoldData = await seatHoldResponse.json();

        if (!seatHoldResponse.ok) {
          const message = getReadableApiError(newSeatHoldData);
          setActiveSeatHold(null);
          Alert.alert("Could not hold seats", message);
          return;
        }

        seatHoldData = newSeatHoldData;
        setActiveSeatHold(newSeatHoldData);
      }

      if (!seatHoldData) {
        Alert.alert("Could not hold seats", "Please try again.");
        return;
      }

      const checkoutResponse = await fetch(`${API_BASE_URL}/api/checkout/confirm`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${passengerToken}`
        },
        body: JSON.stringify({
          seatHoldId: seatHoldData.id,
          passengerName: passengerUser.fullName || cleanedPassengerName,
          phoneNumber: passengerUser.phoneNumber,
          email: passengerUser.email || cleanedEmail || undefined
        })
      });

      const checkoutData = await checkoutResponse.json();

      if (!checkoutResponse.ok) {
        const message = getReadableApiError(checkoutData);

        await releaseSeatHold(seatHoldData.id);
        setActiveSeatHold(null);

        if (
          message.toLowerCase().includes("expired") ||
          message.toLowerCase().includes("not found") ||
          message.toLowerCase().includes("released") ||
          message.toLowerCase().includes("already been used")
        ) {
          Alert.alert(
            "Seat hold expired",
            "Your temporary seat hold expired. Please select the trip again."
          );
          navigation.navigate("MainTabs", { screen: "Search" });
          return;
        }

        Alert.alert("Checkout failed", message);
        return;
      }

      if (checkoutData.payment?.status === "SUCCESSFUL") {
        setActiveSeatHold(null);
        await loadMyTickets();
        Alert.alert("Payment Successful", "Your ticket has been confirmed.");
        navigation.replace("Ticket", {
          checkoutResult: checkoutData,
          selectedTrip: trip,
          source: "CHECKOUT"
        });
        return;
      }

      if (checkoutData.payment?.status === "PENDING") {
        await waitForPaymentVerification(checkoutData.payment.id);
        return;
      }

      Alert.alert("Payment status unknown", "Please try again.");
    } catch {
      Alert.alert(
        "Connection error",
        "Could not complete checkout. Check API server and Wi-Fi connection."
      );
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back to search</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Confirm Booking</Text>

          <View style={styles.summaryBox}>
            <Text style={styles.summaryTitle}>
              {trip.route.origin} → {trip.route.destination}
            </Text>
            <Text style={styles.summaryText}>{formatDateTime(trip.departureTime)}</Text>
            <Text style={styles.summaryText}>{trip.operator.tradingName}</Text>
            <Text style={styles.summaryText}>
              {passengerCount} passenger(s) × {formatRwf(trip.priceRwf)}
            </Text>
            <Text style={styles.totalText}>Total: {formatRwf(trip.priceRwf * passengerCount)}</Text>
          </View>

          <TextField
            label="Passenger Name"
            value={passengerName}
            onChangeText={(value: string) => setPassengerName(cleanName(value))}
            placeholder="Enter passenger name"
          />

          <TextField
            label="Phone Number"
            value={phoneNumber}
            onChangeText={(value: string) => setPhoneNumber(cleanLocalPhoneInput(value, "RW"))}
            placeholder="07XXXXXXXX"
            keyboardType="phone-pad"
          />

          <TextField
            label="Email Optional"
            value={email}
            onChangeText={(value: string) => setEmail(cleanEmail(value))}
            placeholder="name@example.com"
            keyboardType="email-address"
          />

          <PrimaryButton
            label={`Pay ${formatRwf(trip.priceRwf * passengerCount)} with MoMo & Get Ticket`}
            onPress={completeCheckout}
            loading={checkingOut}
            disabled={checkingOut}
          />

          <Text style={styles.smallNote}>This will trigger the MoMo payment approval flow.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
