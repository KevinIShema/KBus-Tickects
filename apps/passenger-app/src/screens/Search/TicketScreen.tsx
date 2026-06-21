import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { PrimaryButton } from "../../components";
import { styles } from "../../styles/appStyles";
import type { RootStackParamList } from "../../types/navigation";
import {
  formatDateTime,
  formatPublicNumber,
  formatRwf,
  getBookingNumber,
  getQrPayload,
  getTicketNumber
} from "../../utils/formatters";

type Props = NativeStackScreenProps<RootStackParamList, "Ticket">;

export function TicketScreen({ navigation, route }: Props) {
  const { checkoutResult, selectedTrip } = route.params;
  const qrPayload = getQrPayload(checkoutResult);

  const source = route.params.source;

  function handleBack() {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate("MainTabs", {
      screen: source === "MY_TICKETS" ? "MyTickets" : "Search"
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>
            {source === "MY_TICKETS" ? "← Back to My Tickets" : "← Back"}
          </Text>
        </TouchableOpacity>
        <View style={styles.ticketCard}>
          <Text style={styles.ticketTitle}>K-BUS Ticket</Text>
          <Text style={styles.ticketSubtitle}>Booking confirmed. Keep this ticket for boarding.</Text>

          <View style={styles.ticketNumberBox}>
            <View style={styles.ticketNumberItem}>
              <Text style={styles.ticketNumberLabel}>Ticket No.</Text>
              <Text style={styles.ticketNumberValue}>
                {formatPublicNumber(getTicketNumber(checkoutResult))}
              </Text>
            </View>

            <View style={styles.ticketNumberDivider} />

            <View style={styles.ticketNumberItem}>
              <Text style={styles.ticketNumberLabel}>Booking No.</Text>
              <Text style={styles.ticketNumberValue}>
                {formatPublicNumber(getBookingNumber(checkoutResult))}
              </Text>
            </View>
          </View>

          <View style={styles.qrBox}>
            {qrPayload ? (
              <>
                <QRCode value={qrPayload} size={220} />
                <Text style={styles.scanHint}>Show this QR code to the driver</Text>
              </>
            ) : (
              <>
                <Text style={styles.scanHint}>QR code will appear after payment is confirmed.</Text>
                <Text style={styles.tripText}>Your booking is still pending payment.</Text>
              </>
            )}
          </View>

          <View style={styles.details}>
            <Text style={styles.detailLabel}>Passenger</Text>
            <Text style={styles.detailValue}>
              {checkoutResult.passengerTicket?.passengerName || checkoutResult.booking?.passengerName || "N/A"}
            </Text>

            <Text style={styles.detailLabel}>Phone Number</Text>
            <Text style={styles.detailValue}>
              {checkoutResult.passengerTicket?.phoneNumber || checkoutResult.booking?.phoneNumber || "N/A"}
            </Text>

            <Text style={styles.detailLabel}>Route</Text>
            <Text style={styles.detailValue}>
              {checkoutResult.passengerTicket?.route?.origin || selectedTrip?.route.origin || "N/A"} →{" "}
              {checkoutResult.passengerTicket?.route?.destination || selectedTrip?.route.destination || "N/A"}
            </Text>

            <Text style={styles.detailLabel}>Boarding Point</Text>
            <Text style={styles.detailValue}>
              {checkoutResult.passengerTicket?.route?.boardingPoint || selectedTrip?.route.boardingPoint || "N/A"}
            </Text>

            <Text style={styles.detailLabel}>Drop-off Point</Text>
            <Text style={styles.detailValue}>
              {checkoutResult.passengerTicket?.route?.dropoffPoint || selectedTrip?.route.dropoffPoint || "N/A"}
            </Text>

            <Text style={styles.detailLabel}>Departure</Text>
            <Text style={styles.detailValue}>
              {formatDateTime(checkoutResult.passengerTicket?.trip?.departureTime || selectedTrip?.departureTime || "")}
            </Text>

            <Text style={styles.detailLabel}>Bus</Text>
            <Text style={styles.detailValue}>
              {checkoutResult.passengerTicket?.trip?.busPlateNumber || selectedTrip?.bus?.plateNumber || "N/A"}
              {checkoutResult.passengerTicket?.trip?.busType || selectedTrip?.bus?.busType
                ? ` · ${checkoutResult.passengerTicket?.trip?.busType || selectedTrip?.bus?.busType}`
                : ""}
            </Text>

            <Text style={styles.detailLabel}>Passenger Count</Text>
            <Text style={styles.detailValue}>
              {checkoutResult.passengerTicket?.passengerCount || checkoutResult.booking?.passengerCount || 1}
            </Text>

            <Text style={styles.detailLabel}>Total Fare Paid</Text>
            <Text style={styles.detailValue}>
              {formatRwf(
                checkoutResult.passengerTicket?.totalAmountRwf || checkoutResult.booking?.totalAmountRwf || 0
              )}
            </Text>

            <Text style={styles.detailLabel}>Operator</Text>
            <Text style={styles.detailValue}>
              {checkoutResult.passengerReceipt?.sellerName ||
                checkoutResult.passengerTicket?.operator?.tradingName ||
                selectedTrip?.operator.tradingName ||
                "N/A"}
            </Text>

            {(checkoutResult.passengerReceipt?.officialReceiptNumber ||
              checkoutResult.passengerReceipt?.invoiceNumber ||
              checkoutResult.passengerReceipt?.ebmReceiptNumber) && (
              <View style={styles.receiptInfoBox}>
                <Text style={styles.receiptInfoLabel}>EBM Receipt No.</Text>
                <Text style={styles.receiptInfoValue}>
                  {checkoutResult.passengerReceipt?.officialReceiptNumber ||
                    checkoutResult.passengerReceipt?.invoiceNumber ||
                    checkoutResult.passengerReceipt?.ebmReceiptNumber}
                </Text>

                {(checkoutResult.passengerReceipt?.issuedAt || checkoutResult.passengerReceipt?.ebmIssuedAt) && (
                  <Text style={styles.receiptInfoHint}>
                    Issued on{" "}
                    {formatDateTime(
                      checkoutResult.passengerReceipt?.issuedAt ||
                        checkoutResult.passengerReceipt?.ebmIssuedAt ||
                        ""
                    )}
                  </Text>
                )}
              </View>
            )}

            {checkoutResult.passengerTicket?.smsFallback && (
              <>
                <Text style={styles.detailLabel}>SMS Backup</Text>
                <Text style={styles.detailValue}>
                  Sent to {checkoutResult.passengerTicket.smsFallback.phoneNumber}
                </Text>
              </>
            )}
          </View>

          <PrimaryButton
            label="Book Another Ticket"
            onPress={() => navigation.navigate("MainTabs", { screen: "Search" })}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
