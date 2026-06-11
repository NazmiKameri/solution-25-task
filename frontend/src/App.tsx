import { useProducts } from "./hooks/useProducts";
import { formatMoney } from "./lib/money";

export default function App() {
  const { products, loading, error } = useProducts();

  return (
    <main className="container">
      <h1>Inventory & Orders</h1>

      {loading && <p>Loading…</p>}
      {error && (
        <p className="error">
          {error.code}: {error.message}
        </p>
      )}

      {!loading && !error && (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Stock</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>{product.sku}</td>
                <td>{formatMoney(product.price)}</td>
                <td>
                  {product.stockQuantity}
                  {product.stockQuantity === 0 && <span className="badge badge--out">out</span>}
                  {product.stockQuantity > 0 && product.stockQuantity <= 5 && (
                    <span className="badge badge--low">low</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
