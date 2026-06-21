# K-BUS Passenger App Refactor

This refactor splits the original single `App.tsx` into a real Expo React Native navigation structure.

## Install navigation dependencies

```bash
npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context
```

Existing dependencies that your old file already used should remain installed:

```bash
npx expo install expo-secure-store @react-native-community/datetimepicker
npm install react-native-qrcode-svg
```

## Copy into your project

Copy these files into your Expo project. Keep your existing `src/components` and `src/utils/validators` folders because these new screens import them.

## New structure

```txt
App.tsx
src/api/passengerApi.ts
src/constants/config.ts
src/constants/storage.ts
src/context/AuthContext.tsx
src/context/ToastContext.tsx
src/navigation/RootNavigator.tsx
src/screens/Auth/LoginScreen.tsx
src/screens/Auth/RegisterScreen.tsx
src/screens/Auth/ForgotPasswordScreen.tsx
src/screens/Search/SearchTripsScreen.tsx
src/screens/Search/CheckoutScreen.tsx
src/screens/Search/TicketScreen.tsx
src/screens/Tickets/MyTicketsScreen.tsx
src/screens/Profile/ProfileScreen.tsx
src/styles/appStyles.ts
src/types/navigation.ts
src/types/passenger.ts
src/utils/apiError.ts
src/utils/formatters.ts
src/utils/ticketMapper.ts
```

## Navigation flow

- Bottom tabs: Search, My Tickets, Profile
- Auth stack: Login, Register, Forgot Password
- Booking stack: Search -> Checkout -> Ticket
- Unauthenticated passengers can search, but booking redirects them to Login.
