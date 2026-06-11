import type { CartLine } from "../types";
import { formatMoney } from "../lib/money";

interface Props {
  line: CartLine;
  failed?: boolean;
  onQtyChange: (quantity: number) => void;
  onRemove: () => void;
}

export function CartLineRow({ line, failed, onQtyChange, onRemove }: Props) {
  const { product, quantity } = line;
  const max = product.stockQuantity;
  const subtotal = (Math.round(Number(product.price) * 100) * quantity) / 100;

  const setQuantity = (next: number) => onQtyChange(Math.min(Math.max(1, next), max));

  return (
    <li className={failed ? "cart-row cart-row--failed" : "cart-row"}>
      <div className="cart-row__info">
        <span className="cart-row__name">{product.name}</span>
        <span className="cart-row__sku">{product.sku}</span>
      </div>

      <div className="qty">
        <button
          type="button"
          className="qty__btn"
          onClick={() => setQuantity(quantity - 1)}
          disabled={quantity <= 1}
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="qty__value">{quantity}</span>
        <button
          type="button"
          className="qty__btn"
          onClick={() => setQuantity(quantity + 1)}
          disabled={quantity >= max}
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>

      <span className="cart-row__price">{formatMoney(subtotal.toFixed(2))}</span>

      <button type="button" className="cart-row__remove" onClick={onRemove} aria-label="Remove item">
        ✕
      </button>
    </li>
  );
}
