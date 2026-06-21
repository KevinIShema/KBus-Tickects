// import AsyncStorage from "@react-native-async-storage/async-storage";

// const TOKEN_KEY = "PASSENGER_TOKEN";

// const USER_KEY = "PASSENGER_USER";

// export async function savePassengerSession(
//   token: string,
//   user: any
// ) {
//   await AsyncStorage.multiSet([
//     [TOKEN_KEY, token],
//     [USER_KEY, JSON.stringify(user)]
//   ]);
// }

// export async function getPassengerToken() {
//   return AsyncStorage.getItem(TOKEN_KEY);
// }

// export async function getPassengerUser() {
//   const user = await AsyncStorage.getItem(USER_KEY);

//   if (!user) return null;

//   return JSON.parse(user);
// }

// export async function clearPassengerSession() {
//   await AsyncStorage.multiRemove([
//     TOKEN_KEY,
//     USER_KEY
//   ]);
// }


import AsyncStorage from "@react-native-async-storage/async-storage";


const TOKEN_KEY = "PASSENGER_TOKEN";
const USER_KEY = "PASSENGER_USER";

export async function savePassengerSession(token: string, user: any) {
  // Explicitly casting the array as a tuple structure prevents type complaints
  const pairs: [string, string][] = [
    [TOKEN_KEY, token],
    [USER_KEY, JSON.stringify(user)]
  ];
  await (AsyncStorage as any).multiSet(pairs);
}

export async function getPassengerToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function getPassengerUser() {
  const user = await AsyncStorage.getItem(USER_KEY);
  if (!user) return null;
  return JSON.parse(user);
}

export async function clearPassengerSession() {
  const keys: string[] = [TOKEN_KEY, USER_KEY];
  await (AsyncStorage as any).multiRemove(keys);
}