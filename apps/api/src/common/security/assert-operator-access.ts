import { ForbiddenException } from "@nestjs/common";
import type { AuthUserPayload } from "../types/auth-user-payload";

export function assertOperatorAccess(user: AuthUserPayload, operatorId: string) {
  if (user.role === "PLATFORM_ADMIN") {
    return;
  }

  if (user.role === "OPERATOR_ADMIN" && user.operatorId === operatorId) {
    return;
  }

  throw new ForbiddenException("You cannot access resources for this operator");
}
