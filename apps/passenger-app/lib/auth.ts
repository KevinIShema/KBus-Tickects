import {
  clearPassengerSession,
  getPassengerToken,
  getPassengerUser,
  savePassengerSession
} from "./storage";

export async function restoreSession() {
  const token =
    await getPassengerToken();

  const user =
    await getPassengerUser();

  if (!token || !user) {
    return null;
  }

  return {
    token,
    user
  };
}

export async function loginSession(
  token: string,
  user: any
) {
  await savePassengerSession(
    token,
    user
  );

  return {
    token,
    user
  };
}

export async function logoutSession() {
  await clearPassengerSession();
}