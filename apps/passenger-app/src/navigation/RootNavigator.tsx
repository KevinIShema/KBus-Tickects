import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {
  ActivityIndicator,
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { BottomTabNavigationOptions } from "@react-navigation/bottom-tabs";

import { LoginScreen }             from "../screens/Auth/LoginScreen";
import { RegisterScreen }          from "../screens/Auth/RegisterScreen";
import { ForgotPasswordScreen }    from "../screens/Auth/ForgotPasswordScreen";
import { VerifyResetOtpScreen }    from "../screens/Auth/VerifyResetOtpScreen";
import { VerifyRegisterOtpScreen } from "../screens/Auth/VerifyRegisterOtpScreen";
import { ResetPasswordScreen }     from "../screens/Auth/ResetPasswordScreen";
import { CheckoutScreen }          from "../screens/Search/CheckoutScreen";
import { SearchTripsScreen }       from "../screens/Search/SearchTripsScreen";
import { TicketScreen }            from "../screens/Search/TicketScreen";
import { MyTicketsScreen }         from "../screens/Tickets/MyTicketsScreen";
import { ProfileScreen }           from "../screens/Profile/ProfileScreen";
import { WelcomeScreen }           from "../screens/Welcome/WelcomeScreen";
import { useAuth }                 from "../context/AuthContext";
import type { MainTabParamList, RootStackParamList } from "../types/navigation";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab   = createBottomTabNavigator<MainTabParamList>();

// ─── Tab icons (no external library) ─────────────────────────────────────
function SearchIcon({ color }: { color: string }) {
  return (
    <View style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center" }}>
      <View style={{
        width: 14, height: 14, borderRadius: 7,
        borderWidth: 2, borderColor: color,
        position: "absolute", top: 1, left: 1,
      }} />
      <View style={{
        width: 2, height: 7, backgroundColor: color,
        borderRadius: 1, position: "absolute",
        bottom: 1, right: 4,
        transform: [{ rotate: "45deg" }],
      }} />
    </View>
  );
}

function TicketIcon({ color }: { color: string }) {
  return (
    <View style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center" }}>
      <View style={{
        width: 20, height: 13, borderRadius: 3,
        borderWidth: 2, borderColor: color, position: "absolute",
      }} />
      <View style={{
        width: 5, height: 5, borderRadius: 2.5,
        backgroundColor: "#0f1923", borderWidth: 2, borderColor: color,
        position: "absolute", left: -1,
      }} />
      <View style={{
        width: 5, height: 5, borderRadius: 2.5,
        backgroundColor: "#0f1923", borderWidth: 2, borderColor: color,
        position: "absolute", right: -1,
      }} />
    </View>
  );
}

function ProfileIcon({ color }: { color: string }) {
  return (
    <View style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center" }}>
      <View style={{
        width: 10, height: 10, borderRadius: 5,
        borderWidth: 2, borderColor: color,
        position: "absolute", top: 1,
      }} />
      <View style={{
        width: 16, height: 8,
        borderTopLeftRadius: 8, borderTopRightRadius: 8,
        borderWidth: 2, borderBottomWidth: 0, borderColor: color,
        position: "absolute", bottom: 2,
      }} />
    </View>
  );
}

function tabIcon(
  name: "Search" | "MyTickets" | "Profile",
): BottomTabNavigationOptions["tabBarIcon"] {
  return ({ color }) => {
    if (name === "Search")    return <SearchIcon  color={color} />;
    if (name === "MyTickets") return <TicketIcon  color={color} />;
    return                           <ProfileIcon color={color} />;
  };
}

// ─── Bottom tabs ──────────────────────────────────────────────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#0f1923",
          borderTopWidth: 1,
          borderTopColor: "rgba(255,255,255,0.08)",
          height: 64,
          paddingBottom: 10,
          paddingTop: 6,
        },
        tabBarActiveTintColor:   "#3EB97A",
        tabBarInactiveTintColor: "rgba(255,255,255,0.35)",
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
          letterSpacing: 0.3,
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="Search"
        component={SearchTripsScreen}
        options={{ title: "Search", tabBarIcon: tabIcon("Search") }}
      />
      <Tab.Screen
        name="MyTickets"
        component={MyTicketsScreen}
        options={{ title: "My Tickets", tabBarIcon: tabIcon("MyTickets") }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: "Profile", tabBarIcon: tabIcon("Profile") }}
      />
    </Tab.Navigator>
  );
}

