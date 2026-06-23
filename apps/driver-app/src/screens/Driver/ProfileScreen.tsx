import { Alert, StyleSheet, Text, View } from "react-native";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import AppButton from "../../components/AppButton";
import AppCard from "../../components/AppCard";
import DriverHeader from "../../components/DriverHeader";
import InfoRow from "../../components/InfoRow";
import Screen from "../../components/Screen";
import { useAuth } from "../../context/AuthContext";
import { useTickets } from "../../context/TicketContext";
import type { DriverTabParamList, RootStackParamList } from "../../types/navigation";
import { getActiveOperatorName, getDriverDisplayName } from "../../utils/user";

type Props = BottomTabScreenProps<DriverTabParamList, "Profile">;

export default function ProfileScreen(_props: Props) {
  const rootNavigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, logout } = useAuth();
  const { resetTicketState } = useTickets();

  async function handleLogout() {
    await logout();
    resetTicketState();
  }

  function confirmLogout() {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", style: "destructive", onPress: handleLogout },
    ]);
  }

  return (
    <Screen scroll>
      <DriverHeader title="Profile" subtitle="Manage your driver account" />

      <AppCard>
        <Text style={styles.sectionTitle}>Account Details</Text>
        <InfoRow label="Name" value={getDriverDisplayName(user)} />
        <InfoRow label="Email" value={user?.email || "N/A"} />
        <InfoRow label="Phone" value={user?.phoneNumber || "N/A"} />
        <InfoRow label="Role" value={user?.role || "N/A"} />
        <InfoRow label="Operator" value={getActiveOperatorName(user)} />
      </AppCard>

      <View style={styles.actions}>
        <AppButton
          title="Change Password"
          variant="slate"
          onPress={() => rootNavigation.navigate("ChangePassword")}
        />
        <AppButton title="Logout" variant="danger" onPress={confirmLogout} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 12,
  },
  actions: {
    marginTop: 18,
    gap: 12,
  },
});
