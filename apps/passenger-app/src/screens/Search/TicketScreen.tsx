import { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import { PrimaryButton } from "../../components";
import type { RootStackParamList } from "../../types/navigation";
import {
  formatDateTime,
  formatPublicNumber,
  formatRwf,
  getBookingNumber,
  getQrPayload,
  getTicketNumber,
} from "../../utils/formatters";

type Props = NativeStackScreenProps<RootStackParamList, "Ticket">;

export function TicketScreen({ navigation, route }: Props) {
  const { checkoutResult, selectedTrip, source } = route.params;
  const qrPayload = getQrPayload(checkoutResult);

  // ── Resolved data (prefer passengerTicket, fall back to top-level) ──────
  const pt = checkoutResult.passengerTicket;
  const bk = checkoutResult.booking;
  const rc = checkoutResult.passengerReceipt;

  const passengerName  = pt?.passengerName  || bk?.passengerName  || "N/A";
  const phoneNumber    = pt?.phoneNumber    || bk?.phoneNumber    || "N/A";
  const passengerCount = pt?.passengerCount ?? bk?.passengerCount ?? 1;
  const totalAmountRwf = pt?.totalAmountRwf ?? bk?.totalAmountRwf ?? 0;

  const routeOrigin      = pt?.route?.origin      || selectedTrip?.route.origin      || "N/A";
  const routeDestination = pt?.route?.destination || selectedTrip?.route.destination || "N/A";
  const boardingPoint    = pt?.route?.boardingPoint || selectedTrip?.route.boardingPoint || "N/A";
  const dropoffPoint     = pt?.route?.dropoffPoint  || selectedTrip?.route.dropoffPoint  || "N/A";
  const departureTime    = pt?.trip?.departureTime  || selectedTrip?.departureTime        || "";
  const busPlate         = pt?.trip?.busPlateNumber || selectedTrip?.bus?.plateNumber     || "N/A";
  const busType          = pt?.trip?.busType        || selectedTrip?.bus?.busType         || null;
  const operatorName     = rc?.sellerName || pt?.operator?.tradingName || selectedTrip?.operator.tradingName || "N/A";

  // EBM receipt fields
  const ebmNumber  = rc?.officialReceiptNumber || rc?.ebmReceiptNumber || rc?.invoiceNumber || null;
  const ebmIssuedAt = rc?.issuedAt || rc?.ebmIssuedAt || null;
  const sellerTin  = rc?.sellerTin || null;

  const ticketNumber  = formatPublicNumber(getTicketNumber(checkoutResult));
  const bookingNumber = formatPublicNumber(getBookingNumber(checkoutResult));

  const isPending = !qrPayload;

  function handleBack() {
    if (navigation.canGoBack()) { navigation.goBack(); return; }
    navigation.navigate("MainTabs", {
      screen: source === "MY_TICKETS" ? "MyTickets" : "Search",
    });
  }

  return (
    <SafeAreaView style={s.container}>
      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Top nav row ────────────────────────────────────────────── */}
        <View style={s.navRow}>
          <TouchableOpacity onPress={handleBack} activeOpacity={0.7}>
            <Text style={s.backBtn}>
              ← {source === "MY_TICKETS" ? "My Tickets" : "Back"}
            </Text>
          </TouchableOpacity>

          {/* Confirmed / Pending badge */}
          <View style={[s.statusBadge, isPending ? s.statusBadgePending : s.statusBadgeConfirmed]}>
            <Text style={[s.statusBadgeText, isPending ? s.statusBadgeTextPending : s.statusBadgeTextConfirmed]}>
              {isPending ? "⏳ Pending" : "✓ Confirmed"}
            </Text>
          </View>
        </View>

        {/* ── Page heading ───────────────────────────────────────────── */}
        <Text style={s.pageTitle}>K-BUS Ticket</Text>
        <Text style={s.pageSub}>Show this QR code to the driver when boarding</Text>

        {/* ── Ticket numbers (side by side) ──────────────────────────── */}
        <View style={s.numbersRow}>
          <View style={s.numberBox}>
            <Text style={s.numberLabel}>TICKET NO.</Text>
            <Text style={s.numberValue}>{ticketNumber}</Text>
          </View>
          <View style={s.numberDivider} />
          <View style={s.numberBox}>
            <Text style={s.numberLabel}>BOOKING NO.</Text>
            <Text style={s.numberValue}>{bookingNumber}</Text>
          </View>
        </View>

        {/* ── QR code hero ───────────────────────────────────────────── */}
        <View style={s.qrCard}>
          {qrPayload ? (
            <>
              <View style={s.qrWrapper}>
                <QRCode value={qrPayload} size={200} backgroundColor="#ffffff" />
              </View>
              <Text style={s.qrHint}>Show to driver · Do not screenshot if brightness is low</Text>
            </>
          ) : (
            <View style={s.qrPending}>
              <Text style={s.qrPendingIcon}>⏳</Text>
              <Text style={s.qrPendingTitle}>QR code pending</Text>
              <Text style={s.qrPendingText}>
                Your booking is awaiting payment confirmation.{"\n"}
                The QR code will appear once payment is approved.
              </Text>
            </View>
          )}
        </View>

        {/* ── Route strip ────────────────────────────────────────────── */}
        <View style={s.routeStrip}>
          <View style={s.routeStripStop}>
            <Text style={s.routeStripLabel}>FROM</Text>
            <Text style={s.routeStripValue}>{routeOrigin}</Text>
            <Text style={s.routeStripSub}>{boardingPoint}</Text>
          </View>
          <View style={s.routeStripArrow}>
            <Text style={s.routeStripArrowText}>→</Text>
          </View>
          <View style={[s.routeStripStop, { alignItems: "flex-end" }]}>
            <Text style={s.routeStripLabel}>TO</Text>
            <Text style={s.routeStripValue}>{routeDestination}</Text>
            <Text style={s.routeStripSub}>{dropoffPoint}</Text>
          </View>
        </View>

        {/* ── Trip details card ──────────────────────────────────────── */}
        <View style={s.detailCard}>
          <Text style={s.detailCardTitle}>Trip details</Text>

          <DetailRow label="Passenger"  value={passengerName} />
          <DetailRow label="Phone"      value={phoneNumber} />
          <DetailRow
            label="Departure"
            value={formatDateTime(departureTime)}
          />
          <DetailRow
            label="Bus"
            value={busType ? `${busPlate} · ${busType}` : busPlate}
          />
          <DetailRow
            label="Seats"
            value={String(passengerCount)}
          />
          <DetailRow
            label="Total paid"
            value={formatRwf(totalAmountRwf)}
            valueStyle={s.paidValue}
          />
          <DetailRow
            label="Operator"
            value={operatorName}
            last
          />
        </View>

        {/* ── EBM receipt card ───────────────────────────────────────── */}
        {ebmNumber && (
          <View style={s.ebmCard}>
            <View style={s.ebmCardHeader}>
              <Text style={s.ebmCardIcon}>🧾</Text>
              <Text style={s.ebmCardTitle}>Official EBM Receipt</Text>
            </View>

            <DetailRow label="Receipt No."  value={ebmNumber} />
            {sellerTin && (
              <DetailRow label="Operator TIN" value={sellerTin} />
            )}
            {ebmIssuedAt && (
              <DetailRow
                label="Issued at"
                value={formatDateTime(ebmIssuedAt)}
                last
              />
            )}
          </View>
        )}

        {/* ── SMS fallback notice ────────────────────────────────────── */}
        {pt?.smsFallback && (
          <View style={s.smsBox}>
            <Text style={s.smsIcon}>💬</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.smsTitle}>SMS backup sent</Text>
              <Text style={s.smsSub}>
                A backup ticket was sent by SMS to {pt.smsFallback.phoneNumber}
              </Text>
            </View>
          </View>
        )}

        {/* ── Actions ────────────────────────────────────────────────── */}
        <PrimaryButton
          label="Book another trip"
          onPress={() => navigation.navigate("MainTabs", { screen: "Search" })}
          variant="ghost"
          style={s.bookAnotherBtn}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Detail row component ─────────────────────────────────────────────────
function DetailRow({
  label,
  value,
  valueStyle,
  last = false,
}: {
  label: string;
  value: string;
  valueStyle?: object;
  last?: boolean;
}) {
  return (
    <View style={[s.detailRow, last && s.detailRowLast]}>
      <Text style={s.detailLabel}>{label}</Text>
      <Text style={[s.detailValue, valueStyle]} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f1923" },
  scroll: { paddingHorizontal: 16, paddingBottom: 56 },

  // Nav row
  navRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 8,
  },
  backBtn: { fontSize: 15, fontWeight: "700", color: "rgba(255,255,255,0.6)" },

  statusBadge: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
  },
  statusBadgeConfirmed: { backgroundColor: "rgba(62,185,122,0.15)", borderColor: "rgba(62,185,122,0.4)" },
  statusBadgePending:   { backgroundColor: "rgba(245,158,11,0.15)", borderColor: "rgba(245,158,11,0.4)" },
  statusBadgeText:      { fontSize: 12, fontWeight: "800" },
  statusBadgeTextConfirmed: { color: "#3EB97A" },
  statusBadgeTextPending:   { color: "#F59E0B" },

  // Page heading
  pageTitle: {
    fontSize: 26,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: -0.5,
  },
  pageSub: {
    fontSize: 13,
    color: "rgba(255,255,255,0.45)",
    marginTop: 4,
    marginBottom: 16,
  },

  // Ticket numbers side by side
  numbersRow: {
    backgroundColor: "#020617",
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: "#1e293b",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    overflow: "hidden",
  },
  numberBox: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 14,
    alignItems: "center",
  },
  numberDivider: {
    width: 1,
    height: 40,
    backgroundColor: "#1e293b",
  },
  numberLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 0.9,
    marginBottom: 6,
  },
  numberValue: {
    fontSize: 18,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: 1.5,
    textAlign: "center",
  },

  // QR hero
  qrCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 20,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  qrWrapper: {
    padding: 12,
    backgroundColor: "#ffffff",
    borderRadius: 16,
  },
  qrHint: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
    marginTop: 14,
    textAlign: "center",
  },
  qrPending: { alignItems: "center", paddingVertical: 16 },
  qrPendingIcon:  { fontSize: 36, marginBottom: 10 },
  qrPendingTitle: { fontSize: 17, fontWeight: "900", color: "#0f172a", marginBottom: 6 },
  qrPendingText:  { fontSize: 13, color: "#64748B", textAlign: "center", lineHeight: 20 },

  // Route strip
  routeStrip: {
    backgroundColor: "#162235",
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.08)",
  },
  routeStripStop:  { flex: 1 },
  routeStripLabel: { fontSize: 10, fontWeight: "800", color: "rgba(255,255,255,0.4)", letterSpacing: 0.8, marginBottom: 4 },
  routeStripValue: { fontSize: 15, fontWeight: "900", color: "#ffffff" },
  routeStripSub:   { fontSize: 11, color: "rgba(255,255,255,0.45)", marginTop: 2 },
  routeStripArrow: { paddingHorizontal: 10 },
  routeStripArrowText: { fontSize: 20, color: "#3EB97A", fontWeight: "900" },

  // Details card
  detailCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
  },
  detailCardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 9,
    borderBottomWidth: 0.5,
    borderBottomColor: "#F1F5F9",
    gap: 12,
  },
  detailRowLast: { borderBottomWidth: 0 },
  detailLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#94a3b8",
    flex: 1,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0f172a",
    flex: 2,
    textAlign: "right",
  },
  paidValue: { color: "#15803D" },

  // EBM receipt card
  ebmCard: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
  },
  ebmCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  ebmCardIcon:  { fontSize: 18 },
  ebmCardTitle: { fontSize: 14, fontWeight: "800", color: "#0f172a" },

  // SMS fallback
  smsBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  smsIcon:  { fontSize: 20 },
  smsTitle: { fontSize: 13, fontWeight: "800", color: "#1e40af", marginBottom: 3 },
  smsSub:   { fontSize: 12, color: "#3B82F6", lineHeight: 17 },

  // Book another
  bookAnotherBtn: { marginTop: 4 },
});
