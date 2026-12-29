import type { AdminItem, Game, GameSummary, GuessResult, Me, Stats } from "../types";

// Empty = same origin (/api). Never put secrets in VITE_* variables: they ship to every browser.
const BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
export const TOKEN_KEY = "gw_player_token";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

let tokenPromise: Promise<string> | null = null;

async function createPlayer(): Promise<string> {
  const res = await fetch(`${BASE}/api/users/anonymous`, { method: "POST" });
  if (!res.ok) throw new ApiError(res.status, "Could not start a session");
  const { token } = (await res.json()) as { token: string };
  localStorage.setItem(TOKEN_KEY, token);
  return token;
}

/** Anonymous player token: an opaque, server-signed id. Not a secret key. */
function getToken(): Promise<string> {
  const stored = localStorage.getItem(TOKEN_KEY);
  if (stored) return Promise.resolve(stored);
  tokenPromise ??= createPlayer().finally(() => (tokenPromise = null));
  return tokenPromise;
}

export async function request<T>(path: string, init: RequestInit = {}, retried = false): Promise<T> {
  const token = await getToken();
  const res = await fetch(`${BASE}/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...init.headers },
  });
  if (res.status === 401 && !retried) {
    localStorage.removeItem(TOKEN_KEY); // token invalid (e.g. DB reset): start fresh once
    return request<T>(path, init, true);
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, typeof body.detail === "string" ? body.detail : "Something went wrong");
  }
  return res.json() as Promise<T>;
}

export const api = {
  me: () => request<Me>("/users/me"),
  stats: () => request<Stats>("/users/me/stats"),
  daily: () => request<Game>("/daily"),
  dailySummary: (gameId: string) => request<GameSummary>(`/daily/${gameId}/summary`),
  newUnlimited: () => request<Game>("/unlimited/games", { method: "POST" }),
  unlimitedSummary: (gameId: string) => request<GameSummary>(`/unlimited/games/${gameId}/summary`),
  guess: (gameId: string, itemId: string, guessCents: number) =>
    request<GuessResult>("/guesses", {
      method: "POST",
      body: JSON.stringify({ game_id: gameId, item_id: itemId, guess_cents: guessCents }),
    }),
  paymentsStatus: () => request<{ enabled: boolean }>("/payments/status"),
  checkout: () => request<{ already_premium: boolean; url: string | null }>("/payments/checkout", { method: "POST" }),
};

/** Admin calls use a key typed in by the admin (kept in sessionStorage), never a baked-in one. */
async function adminRequest<T>(key: string, path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}/api/admin${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", "X-Admin-Key": key, ...init.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, typeof body.detail === "string" ? body.detail : "Request failed");
  }
  return res.json() as Promise<T>;
}

export const adminApi = {
  items: (key: string, status: string) => adminRequest<AdminItem[]>(key, `/items?status=${encodeURIComponent(status)}`),
  update: (key: string, id: string, patch: Partial<AdminItem>) =>
    adminRequest<AdminItem>(key, `/items/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
  schedule: (key: string, days: number) =>
    adminRequest<{ scheduled: string[] }>(key, `/schedule?days_ahead=${days}`, { method: "POST" }),
};
