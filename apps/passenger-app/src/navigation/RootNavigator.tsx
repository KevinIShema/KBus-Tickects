import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, SafeAreaView, Text, View } from "react-native";
import type { BottomTabNavigationOptions } from "@react-navigation/bottom-tabs";

import { LoginScreen } from "../screens/Auth/LoginScreen";
import { RegisterScreen } from "../screens/Auth/RegisterScreen";
import { ForgotPasswordScreen } from "../screens/Auth/ForgotPasswordScreen";
import { VerifyResetOtpScreen } from "../screens/Auth/VerifyResetOtpScreen";
import { ResetPasswordScreen } from "../screens/Auth/ResetPasswordScreen";
import { CheckoutScreen } from "../screens/Search/CheckoutScreen";
import { SearchTripsScreen } from "../screens/Search/SearchTripsScreen";
import { TicketScreen } from "../screens/Search/TicketScreen";
import { MyTicketsScreen } from "../screens/Tickets/MyTicketsScreen";
import { ProfileScreen } from "../screens/Profile/ProfileScreen";
import { WelcomeScreen } from "../screens/Welcome/WelcomeScreen";
import { useAuth } from "../context/AuthContext";
import { VerifyRegisterOtpScreen } from "../screens/Auth/VerifyRegisterOtpScreen";

import type { MainTabParamList, RootStackParamList } from "../types/navigation";


const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab   = createBottomTabNavigator<MainTabParamList>();

// ─── Tab icon SVGs (no external icon library needed) ──────────────────────
//
// Each icon is a tiny inline SVG wrapped in a View.
// Active = white,  Inactive = rgba(255,255,255,0.35)
// Size is fixed at 24×24.

function SearchIcon({ color }: { color: string }) {
  return (
    <View style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center" }}>
      {/* Magnifying glass — circle + handle */}
      <View style={{
        width: 14, height: 14,
        borderRadius: 7,
        borderWidth: 2,
        borderColor: color,
        position: "absolute",
        top: 1, left: 1,
      }} />
      <View style={{
        width: 2, height: 7,
        backgroundColor: color,
        borderRadius: 1,
        position: "absolute",
        bottom: 1, right: 4,
        transform: [{ rotate: "45deg" }],
      }} />
    </View>
  );
}

function TicketIcon({ color }: { color: string }) {
  return (
    <View style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center" }}>
      {/* Ticket body */}
      <View style={{
        width: 20, height: 13,
        borderRadius: 3,
        borderWidth: 2,
        borderColor: color,
        position: "absolute",
      }} />
      {/* Perforation notch left */}
      <View style={{
        width: 5, height: 5,
        borderRadius: 2.5,
        backgroundColor: "#0f1923",
        borderWidth: 2,
        borderColor: color,
        position: "absolute",
        left: -1,
      }} />
      {/* Perforation notch right */}
      <View style={{
        width: 5, height: 5,
        borderRadius: 2.5,
        backgroundColor: "#0f1923",
        borderWidth: 2,
        borderColor: color,
        position: "absolute",
        right: -1,
      }} />
    </View>
  );
}

function ProfileIcon({ color }: { color: string }) {
  return (
    <View style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center" }}>
      {/* Head circle */}
      <View style={{
        width: 10, height: 10,
        borderRadius: 5,
        borderWidth: 2,
        borderColor: color,
        position: "absolute",
        top: 1,
      }} />
      {/* Shoulders arc */}
      <View style={{
        width: 16, height: 8,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
        borderWidth: 2,
        borderBottomWidth: 0,
        borderColor: color,
        position: "absolute",
        bottom: 2,
      }} />
    </View>
  );
}

// ─── Tab icon factory ──────────────────────────────────────────────────────
function tabIcon(
  name: "Search" | "MyTickets" | "Profile",
): BottomTabNavigationOptions["tabBarIcon"] {
  return ({ color }) => {
    if (name === "Search")    return <SearchIcon  color={color} />;
    if (name === "MyTickets") return <TicketIcon  color={color} />;
    return                           <ProfileIcon color={color} />;
  };
}

// ─── Bottom tabs ───────────────────────────────────────────────────────────
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,

        // ── Tab bar appearance ──────────────────────────────────────────
        tabBarStyle: {
          backgroundColor: "#0f1923",          // matches app background
          borderTopWidth: 1,
          borderTopColor: "rgba(255,255,255,0.08)",
          height: 64,
          paddingBottom: 10,
          paddingTop: 6,
        },

        // ── Colours ────────────────────────────────────────────────────
        tabBarActiveTintColor:   "#3EB97A",            // green when active
        tabBarInactiveTintColor: "rgba(255,255,255,0.35)",

        // ── Label ──────────────────────────────────────────────────────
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
        options={{
          title: "Search",
          tabBarIcon: tabIcon("Search"),
        }}
      />

      <Tab.Screen
        name="MyTickets"
        component={MyTicketsScreen}
        options={{
          title: "My Tickets",
          tabBarIcon: tabIcon("MyTickets"),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: "Profile",
          tabBarIcon: tabIcon("Profile"),
        }}
      />
    </Tab.Navigator>
  );
}

// ─── Root navigator ────────────────────────────────────────────────────────
export function RootNavigator() {
  const { restoring } = useAuth();

  if (restoring) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#0f1923", alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color="#3EB97A" />
        <Text style={{ color: "rgba(255,255,255,0.45)", marginTop: 14, fontSize: 14, fontWeight: "600" }}>
          Loading your session…
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Welcome"        component={WelcomeScreen} />
        <Stack.Screen name="MainTabs"       component={MainTabs} />
        <Stack.Screen name="Login"          component={LoginScreen} />
        <Stack.Screen name="Register"       component={RegisterScreen} />
        <Stack.Screen name="VerifyRegisterOtp" component={VerifyRegisterOtpScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="VerifyResetOtp" component={VerifyResetOtpScreen} />
        <Stack.Screen name="ResetPassword"  component={ResetPasswordScreen} />
        <Stack.Screen name="Checkout"       component={CheckoutScreen} />
        <Stack.Screen name="Ticket"         component={TicketScreen} />
     
  
      </Stack.Navigator>
    </NavigationContainer>
  );
}
