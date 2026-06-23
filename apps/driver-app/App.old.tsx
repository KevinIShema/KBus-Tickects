import { useEffect, useState } from "react";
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
import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "kbus_driver_token";
const USER_KEY = "kbus_driver_user";

type AuthUser = {
  id: string;
  fullName?: string | null;
  email?: string | null;
  phoneNumber: string;
  role: string;
  operatorId?: string | null;
  mustChangePassword?: boolean;
  activeMembership?: {
    id: string;
    operatorId: string;
    role: string;
    isActive: boolean;
    operator: {
      id: string;
      legalName: string;
      tradingName: string;
      status: string;
    };
  } | null;
  memberships?: Array<{
    id: string;
    operatorId: string;
    role: string;
    isActive: boolean;
    operator: {
      id: string;
      legalName: string;
      tradingName: string;
      status: string;
    };
  }>;
};

type DriverVerifyResponse = {
  valid: boolean;
  message: string;
  reason?: string;
  ticket?: {
    id: string;
    ticketNumber?: string | null;
    status: string;
    usedAt?: string | null;
    booking: {
      id: string;
      bookingNumber?: string | null;
      passengerName: string;
      phoneNumber: string;
      passengerCount: number;
      totalAmountRwf: number;
      status: string;
    };
    trip: {
      id: string;
      departureTime: string;
      operatorId: string;
      operatorName?: string | null;
      route?: {
        origin?: string | null;
        destination?: string | null;
        boardingPoint?: string | null;
        dropoffPoint?: string | null;
      };
      bus?: {
        plateNumber?: string | null;
        busType?: string | null;
      };
    };
  };
};

