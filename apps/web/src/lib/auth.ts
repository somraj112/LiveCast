export type AuthUser = {
  id: string;
  username: string;
  email: string;
  role: "VIEWER" | "CREATOR" | "MODERATOR";
  profileImage: string | null;
  bio: string | null;
  createdAt: string;
};

type SessionResponse = { user: AuthUser; accessToken: string };
export type SignupRole = Extract<AuthUser["role"], "VIEWER" | "CREATOR">;
type ErrorResponse = {
  success: false;
  error: {
    code: string;
    message: string;
    details?: { field: string; message: string }[];
  };
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL || (process.env.NODE_ENV === "production" ? "/api/v1" : "http://localhost:3001/api/v1");
const accessTokenKey = "livecast_access_token";
const authFieldLabels: Record<string, string> = {
  username: "Username",
  email: "Email address",
  password: "Password",
  role: "Account type",
};
let refreshPromise: Promise<SessionResponse> | null = null;

export class AuthApiError extends Error {
  constructor(public readonly code: string, message: string, public readonly status?: number) {
    super(message);
    this.name = "AuthApiError";
  }
}

function rememberAccessToken(token: string) {
  window.sessionStorage.setItem(accessTokenKey, token);
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiUrl}${path}`, {
      ...(path.startsWith("/auth/") ? { cache: "no-store" as const } : {}),
      ...init,
      credentials: "include",
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch (cause) {
    if (init.signal?.aborted) throw cause;
    throw new AuthApiError("API_UNREACHABLE", "LiveCast’s server is unreachable. Check the connection and try again.");
  }
  const payload = response.status === 204
    ? { success: true as const, data: undefined as T }
    : (await response.json().catch(() => null)) as { success: true; data: T } | ErrorResponse | null;
  if (response.ok && payload?.success) return payload.data;

  const error = payload?.success === false ? payload.error : undefined;
  const issue = error?.details?.[0];
  const field = issue && authFieldLabels[issue.field];
  const message = issue && field ? `${field}: ${issue.message}` : error?.message;
  throw new AuthApiError(error?.code || "REQUEST_FAILED", message || "LiveCast’s server returned an unexpected response. Try again.", response.status);
}

export async function authenticatedRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let token = window.sessionStorage.getItem(accessTokenKey);
  if (!token) token = (await refreshSession()).accessToken;

  const execute = (accessToken: string) => apiRequest<T>(path, {
    ...init,
    headers: { ...init.headers, Authorization: `Bearer ${accessToken}` },
  });

  try {
    return await execute(token);
  } catch (error) {
    if (!(error instanceof AuthApiError) || !["INVALID_TOKEN", "ACCOUNT_NOT_FOUND"].includes(error.code)) throw error;
    const storedToken = window.sessionStorage.getItem(accessTokenKey);
    token = storedToken && storedToken !== token ? storedToken : (await refreshSession()).accessToken;
    return execute(token);
  }
}

export async function register(input: { username: string; email: string; password: string; role: SignupRole }) {
  await refreshPromise?.catch(() => undefined);
  const session = await apiRequest<SessionResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
  rememberAccessToken(session.accessToken);
  return session.user;
}

export async function login(input: { email: string; password: string }) {
  await refreshPromise?.catch(() => undefined);
  const session = await apiRequest<SessionResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  rememberAccessToken(session.accessToken);
  return session.user;
}

export function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = apiRequest<SessionResponse>("/auth/refresh", { method: "POST" })
      .then((session) => {
        rememberAccessToken(session.accessToken);
        return session;
      })
      .catch((error: unknown) => {
        if (error instanceof AuthApiError && error.status === 401) window.sessionStorage.removeItem(accessTokenKey);
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function getCurrentUser() {
  return (await authenticatedRequest<{ user: AuthUser }>("/auth/me")).user;
}

export async function logout() {
  await refreshPromise?.catch(() => undefined);
  await apiRequest<{ message: string }>("/auth/logout", { method: "POST" });
  window.sessionStorage.removeItem(accessTokenKey);
}
