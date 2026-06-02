import { ForbiddenException } from "@nestjs/common";
import type { AuthUserPayload } from "../types/auth-user-payload";

export function assertOperatorAccess(user: AuthUserPayload, operatorId: string) {
  if (user.role === "PLATFORM_ADMIN") {
    return;
  }

  const canAccessOperator =
    user.role === "OPERATOR_ADMIN" || user.role === "TRIP_STAFF";

  if (!canAccessOperator) {
    throw new ForbiddenException("Operator access required");
  }

  if (!user.operatorId || user.operatorId !== operatorId) {
    throw new ForbiddenException("User does not belong to this operator");
  }
}