type VerifyResponse =
  | {
      valid: true;
      reason: string;
      ticket: {
        id: string;
        ticketNumber?: string | null;
        status: string;
        passengerName: string;
        phoneNumber: string;
        passengerCount: number;
        bookingNumber?: string | null;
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
      ticketNumber?: string | null;
      status?: string;
    };

const API_BASE_URL =process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:4000";

function extractTicketCode(scannedData: string) {
  const trimmed = scannedData.trim();

  try {
    const parsed = JSON.parse(trimmed);

    if (parsed.ticketNumber && typeof parsed.ticketNumber === "string") {
      return parsed.ticketNumber;
    }

    if (parsed.ticketRef && typeof parsed.ticketRef === "string") {
      return parsed.ticketRef;
    }

    if (parsed.ticket?.ticketNumber && typeof parsed.ticket.ticketNumber === "string") {
      return parsed.ticket.ticketNumber;
    }

    if (parsed.ticket?.ticketRef && typeof parsed.ticket.ticketRef === "string") {
      return parsed.ticket.ticketRef;
    }
  } catch {
    // Not JSON. Treat as direct manual ticket number/code.
  }

  return trimmed;
}

function getActiveOperatorName(user: AuthUser | null) {
  return (
    user?.activeMembership?.operator?.tradingName ||
    user?.activeMembership?.operator?.legalName ||
    "No active operator"
  );
}

function formatRwf(value?: number | null) {
  return `${Number(value || 0).toLocaleString()} RWF`;
}

function formatDateTime(value?: string | null) {
  if (!value) return "N/A";
  return new Date(value).toLocaleString();
}

function formatPublicNumber(value?: string | null) {
  if (!value) return "N/A";

  const clean = value.replace(/\D/g, "");

  if (clean.length === 8) {
    return `${clean.slice(0, 4)} ${clean.slice(4)}`;
  }

  return value;
}

function getReadableApiError(data: unknown) {
  if (!data || typeof data !== "object") {
    return "Something went wrong. Please try again.";
  }

  const record = data as {
    message?: unknown;
    error?: {
      message?: unknown;
    };
    reason?: unknown;
  };

  const message = record.error?.message || record.message || record.reason;

  if (Array.isArray(message)) {
    return message.join(", ");
  }

  if (typeof message === "string") {
    return message;
  }

  return "Something went wrong. Please try again.";
}

function cleanTicketInput(value: string) {
  return value.replace(/\s+/g, "").trim();
}

export default function App() {
  const [email, setEmail] = useState("driver@example.test");
  const [password, setPassword] = useState("password123");

  const [token, setToken] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [restoringSession, setRestoringSession] = useState(true);

  const [ticketCode, setTicketCode] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  

  const [scannerOpen, setScannerOpen] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [hasScanned, setHasScanned] = useState(false);


  const [authMode, setAuthMode] = useState<
    "LOGIN" | "FORGOT_PASSWORD"
  >("LOGIN");


  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false);
  const [forgotPasswordMessage, setForgotPasswordMessage] = useState("");


  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const [verifyResult, setVerifyResult] = useState<DriverVerifyResponse | null>(
  null
);
const [verifying, setVerifying] = useState(false);
const [boarding, setBoarding] = useState(false);

  useEffect(() => {
    restoreSession();
  }, []);

  async function restoreSession() {
    try {
      const savedToken = await SecureStore.getItemAsync(TOKEN_KEY);
      const savedUser = await SecureStore.getItemAsync(USER_KEY);

      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
    } catch {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      await SecureStore.deleteItemAsync(USER_KEY);
    } finally {
      setRestoringSession(false);
    }
  }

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

      await SecureStore.setItemAsync(TOKEN_KEY, data.accessToken);
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(data.user));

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



  async function sendForgotPasswordEmail() {
    if (!forgotPasswordEmail.trim()) {
      Alert.alert("Email required", "Enter your account email.");
      return;
    }

    setForgotPasswordLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/forgot-password-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: forgotPasswordEmail.trim()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Error", data.message || "Could not send reset email");
        return;
      }

      setForgotPasswordMessage("Password reset link sent to your email.");

      Alert.alert(
        "Email Sent",
        "Check your inbox for the password reset link."
      );
    } catch {
      Alert.alert("Connection Error", "Could not connect to API.");
    } finally {
      setForgotPasswordLoading(false);
    }
  }





  async function logout() {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);

    setToken("");
    setUser(null);
    setTicketCode("");
    setVerifyResult(null);
  }

  async function changePassword() {
    if (!token) {
      Alert.alert("Login required", "Please login first.");
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert("Weak password", "New password must be at least 8 characters.");
      return;
    }

    setChangingPassword(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword
        })
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Could not change password", JSON.stringify(data));
        return;
      }

      Alert.alert("Password changed", "Your password was changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setPasswordModalOpen(false);
    } catch {
      Alert.alert("Connection error", "Could not connect to the API.");
    } finally {
      setChangingPassword(false);
    }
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

  async function verifyTicket(codeFromScan?: string) {
    const cleanedTicketCode = cleanTicketInput(codeFromScan || ticketCode);

    if (!cleanedTicketCode) {
      Alert.alert("Missing ticket number", "Enter or scan a ticket number.");
      return;
    }

    if (!token) {
      Alert.alert("Login required", "Please login before verifying tickets.");
      return;
    }

    setVerifying(true);
    setVerifyResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/tickets/verify-driver`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ticketRef: cleanedTicketCode
        })
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          await logout();
          Alert.alert("Session expired", "Please login again.");
          return;
        }

        const message = getReadableApiError(data);

        setVerifyResult({
          valid: false,
          message,
          reason: message
        });

        Alert.alert("Verification failed", message);
        return;
      }

      setTicketCode(cleanedTicketCode);
      setVerifyResult(data);
    } catch {
      const message =
        "Could not connect to the K-BUS API. Check API server, Wi-Fi, IP address, and Windows Firewall.";

      setVerifyResult({
        valid: false,
        message,
        reason: message
      });

      Alert.alert("Connection error", message);
    } finally {
      setVerifying(false);
    }
  }

  async function boardPassenger() {
    const cleanedTicketCode =
      cleanTicketInput(verifyResult?.ticket?.ticketNumber || "") ||
      cleanTicketInput(ticketCode);

    if (!token) {
      Alert.alert("Login required", "Please login before boarding passengers.");
      return;
    }

    if (!cleanedTicketCode) {
      Alert.alert("Ticket number required", "Verify a ticket first.");
      return;
    }

    

    setBoarding(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/tickets/mark-used`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ticketRef: cleanedTicketCode
        })
      });

      const data = await response.json();

      // if (!response.ok) {


      //   if (response.status === 401 || response.status === 403) {
      //     await logout();
      //     Alert.alert("Session expired", "Please login again.");
      //     return;
      //   }

      //   const message = getReadableApiError(data);

      //   setVerifyResult((previous) =>
      //     previous
      //       ? {
      //           ...previous,
      //           valid: false,
      //           message,
      //           reason: message
      //         }
      //       : {
      //           valid: false,
      //           message,
      //           reason: message
      //         }
      //   );

      //   Alert.alert("Could not board passenger", message);
      //   return;
      // }

      if (!response.ok) {

        // 🚫 Driver is not allowed to board this ticket (operator mismatch)
        if (response.status === 403 && data?.message?.includes("operator")) {
          Alert.alert(
            "Not allowed",
            "You are not allowed to board this ticket. It belongs to a different operator."
          );
          return;
        }

        // 🔐 Token expired (REAL session expiration)
        if (response.status === 401) {
          await logout();
          Alert.alert("Session expired", "Please login again.");
          return;
        }

        // ❌ Other forbidden cases (but NOT operator mismatch)
        if (response.status === 403) {
          Alert.alert("Not allowed", "You are not authorized to perform this action.");
          return;
        }

        // ❗ Other API errors (invalid ticket, already used, etc.)
        const message = getReadableApiError(data);

        setVerifyResult((previous) =>
          previous
            ? {
                ...previous,
                valid: false,
                message,
                reason: message
              }
            : {
                valid: false,
                message,
                reason: message
              }
        );

        Alert.alert("Could not board passenger", message);
        return;
      }


      Alert.alert("Passenger boarded", "Ticket marked as used successfully.");

      setVerifyResult((previous) =>
        previous?.ticket
          ? {
              ...previous,
              valid: false,
              message: "Passenger already boarded with this ticket.",
              ticket: {
                ...previous.ticket,
                status: "USED",
                usedAt: new Date().toISOString()
              }
            }
          : previous
      );
    } catch {
      Alert.alert("Connection error", "Could not connect to the API.");
    } finally {
      setBoarding(false);
    }
  }

  if (restoringSession) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.loginContent}>
          <ActivityIndicator color="#ffffff" size="large" />
          <Text style={styles.loadingText}>Restoring driver session...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!token || !user) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />

        <View style={styles.loginContent}>
          <Text style={styles.appTitle}>K-BUS Driver Scanner</Text>
          <Text style={styles.subtitle}>Login to verify passenger boarding</Text>

          <View style={styles.card}>

            {authMode === "LOGIN" ? (
              <>
                <Text style={styles.label}>Email Address</Text>

                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                  placeholderTextColor="#64748B"
                  selectionColor="#2563EB"
                  cursorColor="#020617"
                />

                <Text style={styles.label}>Password</Text>

                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  style={styles.input}
                  placeholderTextColor="#64748B"
                  selectionColor="#2563EB"
                  cursorColor="#020617"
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

                <TouchableOpacity onPress={() => setAuthMode("FORGOT_PASSWORD")}>
                  <Text
                    style={{
                      color: "#2563EB",
                      marginTop: 16,
                      textAlign: "center"
                    }}
                  >
                    Forgot Password?
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.label}>Account Email</Text>

                <TextInput
                  value={forgotPasswordEmail}
                  onChangeText={setForgotPasswordEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                  placeholderTextColor="#64748B"
                  selectionColor="#2563EB"
                  cursorColor="#020617"
                />

                <TouchableOpacity
                  style={[
                    styles.button,
                    forgotPasswordLoading && styles.buttonDisabled
                  ]}
                  onPress={sendForgotPasswordEmail}
                  disabled={forgotPasswordLoading}
                >
                  {forgotPasswordLoading ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text style={styles.buttonText}>Send Reset Email</Text>
                  )}
                </TouchableOpacity>

                {!!forgotPasswordMessage && (
                  <Text
                    style={{
                      color: "#22C55E",
                      textAlign: "center",
                      marginTop: 12
                    }}
                  >
                    {forgotPasswordMessage}
                  </Text>
                )}

                <TouchableOpacity onPress={() => setAuthMode("LOGIN")}>
                  <Text
                    style={{
                      color: "#2563EB",
                      marginTop: 16,
                      textAlign: "center"
                    }}
                  >
                    Back To Login
                  </Text>
                </TouchableOpacity>
              </>
            )}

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

            <Text style={styles.operatorText}>
              Operating for: {getActiveOperatorName(user)}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={() => setPasswordModalOpen(true)}
          >
            <Text style={styles.logoutText}>Password</Text>
          </TouchableOpacity>
                    <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Ticket Number</Text>

          <TextInput
            value={ticketCode}
            onChangeText={(value) => {
              setTicketCode(value);
              setVerifyResult(null);
            }}
            placeholder="Enter ticket number e.g. 19545438"
            keyboardType="number-pad"
            style={styles.input}
          />

          <TouchableOpacity style={styles.scanButton} onPress={openScanner}>
            <Text style={styles.buttonText}>Scan QR Code</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, verifying && styles.buttonDisabled]}
            onPress={() => verifyTicket()}
            disabled={verifying || boarding}
          >
            {verifying ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>Verify Ticket</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.useButton,
              (!verifyResult?.valid || boarding || verifying) && styles.buttonDisabled
            ]}
            onPress={boardPassenger}
            disabled={!verifyResult?.valid || boarding || verifying}
          >
            {boarding ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>Board Passenger</Text>
            )}
          </TouchableOpacity>
        </View>

        {verifyResult && (
          <View
            style={[
              styles.resultCard,
              verifyResult.valid ? styles.validCard : styles.invalidCard
            ]}
          >
            <Text style={styles.resultTitle}>
              {verifyResult.valid ? "TICKET VALID" : "TICKET NOT VALID"}
            </Text>

            <Text style={styles.resultReason}>
              {verifyResult.message || verifyResult.reason}
            </Text>

            {verifyResult.ticket && (
              <View style={styles.details}>
                <Text style={styles.detailTitle}>Ticket Details</Text>

                <Text style={styles.detailText}>
                  Ticket No: {formatPublicNumber(verifyResult.ticket.ticketNumber)}
                </Text>

                <Text style={styles.detailText}>
                  Status: {verifyResult.ticket.status}
                </Text>

                {verifyResult.ticket.usedAt && (
                  <Text style={styles.detailText}>
                    Used At: {formatDateTime(verifyResult.ticket.usedAt)}
                  </Text>
                )}

                <Text style={styles.detailTitle}>Passenger</Text>

                <Text style={styles.detailText}>
                  Passenger: {verifyResult.ticket.booking.passengerName}
                </Text>

                <Text style={styles.detailText}>
                  Phone: {verifyResult.ticket.booking.phoneNumber}
                </Text>

                <Text style={styles.detailText}>
                  Passengers: {verifyResult.ticket.booking.passengerCount}
                </Text>

                <Text style={styles.detailText}>
                  Fare: {formatRwf(verifyResult.ticket.booking.totalAmountRwf)}
                </Text>

                <Text style={styles.detailTitle}>Trip</Text>

                <Text style={styles.detailText}>
                  Route: {verifyResult.ticket.trip.route?.origin || "N/A"} →{" "}
                  {verifyResult.ticket.trip.route?.destination || "N/A"}
                </Text>

                <Text style={styles.detailText}>
                  Boarding: {verifyResult.ticket.trip.route?.boardingPoint || "N/A"}
                </Text>

                <Text style={styles.detailText}>
                  Drop-off: {verifyResult.ticket.trip.route?.dropoffPoint || "N/A"}
                </Text>

                <Text style={styles.detailText}>
                  Departure: {formatDateTime(verifyResult.ticket.trip.departureTime)}
                </Text>

                <Text style={styles.detailText}>
                  Operator: {verifyResult.ticket.trip.operatorName || "N/A"}
                </Text>

                <Text style={styles.detailText}>
                  Bus: {verifyResult.ticket.trip.bus?.plateNumber || "N/A"}
                  {verifyResult.ticket.trip.bus?.busType
                    ? ` · ${verifyResult.ticket.trip.bus.busType}`
                    : ""}
                </Text>
              </View>
            )}
          </View>
        )}

        <Text style={styles.footer}>API: {API_BASE_URL}</Text>
      </ScrollView>
      <Modal visible={passwordModalOpen} animationType="slide">
        <SafeAreaView style={styles.container}>
          <View style={styles.loginContent}>
            <Text style={styles.appTitle}>Change Password</Text>
            <Text style={styles.subtitle}>
              Replace your temporary password with a private password.
            </Text>

            <View style={styles.card}>
              <Text style={styles.label}>Current Password</Text>
              <TextInput
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry
                style={styles.input}
              />

              <Text style={styles.label}>New Password</Text>
              <TextInput
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                style={styles.input}
              />

              <TouchableOpacity
                style={[styles.button, changingPassword && styles.buttonDisabled]}
                onPress={changePassword}
                disabled={changingPassword}
              >
                {changingPassword ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.buttonText}>Change Password</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.logoutButton, { marginTop: 12 }]}
                onPress={() => setPasswordModalOpen(false)}
              >
                <Text style={styles.logoutText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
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
              const extractedCode = extractTicketCode(data);
              setScannerOpen(false);
              setTicketCode(extractedCode);
              verifyTicket(extractedCode);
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
  loadingText: {
    color: "#ffffff",
    textAlign: "center",
    marginTop: 14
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
    minHeight: 64,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 18,
    paddingHorizontal: 18,
    backgroundColor: "#FFFFFF",
    color: "#020617",
    fontSize: 20,
    fontWeight: "700"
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
    backgroundColor: "#064e3b"
  },
  invalidCard: {
    backgroundColor: "#7f1d1d"
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#ffffff",
    marginBottom: 6
  },
  resultReason: {
    fontSize: 16,
    color: "#e2e8f0",
    marginBottom: 12
  },
  detailText: {
    color: "#e2e8f0",
    fontSize: 15
  },
  detailTitle: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "900",
    marginTop: 10,
    marginBottom: 4
  },

  details: {
    gap: 6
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
  },

  operatorText: {
    color: "#93c5fd",
    marginTop: 6,
    fontWeight: "700"
  },
});
