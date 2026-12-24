import { config } from "@/lib/config";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    body: string
  ) {
    super(`API ${status}: ${body}`);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${config.loopbackApiUrl}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new ApiError(res.status, await res.text());
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

function withFilter(path: string, filter?: object): string {
  if (!filter) return path;
  return `${path}?filter=${encodeURIComponent(JSON.stringify(filter))}`;
}

export async function apiList<T>(resource: string, filter?: object): Promise<T[]> {
  return apiFetch<T[]>(withFilter(resource, filter));
}

/** Fetch one record. Missing records are undefined; any other failure throws. */
export async function apiFetchById<T>(
  resource: string,
  id: number,
  filter?: object
): Promise<T | undefined> {
  if (!Number.isInteger(id)) return undefined;
  try {
    return await apiFetch<T>(withFilter(`${resource}/${id}`, filter));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return undefined;
    throw error;
  }
}

export async function apiCreate<T>(resource: string, data: object): Promise<T> {
  return apiFetch<T>(resource, { method: "POST", body: JSON.stringify(data) });
}

export async function apiUpdate(
  resource: string,
  id: number,
  data: object
): Promise<void> {
  return apiFetch<void>(`${resource}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function apiDelete(resource: string, id: number): Promise<void> {
  return apiFetch<void>(`${resource}/${id}`, { method: "DELETE" });
}

/**
 * Case-insensitive "contains" condition. The API's in-memory store builds a
 * regular expression from the pattern without escaping it, and tests missing
 * values as the text "undefined", so both are handled here.
 */
export function contains(field: string, text: string): object {
  const escaped = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return {
    and: [{ [field]: { neq: null } }, { [field]: { ilike: `%${escaped}%` } }],
  };
}
