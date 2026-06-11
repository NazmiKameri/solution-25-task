import { useCallback } from "react";
import { api } from "../api/client";
import { useApi } from "./useApi";

export function useProducts() {
  const fn = useCallback(() => api.products.list(), []);
  const { data, loading, error, refetch } = useApi(fn);
  return { products: data ?? [], loading, error, refetch };
}
