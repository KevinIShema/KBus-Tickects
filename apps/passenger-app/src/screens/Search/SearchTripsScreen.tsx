import DateTimePicker from "@react-native-community/datetimepicker";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useState } from "react";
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
import { PrimaryButton } from "../../components";
import { StopSearchField, type StopOption } from "../../components/StopSearchField";
import { useAuth } from "../../context/AuthContext";
import { useToast, type ToastType } from "../../context/ToastContext";
import type { RootStackParamList } from "../../types/navigation";
import type { TripSearchResult } from "../../types/passenger";
import { getReadableApiError } from "../../utils/apiError";
import { formatDateTime, formatRwf } from "../../utils/formatters";
import { cleanPassengerCount, validatePassengerCount } from "../../utils/validators";

// ─── Quick-pick date helpers ───────────────────────────────────────────────
function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}
function addDays(d: Date, n: number) {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
}
function shortLabel(d: Date) {
  return d.toLocaleDateString("en-RW", { weekday: "short", day: "numeric", month: "short" });
}

// ─── Component ─────────────────────────────────────────────────────────────
export function SearchTripsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { passengerToken } = useAuth();
  const { showToast } = useToast();

  const today = new Date();

  const [origin, setOrigin] = useState("");
  const [originStopId, setOriginStopId] = useState("");
  const [destination, setDestination] = useState("");
  const [destinationStopId, setDestinationStopId] = useState("");
  const [date, setDate] = useState(isoDate(today));
  const [passengers, setPassengers] = useState(1);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [trips, setTrips] = useState<TripSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [resultMsg, setResultMsg] = useState("");
  const [resultType, setResultType] = useState<ToastType>("INFO");

  const passengerCount = passengers;

  // Quick-pick dates: today + next 3 days
  const quickDates = [today, addDays(today, 1), addDays(today, 2), addDays(today, 3)];

  function setMsg(msg: string, type: ToastType = "INFO") {
    setResultMsg(msg);
    setResultType(type);
    showToast(msg, type);
  }

  // Swap origin ↔ destination
  function swapRoute() {
    const tmpOrigin = origin;
    const tmpOriginId = originStopId;
    setOrigin(destination);
    setOriginStopId(destinationStopId);
    setDestination(tmpOrigin);
    setDestinationStopId(tmpOriginId);
  }

  async function searchTrips() {
    if (searching) return;

    const finalOrigin = origin.trim();
    const finalDestination = destination.trim();

    if (!finalOrigin || !finalDestination || !date) {
      setMsg("Choose origin, destination and travel date.", "ERROR");
      return;
    }
    if (!originStopId || !destinationStopId) {
      setMsg("Please choose From and To from the suggestions.", "ERROR");
      return;
    }
    if (originStopId === destinationStopId) {
      setMsg("From and To cannot be the same stop.", "ERROR");
      return;
    }

    const countError = validatePassengerCount(passengers, 999);
    if (countError) { setMsg(countError, "ERROR"); return; }

    setSearching(true);
    setTrips([]);
    setResultMsg("");

    try {
      const params = new URLSearchParams({
        origin: finalOrigin,
        originStopId,
        destination: finalDestination,
        destinationStopId,
        date,
        passengers: String(passengers),
      });

      const response = await fetch(`${API_BASE_URL}/api/search/trips?${params}`);
      const text = await response.text();
      let data: any = null;
      try { data = text ? JSON.parse(text) : null; } catch { data = null; }

      if (!response.ok) {
        setTrips([]);
        setMsg(
          response.status >= 500
            ? "Could not search trips. Please try again."
            : getReadableApiError(data) || "No trips found",
          response.status >= 500 ? "ERROR" : "INFO",
        );
        return;
      }

      const found: TripSearchResult[] = Array.isArray(data) ? data : data?.trips ?? [];
      setTrips(found);
      setMsg(
        found.length === 0
          ? "No trips found for this route and date."
          : `${found.length} trip${found.length === 1 ? "" : "s"} found`,
        found.length === 0 ? "INFO" : "SUCCESS",
      );
    } catch {
      setMsg("Could not connect to the server. Check your network.", "ERROR");
    } finally {
      setSearching(false);
    }
  }

  function selectTrip(trip: TripSearchResult) {
    if (!passengerToken) {
      showToast("Please sign in before booking.", "ERROR");
      navigation.navigate("Login");
      return;
    }
    navigation.navigate("Checkout", { trip, passengerCount });
  }

  return (
    <SafeAreaView style={s.container}>
      <ScrollView
        contentContainerStyle={s.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Dark search header ──────────────────────────────────────── */}
        <View style={s.searchHeader}>
          <Text style={s.headerTitle}>K-BUS Tickets</Text>
          <Text style={s.headerSub}>Book your seat before reaching the station</Text>

          {/* From / Swap / To */}
          <View style={s.routeRow}>
            <View style={s.routeField}>
              <Text style={s.routeFieldLabel}>FROM</Text>
              <StopSearchField
                label=""
                value={origin}
                selectedStopId={originStopId}
                apiBaseUrl={API_BASE_URL}
                placeholder="Origin stop"
                onChange={(val, stop) => {
                  setOrigin(val);
                  setOriginStopId(stop?.id ?? "");
                }}
                onFocus={() => setOriginStopId("")}
              />
            </View>

            <TouchableOpacity style={s.swapBtn} onPress={swapRoute} activeOpacity={0.7}>
              <Text style={s.swapIcon}>⇅</Text>
            </TouchableOpacity>

            <View style={s.routeField}>
              <Text style={s.routeFieldLabel}>TO</Text>
              <StopSearchField
                label=""
                value={destination}
                selectedStopId={destinationStopId}
                apiBaseUrl={API_BASE_URL}
                placeholder="Destination stop"
                onChange={(val, stop) => {
                  setDestination(val);
                  setDestinationStopId(stop?.id ?? "");
                }}
                onFocus={() => setDestinationStopId("")}
              />
            </View>
          </View>

          {/* Date + Passengers row */}
          <View style={s.metaRow}>
            <TouchableOpacity
              style={s.metaField}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.8}
            >
              <Text style={s.metaFieldLabel}>DATE</Text>
              <Text style={s.metaFieldValue}>
                {new Date(`${date}T12:00:00`).toLocaleDateString("en-RW", {
                  weekday: "short", day: "numeric", month: "short",
                })}
              </Text>
            </TouchableOpacity>

            {/* Passenger stepper */}
            <View style={[s.metaField, { alignItems: "center" }]}>
              <Text style={s.metaFieldLabel}>SEATS</Text>
              <View style={s.stepper}>
                <TouchableOpacity
                  style={s.stepperBtn}
                  onPress={() => setPassengers(Math.max(1, passengers - 1))}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={s.stepperBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={s.stepperValue}>{passengers}</Text>
                <TouchableOpacity
                  style={s.stepperBtn}
                  onPress={() => setPassengers(Math.min(10, passengers + 1))}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={s.stepperBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={new Date(`${date}T12:00:00`)}
              mode="date"
              minimumDate={today}
              onChange={(_, d) => {
                setShowDatePicker(false);
                if (d) setDate(isoDate(d));
              }}
            />
          )}

          {/* Search button */}
          <PrimaryButton
            label={searching ? "Searching…" : "Search buses"}
            onPress={searchTrips}
            loading={searching}
            disabled={searching}
            variant="success"
            style={s.searchBtn}
          />
        </View>

        {/* ── Quick-pick date pills ───────────────────────────────────── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.pillsRow}
        >
          {quickDates.map((d, i) => {
            const iso = isoDate(d);
            const active = iso === date;
            return (
              <TouchableOpacity
                key={iso}
                style={[s.datePill, active && s.datePillActive]}
                onPress={() => setDate(iso)}
                activeOpacity={0.8}
              >
                <Text style={[s.datePillText, active && s.datePillTextActive]}>
                  {i === 0 ? "Today" : i === 1 ? "Tomorrow" : shortLabel(d)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ── Result message banner ───────────────────────────────────── */}
        {resultMsg ? (
          <View style={[
            s.banner,
            resultType === "SUCCESS" && s.bannerSuccess,
            resultType === "ERROR"   && s.bannerError,
          ]}>
            <Text style={s.bannerText}>{resultMsg}</Text>
          </View>
        ) : null}

        {/* ── Trip cards ──────────────────────────────────────────────── */}
        {trips.length > 0 && (
          <View style={s.results}>
            {trips.map((trip) => {
              const full = trip.canBook === false;
              return (
                <TouchableOpacity
                  key={trip.id}
                  style={[s.tripCard, full && s.tripCardFull]}
                  onPress={() => {
                    if (full) {
                      Alert.alert("Trip full", "No seats available for this trip.");
                      return;
                    }
                    selectTrip(trip);
                  }}
                  activeOpacity={full ? 1 : 0.8}
                >
                  {/* Header row */}
                  <View style={s.tripHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.tripRoute}>
                        {trip.route.origin} → {trip.route.destination}
                      </Text>
                      <Text style={s.tripOperator}>{trip.operator.tradingName}</Text>
                    </View>
                    {full ? (
                      <View style={s.fullBadge}>
                        <Text style={s.fullBadgeText}>FULL</Text>
                      </View>
                    ) : (
                      <Text style={s.tripPrice}>{formatRwf(trip.priceRwf)}</Text>
                    )}
                  </View>

                  {/* Info chips */}
                  <View style={s.chipRow}>
                    <View style={s.chip}>
                      <Text style={s.chipText}>🕐 {formatDateTime(trip.departureTime)}</Text>
                    </View>
                    {!full && (
                      <View style={[s.chip, s.chipGreen]}>
                        <Text style={[s.chipText, s.chipTextGreen]}>
                          {trip.availableSeats} seat{trip.availableSeats === 1 ? "" : "s"} left
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Boarding / drop-off */}
                  <Text style={s.tripMeta}>
                    📍 {trip.route.boardingPoint} → {trip.route.dropoffPoint}
                  </Text>

                  {/* Book button (only when bookable) */}
                  {!full && (
                    <TouchableOpacity
                      style={s.bookBtn}
                      onPress={() => selectTrip(trip)}
                      activeOpacity={0.85}
                    >
                      <Text style={s.bookBtnText}>Book this trip →</Text>
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ── Empty state ─────────────────────────────────────────────── */}
        {!searching && trips.length === 0 && !resultMsg && (
          <Text style={s.emptyHint}>Search for trips posted by operators.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f1923" },
  scroll:    { paddingBottom: 48 },

  // Dark header
  searchHeader: {
    backgroundColor: "#162235",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 13,
    color: "rgba(255,255,255,0.45)",
    marginTop: 3,
    marginBottom: 16,
  },

  // Route row
  routeRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 10,
  },
  routeField: { flex: 1 },
  routeFieldLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "rgba(255,255,255,0.4)",
    letterSpacing: 0.8,
    marginBottom: 4,
  },

  // Swap button
  swapBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(62,185,122,0.15)",
    borderWidth: 1,
    borderColor: "rgba(62,185,122,0.35)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
  },
  swapIcon: { fontSize: 16, color: "#3EB97A", fontWeight: "900" },

  // Date + passengers row
  metaRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 4,
  },
  metaField: {
    flex: 1,
    backgroundColor: "#1e2d3f",
    borderRadius: 14,
    padding: 12,
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.08)",
  },
  metaFieldLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "rgba(255,255,255,0.4)",
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  metaFieldValue: {
    fontSize: 14,
    fontWeight: "800",
    color: "#ffffff",
  },

  // Seat stepper
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepperBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  stepperBtnText: {
    fontSize: 18,
    color: "#ffffff",
    fontWeight: "700",
    lineHeight: 22,
  },
  stepperValue: {
    fontSize: 18,
    fontWeight: "900",
    color: "#ffffff",
    minWidth: 20,
    textAlign: "center",
  },

  // Search button override
  searchBtn: { marginTop: 14 },

  // Date pills
  pillsRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  datePill: {
    backgroundColor: "#1e2d3f",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  datePillActive: {
    backgroundColor: "#3EB97A",
    borderColor: "#3EB97A",
  },
  datePillText: {
    fontSize: 12,
    fontWeight: "700",
    color: "rgba(255,255,255,0.5)",
  },
  datePillTextActive: {
    color: "#ffffff",
  },

  // Result banner
  banner: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 14,
    padding: 11,
    backgroundColor: "#DBEAFE",
  },
  bannerSuccess: { backgroundColor: "#DCFCE7" },
  bannerError:   { backgroundColor: "#FEE2E2" },
  bannerText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0f172a",
    textAlign: "center",
  },

  // Trip cards
  results: { paddingHorizontal: 16, gap: 12 },
  tripCard: {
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
  tripCardFull: {
    borderLeftColor: "#ef4444",
    opacity: 0.6,
  },
  tripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  tripRoute: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0f172a",
  },
  tripOperator: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  tripPrice: {
    fontSize: 18,
    fontWeight: "900",
    color: "#16a34a",
    marginLeft: 8,
  },
  chipRow: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
    marginBottom: 8,
  },
  chip: {
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  chipGreen: { backgroundColor: "#DCFCE7" },
  chipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
  },
  chipTextGreen: { color: "#15803D" },
  tripMeta: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 12,
  },
  bookBtn: {
    backgroundColor: "#1D4ED8",
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  bookBtnText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#ffffff",
    letterSpacing: 0.2,
  },
  fullBadge: {
    backgroundColor: "#FEE2E2",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginLeft: 8,
  },
  fullBadgeText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#991B1B",
  },

  emptyHint: {
    color: "#94a3b8",
    textAlign: "center",
    marginTop: 40,
    fontSize: 14,
  },
});
