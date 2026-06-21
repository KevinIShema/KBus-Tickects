import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "../styles/appStyles";

export type ToastType = "INFO" | "SUCCESS" | "ERROR";

type ToastState = {
  message: string;
  type: ToastType;
};

type ToastContextValue = {
  showToast: (message: string, type?: ToastType) => void;
  hideToast: () => void;
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    if (!toast?.message) return;

    const timeout = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timeout);
  }, [toast]);

  const value = useMemo(
    () => ({
      showToast: (message: string, type: ToastType = "INFO") => {
        setToast({ message, type });
      },
      hideToast: () => setToast(null)
    }),
    []
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast?.message && (
        <View
          style={[
            styles.floatingToast,
            toast.type === "SUCCESS" && styles.floatingToastSuccess,
            toast.type === "ERROR" && styles.floatingToastError,
            toast.type === "INFO" && styles.floatingToastInfo
          ]}
        >
          <Text style={styles.floatingToastText}>{toast.message}</Text>
          <TouchableOpacity onPress={() => setToast(null)}>
            <Text style={styles.floatingToastClose}>×</Text>
          </TouchableOpacity>
        </View>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const value = useContext(ToastContext);

  if (!value) {
    throw new Error("useToast must be used inside ToastProvider");
  }

  return value;
}
