import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { API_BASE_URL } from "../../constants/config";
import { PrimaryButton, TextField } from "../../components";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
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
  validatePhoneNumber,
} from "../../utils/validators";

type Props = NativeStackScreenProps<RootStackParamList, "Checkout">;

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

// How long (seconds) the seat hold is valid — must match backend
const HOLD_DURATION_SECONDS = 300; // 5 minutes

export function CheckoutScreen({ navigation, route }: Props) {
  const { trip, passengerCount } = route.params;
  const { passengerToken, passengerUser, loadMyTickets } = useAuth();
  const { showToast } = useToast();

  // Pre-fill from logged-in user; passenger can still edit if not pre-filled
  const [passengerName, setPassengerName] = useState(passengerUser?.fullName ?? "");
  const [phoneNumber, setPhoneNumber]     = useState(passengerUser?.phoneNumber ?? "");
  const [email, setEmail]                 = useState(passengerUser?.email ?? "");
  const [checkingOut, setCheckingOut]     = useState(false);
  const [activeSeatHold, setActiveSeatHold] = useState<SeatHold | null>(null);

  // ── Seat hold countdown ──────────────────────────────────────────────────
  const [holdSecondsLeft, setHoldSecondsLeft] = useState<number | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function startCountdown(expiresAt: string) {
    if (countdownRef.current) clearInterval(countdownRef.current);

    countdownRef.current = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000),
      );
      setHoldSecondsLeft(remaining);
      if (remaining === 0 && countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
    }, 1000);
  }

  useEffect(() => {
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, []);

  function formatCountdown(s: number) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  const totalRwf = trip.priceRwf * passengerCount;

  const namePreFilled  = !!passengerUser?.fullName;
  const phonePreFilled = !!passengerUser?.phoneNumber;

  async function releaseSeatHold(seatHoldId?: string | null) {
    if (!seatHoldId) return;
    try {
      await fetch(`${API_BASE_URL}/api/seat-holds/${seatHoldId}/release`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
    } catch { /* cron will clean up */ }
  }

  async function waitForPaymentVerification(paymentId: string) {
    showToast("Processing payment… Please approve the MoMo prompt on your phone.", "INFO");

    for (let attempt = 0; attempt < 10; attempt++) {
      try {
        const res  = await fetch(`${API_BASE_URL}/api/payments/${paymentId}/status`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${passengerToken}`,
          },
        });
        const data = await res.json();

        if (!res.ok) {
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

        // SUCCESS
        await loadMyTickets();
        navigation.replace("Ticket", {
          checkoutResult: data as CheckoutResponse,
          selectedTrip: trip,
          source: "CHECKOUT",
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
      showToast("Please sign in before booking.", "ERROR");
      navigation.navigate("Login");
      return;
    }

    const cleanedName  = cleanName(passengerName).trim();
    const cleanedPhone = cleanLocalPhoneInput(phoneNumber, "RW");
    const phoneCheck   = validatePhoneNumber(cleanedPhone, "RW");
    const cleanedEmail = cleanEmail(email);

    if (!isValidName(cleanedName)) {
      Alert.alert("Invalid name", "Enter a valid passenger name.");
      return;
    }
    if (!phoneCheck.isValid) {
      Alert.alert("Invalid phone number", phoneCheck.message || "Enter a valid Rwanda number.");
      return;
    }
    if (cleanedEmail && !isValidEmail(cleanedEmail)) {
      Alert.alert("Invalid email", "Enter a valid email address or leave it empty.");
      return;
    }
    const countError = validatePassengerCount(passengerCount, trip.availableSeats);
    if (countError) { Alert.alert("Invalid passenger count", countError); return; }

    setCheckingOut(true);

    try {
      // ── 1. Seat hold ──────────────────────────────────────────────────
      let seatHold = activeSeatHold;
      const holdStillValid =
        seatHold &&
        seatHold.tripId === trip.id &&
        seatHold.passengerCount === passengerCount &&
        new Date(seatHold.expiresAt).getTime() > Date.now();

      if (!holdStillValid) {
        const holdRes  = await fetch(`${API_BASE_URL}/api/seat-holds`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tripId: trip.id,
            phoneNumber: phoneCheck.localPhone,
            passengerCount,
          }),
        });
        const holdData = await holdRes.json();

        if (!holdRes.ok) {
          setActiveSeatHold(null);
          Alert.alert("Could not hold seats", getReadableApiError(holdData));
          return;
        }

        seatHold = holdData;
        setActiveSeatHold(holdData);
        startCountdown(holdData.expiresAt);
      }

      if (!seatHold) {
        Alert.alert("Could not hold seats", "Please try again.");
        return;
      }

      // ── 2. Confirm checkout ───────────────────────────────────────────
      const checkoutRes  = await fetch(`${API_BASE_URL}/api/checkout/confirm`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${passengerToken}`,
        },
        body: JSON.stringify({
          seatHoldId:    seatHold.id,
          passengerName: passengerUser.fullName || cleanedName,
          phoneNumber:   passengerUser.phoneNumber,
          email:         passengerUser.email || cleanedEmail || undefined,
        }),
      });
      const checkoutData = await checkoutRes.json();

      if (!checkoutRes.ok) {
        const msg = getReadableApiError(checkoutData);
        await releaseSeatHold(seatHold.id);
        setActiveSeatHold(null);
        setHoldSecondsLeft(null);

        const expired =
          msg.toLowerCase().includes("expired") ||
          msg.toLowerCase().includes("not found") ||
          msg.toLowerCase().includes("released") ||
          msg.toLowerCase().includes("already been used");

        if (expired) {
          Alert.alert(
            "Seat hold expired",
            "Your temporary seat hold expired. Please select the trip again.",
          );
          navigation.navigate("MainTabs", { screen: "Search" });
          return;
        }

        Alert.alert("Checkout failed", msg);
        return;
      }

      setActiveSeatHold(null);
      setHoldSecondsLeft(null);

      if (checkoutData.payment?.status === "SUCCESSFUL") {
        await loadMyTickets();
        navigation.replace("Ticket", {
          checkoutResult: checkoutData,
          selectedTrip: trip,
          source: "CHECKOUT",
        });
        return;
      }

      if (checkoutData.payment?.status === "PENDING") {
        await waitForPaymentVerification(checkoutData.payment.id);
        return;
      }

      Alert.alert("Payment status unknown", "Please try again.");
    } catch {
      Alert.alert("Connection error", "Could not complete checkout. Check your network and try again.");
    } finally {
      setCheckingOut(false);
    }
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={s.container}>
      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Back button ─────────────────────────────────────────────── */}
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Text style={s.backBtnText}>← Back to search</Text>
        </TouchableOpacity>

        {/* ── Page title ──────────────────────────────────────────────── */}
        <Text style={s.pageTitle}>Confirm booking</Text>
        <Text style={s.pageSub}>Review your trip and pay with MoMo</Text>

        {/* ── Trip summary card ────────────────────────────────────────── */}
        <View style={s.summaryCard}>
          {/* Green highlight box */}
          <View style={s.summaryHighlight}>
            <Text style={s.summaryRoute}>
              {trip.route.origin} → {trip.route.destination}
            </Text>
            <Text style={s.summaryMeta}>{trip.operator.tradingName}</Text>
            <Text style={s.summaryMeta}>{formatDateTime(trip.departureTime)}</Text>
            <Text style={s.summaryMeta}>
              Boarding: {trip.route.boardingPoint}
            </Text>

            {/* Divider */}
            <View style={s.summaryDivider} />

            {/* Price breakdown */}
            <View style={s.summaryPriceRow}>
              <Text style={s.summaryPriceLabel}>
                {passengerCount} seat{passengerCount > 1 ? "s" : ""} × {formatRwf(trip.priceRwf)}
              </Text>
              <Text style={s.summaryTotal}>{formatRwf(totalRwf)}</Text>
            </View>
          </View>

          {/* Seat hold countdown — shown only after hold is created */}
          {holdSecondsLeft !== null && holdSecondsLeft > 0 && (
            <View style={[
              s.holdBanner,
              holdSecondsLeft <= 60 ? s.holdBannerUrgent : s.holdBannerNormal,
            ]}>
              <Text style={s.holdBannerText}>
                ⏱ Seats held for {formatCountdown(holdSecondsLeft)} — complete payment before it expires
              </Text>
            </View>
          )}
          {holdSecondsLeft === 0 && (
            <View style={[s.holdBanner, s.holdBannerExpired]}>
              <Text style={s.holdBannerText}>
                ⚠️ Seat hold expired — tap Pay again to re-hold
              </Text>
            </View>
          )}
        </View>

        {/* ── Passenger details card ───────────────────────────────────── */}
        <View style={s.detailsCard}>
          <Text style={s.cardSectionTitle}>Passenger details</Text>

          {/* Pre-fill notice */}
          {(namePreFilled || phonePreFilled) && (
            <View style={s.preFillNotice}>
              <Text style={s.preFillNoticeText}>
                ✓ Details filled from your account
              </Text>
            </View>
          )}

          <TextField
            label="Full name"
            value={passengerName}
            onChangeText={(v) => setPassengerName(cleanName(v))}
            placeholder="e.g. Jean Bosco Nkurunziza"
            leftIcon="👤"
            verified={namePreFilled && isValidName(cleanName(passengerName))}
            autoFill="name"
          />

          <TextField
            label="MoMo phone number"
            value={phoneNumber}
            onChangeText={(v) => setPhoneNumber(cleanLocalPhoneInput(v, "RW"))}
            placeholder="07XXXXXXXX"
            keyboardType="phone-pad"
            leftIcon="📞"
            verified={phonePreFilled && validatePhoneNumber(cleanLocalPhoneInput(phoneNumber, "RW"), "RW").isValid}
            hint="Payment approval will be sent to this number"
            autoFill="phone"
          />

          <TextField
            label="Email address"
            value={email}
            onChangeText={(v) => setEmail(cleanEmail(v))}
            placeholder="name@example.com (optional)"
            keyboardType="email-address"
            leftIcon="✉️"
            hint="Optional — for your e-receipt"
            autoFill="email"
          />
        </View>

        {/* ── MoMo info box ────────────────────────────────────────────── */}
        <View style={s.momoInfoBox}>
          <Text style={s.momoInfoIcon}>📲</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.momoInfoTitle}>How MoMo payment works</Text>
            <Text style={s.momoInfoText}>
              After tapping Pay, you'll receive a MoMo approval prompt on your phone.
              Approve it within 2 minutes to confirm your seat.
            </Text>
          </View>
        </View>

        {/* ── Pay button ───────────────────────────────────────────────── */}
        <PrimaryButton
          label={
            checkingOut
              ? "Processing payment…"
              : `Pay ${formatRwf(totalRwf)} with MoMo`
          }
          onPress={completeCheckout}
          loading={checkingOut}
          disabled={checkingOut || holdSecondsLeft === 0}
          variant="momo"
          style={s.payBtn}
        />

        <Text style={s.secureNote}>
          {/* 🔒 Secure payment · Seats held for {Math.floor(HOLD_DURATION_SECONDS / 60)} minutes during payment */}
          🔒 Secure payment · Seats held for few minutes during payment
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f1923" },
  scroll: { paddingHorizontal: 16, paddingBottom: 48 },

  // Back button
  backBtn: { marginTop: 12, marginBottom: 4, alignSelf: "flex-start" },
  backBtnText: { color: "rgba(255,255,255,0.6)", fontSize: 15, fontWeight: "700" },

  // Page heading
  pageTitle: {
    fontSize: 26,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: -0.5,
    marginTop: 8,
  },
  pageSub: {
    fontSize: 13,
    color: "rgba(255,255,255,0.45)",
    marginTop: 4,
    marginBottom: 18,
  },

  // ── Trip summary card ────────────────────────────────────────────────────
  summaryCard: { marginBottom: 14 },

  summaryHighlight: {
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#86EFAC",
    borderRadius: 20,
    padding: 16,
  },
  summaryRoute: {
    fontSize: 18,
    fontWeight: "900",
    color: "#14532D",
    letterSpacing: -0.3,
  },
  summaryMeta: {
    fontSize: 13,
    color: "#166534",
    marginTop: 4,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: "#86EFAC",
    marginVertical: 12,
  },
  summaryPriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  summaryPriceLabel: {
    fontSize: 13,
    color: "#166534",
    fontWeight: "600",
  },
  summaryTotal: {
    fontSize: 22,
    fontWeight: "900",
    color: "#14532D",
  },

  // Seat hold countdown banner
  holdBanner: {
    borderRadius: 14,
    padding: 11,
    marginTop: 10,
  },
  holdBannerNormal: { backgroundColor: "#FEF9C3", borderWidth: 1, borderColor: "#FDE047" },
  holdBannerUrgent: { backgroundColor: "#FEE2E2", borderWidth: 1, borderColor: "#FCA5A5" },
  holdBannerExpired:{ backgroundColor: "#FEE2E2", borderWidth: 1, borderColor: "#EF4444" },
  holdBannerText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0f172a",
    textAlign: "center",
  },

  // ── Passenger details card ───────────────────────────────────────────────
  detailsCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
  },
  cardSectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 4,
  },

  preFillNotice: {
    backgroundColor: "#F0FDF4",
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 12,
    marginTop: 8,
    marginBottom: 2,
    alignSelf: "flex-start",
  },
  preFillNoticeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#15803D",
  },

  // ── MoMo info box ────────────────────────────────────────────────────────
  momoInfoBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
    borderRadius: 16,
    padding: 14,
    marginBottom: 4,
  },
  momoInfoIcon: { fontSize: 22, flexShrink: 0, marginTop: 1 },
  momoInfoTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#92400E",
    marginBottom: 4,
  },
  momoInfoText: {
    fontSize: 12,
    color: "#78350F",
    lineHeight: 18,
  },

  // ── Pay button ───────────────────────────────────────────────────────────
  payBtn: { marginTop: 14 },

  secureNote: {
    fontSize: 12,
    color: "rgba(255,255,255,0.35)",
    textAlign: "center",
    marginTop: 12,
  },
});
