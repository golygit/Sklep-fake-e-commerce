import { supabase } from '../lib/supabaseClient';
import type { CartItem, OrderHistoryEntry, OrderHistoryItem } from '../types/shop';

export interface PlaceOrderResult {
  orderId: string;
  orderNumber: string;
  totalPln: number;
}

interface PlaceOrderRpcRow {
  order_id: string;
  order_number: string;
  total_pln: number | string;
}

interface OrderRow {
  id: string;
  order_number: string;
  total_pln: number | string;
  created_at: string;
  order_items: Array<{
    quantity: number;
    unit_price_pln: number | string;
    products: { name: string } | Array<{ name: string }> | null;
  }> | null;
}

export async function placeOrder(items: CartItem[]): Promise<PlaceOrderResult> {
  const payload = items.map((item) => ({
    product_id: item.product.id,
    quantity: item.quantity,
  }));

  const { data, error } = await supabase.rpc('place_order', {
    p_items: payload,
  });

  if (error) {
    throw new Error(error.message);
  }

  const row = (Array.isArray(data) ? data[0] : data) as PlaceOrderRpcRow | undefined;

  if (!row || !row.order_id || !row.order_number) {
    throw new Error('Serwer nie zwrócił poprawnych danych zamówienia.');
  }

  return {
    orderId: String(row.order_id),
    orderNumber: String(row.order_number),
    totalPln: Number(row.total_pln),
  };
}

export async function fetchMyOrders(): Promise<OrderHistoryEntry[]> {
  const { data, error } = await supabase
    .from('orders')
    .select(
      'id, order_number, total_pln, created_at, order_items(quantity, unit_price_pln, products(name))'
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as OrderRow[];

  return rows.map((row) => {
    const items: OrderHistoryItem[] = (row.order_items ?? []).map((item) => {
      const productRef = Array.isArray(item.products) ? item.products[0] : item.products;
      return {
        quantity: Number(item.quantity),
        unitPricePln: Number(item.unit_price_pln),
        productName: productRef?.name ?? 'Produkt',
      };
    });

    return {
      id: String(row.id),
      orderNumber: String(row.order_number),
      totalPln: Number(row.total_pln),
      createdAt: row.created_at,
      items,
    };
  });
}
