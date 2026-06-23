import { useCallback, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { useFocusEffect } from "@react-navigation/native";
import { getDriverStats } from "../../api/driverApi";
import AppButton from "../../components/AppButton";
import AppCard from "../../components/AppCard";
import DriverHeader from "../../components/DriverHeader";
import Screen from "../../components/Screen";
import { colors } from "../../constants/colors";
import { useAuth } from "../../context/AuthContext";
import type { DriverTabParamList } from "../../types/navigation";
import type { DriverStatsPeriod, DriverStatsResponse } from "../../types/stats";
import { getReadableApiError } from "../../utils/apiError";

const emptyStats: DriverStatsResponse = {
  period: "day",
  boardedTickets: 0,
  boardedPassengers: 0,
  trips: 0,
  breakdown: [],
};

type Props = BottomTabScreenProps<DriverTabParamList, "Dashboard">;

export default function DashboardScreen({ navigation }: Props) {
  const { token } = useAuth();
  const [period, setPeriod] = useState<DriverStatsPeriod>("day");
  const [stats, setStats] = useState<DriverStatsResponse>(emptyStats);
  const [loadingStats, setLoadingStats] = useState(false);
  const [statsError, setStatsError] = useState("");

  const loadStats = useCallback(async () => {
    if (!token) {
      return;
    }

    setLoadingStats(true);
    setStatsError("");

    try {
      const data = await getDriverStats(token, period);
      setStats(data);
    } catch (error) {
      setStatsError(getReadableApiError((error as { data?: unknown })?.data));
    } finally {
      setLoadingStats(false);
    }
  }, [period, token]);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [loadStats])
  );

  function selectPeriod(nextPeriod: DriverStatsPeriod) {
    setPeriod(nextPeriod);
  }

  return (
    <Screen scroll>
      <DriverHeader title="Good morning 👋" subtitle="Your live boarding summary" />

      <AppCard>
        <View style={styles.periodTabs}>
          <PeriodButton label="Day" active={period === "day"} onPress={() => selectPeriod("day")} />
          <PeriodButton label="Week" active={period === "week"} onPress={() => selectPeriod("week")} />
        </View>

        {loadingStats ? (
          <View style={styles.loadingBlock}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.mutedText}>Loading driver stats...</Text>
          </View>
        ) : (
          <>
            <View style={styles.statsGrid}>
              <StatBox label="Boarded tickets" value={stats.boardedTickets} />
              <StatBox label="Passengers" value={stats.boardedPassengers} />
              <StatBox label="Trips" value={stats.trips} />
            </View>

            {/* {!!statsError && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{statsError}</Text>
                <AppButton title="Try Again" variant="outline" onPress={loadStats} style={styles.retryButton} />
              </View>
            )} */}
          </>
        )}
      </AppCard>

      <AppCard style={styles.breakdownCard}>
        <Text style={styles.sectionTitle}>{period === "day" ? "Today" : "This Week"}</Text>

        {stats.breakdown.length > 0 ? (
          stats.breakdown.map((item) => (
            <View key={item.label} style={styles.breakdownRow}>
              <Text style={styles.breakdownLabel}>{item.label}</Text>
              <View style={styles.breakdownValues}>
                <Text style={styles.breakdownValue}>{item.boardedTickets} tickets</Text>
                <Text style={styles.breakdownValueMuted}>{item.boardedPassengers} passengers</Text>
                <Text style={styles.breakdownValueMuted}>{item.trips} trips</Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.mutedText}>No boarded tickets yet for this period.</Text>
        )}
      </AppCard>

      <View style={styles.actionBlock}>
        <AppButton title="Open Scanner" onPress={() => navigation.navigate("ScanTicket")} />
      </View>
    </Screen>
  );
}

type PeriodButtonProps = {
  label: string;
  active: boolean;
  onPress: () => void;
};

function PeriodButton({ label, active, onPress }: PeriodButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.periodButton, active && styles.periodButtonActive]}
    >
      <Text style={[styles.periodButtonText, active && styles.periodButtonTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

type StatBoxProps = {
  label: string;
  value: number;
};

function StatBox({ label, value }: StatBoxProps) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  periodTabs: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 18,
  },
  periodButton: {
    flex: 1,
    borderRadius: 999,
    backgroundColor: "#f1f5f9",
    paddingVertical: 10,
    alignItems: "center",
  },
  periodButtonActive: {
    backgroundColor: colors.primary,
  },
  periodButtonText: {
    color: colors.muted,
    fontWeight: "800",
  },
  periodButtonTextActive: {
    color: colors.textLight,
  },
  loadingBlock: {
    minHeight: 116,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: "#f8fafc",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  statValue: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "900",
  },
  statLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 4,
    textAlign: "center",
  },
  errorBox: {
    marginTop: 16,
    borderRadius: 14,
    padding: 12,
    backgroundColor: "#fef2f2",
  },
  errorText: {
    color: colors.dangerDark,
    textAlign: "center",
    fontWeight: "700",
  },
  retryButton: {
    marginTop: 10,
  },
  breakdownCard: {
    marginTop: 18,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 10,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingVertical: 12,
    gap: 12,
  },
  breakdownLabel: {
    color: colors.text,
    fontWeight: "900",
  },
  breakdownValues: {
    alignItems: "flex-end",
    gap: 3,
  },
  breakdownValue: {
    color: colors.successDark,
    fontWeight: "900",
  },
  breakdownValueMuted: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  mutedText: {
    color: colors.muted,
    textAlign: "center",
  },
  actionBlock: {
    marginTop: 18,
    marginBottom: 24,
  },
});
