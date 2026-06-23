import { StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/colors";
import type { DriverVerifyResponse } from "../types/tickets";
import { formatDateTime, formatPublicNumber, formatRwf } from "../utils/formatters";
import InfoRow from "./InfoRow";

type TicketResultCardProps = {
  result: DriverVerifyResponse;
};

export default function TicketResultCard({ result }: TicketResultCardProps) {
  const ticket = result.ticket;

  return (
    <View style={[styles.resultCard, result.valid ? styles.validCard : styles.invalidCard]}>
      <Text style={styles.resultTitle}>{result.valid ? "TICKET VALID" : "TICKET NOT VALID"}</Text>
      <Text style={styles.resultReason}>{result.message || result.reason}</Text>

      {!!ticket && (
        <View style={styles.details}>
          <Text style={styles.detailTitle}>Ticket Details</Text>
          <InfoRow light label="Ticket No" value={formatPublicNumber(ticket.ticketNumber)} />
          <InfoRow light label="Status" value={ticket.status} />
          {!!ticket.usedAt && <InfoRow light label="Used At" value={formatDateTime(ticket.usedAt)} />}

          <Text style={styles.detailTitle}>Passenger</Text>
          <InfoRow light label="Passenger" value={ticket.booking.passengerName} />
          <InfoRow light label="Phone" value={ticket.booking.phoneNumber} />
          <InfoRow light label="Passengers" value={ticket.booking.passengerCount} />
          <InfoRow light label="Fare" value={formatRwf(ticket.booking.totalAmountRwf)} />

          <Text style={styles.detailTitle}>Trip</Text>
          <InfoRow
            light
            label="Route"
            value={`${ticket.trip.route?.origin || "N/A"} → ${ticket.trip.route?.destination || "N/A"}`}
          />
          <InfoRow light label="Boarding" value={ticket.trip.route?.boardingPoint || "N/A"} />
          <InfoRow light label="Drop-off" value={ticket.trip.route?.dropoffPoint || "N/A"} />
          <InfoRow light label="Departure" value={formatDateTime(ticket.trip.departureTime)} />
          <InfoRow light label="Operator" value={ticket.trip.operatorName || "N/A"} />
          <InfoRow
            light
            label="Bus"
            value={`${ticket.trip.bus?.plateNumber || "N/A"}${
              ticket.trip.bus?.busType ? ` · ${ticket.trip.bus.busType}` : ""
            }`}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  resultCard: {
    borderRadius: 18,
    padding: 18,
    marginTop: 20,
  },
  validCard: {
    backgroundColor: colors.successDark,
  },
  invalidCard: {
    backgroundColor: colors.dangerDark,
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: colors.textLight,
    marginBottom: 6,
  },
  resultReason: {
    fontSize: 16,
    color: "#e2e8f0",
    marginBottom: 12,
  },
  details: {
    gap: 2,
  },
  detailTitle: {
    color: colors.textLight,
    fontSize: 17,
    fontWeight: "900",
    marginTop: 10,
    marginBottom: 4,
  },
});
