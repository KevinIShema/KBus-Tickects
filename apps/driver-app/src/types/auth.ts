export type OperatorInfo = {
  id: string;
  legalName: string;
  tradingName: string;
  status: string;
};

export type DriverMembership = {
  id: string;
  operatorId: string;
  role: string;
  isActive: boolean;
  operator: OperatorInfo;
};

export type AuthUser = {
  id: string;
  fullName?: string | null;
  email?: string | null;
  phoneNumber: string;
  role: string;
  operatorId?: string | null;
  mustChangePassword?: boolean;
  activeMembership?: DriverMembership | null;
  memberships?: DriverMembership[];
};

export type LoginResponse = {
  accessToken: string;
  user: AuthUser;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
};

export type ActionResult = {
  ok: boolean;
  message?: string;
};
