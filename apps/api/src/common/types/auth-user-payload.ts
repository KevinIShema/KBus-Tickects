export type AuthUserPayload = {
  sub: string;
  email?: string | null;
  phoneNumber?: string | null;
  role:
    | "PLATFORM_ADMIN"
    | "OPERATOR_ADMIN"
    | "TRIP_STAFF"
    | "DRIVER"
    | "PASSENGER";
  operatorId?: string | null;
};