import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

type AuthUser = {
  id: string;
  fullName?: string | null;
  email?: string | null;
  phoneNumber: string;
  role: string;
  operatorId?: string | null;
};

type VerifyResponse =
  | {
      valid: true;
      reason: string;
      ticket: {
        id: string;
        ticketRef: string;
        status: string;
        passengerName: string;
        phoneNumber: string;
        passengerCount: number;
        bookingRef: string;
        route: {
          origin: string;
          destination: string;
          boardingPoint: string;
          dropoffPoint: string;
        };
        operator: {
          tradingName: string;
        };
        bus: {
          plateNumber: string;
          busType?: string;
        };
        departureTime: string;
      };
    }
  | {
      valid: false;
      reason: string;
      ticketRef: string;
    };

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:4000";

function extractTicketRef(scannedData: string) {
  const trimmed = scannedData.trim();

  try {
    const parsed = JSON.parse(trimmed);

    if (parsed.ticketRef && typeof parsed.ticketRef === "string") {
      return parsed.ticketRef;
    }

    if (parsed.ticket?.ticketRef && typeof parsed.ticket.ticketRef === "string") {
      return parsed.ticket.ticketRef;
    }
  } catch {
    // Not JSON. Treat it as direct ticket reference.
  }

  return trimmed;
}

