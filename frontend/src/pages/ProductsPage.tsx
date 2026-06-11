import { useMemo, useState } from "react";
import { useProducts } from "../hooks/useProducts";
import { ProductList } from "../components/ProductList";
import { SummaryCard } from "../components/SummaryCard";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import type { CartLine, Product } from "../types";

const LOW_STOCK_THRESHOLD = 5;

interface Props {
  cart: CartLine[];
  onAdd: (product: Product) => void;
}

export default function ProductsPage({ cart, onAdd }: Props) {
  const { products, loading, error, refetch } = useProducts();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const categories = useMemo(
    () =>
      [...new Set(products.map((product) => product.category))]
        .filter((value): value is string => Boolean(value))
        .sort(),
    [products],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query);
      const matchesCategory = !category || product.category === category;
      return matchesQuery && matchesCategory;
    });
  }, [products, search, category]);

  const stats = useMemo(
    () => ({
      total: products.length,
      low: products.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= LOW_STOCK_THRESHOLD).length,
      out: products.filter((p) => p.stockQuantity === 0).length,
    }),
    [products],
  );

  if (loading) return <Spinner />;
  if (error) return <ErrorBanner error={error} onRetry={refetch} />;

  return (
    <div className="stack">
      <div className="summary-grid">
        <SummaryCard label="Total Products" value={stats.total} />
        <SummaryCard label="Low Stock" value={stats.low} tone="warning" />
        <SummaryCard label="Out of Stock" value={stats.out} tone="danger" />
      </div>

      <div className="card">
        <div className="toolbar">
          <input
            className="input toolbar__search"
            type="search"
            placeholder="Search by name or SKU…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            className="input toolbar__filter"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <ProductList
          products={filtered}
          renderActions={(product) => {
            const inCart = cart.find((line) => line.product.id === product.id)?.quantity ?? 0;
            const soldOut = product.stockQuantity === 0;
            const atMax = inCart >= product.stockQuantity;
            return (
              <div className="row-actions">
                {inCart > 0 && <span className="in-cart">✓ {inCart} in order</span>}
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  disabled={soldOut || atMax}
                  onClick={() => onAdd(product)}
                >
                  {soldOut ? "Out of stock" : "Add to order"}
                </button>
              </div>
            );
          }}
        />
      </div>
    </div>
  );
}
