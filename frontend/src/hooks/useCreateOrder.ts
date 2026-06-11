import { useCallback, useState } from "react";
import { ApiError, api } from "../api/client";
import type { CreateOrderInput, Order } from "../types";

export function useCreateOrder() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | undefined>();
  const [data, setData] = useState<Order | undefined>();

  const submit = useCallback(async (input: CreateOrderInput): Promise<Order | undefined> => {
    setLoading(true);
    setError(undefined);
    try {
      const order = await api.orders.create(input);
      setData(order);
      return order;
    } catch (err) {
      setError(err instanceof ApiError ? err : new ApiError(0, "UNKNOWN", String(err)));
      return undefined;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setError(undefined);
    setData(undefined);
  }, []);

  return { submit, loading, error, data, reset };
}
