const LOW_STOCK_THRESHOLD = 5;

export function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) return <span className="badge badge--danger">Out of stock</span>;
  if (stock <= LOW_STOCK_THRESHOLD) return <span className="badge badge--warning">Low stock</span>;
  return <span className="badge badge--success">In stock</span>;
}
