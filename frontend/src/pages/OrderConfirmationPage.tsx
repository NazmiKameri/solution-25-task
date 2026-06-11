import { useCallback } from "react";
import { useLocation, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useApi } from "../hooks/useApi";
import { useProducts } from "../hooks/useProducts";
import { OrderConfirmation } from "../components/OrderConfirmation";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import type { Order } from "../types";

export default function OrderConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const passedOrder = (location.state as { order?: Order } | null)?.order;

  const fetchOrder = useCallback(() => api.orders.get(id ?? ""), [id]);
  const { data, loading, error, refetch } = useApi<Order>(fetchOrder);
  const { products } = useProducts();

  const order = passedOrder ?? data;
  const names = Object.fromEntries(products.map((product) => [product.id, product.name]));

  if (!order && loading) return <Spinner />;
  if (!order && error) return <ErrorBanner error={error} onRetry={refetch} />;
  if (!order) return <p>Order not found.</p>;

  return <OrderConfirmation order={order} names={names} />;
}
