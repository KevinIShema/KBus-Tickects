import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { PrimaryButton } from "../../components";
import { useAuth } from "../../context/AuthContext";
import { welcomeStyles as ws } from "../../styles/welcomeStyles";
import type { RootStackParamList } from "../../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Welcome">;

export function WelcomeScreen({ navigation }: Props) {
  const { passengerUser } = useAuth();

  return (
    <SafeAreaView style={ws.container}>
      <ScrollView
        contentContainerStyle={ws.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero zone ── */}
        <View style={ws.heroZone}>
          <View style={ws.logoMark}>
            <Text style={ws.logoMarkText}>K</Text>
          </View>
          <Text style={ws.appName}>K-BUS</Text>
          <Text style={ws.appNameSub}>TICKETS</Text>
          <Text style={ws.tagline}>
            Book your seat before reaching the station
          </Text>
        </View>

        {/* ── Feature rows ── */}
        <View style={ws.featuresZone}>
          <View style={ws.featureRow}>
            <View style={[ws.featureIcon, ws.featureIconGreen]}>
              <Text style={ws.featureEmoji}>🔎</Text>
            </View>
            <View style={ws.featureText}>
              <Text style={ws.featureTitle}>Search as guest</Text>
              <Text style={ws.featureSub}>Check trips before signing in</Text>
            </View>
          </View>

          <View style={ws.featureRow}>
            <View style={[ws.featureIcon, ws.featureIconAmber]}>
              <Text style={ws.featureEmoji}>📲</Text>
            </View>
            <View style={ws.featureText}>
              <Text style={ws.featureTitle}>Pay with MTN MoMo</Text>
              <Text style={ws.featureSub}>Instant payment, instant ticket</Text>
            </View>
          </View>

          <View style={ws.featureRow}>
            <View style={[ws.featureIcon, ws.featureIconBlue]}>
              <Text style={ws.featureEmoji}>🎟️</Text>
            </View>
            <View style={ws.featureText}>
              <Text style={ws.featureTitle}>QR ticket on your phone</Text>
              <Text style={ws.featureSub}>Show the driver — no paper needed</Text>
            </View>
          </View>
        </View>

        {/* ── CTA zone ── */}
        <View style={ws.ctaZone}>
          <PrimaryButton
            label="Search trips"
            onPress={() => navigation.navigate("MainTabs", { screen: "Search" })}
          />

          {!passengerUser ? (
            <>
              <TouchableOpacity
                style={ws.secondaryBtn}
                onPress={() => navigation.navigate("Login")}
              >
                <Text style={ws.secondaryBtnText}>Sign in</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                <Text style={ws.linkText}>
                  No account?{" "}
                  <Text style={ws.linkTextAccent}>Create one — it's free</Text>
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={ws.secondaryBtn}
                onPress={() =>
                  navigation.navigate("MainTabs", { screen: "MyTickets" })
                }
              >
                <Text style={ws.secondaryBtnText}>Open my tickets</Text>
              </TouchableOpacity>
              <Text style={ws.welcomeBack}>
                Welcome back,{" "}
                {passengerUser.fullName || passengerUser.phoneNumber} 👋
              </Text>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}