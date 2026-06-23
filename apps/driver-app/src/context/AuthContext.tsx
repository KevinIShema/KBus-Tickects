import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as SecureStore from "expo-secure-store";
import { TOKEN_KEY, USER_KEY } from "../constants/config";
import { changeDriverPassword, loginDriver } from "../api/driverApi";
import { getReadableApiError } from "../utils/apiError";
import type { ActionResult, AuthUser, ChangePasswordInput, LoginInput } from "../types/auth";

const DRIVER_APP_ROLES = ["DRIVER", "OPERATOR_ADMIN", "PLATFORM_ADMIN"];

type AuthContextValue = {
  token: string;
  user: AuthUser | null;
  restoringSession: boolean;
  loggingIn: boolean;
  changingPassword: boolean;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<ActionResult>;
  logout: () => Promise<void>;
  changePassword: (input: ChangePasswordInput) => Promise<ActionResult>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState("");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [restoringSession, setRestoringSession] = useState(true);
  const [loggingIn, setLoggingIn] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const logout = useCallback(async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(USER_KEY);
    setToken("");
    setUser(null);
  }, []);

  const restoreSession = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  const login = useCallback(async (input: LoginInput): Promise<ActionResult> => {
    setLoggingIn(true);

    try {
      const data = await loginDriver(input);

      if (!DRIVER_APP_ROLES.includes(data.user.role)) {
        return {
          ok: false,
          message: "This account cannot use the driver scanner.",
        };
      }

      await SecureStore.setItemAsync(TOKEN_KEY, data.accessToken);
      await SecureStore.setItemAsync(USER_KEY, JSON.stringify(data.user));

      setToken(data.accessToken);
      setUser(data.user);

      return { ok: true };
    } catch (error) {
      const message = getReadableApiError((error as { data?: unknown })?.data);

      if (message === "Something went wrong. Please try again.") {
        return {
          ok: false,
          message:
            "Could not connect to the K-BUS API. Check API server, Wi-Fi, IP address, and firewall.",
        };
      }

      return { ok: false, message };
    } finally {
      setLoggingIn(false);
    }
  }, []);

  const changePassword = useCallback(
    async (input: ChangePasswordInput): Promise<ActionResult> => {
      if (!token) {
        return { ok: false, message: "Please login first." };
      }

      if (input.newPassword.length < 8) {
        return { ok: false, message: "New password must be at least 8 characters." };
      }

      setChangingPassword(true);

      try {
        await changeDriverPassword(token, input);
        return { ok: true, message: "Your password was changed successfully." };
      } catch (error) {
        return {
          ok: false,
          message: getReadableApiError((error as { data?: unknown })?.data),
        };
      } finally {
        setChangingPassword(false);
      }
    },
    [token]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      restoringSession,
      loggingIn,
      changingPassword,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
      changePassword,
    }),
    [token, user, restoringSession, loggingIn, changingPassword, login, logout, changePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
