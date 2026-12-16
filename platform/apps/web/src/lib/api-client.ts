// Browser requests stay on this origin; Next.js proxies /api and /sanctum to Laravel.
const apiBase = "";

function xsrfToken(): string {
  if (typeof document === "undefined") return "";
  const cookie = document.cookie.split("; ").find((item) => item.startsWith("XSRF-TOKEN="));
  return cookie ? decodeURIComponent(cookie.substring("XSRF-TOKEN=".length)) : "";
}

export async function apiRequest<T>(
  path: string,
  options: { method?: string; body?: unknown; csrf?: boolean; twoFactorChallenge?: boolean } = {},
): Promise<T> {
  if (options.csrf) {
    const cookieResponse = await fetch(apiBase + "/sanctum/csrf-cookie", {
      credentials: "include",
      headers: { Accept: "application/json" },
      referrerPolicy: "same-origin",
    });
    if (!cookieResponse.ok) throw new Error("Unable to initialise a secure session.");
  }

  const token = xsrfToken();
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const response = await fetch(apiBase + path, {
    method: options.method ?? "GET",
    credentials: "include",
    referrerPolicy: "same-origin",
    headers: {
      Accept: "application/json",
      "X-Requested-With": "XMLHttpRequest",
      ...(options.body && !isFormData ? { "Content-Type": "application/json" } : {}),
      ...(token ? { "X-XSRF-TOKEN": token } : {}),
    },
    ...(options.body ? { body: isFormData ? options.body as FormData : JSON.stringify(options.body) } : {}),
  });

  if (response.status === 204) return (options.twoFactorChallenge ? { two_factor: true } : {}) as T;

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errors = payload.errors
      ? Object.values(payload.errors).flat().join(" ")
      : payload.message;
    throw new Error(errors || "The request could not be completed.");
  }

  return payload as T;
}

export function apiUrl(path: string): string {
  return apiBase + path;
}