// ─── Root navigator ───────────────────────────────────────────────────────
export function RootNavigator() {
  const { restoring } = useAuth();

  // ── Branded session-restore splash ───────────────────────────────────────
  if (restoring) {
    return (
      <View style={splash.container}>
        <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

        {/* Logo on white card */}
        <View style={splash.logoCard}>
          <Image
            source={require("../../assets/kbuslogo1.png")}
            style={splash.logoImage}
            resizeMode="contain"
          />
        </View>

        {/* App name */}
        <Text style={splash.appName}>K-BUS</Text>
        <Text style={splash.appSub}>TICKETS</Text>
        <Text style={splash.tagline}>
          Book your seat before reaching the station
        </Text>

        {/* Small green spinner — subtle */}
        <ActivityIndicator
          size="small"
          color="#3EB97A"
          style={splash.spinner}
        />

        {/* Powered by — pinned to bottom */}
        <View style={splash.poweredByWrap}>
          <Text style={splash.poweredByLabel}>POWERED BY</Text>
          <Text style={splash.poweredByName}>KEBA</Text>
        </View>
      </View>
    );
  }

  // ── Main navigation tree ──────────────────────────────────────────────────
  return (
    <NavigationContainer>
      {/* Android: translucent status bar so dark bg shows through */}
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Welcome"           component={WelcomeScreen} />
        <Stack.Screen name="MainTabs"          component={MainTabs} />
        <Stack.Screen name="Login"             component={LoginScreen} />
        <Stack.Screen name="Register"          component={RegisterScreen} />
        <Stack.Screen name="VerifyRegisterOtp" component={VerifyRegisterOtpScreen} />
        <Stack.Screen name="ForgotPassword"    component={ForgotPasswordScreen} />
        <Stack.Screen name="VerifyResetOtp"    component={VerifyResetOtpScreen} />
        <Stack.Screen name="ResetPassword"     component={ResetPasswordScreen} />
        <Stack.Screen name="Checkout"          component={CheckoutScreen} />
        <Stack.Screen name="Ticket"            component={TicketScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ─── Splash styles ────────────────────────────────────────────────────────
const splash = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f1923",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: Platform.OS === "android"
      ? (StatusBar.currentHeight ?? 24)
      : 0,
  },

  // White card lifts the logo off the dark background
  logoCard: {
    width: 130,
    height: 130,
    borderRadius: 32,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 14,
  },
  logoImage: {
    width: 100,
    height: 100,
  },

  appName: {
    fontSize: 38,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: 3,
  },
  appSub: {
    fontSize: 12,
    fontWeight: "800",
    color: "#3EB97A",
    letterSpacing: 8,
    marginTop: 3,
    marginBottom: 14,
  },
  tagline: {
    fontSize: 13,
    color: "rgba(255,255,255,0.38)",
    textAlign: "center",
    paddingHorizontal: 48,
    lineHeight: 20,
  },

  spinner: {
    marginTop: 36,
  },

  // Pinned to bottom
  poweredByWrap: {
    position: "absolute",
    bottom: 40,
    alignItems: "center",
  },
  poweredByLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "rgba(255,255,255,0.22)",
    letterSpacing: 2.5,
    marginBottom: 4,
  },
  poweredByName: {
    fontSize: 16,
    fontWeight: "900",
    color: "rgba(255,255,255,0.45)",
    letterSpacing: 5,
  },
});
