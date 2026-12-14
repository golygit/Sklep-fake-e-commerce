export type ProductCategory =
  | 'Ceramika'
  | 'Tekstylia'
  | 'Zapachy'
  | 'Drewno'
  | 'Oświetlenie';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  pricePln: number;
  shortDescription: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  inStock: boolean;
  stockNote: string;
  specs: ProductSpec[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SimulatedOrder {
  orderId: string;
  orderNumber: string;
  createdAt: string;
  items: CartItem[];
  totalPln: number;
}

export interface OrderHistoryItem {
  quantity: number;
  unitPricePln: number;
  productName: string;
}

export interface OrderHistoryEntry {
  id: string;
  orderNumber: string;
  totalPln: number;
  createdAt: string;
  items: OrderHistoryItem[];
}
