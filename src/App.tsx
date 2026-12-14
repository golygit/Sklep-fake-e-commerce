import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ArrowDown, Loader2, RotateCcw } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { OrderConfirmationView } from './components/OrderConfirmationView';
import { OrdersView } from './components/OrdersView';
import { ProductCard } from './components/ProductCard';
import { ProductDetailView } from './components/ProductDetailView';
import { TopBar } from './components/TopBar';
import { supabase } from './lib/supabaseClient';
import { fetchCatalog, fetchProductById } from './services/catalogService';
import { fetchMyOrders, placeOrder } from './services/orderService';
import type {
  CartItem,
  OrderHistoryEntry,
  Product,
  ProductCategory,
  SimulatedOrder,
} from './types/shop';
import { formatOrderDate } from './utils/format';

const CART_STORAGE_KEY = 'pracownia_rzeczy_cart_v1';

const CATEGORIES: Array<ProductCategory | 'Wszystkie'> = [
  'Wszystkie',
  'Ceramika',
  'Tekstylia',
  'Zapachy',
  'Drewno',
  'Oświetlenie',
];

type AppView = 'catalog' | 'detail' | 'confirmation' | 'orders';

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
  const [catalogReloadKey, setCatalogReloadKey] = useState(0);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>(loadSavedCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<SimulatedOrder | null>(null);

  const [session, setSession] = useState<Session | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState<string | undefined>(undefined);
  const [pendingOrderAfterLogin, setPendingOrderAfterLogin] = useState(false);

  const [orders, setOrders] = useState<OrderHistoryEntry[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const userEmail = session?.user?.email ?? null;

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignoruj błąd zapisu w trybie prywatnym
    }
  }, [cart]);

  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setSession(data.session ?? null);
      }
    });

    const { data: subscriptionData } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession ?? null);
      if (!nextSession) {
        setOrders([]);
        setOrdersError(null);
      }
    });

    return () => {
      isMounted = false;
      subscriptionData.subscription.unsubscribe();
    };
  }, []);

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
      } catch (err) {
        if (!isCancelled) {
          const message =
            err instanceof Error && err.message
              ? err.message
              : 'Nie udało się pobrać katalogu produktów.';
          setCatalogError(`Nie udało się pobrać katalogu z Supabase (${message}).`);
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
  }, [selectedCategory, sortBy, catalogReloadKey]);

  const loadOrders = useCallback(async () => {
    setIsLoadingOrders(true);
    setOrdersError(null);
    try {
      const data = await fetchMyOrders();
      setOrders(data);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Spróbuj ponownie za chwilę.';
      setOrdersError(`Nie udało się pobrać historii zamówień (${message}).`);
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (product: Product, quantityToAdd = 1) => {
    setOrderError(null);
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
    setOrderError(null);
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(99, nextQuantity) }
          : item
      )
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setOrderError(null);
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleSelectProduct = async (product: Product) => {
    setSelectedProduct(product);
    setView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const freshProduct = await fetchProductById(product.id);
      if (freshProduct) {
        setSelectedProduct(freshProduct);
      }
    } catch {
      // Zachowaj już pobrane dane produktu
    }
  };

  const handleNavigateCatalog = (category?: ProductCategory | 'Wszystkie') => {
    if (category) {
      setSelectedCategory(category);
    }
    setView('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateOrders = () => {
    if (!session) {
      setAuthModalReason('Zaloguj się, aby zobaczyć historię swoich zamówień.');
      setPendingOrderAfterLogin(false);
      setIsAuthModalOpen(true);
      return;
    }
    setView('orders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    void loadOrders();
  };

  const handleOpenAuth = () => {
    setAuthModalReason(undefined);
    setPendingOrderAfterLogin(false);
    setIsAuthModalOpen(true);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setOrders([]);
    setOrdersError(null);
    if (view === 'orders') {
      setView('catalog');
    }
  };

  const handleConfirmSimulation = async () => {
    if (cart.length === 0) return;

    if (!session) {
      setAuthModalReason(
        'Zaloguj się lub utwórz konto, aby potwierdzić zamówienie. Twój koszyk zostanie zachowany.'
      );
      setPendingOrderAfterLogin(true);
      setIsAuthModalOpen(true);
      return;
    }

    setIsPlacingOrder(true);
    setOrderError(null);

    try {
      const result = await placeOrder(cart);
      const order: SimulatedOrder = {
        orderId: result.orderId,
        orderNumber: result.orderNumber,
        createdAt: formatOrderDate(new Date()),
        items: cart.map((item) => ({ ...item })),
        totalPln: result.totalPln,
      };
      setConfirmedOrder(order);
      setCart([]);
      setIsCartOpen(false);
      setView('confirmation');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const message =
        err instanceof Error && err.message ? err.message : 'Wystąpił nieoczekiwany błąd.';
      setOrderError(`Nie udało się zapisać zamówienia (${message}). Koszyk został zachowany.`);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const handleAuthSuccess = () => {
    setIsAuthModalOpen(false);
    setAuthModalReason(undefined);
    if (pendingOrderAfterLogin) {
      setPendingOrderAfterLogin(false);
      setIsCartOpen(true);
    }
  };

  const getProductQuantityInCart = (productId: string): number => {
    return cart.find((item) => item.product.id === productId)?.quantity ?? 0;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#18181B]">
      <TopBar
        cartItemCount={cartItemCount}
        userEmail={userEmail}
        onOpenCart={() => {
          setOrderError(null);
          setIsCartOpen(true);
        }}
        onOpenAuth={handleOpenAuth}
        onSignOut={() => void handleSignOut()}
        onNavigateOrders={handleNavigateOrders}
        onNavigateCatalog={handleNavigateCatalog}
      />

      <main className="flex-1">
        {view === 'detail' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            inCartQuantity={getProductQuantityInCart(selectedProduct.id)}
            onBackToCatalog={() => handleNavigateCatalog()}
            onAddToCart={handleAddToCart}
            onOpenCart={() => {
              setOrderError(null);
              setIsCartOpen(true);
            }}
          />
        )}

        {view === 'confirmation' && confirmedOrder && (
          <OrderConfirmationView
            order={confirmedOrder}
            onReturnToCatalog={() => handleNavigateCatalog('Wszystkie')}
          />
        )}

        {view === 'orders' && userEmail && (
          <OrdersView
            orders={orders}
            isLoading={isLoadingOrders}
            errorMessage={ordersError}
            userEmail={userEmail}
            onRetry={() => void loadOrders()}
            onBackToCatalog={() => handleNavigateCatalog('Wszystkie')}
          />
        )}

        {view === 'catalog' && (
          <>
            <section className="border-b border-[#E4E4DF] bg-white">
              <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-8">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#71717A] mb-3">
                    Kolekcja studyjna · SYMULACJA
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
                  className="my-10 p-6 bg-white border border-[#E4E4DF] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  role="alert"
                >
                  <div className="flex items-start gap-3 text-sm text-red-700">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{catalogError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCatalogReloadKey((k) => k + 1)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#18181B] text-white text-xs font-medium hover:bg-[#1B4332] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Spróbuj ponownie</span>
                  </button>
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
          </>
        )}
      </main>

      <footer className="border-t border-[#E4E4DF] bg-[#F8F8F6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#71717A]">
          <span>Pracownia Rzeczy · Symulator sklepu internetowego</span>
          <span>Ceny w PLN · SYMULACJA (brak płatności)</span>
        </div>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        isSubmitting={isPlacingOrder}
        errorMessage={orderError}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveFromCart}
        onConfirmSimulation={() => void handleConfirmSimulation()}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        reason={authModalReason}
        onClose={() => {
          setIsAuthModalOpen(false);
          setPendingOrderAfterLogin(false);
        }}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
