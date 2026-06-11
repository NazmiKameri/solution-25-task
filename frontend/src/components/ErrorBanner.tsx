import type { ApiError } from "../api/client";

interface Props {
  error: ApiError;
  onRetry?: () => void;
}

export function ErrorBanner({ error, onRetry }: Props) {
  return (
    <div className="banner banner--error" role="alert">
      <span>
        <strong>{error.code}</strong>: {error.message}
      </span>
      {onRetry && (
        <button type="button" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