export default function App() {
  const [email, setEmail] = useState("driver@example.test");
  const [password, setPassword] = useState("password123");
  const [token, setToken] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);

  const [ticketRef, setTicketRef] = useState("");
  const [loading, setLoading] = useState(false);
  const [loggingIn, setLoggingIn] = useState(false);
  const [markingUsed, setMarkingUsed] = useState(false);
  const [result, setResult] = useState<VerifyResponse | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [hasScanned, setHasScanned] = useState(false);

  async function login() {
    setLoggingIn(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email.trim(),
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Login failed", JSON.stringify(data));
        return;
      }

      if (!["DRIVER", "OPERATOR_ADMIN", "PLATFORM_ADMIN"].includes(data.user.role)) {
        Alert.alert("Access denied", "This account cannot use the driver scanner.");
        return;
      }

      setToken(data.accessToken);
      setUser(data.user);
    } catch {
      Alert.alert(
        "Connection error",
        "Could not connect to the K-BUS API. Check API server, Wi-Fi, IP address, and firewall."
      );
    } finally {
      setLoggingIn(false);
    }
  }

  function logout() {
    setToken("");
    setUser(null);
    setTicketRef("");
    setResult(null);
  }

  async function openScanner() {
    if (!permission?.granted) {
      const response = await requestPermission();

      if (!response.granted) {
        Alert.alert(
          "Camera permission needed",
          "Allow camera access so the driver app can scan QR tickets."
        );
        return;
      }
    }

    setHasScanned(false);
    setScannerOpen(true);
  }

  async function verifyTicket(refFromScan?: string) {
    const cleanedTicketRef = (refFromScan || ticketRef).trim();

    if (!cleanedTicketRef) {
      Alert.alert("Missing ticket reference", "Enter or scan a ticket reference.");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/tickets/verify-driver`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ticketRef: cleanedTicketRef
        })
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Verification failed", JSON.stringify(data));
        return;
      }

      setTicketRef(cleanedTicketRef);
      setResult(data);
    } catch {
      Alert.alert(
        "Connection error",
        "Could not connect to the K-BUS API. Check API server, Wi-Fi, IP address, and Windows Firewall."
      );
    } finally {
      setLoading(false);
    }
  }

  async function markTicketUsed() {
    if (!token) {
      Alert.alert("Login required", "Please login before marking tickets as boarded.");
      return;
    }

    if (!result || !result.valid) {
      return;
    }

    setMarkingUsed(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/tickets/mark-used`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ticketRef: result.ticket.ticketRef
        })
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Could not mark ticket used", JSON.stringify(data));
        return;
      }

      Alert.alert("Boarding confirmed", "Ticket marked as used.");
      setTicketRef(result.ticket.ticketRef);
      await verifyTicket(result.ticket.ticketRef);
    } catch {
      Alert.alert(
        "Connection error",
        "Could not mark ticket as used. Check API connection."
      );
    } finally {
      setMarkingUsed(false);
    }
  }

  if (!token || !user) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />

        <View style={styles.loginContent}>
          <Text style={styles.appTitle}>K-BUS Driver Scanner</Text>
          <Text style={styles.subtitle}>Login to verify passenger boarding</Text>

          <View style={styles.card}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              style={styles.input}
            />

            <TouchableOpacity
              style={[styles.button, loggingIn && styles.buttonDisabled]}
              onPress={login}
              disabled={loggingIn}
            >
              {loggingIn ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.buttonText}>Login</Text>
              )}
            </TouchableOpacity>

            <Text style={styles.helperText}>
              Test driver: driver@example.test / password123
            </Text>
          </View>

          <Text style={styles.footer}>API: {API_BASE_URL}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.appTitle}>K-BUS Driver Scanner</Text>
            <Text style={styles.subtitle}>
              Logged in as {user.fullName || user.email} · {user.role}
            </Text>
          </View>

          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Ticket Reference</Text>

          <TextInput
            value={ticketRef}
            onChangeText={setTicketRef}
            placeholder="Example: TKT-MPH..."
            autoCapitalize="characters"
            style={styles.input}
          />

          <TouchableOpacity style={styles.scanButton} onPress={openScanner}>
            <Text style={styles.buttonText}>Scan QR Code</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={() => verifyTicket()}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>Verify Ticket Manually</Text>
            )}
          </TouchableOpacity>
        </View>

        {result && (
          <View
            style={[
              styles.resultCard,
              result.valid ? styles.validCard : styles.invalidCard
            ]}
          >
            <Text style={styles.resultTitle}>
              {result.valid ? "VALID TICKET" : "INVALID TICKET"}
            </Text>

            <Text style={styles.resultReason}>{result.reason}</Text>

            {result.valid ? (
              <View style={styles.details}>
                <Text style={styles.detailText}>
                  Passenger: {result.ticket.passengerName}
                </Text>
                <Text style={styles.detailText}>
                  Passengers: {result.ticket.passengerCount}
                </Text>
                <Text style={styles.detailText}>
                  Route: {result.ticket.route.origin} → {result.ticket.route.destination}
                </Text>
                <Text style={styles.detailText}>
                  Boarding: {result.ticket.route.boardingPoint}
                </Text>
                <Text style={styles.detailText}>
                  Drop-off: {result.ticket.route.dropoffPoint}
                </Text>
                <Text style={styles.detailText}>
                  Operator: {result.ticket.operator.tradingName}
                </Text>
                <Text style={styles.detailText}>
                  Bus: {result.ticket.bus.plateNumber}
                </Text>
                <Text style={styles.detailText}>
                  Departure: {new Date(result.ticket.departureTime).toLocaleString()}
                </Text>
                <Text style={styles.detailText}>
                  Booking Ref: {result.ticket.bookingRef}
                </Text>
                <Text style={styles.detailText}>
                  Ticket Ref: {result.ticket.ticketRef}
                </Text>

                <TouchableOpacity
                  style={[styles.useButton, markingUsed && styles.buttonDisabled]}
                  onPress={markTicketUsed}
                  disabled={markingUsed}
                >
                  {markingUsed ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text style={styles.buttonText}>Mark Passenger Boarded</Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <Text style={styles.detailText}>Ticket Ref: {result.ticketRef}</Text>
            )}
          </View>
        )}

        <Text style={styles.footer}>API: {API_BASE_URL}</Text>
      </ScrollView>

      <Modal visible={scannerOpen} animationType="slide">
        <View style={styles.scannerContainer}>
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ["qr"]
            }}
            onBarcodeScanned={({ data }) => {
              if (hasScanned) {
                return;
              }

              setHasScanned(true);
              const extractedRef = extractTicketRef(data);
              setScannerOpen(false);
              setTicketRef(extractedRef);
              verifyTicket(extractedRef);
            }}
          />

          <View style={styles.scannerOverlay}>
            <Text style={styles.scannerTitle}>Scan Passenger QR Ticket</Text>
            <Text style={styles.scannerHint}>
              Point the camera at the QR code on the passenger phone or printed ticket.
            </Text>

            <TouchableOpacity
              style={styles.closeScannerButton}
              onPress={() => setScannerOpen(false)}
            >
              <Text style={styles.buttonText}>Close Scanner</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a"
  },
  loginContent: {
    flex: 1,
    justifyContent: "center",
    padding: 20
  },
  content: {
    padding: 20,
    paddingBottom: 40
  },
  headerRow: {
    gap: 12,
    marginTop: 16,
    marginBottom: 24
  },
  appTitle: {
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "800"
  },
  subtitle: {
    color: "#cbd5e1",
    marginTop: 6
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 18
  },
  label: {
    color: "#0f172a",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 8
  },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 14
  },
  button: {
    backgroundColor: "#2563eb",
    padding: 15,
    borderRadius: 12,
    alignItems: "center"
  },
  scanButton: {
    backgroundColor: "#7c3aed",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 10
  },
  useButton: {
    backgroundColor: "#16a34a",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 18
  },
  logoutButton: {
    backgroundColor: "#334155",
    padding: 12,
    borderRadius: 12,
    alignItems: "center"
  },
  logoutText: {
    color: "#ffffff",
    fontWeight: "700"
  },
  buttonDisabled: {
    opacity: 0.7
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700"
  },
  helperText: {
    color: "#64748b",
    fontSize: 12,
    textAlign: "center",
    marginTop: 14
  },
  resultCard: {
    borderRadius: 18,
    padding: 18,
    marginTop: 20
  },
  validCard: {
    backgroundColor: "#dcfce7"
  },
  invalidCard: {
    backgroundColor: "#fee2e2"
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#0f172a",
    marginBottom: 6
  },
  resultReason: {
    fontSize: 16,
    color: "#334155",
    marginBottom: 12
  },
  details: {
    gap: 6
  },
  detailText: {
    color: "#0f172a",
    fontSize: 15
  },
  footer: {
    color: "#94a3b8",
    fontSize: 12,
    marginTop: 24,
    textAlign: "center"
  },
  scannerContainer: {
    flex: 1,
    backgroundColor: "#000000"
  },
  camera: {
    flex: 1
  },
  scannerOverlay: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 40,
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    borderRadius: 18,
    padding: 18
  },
  scannerTitle: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 6
  },
  scannerHint: {
    color: "#cbd5e1",
    marginBottom: 16
  },
  closeScannerButton: {
    backgroundColor: "#ef4444",
    padding: 15,
    borderRadius: 12,
    alignItems: "center"
  }
});
