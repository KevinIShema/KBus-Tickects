import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, SafeAreaView, Text } from "react-native";
import { LoginScreen } from "../screens/Auth/LoginScreen";
import { RegisterScreen } from "../screens/Auth/RegisterScreen";
import { ForgotPasswordScreen } from "../screens/Auth/ForgotPasswordScreen";
import { CheckoutScreen } from "../screens/Search/CheckoutScreen";
import { SearchTripsScreen } from "../screens/Search/SearchTripsScreen";
import { TicketScreen } from "../screens/Search/TicketScreen";
import { MyTicketsScreen } from "../screens/Tickets/MyTicketsScreen";
import { ProfileScreen } from "../screens/Profile/ProfileScreen";
import { useAuth } from "../context/AuthContext";
import { styles } from "../styles/appStyles";
import type { MainTabParamList, RootStackParamList } from "../types/navigation";
import { WelcomeScreen } from "../screens/Welcome/WelcomeScreen";
import { VerifyResetOtpScreen } from "../screens/Auth/VerifyResetOtpScreen";
import { ResetPasswordScreen } from "../screens/Auth/ResetPasswordScreen";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#2563EB",
        tabBarInactiveTintColor: "#64748B",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#E2E8F0",
          height: 64,
          paddingBottom: 8,
          paddingTop: 8
        },
        tabBarLabelStyle: styles.tabLabel
      }}
    >
      <Tab.Screen name="Search" component={SearchTripsScreen} />
      <Tab.Screen name="MyTickets" component={MyTicketsScreen} options={{ title: "My Tickets" }} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { restoring } = useAuth();

  if (restoring) {
    return (
      <SafeAreaView style={styles.centeredContainer}>
        <ActivityIndicator size="large" color="#FFFFFF" />
        <Text style={styles.subtitle}>Loading passenger session...</Text>
      </SafeAreaView>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Welcome" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />       
        <Stack.Screen name="VerifyResetOtp" component={VerifyResetOtpScreen} />
        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} />
        <Stack.Screen name="Ticket" component={TicketScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
