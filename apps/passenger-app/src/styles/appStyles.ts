import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a"
  },
  centeredContainer: {
    flex: 1,
    backgroundColor: "#0f172a",
    alignItems: "center",
    justifyContent: "center",
    padding: 20
  },
  content: {
    padding: 20,
    paddingBottom: 40
  },
  appTitle: {
    color: "#ffffff",
    fontSize: 30,
    fontWeight: "900",
    marginTop: 16
  },
  subtitle: {
    color: "#cbd5e1",
    marginTop: 6,
    marginBottom: 24
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 22,
    padding: 18,
    marginBottom: 18
  },
  sectionTitle: {
    color: "#0f172a",
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 14
  },
  label: {
    color: "#0f172a",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 6,
    marginTop: 10
  },
  resultsContainer: {
    marginTop: 4
  },
  resultsTitle: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 10
  },
  tripCard: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12
  },
  tripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12
  },
  tripTitle: {
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "900",
    flex: 1
  },
  price: {
    color: "#16a34a",
    fontSize: 16,
    fontWeight: "900"
  },
  tripText: {
    color: "#334155",
    marginTop: 6
  },
  emptyText: {
    color: "#94a3b8",
    marginTop: 20,
    textAlign: "center"
  },
  backButton: {
    marginBottom: 14
  },
  backButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700"
  },
  summaryBox: {
    backgroundColor: "#f8fafc",
    borderRadius: 16,
    padding: 14,
    marginBottom: 8
  },
  summaryTitle: {
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "900"
  },
  summaryText: {
    color: "#475569",
    marginTop: 5
  },
  totalText: {
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "900",
    marginTop: 8
  },
  smallNote: {
    color: "#64748b",
    fontSize: 12,
    marginTop: 10,
    textAlign: "center"
  },
  ticketCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 18
  },
  ticketTitle: {
    color: "#0f172a",
    fontSize: 26,
    fontWeight: "900"
  },
  ticketSubtitle: {
    color: "#64748b",
    marginTop: 5,
    marginBottom: 18
  },
  ticketNumberBox: {
    backgroundColor: "#020617",
    borderRadius: 22,
    paddingVertical: 22,
    paddingHorizontal: 18,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#1e293b"
  },
  ticketNumberItem: {
    alignItems: "center"
  },
  ticketNumberDivider: {
    height: 1,
    backgroundColor: "#334155",
    marginVertical: 16
  },
  ticketNumberLabel: {
    color: "#CBD5E1",
    fontSize: 13,
    fontWeight: "900",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8
  },
  ticketNumberValue: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 2,
    textAlign: "center"
  },
  qrBox: {
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 18,
    padding: 20,
    marginBottom: 18
  },
  scanHint: {
    color: "#475569",
    marginTop: 12,
    fontWeight: "700",
    textAlign: "center"
  },
  details: {
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingTop: 16
  },
  detailLabel: {
    color: "#64748b",
    fontSize: 13,
    fontWeight: "900",
    marginTop: 12
  },
  detailValue: {
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "800",
    marginTop: 4
  },
  searchMessage: {
    marginTop: 14,
    borderRadius: 14,
    padding: 12,
    backgroundColor: "#e0f2fe"
  },
  searchMessageSuccess: {
    backgroundColor: "#dcfce7"
  },
  searchMessageError: {
    backgroundColor: "#fee2e2"
  },
  searchMessageText: {
    color: "#0f172a",
    fontSize: 14,
    fontWeight: "800",
    textAlign: "center"
  },
  tripCardDisabled: {
    opacity: 0.65
  },
  fullBadge: {
    marginTop: 8,
    alignSelf: "flex-start",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    fontWeight: "900",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999
  },
  switchText: {
    color: "#2563EB",
    fontSize: 14,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 14
  },
  rowGap: {
    gap: 10,
    marginTop: 14
  },
  profileEditBox: {
    marginTop: 16
  },
  ticketHistoryCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 18,
    padding: 14,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0"
  },
  ticketHistoryTitle: {
    color: "#020617",
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 6
  },
  mutedText: {
    color: "#475569",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4
  },
  floatingToast: {
    position: "absolute",
    top: 42,
    left: 16,
    right: 16,
    zIndex: 999,
    elevation: 999,
    minHeight: 56,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12
  },
  floatingToastSuccess: {
    backgroundColor: "#DCFCE7",
    borderWidth: 1,
    borderColor: "#22C55E"
  },
  floatingToastError: {
    backgroundColor: "#FEE2E2",
    borderWidth: 1,
    borderColor: "#EF4444"
  },
  floatingToastInfo: {
    backgroundColor: "#DBEAFE",
    borderWidth: 1,
    borderColor: "#3B82F6"
  },
  floatingToastText: {
    flex: 1,
    color: "#020617",
    fontSize: 14,
    fontWeight: "900",
    paddingRight: 10
  },
  floatingToastClose: {
    color: "#020617",
    fontSize: 24,
    fontWeight: "900"
  },
  ticketHistoryHint: {
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "900",
    marginTop: 10
  },
  receiptInfoBox: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    padding: 14,
    marginTop: 12
  },
  receiptInfoLabel: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase"
  },
  receiptInfoValue: {
    color: "#020617",
    fontSize: 16,
    fontWeight: "900",
    marginTop: 4
  },
  receiptInfoHint: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 4
  },
  dateButton: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 14,
    backgroundColor: "#ffffff"
  },
  dateButtonText: {
    color: "#0f172a",
    fontSize: 16,
    fontWeight: "700"
  },
  authPromptTitle: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "900",
    textAlign: "center"
  },
  authPromptText: {
    color: "#cbd5e1",
    fontSize: 15,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 14
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: "800"
  },

    welcomeContent: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 40,
    justifyContent: "center"
  },

  welcomeHero: {
    alignItems: "center",
    marginBottom: 28
  },

  welcomeLogoCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18
  },

  welcomeLogoText: {
    fontSize: 46
  },

  welcomeTitle: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "900",
    textAlign: "center"
  },

  welcomeSubtitle: {
    color: "#CBD5E1",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 24,
    marginTop: 10,
    maxWidth: 340
  },

  welcomeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    padding: 20
  },

  welcomeCardTitle: {
    color: "#020617",
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 16
  },

  welcomeFeatureRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 16
  },

  welcomeFeatureIcon: {
    fontSize: 24,
    width: 32
  },

  welcomeFeatureTextBox: {
    flex: 1
  },

  welcomeFeatureTitle: {
    color: "#0F172A",
    fontSize: 16,
    fontWeight: "900"
  },

  welcomeFeatureText: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 3,
    lineHeight: 20
  },

  welcomeSecondaryButton: {
    borderWidth: 1,
    borderColor: "#2563EB",
    borderRadius: 12,
    padding: 15,
    alignItems: "center",
    marginTop: 12
  },

  welcomeSecondaryButtonText: {
    color: "#2563EB",
    fontSize: 16,
    fontWeight: "900"
  },

  welcomeLinkText: {
    color: "#2563EB",
    fontSize: 14,
    fontWeight: "900",
    textAlign: "center",
    marginTop: 16
  },


    authContent: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 40,
    justifyContent: "center"
  },

  authHeader: {
    marginBottom: 20
  },

  authTitle: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "900"
  },

  authSubtitle: {
    color: "#CBD5E1",
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 22,
    marginTop: 8
  },

  progressDots: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16
  },

  progressDot: {
    width: 22,
    height: 8,
    borderRadius: 999,
    backgroundColor: "#334155"
  },

  progressDotActive: {
    backgroundColor: "#34D399"
  },

  otpCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    padding: 20
  },

  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 18,
    marginBottom: 16
  },

  otpInput: {
    flex: 1,
    height: 56,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 14,
    color: "#020617",
    fontSize: 22,
    fontWeight: "900",
    backgroundColor: "#F8FAFC"
  },

  otpInputFilled: {
    borderColor: "#2563EB",
    backgroundColor: "#EFF6FF"
  },

  resendText: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 14
  },

  resendDisabled: {
    color: "#2563EB",
    fontWeight: "900"
  },

  resendLink: {
    color: "#2563EB",
    fontWeight: "900"
  },

  stepHint: {
    color: "#64748B",
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 16
  },

  boldText: {
    color: "#020617",
    fontWeight: "900"
  },


});
