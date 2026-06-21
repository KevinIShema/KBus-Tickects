import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { PrimaryButton } from "../../components";
import { useAuth } from "../../context/AuthContext";
import { styles } from "../../styles/appStyles";
import type { RootStackParamList } from "../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Welcome">;

export function WelcomeScreen({ navigation }: Props) {
  const { passengerUser } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.welcomeContent}>
        <View style={styles.welcomeHero}>
          <View style={styles.welcomeLogoCircle}>
            <Text style={styles.welcomeLogoText}>🚌</Text>
          </View>

          <Text style={styles.welcomeTitle}>K-BUS Tickets</Text>

          <Text style={styles.welcomeSubtitle}>
            Search routes, compare buses, book tickets, and keep your QR ticket on your phone.
          </Text>
        </View>

        <View style={styles.welcomeCard}>
          <Text style={styles.welcomeCardTitle}>Travel made easier</Text>

          <View style={styles.welcomeFeatureRow}>
            <Text style={styles.welcomeFeatureIcon}>🔎</Text>
            <View style={styles.welcomeFeatureTextBox}>
              <Text style={styles.welcomeFeatureTitle}>Search as guest</Text>
              <Text style={styles.welcomeFeatureText}>
                Check available trips before logging in.
              </Text>
            </View>
          </View>

          <View style={styles.welcomeFeatureRow}>
            <Text style={styles.welcomeFeatureIcon}>📲</Text>
            <View style={styles.welcomeFeatureTextBox}>
              <Text style={styles.welcomeFeatureTitle}>Pay with MoMo</Text>
              <Text style={styles.welcomeFeatureText}>
                Book and receive your ticket instantly.
              </Text>
            </View>
          </View>

          <View style={styles.welcomeFeatureRow}>
            <Text style={styles.welcomeFeatureIcon}>🎟️</Text>
            <View style={styles.welcomeFeatureTextBox}>
              <Text style={styles.welcomeFeatureTitle}>QR ticket</Text>
              <Text style={styles.welcomeFeatureText}>
                Show your QR code to the driver when boarding.
              </Text>
            </View>
          </View>

          <PrimaryButton
            label="Search Trips"
            onPress={() => navigation.navigate("MainTabs", { screen: "Search" })}
          />

          {!passengerUser ? (
            <>
              <TouchableOpacity
                style={styles.welcomeSecondaryButton}
                onPress={() => navigation.navigate("Login")}
              >
                <Text style={styles.welcomeSecondaryButtonText}>Login</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                <Text style={styles.welcomeLinkText}>New passenger? Create account</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.welcomeSecondaryButton}
                onPress={() => navigation.navigate("MainTabs", { screen: "MyTickets" })}
              >
                <Text style={styles.welcomeSecondaryButtonText}>Open My Tickets</Text>
              </TouchableOpacity>

              <Text style={styles.welcomeLinkText}>
                Welcome back, {passengerUser.fullName || passengerUser.phoneNumber}
              </Text>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}