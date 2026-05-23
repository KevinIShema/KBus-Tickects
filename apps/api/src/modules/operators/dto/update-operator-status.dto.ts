import { IsEnum } from "class-validator";

export enum UpdateOperatorStatusValue {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  SUSPENDED = "SUSPENDED",
  REJECTED = "REJECTED"
}

export class UpdateOperatorStatusDto {
  @IsEnum(UpdateOperatorStatusValue)
  status: UpdateOperatorStatusValue;
}
