import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from "react";
import { markTicketUsed, verifyDriverTicket } from "../api/driverApi";
import { getReadableApiError } from "../utils/apiError";
import { cleanTicketInput } from "../utils/ticket";
import type { ActionResult } from "../types/auth";
import type { DriverVerifyResponse } from "../types/tickets";
import { useAuth } from "./AuthContext";

const WRONG_OPERATOR_MESSAGE = "This ticket does not belong to your operator.";

type TicketContextValue = {
  ticketCode: string;
  verifyResult: DriverVerifyResponse | null;
  verifying: boolean;
  boarding: boolean;
  setTicketCode: (value: string) => void;
  clearVerifyResult: () => void;
  resetTicketState: () => void;
  verifyTicket: (codeFromScan?: string) => Promise<ActionResult>;
  boardPassenger: () => Promise<ActionResult>;
};

const TicketContext = createContext<TicketContextValue | undefined>(undefined);

function normalizeForbiddenMessage(message: string) {
  return message.toLowerCase().includes("operator") ? WRONG_OPERATOR_MESSAGE : message;
}

export function TicketProvider({ children }: { children: ReactNode }) {
  const { token, logout } = useAuth();
  const [ticketCode, setTicketCodeState] = useState("");
  const [verifyResult, setVerifyResult] = useState<DriverVerifyResponse | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [boarding, setBoarding] = useState(false);

  const setTicketCode = useCallback((value: string) => {
    setTicketCodeState(value);
    setVerifyResult(null);
  }, []);

  const clearVerifyResult = useCallback(() => {
    setVerifyResult(null);
  }, []);

  const resetTicketState = useCallback(() => {
    setTicketCodeState("");
    setVerifyResult(null);
  }, []);

  const verifyTicket = useCallback(
    async (codeFromScan?: string): Promise<ActionResult> => {
      const cleanedTicketCode = cleanTicketInput(codeFromScan || ticketCode);

      if (!cleanedTicketCode) {
        return { ok: false, message: "Enter or scan a ticket number." };
      }

      if (!token) {
        return { ok: false, message: "Please login before verifying tickets." };
      }

      setVerifying(true);
      setVerifyResult(null);

      try {
        const data = await verifyDriverTicket(token, cleanedTicketCode);
        setTicketCodeState(cleanedTicketCode);
        setVerifyResult(data);

        return {
          ok: data.valid,
          message: data.message || data.reason,
        };
      } catch (error) {
        const status = (error as { status?: number })?.status;
        const data = (error as { data?: unknown })?.data;

        if (status === 401) {
          await logout();
          return { ok: false, message: "Session expired. Please login again." };
        }

        const readableMessage = getReadableApiError(data);
        const message = status === 403 ? normalizeForbiddenMessage(readableMessage) : readableMessage;

        setVerifyResult({
          valid: false,
          message,
          reason: message,
        });

        return { ok: false, message };
      } finally {
        setVerifying(false);
      }
    },
    [logout, ticketCode, token]
  );

  const boardPassenger = useCallback(async (): Promise<ActionResult> => {
    const cleanedTicketCode =
      cleanTicketInput(verifyResult?.ticket?.ticketNumber || "") || cleanTicketInput(ticketCode);

    if (!token) {
      return { ok: false, message: "Please login before boarding passengers." };
    }

    if (!cleanedTicketCode) {
      return { ok: false, message: "Verify a ticket first." };
    }

    setBoarding(true);

    try {
      await markTicketUsed(token, cleanedTicketCode);

      setVerifyResult((previous) =>
        previous?.ticket
          ? {
              ...previous,
              valid: false,
              message: "Passenger already boarded with this ticket.",
              ticket: {
                ...previous.ticket,
                status: "USED",
                usedAt: new Date().toISOString(),
              },
            }
          : previous
      );

      return { ok: true, message: "Ticket marked as used successfully." };
    } catch (error) {
      const status = (error as { status?: number })?.status;
      const data = (error as { data?: unknown })?.data;
      const readableMessage = getReadableApiError(data);

      if (status === 401) {
        await logout();
        return { ok: false, message: "Session expired. Please login again." };
      }

      const message = status === 403 ? normalizeForbiddenMessage(readableMessage) : readableMessage;

      setVerifyResult((previous) =>
        previous
          ? {
              ...previous,
              valid: false,
              message,
              reason: message,
            }
          : {
              valid: false,
              message,
              reason: message,
            }
      );

      return { ok: false, message };
    } finally {
      setBoarding(false);
    }
  }, [logout, ticketCode, token, verifyResult?.ticket?.ticketNumber]);

  const value = useMemo<TicketContextValue>(
    () => ({
      ticketCode,
      verifyResult,
      verifying,
      boarding,
      setTicketCode,
      clearVerifyResult,
      resetTicketState,
      verifyTicket,
      boardPassenger,
    }),
    [
      ticketCode,
      verifyResult,
      verifying,
      boarding,
      setTicketCode,
      clearVerifyResult,
      resetTicketState,
      verifyTicket,
      boardPassenger,
    ]
  );

  return <TicketContext.Provider value={value}>{children}</TicketContext.Provider>;
}

export function useTickets() {
  const context = useContext(TicketContext);

  if (!context) {
    throw new Error("useTickets must be used inside TicketProvider");
  }

  return context;
}
