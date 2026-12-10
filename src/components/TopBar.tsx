import { ShoppingBag } from 'lucide-react';
import type { ProductCategory } from '../types/shop';

interface TopBarProps {
  cartItemCount: number;
  onOpenCart: () => void;
  onNavigateCatalog: (category?: ProductCategory | 'Wszystkie') => void;
  onNavigateAbout: () => void;
}

export function TopBar({
  cartItemCount,
  onOpenCart,
  onNavigateCatalog,
  onNavigateAbout,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F8F8F6]/95 backdrop-blur-sm border-b border-[#E4E4DF]">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigateCatalog('Wszystkie')}
          className="font-display text-2xl font-semibold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B4332]"
        >
          Pracownia Rzeczy
        </button>

        <nav
          aria-label="Główna nawigacja"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52525B]"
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
          <button
            type="button"
            onClick={onNavigateAbout}
            className="hover:text-[#18181B] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            O pracowni
          </button>
        </nav>

        <div className="flex items-center shrink-0">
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
