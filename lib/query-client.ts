import { QueryClient, QueryFunction } from "@tanstack/react-query";

export function getApiUrl(): string {
  let host = process.env.EXPO_PUBLIC_DOMAIN;

  if (!host || host.trim() === "") {
    return "http://localhost:5000";
  }

  // Remove any whitespace
  host = host.trim();

  // If host already includes protocol, use it as-is
  if (host.startsWith("http://") || host.startsWith("https://")) {
    try {
      new URL(host); // Validate URL
      return host;
    } catch {
      return "http://localhost:5000";
    }
  }

  // If host is just a domain (e.g., "localhost:5000" or "example.com:5000")
  try {
    // Try with https first
    const url = new URL(`https://${host}`);
    return url.href;
  } catch {
    // If https fails, try http (for localhost)
    try {
      const url = new URL(`http://${host}`);
      return url.href;
    } catch {
      // If all else fails, return localhost
      return "http://localhost:5000";
    }
  }
}

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    // Clone the response so we can read it without consuming it
    const clonedRes = res.clone();
    let errorText = res.statusText;
    try {
      const text = await clonedRes.text();
      if (text) {
        // Try to parse as JSON to get error message
        try {
          const json = JSON.parse(text);
          errorText = json.error || json.message || text;
        } catch {
          errorText = text;
        }
      }
    } catch {
      // If we can't read the response, use status text
    }
    throw new Error(errorText || `Request failed with status ${res.status}`);
  }
}

export async function apiRequest(
  method: string,
  route: string,
  data?: unknown | undefined
): Promise<Response> {
  const baseUrl = getApiUrl();
  const url = new URL(route, baseUrl);

  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
  });

  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const baseUrl = getApiUrl();
    const url = new URL(queryKey[0] as string, baseUrl);

    const res = await fetch(url);

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
    mutations: {
      retry: false,
    },
  },
});
