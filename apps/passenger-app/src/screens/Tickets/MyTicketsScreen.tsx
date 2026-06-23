import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useCallback, useMemo, useState } from "react";
import {
  Alert,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { PrimaryButton } from "../../components";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import type { MainTabParamList, RootStackParamList } from "../../types/navigation";
import type { MyTicketBooking } from "../../types/passenger";
import { formatDateTime, formatRwf } from "../../utils/formatters";
import { bookingToCheckoutResponse } from "../../utils/ticketMapper";

// ─── Filter types ─────────────────────────────────────────────────────────
type FilterTab = "all" | "upcoming" | "past";

const FILTER_LABELS: Record<FilterTab, string> = {
  all:      "All",
  upcoming: "Upcoming",
  past:     "Past",
};

// ─── Status badge config ──────────────────────────────────────────────────
type StatusConfig = { label: string; bg: string; text: string };

function getStatusConfig(status: string): StatusConfig {
  switch (status?.toUpperCase()) {
    case "CONFIRMED":
      return { label: "✓ Confirmed", bg: "#DCFCE7", text: "#15803D" };
    case "PENDING":
    case "PAYMENT_PENDING":
      return { label: "⏳ Pending",   bg: "#FEF3C7", text: "#92400E" };
    case "USED":
      return { label: "✓ Used",       bg: "#F1F5F9", text: "#475569" };
    case "CANCELLED":
      return { label: "✕ Cancelled",  bg: "#FEE2E2", text: "#991B1B" };
    default:
      return { label: status || "Unknown", bg: "#F1F5F9", text: "#64748B" };
  }
}

function isUpcoming(booking: MyTicketBooking) {
  return new Date(booking.trip?.departureTime) >= new Date();
}

export function MyTicketsScreen() {
  const tabNavigation =
    useNavigation<BottomTabNavigationProp<MainTabParamList, "MyTickets">>();
  const rootNavigation =
    tabNavigation.getParent<NativeStackNavigationProp<RootStackParamList>>();

  const { passengerUser, passengerToken, myTickets, loadMyTickets } = useAuth();
  const { showToast } = useToast();

  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter]         = useState<FilterTab>("all");

  // ── Auto-refresh on tab focus ────────────────────────────────────────────
  useFocusEffect(
    useCallback(() => {
      if (!passengerToken) return;
      loadMyTickets().catch(() => {});
    }, [passengerToken]),
  );

  async function handleRefresh() {
    if (!passengerToken) return;
    setRefreshing(true);
    try {
      await loadMyTickets();
    } catch {
      showToast("Could not refresh tickets.", "ERROR");
    } finally {
      setRefreshing(false);
    }
  }

  // ── Filter logic ─────────────────────────────────────────────────────────
  const filteredTickets = useMemo(() => {
    if (filter === "upcoming") return myTickets.filter(isUpcoming);
    if (filter === "past")     return myTickets.filter((b) => !isUpcoming(b));
    return myTickets;
  }, [myTickets, filter]);

  function openTicket(bookingId: string) {
    const booking = myTickets.find((b) => b.id === bookingId);
    if (!booking) return;

    try {
      const checkoutResult = bookingToCheckoutResponse(booking);
      rootNavigation?.push("Ticket", {
        checkoutResult,
        selectedTrip: null,
        source: "MY_TICKETS",
      });
    } catch (error) {
      Alert.alert(
        "Ticket not available",
        error instanceof Error ? error.message : "This booking does not have a ticket yet.",
      );
    }
  }

  // ── Guest state ──────────────────────────────────────────────────────────
  if (!passengerUser) {
    return (
      <SafeAreaView style={s.container}>
        <View style={s.guestWrap}>
          <View style={s.guestIcon}>
            <Text style={s.guestIconText}>🎟️</Text>
          </View>
          <Text style={s.guestTitle}>Your tickets</Text>
          <Text style={s.guestSub}>
            Sign in to view your booked tickets and open QR codes for boarding
          </Text>

          <PrimaryButton
            label="Sign in"
            onPress={() => rootNavigation?.navigate("Login")}
            variant="primary"
            style={s.guestBtn}
          />
          <PrimaryButton
            label="Create account"
            onPress={() => rootNavigation?.navigate("Register")}
            variant="ghost"
            style={{ marginTop: 0 }}
          />

          <View style={s.guestBenefits}>
            {[
              { icon: "📱", text: "QR code always on your phone" },
              { icon: "📋", text: "Full trip history in one place" },
              { icon: "⚡", text: "Faster checkout with saved details" },
            ].map(({ icon, text }) => (
              <View key={text} style={s.guestBenefitRow}>
                <Text style={s.guestBenefitIcon}>{icon}</Text>
                <Text style={s.guestBenefitText}>{text}</Text>
              </View>
            ))}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ── Logged-in state ──────────────────────────────────────────────────────
  return (
    <SafeAreaView style={s.container}>
      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#3EB97A"
            colors={["#3EB97A"]}
          />
        }
      >
        {/* ── Page heading ───────────────────────────────────────────── */}
        <Text style={s.pageTitle}>My Tickets</Text>
        <Text style={s.pageSub}>
          Tap any ticket to open the QR code for the driver
        </Text>

        {/* ── Filter pills ────────────────────────────────────────────── */}
        <View style={s.pillsRow}>
          {(["all", "upcoming", "past"] as FilterTab[]).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[s.pill, filter === tab && s.pillActive]}
              onPress={() => setFilter(tab)}
              activeOpacity={0.75}
            >
              <Text style={[s.pillText, filter === tab && s.pillTextActive]}>
                {FILTER_LABELS[tab]}
                {tab === "upcoming" && myTickets.filter(isUpcoming).length > 0
                  ? ` · ${myTickets.filter(isUpcoming).length}`
                  : ""}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Ticket list ─────────────────────────────────────────────── */}
        {filteredTickets.length === 0 ? (
          <EmptyState filter={filter} onSearch={() =>
            tabNavigation.navigate("Search" as any)
          } />
        ) : (
          <View style={s.list}>
            {filteredTickets.map((booking) => (
              <TicketCard
                key={booking.id}
                booking={booking}
                onPress={() => openTicket(booking.id)}
              />
            ))}
          </View>
        )}

        {/* Pull-to-refresh hint — first load only */}
        {filteredTickets.length > 0 && (
          <Text style={s.refreshHint}>↓ Pull down to refresh</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Ticket card ──────────────────────────────────────────────────────────
function TicketCard({
  booking,
  onPress,
}: {
  booking: MyTicketBooking;
  onPress: () => void;
}) {
  const status = getStatusConfig(booking.ticket?.status || booking.status);
  const upcoming = isUpcoming(booking);

  return (
    <TouchableOpacity
      style={[s.ticketCard, !upcoming && s.ticketCardPast]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Route + price row */}
      <View style={s.tcHeader}>
        <View style={{ flex: 1 }}>
          <Text style={s.tcRoute}>
            {booking.trip?.route?.origin ?? "N/A"} → {booking.trip?.route?.destination ?? "N/A"}
          </Text>
          <Text style={s.tcOperator}>{booking.trip?.operator?.tradingName ?? ""}</Text>
        </View>
        <Text style={[s.tcPrice, !upcoming && s.tcPricePast]}>
          {formatRwf(booking.totalAmountRwf)}
        </Text>
      </View>

      {/* Chips row: time + seats */}
      <View style={s.tcChipRow}>
        <View style={s.tcChip}>
          <Text style={s.tcChipText}>
            🕐 {booking.trip?.departureTime ? formatDateTime(booking.trip.departureTime) : "N/A"}
          </Text>
        </View>
        {booking.passengerCount > 1 && (
          <View style={s.tcChip}>
            <Text style={s.tcChipText}>
              👥 {booking.passengerCount} seats
            </Text>
          </View>
        )}
      </View>

      {/* Reference numbers */}
      <Text style={s.tcRef}>
        Booking: {booking.bookingNumber ?? booking.bookingRef ?? "N/A"}
        {"  ·  "}
        Ticket: {booking.ticket?.ticketNumber ?? booking.ticket?.ticketRef ?? "N/A"}
      </Text>

      {/* Footer: status badge + tap hint */}
      <View style={s.tcFooter}>
        <View style={[s.statusBadge, { backgroundColor: status.bg }]}>
          <Text style={[s.statusBadgeText, { color: status.text }]}>
            {status.label}
          </Text>
        </View>
        <Text style={s.tcTapHint}>Open QR →</Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────
function EmptyState({
  filter,
  onSearch,
}: {
  filter: FilterTab;
  onSearch: () => void;
}) {
  const messages: Record<FilterTab, { icon: string; title: string; sub: string }> = {
    all:      { icon: "🎟️", title: "No tickets yet",      sub: "Your booked tickets will appear here" },
    upcoming: { icon: "📅", title: "No upcoming trips",   sub: "Book a trip to see it here"           },
    past:     { icon: "📋", title: "No past trips",       sub: "Completed trips will appear here"     },
  };
  const { icon, title, sub } = messages[filter];

  return (
    <View style={s.emptyWrap}>
      <Text style={s.emptyIcon}>{icon}</Text>
      <Text style={s.emptyTitle}>{title}</Text>
      <Text style={s.emptySub}>{sub}</Text>
      {filter !== "past" && (
        <TouchableOpacity style={s.emptyBtn} onPress={onSearch} activeOpacity={0.8}>
          <Text style={s.emptyBtnText}>Search trips →</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f1923" },
  scroll:    { paddingHorizontal: 16, paddingBottom: 48 },

  // Page heading
  pageTitle: {
    fontSize: 26,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: -0.5,
    marginTop: 16,
  },
  pageSub: {
    fontSize: 13,
    color: "rgba(255,255,255,0.45)",
    marginTop: 4,
    marginBottom: 16,
  },

  // Filter pills
  pillsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  pill: {
    backgroundColor: "#1e2d3f",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  pillActive: {
    backgroundColor: "#3EB97A",
    borderColor: "#3EB97A",
  },
  pillText: {
    fontSize: 13,
    fontWeight: "700",
    color: "rgba(255,255,255,0.45)",
  },
  pillTextActive: { color: "#ffffff" },

  // Ticket list
  list: { gap: 12 },

  // Ticket card
  ticketCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#3EB97A",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 3,
  },
  ticketCardPast: {
    borderLeftColor: "#CBD5E1",
    opacity: 0.75,
  },
  tcHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  tcRoute: {
    fontSize: 15,
    fontWeight: "900",
    color: "#0f172a",
  },
  tcOperator: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  tcPrice: {
    fontSize: 15,
    fontWeight: "900",
    color: "#15803D",
    marginLeft: 8,
  },
  tcPricePast: { color: "#94a3b8" },

  tcChipRow: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 8,
    flexWrap: "wrap",
  },
  tcChip: {
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tcChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
  },

  tcRef: {
    fontSize: 11,
    color: "#94a3b8",
    marginBottom: 10,
  },

  tcFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusBadge: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "800",
  },
  tcTapHint: {
    fontSize: 12,
    fontWeight: "800",
    color: "#2563EB",
  },

  // Pull to refresh hint
  refreshHint: {
    textAlign: "center",
    color: "rgba(255,255,255,0.2)",
    fontSize: 12,
    marginTop: 20,
  },

  // Empty state
  emptyWrap: {
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 24,
  },
  emptyIcon:  { fontSize: 44, marginBottom: 14 },
  emptyTitle: { fontSize: 18, fontWeight: "900", color: "#ffffff", marginBottom: 8 },
  emptySub:   { fontSize: 14, color: "rgba(255,255,255,0.45)", textAlign: "center", lineHeight: 21 },
  emptyBtn: {
    marginTop: 20,
    backgroundColor: "#3EB97A",
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 24,
  },
  emptyBtnText: { fontSize: 14, fontWeight: "800", color: "#ffffff" },

  // Guest state
  guestWrap: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    alignItems: "center",
  },
  guestIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#162235",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  guestIconText: { fontSize: 32 },
  guestTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#ffffff",
    marginBottom: 8,
  },
  guestSub: {
    fontSize: 14,
    color: "rgba(255,255,255,0.45)",
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 4,
  },
  guestBtn: { width: "100%" },

  guestBenefits: {
    marginTop: 28,
    width: "100%",
    gap: 10,
  },
  guestBenefitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#162235",
    borderRadius: 14,
    padding: 12,
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.07)",
  },
  guestBenefitIcon: { fontSize: 18 },
  guestBenefitText: {
    fontSize: 13,
    fontWeight: "600",
    color: "rgba(255,255,255,0.65)",
  },
});
