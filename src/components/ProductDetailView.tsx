import { useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, ShoppingBag } from 'lucide-react';
import type { Product } from '../types/shop';
import { formatPln } from '../utils/format';
import { ProductImage } from './ProductImage';

interface ProductDetailViewProps {
  product: Product;
  inCartQuantity: number;
  onBackToCatalog: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
  onOpenCart: () => void;
}

export function ProductDetailView({
  product,
  inCartQuantity,
  onBackToCatalog,
  onAddToCart,
  onOpenCart,
}: ProductDetailViewProps) {
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBackToCatalog}
        className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] mb-8 rounded-lg bg-white border border-[#E4E4DF] text-sm font-medium text-[#18181B] hover:border-[#18181B] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Wróć do sklepu</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-7 lg:sticky lg:top-24">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#E4E4DF] bg-[#EFECE6]">
            <ProductImage
              src={product.imageUrl}
              alt={product.imageAlt}
              title={product.name}
            />
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E4E4DF] rounded-xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A] mb-3">
            <span className="uppercase tracking-wider font-medium">{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{product.sku}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#1B4332] font-medium">{product.stockNote}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B] leading-tight">
            {product.name}
          </h1>

          <div className="mt-4 pb-5 border-b border-[#E4E4DF] flex items-baseline justify-between gap-4">
            <span className="text-2xl font-semibold text-[#18181B] tabular-nums">
              {formatPln(product.pricePln)}
            </span>
            <span className="text-xs text-[#71717A]">Cena brutto (symulacja)</span>
          </div>

          <p className="mt-5 text-[15px] text-[#3F3F46] leading-relaxed">
            {product.description}
          </p>

          <dl className="mt-6 divide-y divide-[#F0F0EC] border-t border-b border-[#F0F0EC]">
            {product.specs.map((spec) => (
              <div key={spec.label} className="py-3 flex items-center justify-between gap-4 text-sm">
                <dt className="text-[#71717A]">{spec.label}</dt>
                <dd className="font-medium text-[#18181B] text-right">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-[#18181B]">Ilość</span>
              <div className="inline-flex items-center border border-[#E4E4DF] rounded-lg bg-[#F8F8F6]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Zmniejsz ilość"
                  className="w-10 h-10 flex items-center justify-center text-[#18181B] disabled:opacity-35 hover:bg-[#ECECE7] rounded-l-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="w-12 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  aria-label="Zwiększ ilość"
                  className="w-10 h-10 flex items-center justify-center text-[#18181B] hover:bg-[#ECECE7] rounded-r-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#1B4332] text-white text-sm font-medium hover:bg-[#143326] transition-colors cursor-pointer"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Dodano do koszyka ({formatPln(product.pricePln * quantity)})</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Dodaj do koszyka · {formatPln(product.pricePln * quantity)}</span>
                </>
              )}
            </button>

            {inCartQuantity > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg border border-[#E4E4DF] bg-[#F8F8F6] text-[#18181B] text-sm font-medium hover:border-[#18181B] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Otwórz koszyk ({inCartQuantity})</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToCatalog}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg border border-[#E4E4DF] bg-white text-[#18181B] text-sm font-medium hover:border-[#18181B] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Kontynuuj zakupy</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
