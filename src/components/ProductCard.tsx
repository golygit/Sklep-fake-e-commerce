import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import type { Product } from '../types/shop';
import { formatPln } from '../utils/format';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({
  product,
  onSelectProduct,
  onAddToCart,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group flex flex-col bg-white border border-[#E4E4DF] rounded-xl overflow-hidden transition-transform duration-200 ease-out hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => onSelectProduct(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFECE6] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1B4332]"
        aria-label={`Zobacz szczegóły: ${product.name}`}
      >
        <ProductImage
          src={product.imageUrl}
          alt={product.imageAlt}
          title={product.name}
          className="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      </button>

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center gap-2 text-xs text-[#71717A] mb-1.5">
          <span className="uppercase tracking-wider font-medium">{product.category}</span>
          <span aria-hidden="true">·</span>
          <span>{product.stockNote}</span>
        </div>

        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4332]"
        >
          <h3 className="text-base font-semibold text-[#18181B] group-hover:text-[#1B4332] transition-colors">
            {product.name}
          </h3>
        </button>

        <p className="mt-1.5 mb-5 text-sm text-[#52525B] leading-relaxed line-clamp-2">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-4 border-t border-[#F0F0EC] flex items-center justify-between gap-3">
          <span className="text-[15px] font-semibold text-[#18181B] tabular-nums whitespace-nowrap">
            {formatPln(product.pricePln)}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectProduct(product)}
              className="px-3 py-2 min-h-[40px] text-xs font-medium text-[#52525B] hover:text-[#18181B] rounded-lg border border-[#E4E4DF] hover:border-[#C9C9C2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Szczegóły
            </button>
            <button
              type="button"
              onClick={handleQuickAdd}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                justAdded
                  ? 'bg-[#1B4332] text-white'
                  : 'bg-[#18181B] text-white hover:bg-[#1B4332]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Dodano</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Do koszyka</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
