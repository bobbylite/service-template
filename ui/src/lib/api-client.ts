const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? "";

export interface HealthStatus {
  status: string;
  uptime_seconds: number;
  version: string;
}

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`);
  if (!response.ok) {
    throw new Error(`${path} responded with ${response.status}`);
  }
  return (await response.json()) as T;
}

export function getHealth(): Promise<HealthStatus> {
  return request<HealthStatus>("/health");
}
