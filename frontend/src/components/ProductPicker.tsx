import type { CartLine, Product } from "../types";
import { Card } from "./Card";

interface Props {
  products: Product[];
  cart: CartLine[];
  onAdd: (productId: string) => void;
}

export function ProductPicker({ products, cart, onAdd }: Props) {
  const addable = products.filter(
    (product) => product.stockQuantity > 0 && !cart.some((line) => line.product.id === product.id),
  );

  return (
    <Card title="Add product">
      <label className="field">
        <span className="field__label">Select a product</span>
        <select
          className="input"
          value=""
          disabled={addable.length === 0}
          onChange={(event) => {
            if (event.target.value) onAdd(event.target.value);
          }}
        >
          <option value="" disabled>
            {addable.length ? "Choose a product…" : "Nothing available to add"}
          </option>
          {addable.map((product) => (
            <option key={product.id} value={product.id}>
              {product.name} — {product.stockQuantity} in stock
            </option>
          ))}
        </select>
      </label>
      <p className="muted">Pick products to add them to the order summary.</p>
    </Card>
  );
}
