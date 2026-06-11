import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import ProductsPage from "./pages/ProductsPage";
import CreateOrderPage from "./pages/CreateOrderPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import { useCartState } from "./hooks/useCartState";

const tabClass = ({ isActive }: { isActive: boolean }) => (isActive ? "tab tab--active" : "tab");

export default function App() {
  const { cart, count, add, setQuantity, remove, clear } = useCartState();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar__inner">
          <div className="topbar__brand">
            <span className="topbar__logo">IO</span>
            <span className="topbar__title">Inventory &amp; Orders</span>
          </div>
          <nav className="tabs">
            <NavLink to="/products" className={tabClass}>
              Products
            </NavLink>
            <NavLink to="/order" className={tabClass}>
              New order
              {count > 0 && <span className="tab__count">{count}</span>}
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<ProductsPage cart={cart} onAdd={add} />} />
          <Route
            path="/order"
            element={
              <CreateOrderPage
                cart={cart}
                onAdd={add}
                onQtyChange={setQuantity}
                onRemove={remove}
                onClear={clear}
              />
            }
          />
          <Route path="/orders/:id" element={<OrderConfirmationPage />} />
          <Route path="*" element={<p>Not found.</p>} />
        </Routes>
      </main>
    </div>
  );
}
