import { useCallback, useMemo, useState } from "react";
import type { CartLine, Product } from "../types";

export function useCartState() {
  const [cart, setCart] = useState<CartLine[]>([]);

  const add = useCallback((product: Product) => {
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stockQuantity) return current;
        return current.map((line) =>
          line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line,
        );
      }
      if (product.stockQuantity < 1) return current;
      return [...current, { product, quantity: 1 }];
    });
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setCart((current) =>
      current.map((line) => (line.product.id === productId ? { ...line, quantity } : line)),
    );
  }, []);

  const remove = useCallback((productId: string) => {
    setCart((current) => current.filter((line) => line.product.id !== productId));
  }, []);

  const clear = useCallback(() => setCart([]), []);

  const count = useMemo(() => cart.reduce((sum, line) => sum + line.quantity, 0), [cart]);

  return { cart, count, add, setQuantity, remove, clear };
}
