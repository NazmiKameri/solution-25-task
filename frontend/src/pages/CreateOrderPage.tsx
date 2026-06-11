import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useProducts } from "../hooks/useProducts";
import { useCreateOrder } from "../hooks/useCreateOrder";
import { ProductPicker } from "../components/ProductPicker";
import { OrderSummary } from "../components/OrderSummary";
import { Spinner } from "../components/Spinner";
import { ErrorBanner } from "../components/ErrorBanner";
import type { CartLine, InsufficientStockItem, Product } from "../types";

interface Props {
  cart: CartLine[];
  onAdd: (product: Product) => void;
  onQtyChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  onClear: () => void;
}

export default function CreateOrderPage({ cart, onAdd, onQtyChange, onRemove, onClear }: Props) {
  const { products, loading, error: loadError, refetch } = useProducts();
  const { submit, loading: submitting, error: submitError } = useCreateOrder();
  const navigate = useNavigate();

  const liveCart = useMemo<CartLine[]>(
    () =>
      cart
        .map((line) => {
          const fresh = products.find((product) => product.id === line.product.id);
          if (!fresh) return null;
          return {
            product: fresh,
            quantity: Math.min(line.quantity, Math.max(fresh.stockQuantity, 1)),
          };
        })
        .filter((line): line is CartLine => line !== null),
    [cart, products],
  );

  const failedProductIds = useMemo(() => {
    if (submitError?.status !== 409) return undefined;
    const details = submitError.details as InsufficientStockItem[] | undefined;
    return new Set((details ?? []).map((item) => item.productId));
  }, [submitError]);

  if (loading) return <Spinner />;
  if (loadError) return <ErrorBanner error={loadError} onRetry={refetch} />;

  const addToOrder = (productId: string) => {
    const product = products.find((candidate) => candidate.id === productId);
    if (product) onAdd(product);
  };

  const handleSubmit = async () => {
    const order = await submit({
      items: liveCart.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
    });
    if (order) {
      onClear();
      navigate(`/orders/${order.id}`, { state: { order } });
    } else {
      refetch();
    }
  };

  return (
    <div className="order-grid">
      <ProductPicker products={products} cart={liveCart} onAdd={addToOrder} />
      <OrderSummary
        cart={liveCart}
        submitting={submitting}
        error={submitError}
        failedProductIds={failedProductIds}
        onQtyChange={onQtyChange}
        onRemove={onRemove}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
