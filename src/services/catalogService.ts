import { LOCAL_PRODUCTS } from '../data/catalog';
import type { Product, ProductCategory } from '../types/shop';

export interface FetchCatalogOptions {
  category?: ProductCategory | 'Wszystkie';
  sortBy?: 'default' | 'price-asc' | 'price-desc';
}

export interface CatalogResponse {
  products: Product[];
  source: 'local-code' | 'supabase';
}

/**
 * Osobna funkcja do pobierania katalogu produktów.
 * Obecnie zwraca sześć produktów zapisanych lokalnie w kodzie (`LOCAL_PRODUCTS`).
 *
 * Aby podłączyć Supabase w kolejnym etapie:
 * 1. Zainicjalizuj klienta Supabase (np. `src/lib/supabaseClient.ts`).
 * 2. Zastąp blok odczytu lokalnego zapytaniem:
 *    `const { data, error } = await supabase.from('products').select('*').order('price_pln', { ascending: true });`
 * 3. Zmapuj rekordy bazy danych na interfejs `Product` i zwróć `{ products, source: 'supabase' }`.
 */
export async function fetchCatalog(
  options: FetchCatalogOptions = {}
): Promise<CatalogResponse> {
  const { category = 'Wszystkie', sortBy = 'default' } = options;

  // Krótkie opóźnienie symuluje asynchroniczne zapytanie sieciowe jak przy wywołaniu API Supabase
  await new Promise((resolve) => setTimeout(resolve, 120));

  let items = [...LOCAL_PRODUCTS];

  if (category !== 'Wszystkie') {
    items = items.filter((product) => product.category === category);
  }

  if (sortBy === 'price-asc') {
    items.sort((a, b) => a.pricePln - b.pricePln);
  } else if (sortBy === 'price-desc') {
    items.sort((a, b) => b.pricePln - a.pricePln);
  }

  return {
    products: items,
    source: 'local-code',
  };
}

/**
 * Osobna funkcja do pobierania pojedynczego produktu po identyfikatorze.
 * Przygotowana pod zamianę na `.from('products').select('*').eq('id', id).single()` w Supabase.
 */
export async function fetchProductById(id: string): Promise<Product | null> {
  await new Promise((resolve) => setTimeout(resolve, 60));
  return LOCAL_PRODUCTS.find((product) => product.id === id) ?? null;
}
