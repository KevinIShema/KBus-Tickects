import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useCallback, useState } from "react";
import { Alert, SafeAreaView, ScrollView, Text, View } from "react-native";
import { TouchableOpacity } from "react-native";
import { PrimaryButton } from "../../components";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { styles } from "../../styles/appStyles";
import type {MainTabParamList, RootStackParamList } from "../../types/navigation";
import { formatDateTime } from "../../utils/formatters";
import { bookingToCheckoutResponse } from "../../utils/ticketMapper";

export function MyTicketsScreen() {
  const tabNavigation =
    useNavigation<BottomTabNavigationProp<MainTabParamList, "MyTickets">>();

  const rootNavigation =
    tabNavigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
  const { passengerToken, passengerUser, myTickets, loadMyTickets } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  async function refreshTickets() {
    if (!passengerToken) return;

    try {
      setLoading(true);
      await loadMyTickets();
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not load tickets.", "ERROR");
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      refreshTickets();
    }, [passengerToken])
  );

  function openTicket(bookingId: string) {
    const booking = myTickets.find((ticketBooking) => ticketBooking.id === bookingId);

    if (!booking) return;

    try {
      const checkoutResult = bookingToCheckoutResponse(booking);

      rootNavigation?.push("Ticket", {
        checkoutResult,
        selectedTrip: null,
        source: "MY_TICKETS"
      });
    } catch (error) {
      Alert.alert(
        "Ticket not available",
        error instanceof Error ? error.message : "This booking does not have a ticket yet."
      );
    }
  }

  if (!passengerUser) {
    return (
      <SafeAreaView style={styles.centeredContainer}>
        <Text style={styles.authPromptTitle}>Login Required</Text>
        <Text style={styles.authPromptText}>Login to view your booked tickets and QR codes.</Text>
        <PrimaryButton label="Login" onPress={() => rootNavigation?.navigate("Login")} />

        <Text style={styles.switchText} onPress={() => rootNavigation?.navigate("Register")}>
          Create account
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.appTitle}>My Tickets</Text>
        <Text style={styles.subtitle}>Open any ticket to show the QR code to the driver.</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Ticket History</Text>

          <PrimaryButton
            label="Refresh Tickets"
            onPress={refreshTickets}
            loading={loading}
            disabled={loading}
          />

          {myTickets.length === 0 ? (
            <Text style={styles.mutedText}>No tickets booked yet.</Text>
          ) : (
            myTickets.map((booking) => (
              <TouchableOpacity
                key={booking.id}
                style={styles.ticketHistoryCard}
                onPress={() => openTicket(booking.id)}
              >
                <Text style={styles.ticketHistoryTitle}>
                  {booking.trip?.route?.origin || "N/A"} → {booking.trip?.route?.destination || "N/A"}
                </Text>

                <Text style={styles.mutedText}>
                  Departure: {booking.trip?.departureTime ? formatDateTime(booking.trip.departureTime) : "N/A"}
                </Text>

                <Text style={styles.mutedText}>
                  Booking No: {booking.bookingNumber || booking.bookingRef || "N/A"}
                </Text>

                <Text style={styles.mutedText}>
                  Ticket No: {booking.ticket?.ticketNumber || booking.ticket?.ticketRef || "N/A"}
                </Text>

                <Text style={styles.mutedText}>Status: {booking.status || "N/A"}</Text>
                <Text style={styles.ticketHistoryHint}>Tap to open full ticket and QR code</Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
