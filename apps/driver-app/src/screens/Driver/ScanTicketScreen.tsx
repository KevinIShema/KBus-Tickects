import { useCallback, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { getDriverStats } from "../../api/driverApi";
import AppButton from "../../components/AppButton";
import AppCard from "../../components/AppCard";
import AppTextInput from "../../components/AppTextInput";
import DriverHeader from "../../components/DriverHeader";
import Screen from "../../components/Screen";
import TicketResultCard from "../../components/TicketResultCard";
import { colors } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";
import { useTickets } from "../../context/TicketContext";
import type { DriverTabParamList, RootStackParamList } from "../../types/navigation";
import { getActiveOperatorName } from "../../utils/user";

type Props = BottomTabScreenProps<DriverTabParamList, "ScanTicket">;

export default function ScanTicketScreen(_props: Props) {
  const rootNavigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { token, user } = useAuth();
  const {
    ticketCode,
    setTicketCode,
    verifyResult,
    verifying,
    boarding,
    verifyTicket,
    boardPassenger,
  } = useTickets();
  const [boardedToday, setBoardedToday] = useState(0);
  const [tripsToday, setTripsToday] = useState(0);

  const loadTodayStats = useCallback(async () => {
    if (!token) {
      return;
    }

    try {
      const data = await getDriverStats(token, "day");
      setBoardedToday(data.boardedTickets);
      setTripsToday(data.trips);
    } catch {
      // Stats should not block ticket verification.
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      loadTodayStats();
    }, [loadTodayStats])
  );

  async function handleVerifyTicket() {
    const result = await verifyTicket();

    if (!result.ok) {
      Alert.alert("Verification failed", result.message || "Ticket could not be verified.");
    }
  }

  async function handleBoardPassenger() {
    const result = await boardPassenger();

    if (result.ok) {
      await loadTodayStats();
      Alert.alert("Passenger boarded", result.message || "Ticket marked as used successfully.");
      return;
    }

    Alert.alert("Could not board passenger", result.message || "Ticket could not be marked as used.");
  }

  return (
    <Screen scroll>
      <DriverHeader
        title="Scan Ticket"
        subtitle="Verify ticket first, then board the passenger"
        note={`Operator: ${getActiveOperatorName(user)}`}
      />

      <AppCard>
        <AppTextInput
          label="Ticket Number"
          value={ticketCode}
          onChangeText={setTicketCode}
          placeholder="Enter ticket number e.g. 19545438"
          keyboardType="number-pad"
        />

        <View style={styles.actionGroup}>
          <AppButton
            title="Scan QR Code"
            variant="secondary"
            onPress={() => rootNavigation.navigate("Scanner")}
            disabled={verifying || boarding}
          />

          <AppButton
            title="Verify Ticket"
            onPress={handleVerifyTicket}
            loading={verifying}
            disabled={boarding}
          />
        </View>
      </AppCard>

      {verifyResult ? (
        <>
          <TicketResultCard result={verifyResult} />

          <AppCard style={styles.boardingCard}>
            <Text style={styles.boardingTitle}>Boarding Action</Text>
            <Text style={styles.boardingSubtitle}>
              Only board the passenger after confirming the name, route, seat, and operator.
            </Text>
            <AppButton
              title="Board Passenger"
              variant="success"
              onPress={handleBoardPassenger}
              loading={boarding}
              disabled={!verifyResult.valid || verifying}
            />
          </AppCard>
        </>
      ) : (
        <Text style={styles.helperText}>Enter a ticket number or scan a QR code to begin.</Text>
      )}

      <Text style={styles.todayCounter}>
        Boarded {boardedToday} today{tripsToday ? ` · ${tripsToday} trips` : ""}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actionGroup: {
    gap: 12,
    marginTop: 8,
  },
  boardingCard: {
    marginTop: 18,
  },
  boardingTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  boardingSubtitle: {
    color: colors.muted,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 14,
  },
  helperText: {
    color: colors.mutedLight,
    textAlign: "center",
    marginTop: 18,
  },
  todayCounter: {
    color: colors.footer,
    textAlign: "center",
    marginTop: 20,
    marginBottom: 20,
    fontWeight: "800",
  },
});
