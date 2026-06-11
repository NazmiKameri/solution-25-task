import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../api/client";

interface AsyncState<T> {
  data?: T;
  loading: boolean;
  error?: ApiError;
}

export function useApi<T>(fn: () => Promise<T>) {
  const [state, setState] = useState<AsyncState<T>>({ loading: true });

  const run = useCallback(() => {
    let cancelled = false;
    setState({ loading: true });
    fn()
      .then((data) => {
        if (!cancelled) setState({ data, loading: false });
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setState({
            loading: false,
            error: err instanceof ApiError ? err : new ApiError(0, "UNKNOWN", String(err)),
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [fn]);

  useEffect(() => run(), [run]);

  return { ...state, refetch: run };
}
