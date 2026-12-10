import { useEffect, useState } from 'react';
import { AlertCircle, ArrowDown, ArrowUpRight, Loader2 } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { OrderConfirmationView } from './components/OrderConfirmationView';
import { ProductCard } from './components/ProductCard';
import { ProductDetailView } from './components/ProductDetailView';
import { TopBar } from './components/TopBar';
import { fetchCatalog, fetchProductById } from './services/catalogService';
import type {
  CartItem,
  Product,
  ProductCategory,
  SimulatedOrder,
} from './types/shop';

const CART_STORAGE_KEY = 'pracownia_rzeczy_cart_v1';

const CATEGORIES: Array<ProductCategory | 'Wszystkie'> = [
  'Wszystkie',
  'Ceramika',
  'Tekstylia',
  'Zapachy',
  'Drewno',
  'Oświetlenie',
];

type AppView = 'catalog' | 'detail' | 'confirmation';

function loadSavedCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [view, setView] = useState<AppView>('catalog');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'Wszystkie'>(
    'Wszystkie'
  );
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default');

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>(loadSavedCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<SimulatedOrder | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignoruj błąd zapisu w trybie prywatnym
    }
  }, [cart]);

  useEffect(() => {
    let isCancelled = false;

    async function load() {
      setIsLoadingCatalog(true);
      setCatalogError(null);
      try {
        const result = await fetchCatalog({
          category: selectedCategory,
          sortBy,
        });
        if (!isCancelled) {
          setProducts(result.products);
        }
      } catch {
        if (!isCancelled) {
          setCatalogError('Nie udało się pobrać katalogu produktów.');
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingCatalog(false);
        }
      }
    }

    load();
    return () => {
      isCancelled = true;
    };
  }, [selectedCategory, sortBy]);

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product: Product, quantityToAdd = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(99, item.quantity + quantityToAdd) }
            : item
        );
      }
      return [...prev, { product, quantity: quantityToAdd }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, nextQuantity: number) => {
    if (nextQuantity < 1) return;
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(99, nextQuantity) }
          : item
      )
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleSelectProduct = async (product: Product) => {
    const freshProduct = await fetchProductById(product.id);
    setSelectedProduct(freshProduct ?? product);
    setView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateCatalog = (category?: ProductCategory | 'Wszystkie') => {
    if (category) {
      setSelectedCategory(category);
    }
    setView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateAbout = () => {
    setView('catalog');
    window.setTimeout(() => {
      document.getElementById('o-pracowni')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleConfirmSimulation = (order: SimulatedOrder) => {
    setConfirmedOrder(order);
    setCart([]);
    setIsCartOpen(false);
    setView('confirmation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getProductQuantityInCart = (productId: string): number => {
    return cart.find((item) => item.product.id === productId)?.quantity ?? 0;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#18181B]">
      <TopBar
        cartItemCount={cartItemCount}
        onOpenCart={() => setIsCartOpen(true)}
        onNavigateCatalog={handleNavigateCatalog}
        onNavigateAbout={handleNavigateAbout}
      />

      <main className="flex-1">
        {view === 'detail' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            inCartQuantity={getProductQuantityInCart(selectedProduct.id)}
            onBackToCatalog={() => handleNavigateCatalog()}
            onAddToCart={handleAddToCart}
            onOpenCart={() => setIsCartOpen(true)}
          />
        )}

        {view === 'confirmation' && confirmedOrder && (
          <OrderConfirmationView
            order={confirmedOrder}
            onReturnToCatalog={() => handleNavigateCatalog('Wszystkie')}
          />
        )}

        {view === 'catalog' && (
          <>
            <section className="border-b border-[#E4E4DF] bg-white">
              <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-8">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#71717A] mb-3">
                    Kolekcja studyjna · 6 przedmiotów
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#18181B] leading-[1.08] tracking-tight">
                    Przedmioty codziennego użytku o spokojnej formie
                  </h1>
                </div>
                <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end gap-4">
                  <p className="text-sm text-[#52525B] leading-relaxed lg:text-right">
                    Przeglądaj katalog sześciu autorskich obiektów od 10 zł, sprawdzaj
                    detale i przetestuj pełny proces koszyka w symulatorze sklepu.
                  </p>
                  <a
                    href="#katalog"
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-lg bg-[#18181B] text-white text-sm font-medium hover:bg-[#1B4332] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Zobacz katalog</span>
                    <ArrowDown className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </section>

            <section id="katalog" className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-[#E4E4DF]">
                <div
                  className="flex items-center gap-1.5 flex-wrap"
                  role="tablist"
                  aria-label="Filtr kategorii produktów"
                >
                  {CATEGORIES.map((category) => {
                    const isActive = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-[#18181B] text-white'
                            : 'bg-white border border-[#E4E4DF] text-[#52525B] hover:text-[#18181B] hover:border-[#C9C9C2]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <label htmlFor="catalog-sort" className="text-xs text-[#71717A] whitespace-nowrap">
                    Sortowanie
                  </label>
                  <select
                    id="catalog-sort"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value as 'default' | 'price-asc' | 'price-desc')
                    }
                    className="px-3 py-2 min-h-[40px] text-xs font-medium bg-white border border-[#E4E4DF] rounded-lg text-[#18181B] focus:outline-none focus:border-[#1B4332]"
                  >
                    <option value="default">Kolejność pracowni</option>
                    <option value="price-asc">Cena: od najniższej</option>
                    <option value="price-desc">Cena: od najwyższej</option>
                  </select>
                </div>
              </div>

              {isLoadingCatalog ? (
                <div className="py-20 flex flex-col items-center justify-center text-[#52525B]">
                  <Loader2 className="w-6 h-6 animate-spin mb-3" aria-hidden="true" />
                  <p className="text-sm">Ładowanie katalogu...</p>
                </div>
              ) : catalogError ? (
                <div
                  className="my-10 p-6 bg-white border border-[#E4E4DF] rounded-xl flex items-center gap-3 text-sm text-red-700"
                  role="alert"
                >
                  <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{catalogError}</span>
                </div>
              ) : products.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="text-base font-medium text-[#18181B]">
                    Brak produktów w wybranej kategorii
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('Wszystkie')}
                    className="mt-4 px-4 py-2 min-h-[40px] rounded-lg bg-[#18181B] text-white text-xs font-medium hover:bg-[#1B4332] transition-colors cursor-pointer"
                  >
                    Pokaż wszystkie produkty
                  </button>
                </div>
              ) : (
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onSelectProduct={handleSelectProduct}
                      onAddToCart={(item) => handleAddToCart(item, 1)}
                    />
                  ))}
                </div>
              )}
            </section>

            <section
              id="o-pracowni"
              className="border-t border-[#E4E4DF] bg-white"
            >
              <div className="max-w-6xl mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#71717A] mb-2">
                    Architektura katalogu
                  </p>
                  <h2 className="font-display text-3xl font-semibold text-[#18181B]">
                    Gotowość na połączenie z Supabase
                  </h2>
                </div>
                <div className="lg:col-span-7 space-y-4 text-sm text-[#52525B] leading-relaxed">
                  <p>
                    Lista sześciu produktów znajduje się lokalnie w kodzie aplikacji, a jej
                    pobieranie przechodzi przez wydzieloną funkcję asynchroniczną{' '}
                    <span className="font-mono text-xs text-[#18181B] bg-[#F2F2EE] px-1.5 py-0.5 rounded">
                      fetchCatalog()
                    </span>
                    . Dzięki temu przejście na zdalną bazę danych w Supabase wymaga podmiany
                    tylko jednego źródła danych bez zmian w interfejsie sklepu.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-6 text-xs text-[#71717A]">
                    <span>6 produktów w katalogu</span>
                    <span aria-hidden="true">·</span>
                    <span>Koszyk z zapisem sesji</span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => setIsCartOpen(true)}
                      className="inline-flex items-center gap-1 text-[#1B4332] font-medium hover:underline cursor-pointer"
                    >
                      <span>Otwórz koszyk</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="border-t border-[#E4E4DF] bg-[#F8F8F6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717A]">
          <span>Pracownia Rzeczy · Symulator sklepu internetowego</span>
          <span>Ceny w PLN · Bezpłatna symulacja zamówienia</span>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveFromCart}
        onConfirmSimulation={handleConfirmSimulation}
      />
    </div>
  );
}
