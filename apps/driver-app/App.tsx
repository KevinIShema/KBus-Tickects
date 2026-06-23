import { AuthProvider } from "./src/context/AuthContext";
import { TicketProvider } from "./src/context/TicketContext";
import RootNavigator from "./src/navigation/RootNavigator";

export default function App() {
  return (
    <AuthProvider>
      <TicketProvider>
        <RootNavigator />
      </TicketProvider>
    </AuthProvider>
  );
}
