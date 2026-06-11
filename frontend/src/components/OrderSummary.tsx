import type { ApiError } from "../api/client";
import type { CartLine } from "../types";
import { formatMoney, previewTotal } from "../lib/money";
import { Card } from "./Card";
import { CartLineRow } from "./CartLineRow";
import { EmptyCart } from "./EmptyCart";
import { ErrorBanner } from "./ErrorBanner";

interface Props {
  cart: CartLine[];
  submitting: boolean;
  error?: ApiError;
  failedProductIds?: Set<string>;
  onQtyChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  onSubmit: () => void;
}

export function OrderSummary({
  cart,
  submitting,
  error,
  failedProductIds,
  onQtyChange,
  onRemove,
  onSubmit,
}: Props) {
  const total = previewTotal(
    cart.map((line) => ({ price: line.product.price, quantity: line.quantity })),
  );

  return (
    <Card title="Order summary">
      {error &&
        (error.status === 409 ? (
          <div className="banner banner--warning" role="alert">
            <strong>Stock changed.</strong> Some items can no longer be fulfilled — adjust the highlighted
            rows and try again.
          </div>
        ) : (
          <ErrorBanner error={error} />
        ))}

      {cart.length === 0 ? (
        <EmptyCart />
      ) : (
        <ul className="cart-list">
          {cart.map((line) => (
            <CartLineRow
              key={line.product.id}
              line={line}
              failed={failedProductIds?.has(line.product.id)}
              onQtyChange={(quantity) => onQtyChange(line.product.id, quantity)}
              onRemove={() => onRemove(line.product.id)}
            />
          ))}
        </ul>
      )}

      <div className="summary-total">
        <span>Total</span>
        <span className="summary-total__amount">{formatMoney(total)}</span>
      </div>

      <button
        type="button"
        className="btn btn--primary btn--block"
        disabled={submitting || cart.length === 0}
        onClick={onSubmit}
      >
        {submitting ? "Placing order…" : "Place order"}
      </button>
    </Card>
  );
}
