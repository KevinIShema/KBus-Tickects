export type AuthUserPayload = {
  sub: string;
  email?: string | null;
  phoneNumber?: string;
  role: "PLATFORM_ADMIN" | "OPERATOR_ADMIN" | "DRIVER" | "PASSENGER";
  operatorId?: string | null;
  mustChangePassword?: boolean;
};
