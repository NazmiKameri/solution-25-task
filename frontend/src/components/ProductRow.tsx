import type { ReactNode } from "react";
import type { Product } from "../types";
import { formatMoney } from "../lib/money";
import { StockBadge } from "./StockBadge";

interface Props {
  product: Product;
  actions?: ReactNode;
}

export function ProductRow({ product, actions }: Props) {
  return (
    <tr>
      <td className="cell-strong">{product.name}</td>
      <td className="cell-muted">{product.sku}</td>
      <td className="cell-muted">{product.category ?? "—"}</td>
      <td>{formatMoney(product.price)}</td>
      <td>{product.stockQuantity}</td>
      <td>
        <StockBadge stock={product.stockQuantity} />
      </td>
      {actions !== undefined && <td className="cell-actions">{actions}</td>}
    </tr>
  );
}
