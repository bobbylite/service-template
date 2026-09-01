const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? "";

export interface HealthStatus {
  status: string;
  uptime_seconds: number;
  version: string;
}

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`${path} responded with ${response.status}`);
  }

  // A dev server's SPA fallback answers unknown paths with index.html and a
  // 200, so the status check above passes and json() then fails on "<" —
  // an error that points at parsing rather than at the misrouted request.
  // Check the content type so the real cause is named.
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      `${path} returned ${contentType || "no content type"} instead of JSON. ` +
        `The request likely hit the dev server rather than the backend — ` +
        `check the server.proxy entry in vite.config.ts and VITE_API_BASE_URL.`,
    );
  }

  return (await response.json()) as T;
}

export function getHealth(): Promise<HealthStatus> {
  return request<HealthStatus>("/health");
}
