import { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import AppButton from "../../components/AppButton";
import Screen from "../../components/Screen";
import { colors } from "../../constants/colors";
import { useTickets } from "../../context/TicketContext";
import type { RootStackParamList } from "../../types/navigation";
import { extractTicketCode } from "../../utils/ticket";

type Props = NativeStackScreenProps<RootStackParamList, "Scanner">;

export default function ScannerScreen({ navigation }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [hasScanned, setHasScanned] = useState(false);
  const { verifyTicket } = useTickets();

  useEffect(() => {
    requestPermission();
  }, [requestPermission]);

  async function handleScanned(data: string) {
    if (hasScanned) {
      return;
    }

    setHasScanned(true);
    const extractedCode = extractTicketCode(data);
    const result = await verifyTicket(extractedCode);
    navigation.goBack();

    if (!result.ok) {
      Alert.alert("Verification failed", result.message || "Ticket could not be verified.");
    }
  }

  if (!permission) {
    return <Screen centered><Text style={styles.loadingText}>Checking camera permission...</Text></Screen>;
  }

  if (!permission.granted) {
    return (
      <Screen centered>
        <View style={styles.permissionCard}>
          <Text style={styles.permissionTitle}>Camera permission needed</Text>
          <Text style={styles.permissionText}>
            Allow camera access so the driver app can scan QR tickets.
          </Text>
          <AppButton title="Allow Camera" onPress={requestPermission} />
          <AppButton title="Cancel" variant="danger" onPress={() => navigation.goBack()} style={styles.cancelButton} />
        </View>
      </Screen>
    );
  }

  return (
    <View style={styles.scannerContainer}>
      <CameraView
        style={styles.camera}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={({ data }) => handleScanned(data)}
      />

      <View style={styles.scannerOverlay}>
        <Text style={styles.scannerTitle}>Scan Passenger QR Ticket</Text>
        <Text style={styles.scannerHint}>
          Point the camera at the QR code on the passenger phone or printed ticket.
        </Text>

        <AppButton title="Close Scanner" variant="danger" onPress={() => navigation.goBack()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scannerContainer: {
    flex: 1,
    backgroundColor: "#000000",
  },
  camera: {
    flex: 1,
  },
  scannerOverlay: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 40,
    backgroundColor: "rgba(15, 23, 42, 0.9)",
    borderRadius: 18,
    padding: 18,
  },
  scannerTitle: {
    color: colors.textLight,
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 6,
  },
  scannerHint: {
    color: colors.mutedLight,
    marginBottom: 16,
  },
  loadingText: {
    color: colors.textLight,
    textAlign: "center",
  },
  permissionCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 18,
  },
  permissionTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 8,
  },
  permissionText: {
    color: colors.muted,
    marginBottom: 18,
  },
  cancelButton: {
    marginTop: 12,
  },
});
