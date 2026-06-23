import type { AuthUser } from "../types/auth";

export function getActiveOperatorName(user: AuthUser | null) {
  return (
    user?.activeMembership?.operator?.tradingName ||
    user?.activeMembership?.operator?.legalName ||
    "No active operator"
  );
}

export function getDriverDisplayName(user: AuthUser | null) {
  return user?.fullName || user?.email || user?.phoneNumber || "Driver";
}
