// export const API_BASE_URL =
//   process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api";

export const API_BASE_URL = "http://localhost:4000";


console.log(
  "API_BASE_URL =",
  process.env.EXPO_PUBLIC_API_BASE_URL
);

export async function apiGet(
  path: string,
  token?: string
) {
  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      headers: {
        "Content-Type": "application/json",
        ...(token
          ? {
              Authorization: `Bearer ${token}`
            }
          : {})
      }
    }
  );

  return response;
}

export async function apiPost(
  path: string,
  body: any,
  token?: string
) {
  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token
          ? {
              Authorization: `Bearer ${token}`
            }
          : {})
      },
      body: JSON.stringify(body)
    }
  );

  return response;
}