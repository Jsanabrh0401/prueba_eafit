import type {
  AuthResponse,
  Bot,
  CreateBotInput,
  McpServer,
  UpdateBotInput,
  User,
} from "./types";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:3000";

const TOKEN_KEY = "persona-ai:token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.payload = payload;
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = getToken();

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(init.body && !(init.body instanceof FormData)
      ? { "Content-Type": "application/json" }
      : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((init.headers as Record<string, string>) ?? {}),
  };

  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (res.status === 401) {
    clearToken();
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
      window.location.href = "/login";
    }
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  const payload = text ? safeJson(text) : null;

  if (!res.ok) {
    let message: string | null = null;
    if (payload && typeof payload === "object" && "message" in payload) {
      message = formatMessage((payload as { message: unknown }).message);
    }
    throw new ApiError(
      message ?? res.statusText ?? "Request failed",
      res.status,
      payload,
    );
  }

  return payload as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function formatMessage(message: unknown): string | null {
  if (!message) return null;
  if (typeof message === "string") return message;
  if (Array.isArray(message)) return message.join(", ");
  return null;
}

export const api = {
  // Auth
  register: (input: { email: string; password: string; displayName?: string }) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  login: (input: { email: string; password: string }) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  me: () => request<User>("/auth/me"),
  logout: () =>
    request<void>("/auth/logout", {
      method: "POST",
    }),

  // Bots
  listBots: () => request<Bot[]>("/bots"),
  getBot: (id: string) => request<Bot>(`/bots/${id}`),
  createBot: (input: CreateBotInput) =>
    request<Bot>("/bots", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  updateBot: (id: string, input: UpdateBotInput) =>
    request<Bot>(`/bots/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  deleteBot: (id: string) =>
    request<{ ok: boolean }>(`/bots/${id}`, {
      method: "DELETE",
    }),
  publishBot: (id: string) =>
    request<Bot>(`/bots/${id}/publish`, { method: "POST" }),
  unpublishBot: (id: string) =>
    request<Bot>(`/bots/${id}/unpublish`, { method: "POST" }),

  // MCP catalog
  listMcpServers: () => request<McpServer[]>("/mcp/servers"),
};
