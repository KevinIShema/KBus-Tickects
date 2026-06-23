import { StyleSheet } from "react-native";

export const welcomeStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f1923",
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
    justifyContent: "space-between",
  },

  // Hero zone
  heroZone: {
    alignItems: "center",
    paddingTop: 48,
    paddingBottom: 32,
  },
  logoMark: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: "#1D4ED8",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.12)",
  },
  logoMarkText: {
    fontSize: 36,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: -1,
  },
  appName: {
    fontSize: 32,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: -1,
  },
  appNameSub: {
    fontSize: 11,
    fontWeight: "800",
    color: "#3EB97A",
    letterSpacing: 6,
    marginTop: 2,
    marginBottom: 14,
  },
  tagline: {
    fontSize: 14,
    color: "rgba(255,255,255,0.45)",
    textAlign: "center",
    lineHeight: 21,
    paddingHorizontal: 16,
  },

  // Features zone
  featuresZone: {
    gap: 10,
    marginBottom: 28,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#162235",
    borderRadius: 16,
    padding: 14,
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.07)",
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  featureIconGreen: { backgroundColor: "rgba(62,185,122,0.15)" },
  featureIconAmber: { backgroundColor: "rgba(245,158,11,0.15)" },
  featureIconBlue:  { backgroundColor: "rgba(29,78,216,0.18)" },
  featureEmoji: {
    fontSize: 20,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#ffffff",
  },
  featureSub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.42)",
    marginTop: 2,
  },

  // CTA zone
  ctaZone: {
    gap: 10,
  },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.18)",
    borderRadius: 16,
    paddingVertical: 13,
    alignItems: "center",
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#ffffff",
  },
  linkText: {
    fontSize: 13,
    color: "rgba(255,255,255,0.38)",
    textAlign: "center",
    marginTop: 4,
  },
  linkTextAccent: {
    color: "#3EB97A",
    fontWeight: "700",
  },
  welcomeBack: {
    fontSize: 14,
    color: "rgba(255,255,255,0.5)",
    textAlign: "center",
    marginTop: 6,
  },
});