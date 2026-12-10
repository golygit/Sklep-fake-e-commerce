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
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  deliveryMethod: 'Kurier (symulacja)' | 'Odbiór w pracowni (symulacja)';
  items: CartItem[];
  totalPln: number;
}
