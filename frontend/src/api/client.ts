import type { CreateOrderInput, Order, Product } from "../types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";
const API_KEY = import.meta.env.VITE_API_KEY ?? "";

const WRITE_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> | undefined),
  };
  if (WRITE_METHODS.has(method) && API_KEY) headers["x-api-key"] = API_KEY;

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, { ...init, method, headers });
  } catch {
    throw new ApiError(0, "NETWORK_ERROR", "Could not reach the server");
  }

  const text = await res.text();
  const body = text ? safeJson(text) : null;

  if (!res.ok) {
    const envelope = body as { error?: { code?: string; message?: string; details?: unknown } } | null;
    throw new ApiError(
      res.status,
      envelope?.error?.code ?? "UNKNOWN",
      envelope?.error?.message ?? res.statusText,
      envelope?.error?.details,
    );
  }

  return body as T;
}

export const api = {
  products: {
    list: () => request<Product[]>("/api/products"),
    get: (id: string) => request<Product>(`/api/products/${id}`),
  },
  orders: {
    create: (payload: CreateOrderInput) =>
      request<Order>("/api/orders", { method: "POST", body: JSON.stringify(payload) }),
    get: (id: string) => request<Order>(`/api/orders/${id}`),
  },
};
