export type ApiClientOptions = {
  baseUrl: string;
  getToken?: () => string | undefined | Promise<string | undefined>;
};

export class ApiClient {
  constructor(private readonly options: ApiClientOptions) {}

  async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = await this.options.getToken?.();

    const res = await fetch(`${this.options.baseUrl}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.headers || {})
      }
    });

    if (!res.ok) {
      throw new Error(`API request failed: ${res.status}`);
    }

    return res.json() as Promise<T>;
  }

  health() {
    return this.request<{ status: string; service: string; timestamp: string }>("/api/health");
  }
}
