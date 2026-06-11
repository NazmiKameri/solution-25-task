export type Money = string;

export interface Product {
  id: string;
  name: string;
  sku: string;
  price: Money;
  stockQuantity: number;
  category: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  unitPrice: Money;
}

export interface Order {
  id: string;
  total: Money;
  status: string;
  createdAt: string;
  items: OrderItem[];
}

export interface CreateOrderInput {
  items: Array<{ productId: string; quantity: number }>;
}

export interface InsufficientStockItem {
  productId: string;
  requested: number;
  available: number;
}

export interface CartLine {
  product: Product;
  quantity: number;
}
