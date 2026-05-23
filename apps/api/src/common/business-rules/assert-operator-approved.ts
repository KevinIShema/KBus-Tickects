import { BadRequestException } from "@nestjs/common";

export function assertOperatorApproved(operator: {
  status: string;
  tradingName?: string | null;
}) {
  if (operator.status === "APPROVED") {
    return;
  }

  throw new BadRequestException(
    `Operator ${operator.tradingName || ""} is not approved. Current status: ${operator.status}`
  );
}
