import type { ReactNode } from "react";
import type { Product } from "../types";
import { ProductRow } from "./ProductRow";

interface Props {
  products: Product[];
  renderActions?: (product: Product) => ReactNode;
}

export function ProductList({ products, renderActions }: Props) {
  if (products.length === 0) return <p className="muted">No products match your filters.</p>;

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>SKU</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Status</th>
            {renderActions && <th className="cell-actions">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <ProductRow key={product.id} product={product} actions={renderActions?.(product)} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
