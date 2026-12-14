import { LOCAL_PRODUCTS } from '../data/catalog';
import { supabase } from '../lib/supabaseClient';
import type { Product, ProductCategory, ProductSpec } from '../types/shop';

export interface FetchCatalogOptions {
  category?: ProductCategory | 'Wszystkie';
  sortBy?: 'default' | 'price-asc' | 'price-desc';
}

export interface CatalogResponse {
  products: Product[];
  source: 'supabase';
}

interface SupabaseProductRow {
  id: string;
  sku: string;
  name: string;
  category: string;
  price_pln: number | string;
  short_description: string;
  description: string;
  in_stock: boolean;
  stock_note: string | null;
  specs: unknown;
}

const LOCAL_MEDIA_BY_ID = new Map(
  LOCAL_PRODUCTS.map((product) => [
    product.id,
    { imageUrl: product.imageUrl, imageAlt: product.imageAlt },
  ])
);

function normalizeSpecs(rawSpecs: unknown): ProductSpec[] {
  if (!Array.isArray(rawSpecs)) return [];
  return rawSpecs
    .filter(
      (entry): entry is { label: unknown; value: unknown } =>
        typeof entry === 'object' && entry !== null && 'label' in entry && 'value' in entry
    )
    .map((entry) => ({
      label: String(entry.label),
      value: String(entry.value),
    }));
}

function mapRowToProduct(row: SupabaseProductRow): Product {
  const localMedia = LOCAL_MEDIA_BY_ID.get(row.id);

  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    category: row.category as ProductCategory,
    pricePln: Number(row.price_pln),
    shortDescription: row.short_description,
    description: row.description,
    imageUrl: localMedia?.imageUrl ?? '',
    imageAlt: localMedia?.imageAlt ?? row.name,
    inStock: Boolean(row.in_stock),
    stockNote: row.stock_note ?? (row.in_stock ? 'Dostępny od ręki' : 'Niedostępny'),
    specs: normalizeSpecs(row.specs),
  };
}

const PRODUCT_SELECT_COLUMNS =
  'id, sku, name, category, price_pln, short_description, description, in_stock, stock_note, specs';

export async function fetchCatalog(
  options: FetchCatalogOptions = {}
): Promise<CatalogResponse> {
  const { category = 'Wszystkie', sortBy = 'default' } = options;

  let query = supabase.from('products').select(PRODUCT_SELECT_COLUMNS);

  if (category !== 'Wszystkie') {
    query = query.eq('category', category);
  }

  if (sortBy === 'price-asc') {
    query = query.order('price_pln', { ascending: true });
  } else if (sortBy === 'price-desc') {
    query = query.order('price_pln', { ascending: false });
  } else {
    query = query.order('sku', { ascending: true });
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as SupabaseProductRow[];
  return {
    products: rows.map(mapRowToProduct),
    source: 'supabase',
  };
}

export async function fetchProductById(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_SELECT_COLUMNS)
    .eq('id', id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) return null;
  return mapRowToProduct(data as SupabaseProductRow);
}
