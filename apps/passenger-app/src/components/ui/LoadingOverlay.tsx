import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

// ─── LoadingOverlay ────────────────────────────────────────────────────────
// Used for in-screen loading states (e.g. while fetching trips, submitting).
// NOT the same as the session-restore splash in RootNavigator.
// Keep this lightweight — it overlays the current screen.

type Props = {
  message?: string;
};

export default function LoadingOverlay({ message }: Props) {
  return (
    <View style={s.overlay}>
      <View style={s.card}>
        {/* Branded spinner with green ring */}
        <View style={s.spinnerWrap}>
          <ActivityIndicator size="large" color="#3EB97A" />
        </View>

        {message ? (
          <Text style={s.message}>{message}</Text>
        ) : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(15, 25, 35, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  card: {
    backgroundColor: "#162235",
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 36,
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.08)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  spinnerWrap: {
    marginBottom: 14,
  },
  message: {
    fontSize: 13,
    fontWeight: "700",
    color: "rgba(255,255,255,0.6)",
    textAlign: "center",
    maxWidth: 180,
    lineHeight: 20,
  },
});
