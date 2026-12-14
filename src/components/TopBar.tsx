import { LogOut, ShoppingBag } from 'lucide-react';
import type { ProductCategory } from '../types/shop';

interface TopBarProps {
  cartItemCount: number;
  userEmail: string | null;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onNavigateOrders: () => void;
  onNavigateCatalog: (category?: ProductCategory | 'Wszystkie') => void;
}

export function TopBar({
  cartItemCount,
  userEmail,
  onOpenCart,
  onOpenAuth,
  onSignOut,
  onNavigateOrders,
  onNavigateCatalog,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F8F8F6]/95 backdrop-blur-sm border-b border-[#E4E4DF]">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        <button
          type="button"
          onClick={() => onNavigateCatalog('Wszystkie')}
          className="font-display text-2xl font-semibold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B4332]"
        >
          Pracownia Rzeczy
        </button>

        <nav
          aria-label="Główna nawigacja"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#52525B]"
        >
          <button
            type="button"
            onClick={() => onNavigateCatalog('Wszystkie')}
            className="hover:text-[#18181B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Katalog
          </button>
          <button
            type="button"
            onClick={() => onNavigateCatalog('Ceramika')}
            className="hover:text-[#18181B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ceramika
          </button>
          <button
            type="button"
            onClick={() => onNavigateCatalog('Oświetlenie')}
            className="hover:text-[#18181B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Oświetlenie
          </button>
          {userEmail && (
            <button
              type="button"
              onClick={onNavigateOrders}
              className="hover:text-[#18181B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Moje zamówienia
            </button>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {userEmail ? (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onNavigateOrders}
                title={userEmail}
                className="hidden sm:inline-block max-w-[160px] truncate text-xs text-[#52525B] hover:text-[#18181B] transition-colors cursor-pointer"
              >
                {userEmail}
              </button>
              <button
                type="button"
                onClick={onSignOut}
                title="Wyloguj"
                aria-label="Wyloguj"
                className="inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[40px] rounded-lg border border-[#E4E4DF] bg-white text-xs font-medium text-[#52525B] hover:text-[#18181B] hover:border-[#C9C9C2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden lg:inline">Wyloguj</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-3.5 py-2 min-h-[40px] rounded-lg border border-[#E4E4DF] bg-white text-xs font-medium text-[#18181B] hover:border-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Zaloguj
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#1B4332] text-white text-sm font-medium hover:bg-[#143326] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Koszyk</span>
            <span className="font-mono tabular-nums text-xs bg-white/15 px-1.5 py-0.5 rounded">
              {cartItemCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
