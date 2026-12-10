import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, SimulatedOrder } from '../types/shop';
import { formatOrderDate, formatPln, generateOrderNumber } from '../utils/format';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, nextQuantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onConfirmSimulation: (order: SimulatedOrder) => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onConfirmSimulation,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('Jan Kowalski');
  const [customerEmail, setCustomerEmail] = useState('jan.kowalski@example.pl');
  const [deliveryMethod, setDeliveryMethod] = useState<
    'Kurier (symulacja)' | 'Odbiór w pracowni (symulacja)'
  >('Kurier (symulacja)');
  const [validationError, setValidationError] = useState('');

  if (!isOpen) return null;

  const totalPln = items.reduce(
    (sum, item) => sum + item.product.pricePln * item.quantity,
    0
  );
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    const trimmedName = customerName.trim();
    const trimmedEmail = customerEmail.trim();
    if (!trimmedName || !trimmedEmail.includes('@')) {
      setValidationError('Podaj imię i nazwisko oraz poprawny adres e-mail do symulacji.');
      return;
    }

    setValidationError('');
    const order: SimulatedOrder = {
      orderNumber: generateOrderNumber(),
      createdAt: formatOrderDate(new Date()),
      customerName: trimmedName,
      customerEmail: trimmedEmail,
      deliveryMethod,
      items: items.map((item) => ({ ...item })),
      totalPln,
    };

    onConfirmSimulation(order);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Koszyk zakupowy"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#F8F8F6] h-full flex flex-col border-l border-[#E4E4DF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 bg-white border-b border-[#E4E4DF] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#18181B]">Koszyk</h2>
            <p className="text-xs text-[#71717A] tabular-nums">
              {totalCount === 0
                ? 'Brak produktów'
                : `${totalCount} ${totalCount === 1 ? 'produkt' : totalCount < 5 ? 'produkty' : 'produktów'}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamknij koszyk"
            className="w-10 h-10 flex items-center justify-center rounded-lg border border-[#E4E4DF] text-[#52525B] hover:text-[#18181B] hover:bg-[#F2F2EE] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-14 h-14 rounded-full bg-[#ECECE7] flex items-center justify-center mb-4">
                <ShoppingBag className="w-6 h-6 text-[#52525B]" aria-hidden="true" />
              </div>
              <p className="text-base font-medium text-[#18181B]">Twój koszyk jest pusty</p>
              <p className="mt-1 text-sm text-[#71717A] max-w-xs">
                Dodaj produkty z katalogu, aby przetestować zmianę ilości i symulację zamówienia.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-5 py-2.5 min-h-[42px] rounded-lg bg-[#18181B] text-white text-sm font-medium hover:bg-[#1B4332] transition-colors cursor-pointer"
              >
                Przeglądaj katalog
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="bg-white border border-[#E4E4DF] rounded-xl p-4 flex gap-4"
                >
                  <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#EFECE6] shrink-0">
                    <ProductImage
                      src={product.imageUrl}
                      alt={product.imageAlt}
                      title={product.name}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#18181B] leading-snug truncate">
                        {product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Usuń ${product.name} z koszyka`}
                        className="p-1.5 -mt-1 -mr-1 text-[#71717A] hover:text-red-700 rounded-md hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <p className="text-xs text-[#71717A] tabular-nums mt-0.5">
                      Cena jedn.: {formatPln(product.pricePln)}
                    </p>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="inline-flex items-center border border-[#E4E4DF] rounded-lg bg-[#F8F8F6]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                          disabled={quantity <= 1}
                          aria-label={`Zmniejsz ilość: ${product.name}`}
                          className="w-9 h-9 flex items-center justify-center text-[#18181B] disabled:opacity-35 hover:bg-[#ECECE7] rounded-l-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-9 text-center text-xs font-semibold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                          aria-label={`Zwiększ ilość: ${product.name}`}
                          className="w-9 h-9 flex items-center justify-center text-[#18181B] hover:bg-[#ECECE7] rounded-r-lg transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-[#18181B] tabular-nums">
                        {formatPln(product.pricePln * quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <form
            onSubmit={handleSubmit}
            className="bg-white border-t border-[#E4E4DF] px-6 py-5 space-y-4"
          >
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label
                  htmlFor="sim-name"
                  className="block text-xs font-medium text-[#52525B] mb-1"
                >
                  Dane do symulacji (imię i nazwisko)
                </label>
                <input
                  id="sim-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4DF] rounded-lg text-[#18181B] focus:outline-none focus:border-[#1B4332]"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="sim-email"
                    className="block text-xs font-medium text-[#52525B] mb-1"
                  >
                    Adres e-mail
                  </label>
                  <input
                    id="sim-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4DF] rounded-lg text-[#18181B] focus:outline-none focus:border-[#1B4332]"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="sim-delivery"
                    className="block text-xs font-medium text-[#52525B] mb-1"
                  >
                    Dostawa
                  </label>
                  <select
                    id="sim-delivery"
                    value={deliveryMethod}
                    onChange={(e) =>
                      setDeliveryMethod(
                        e.target.value as
                          | 'Kurier (symulacja)'
                          | 'Odbiór w pracowni (symulacja)'
                      )
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-[#E4E4DF] rounded-lg text-[#18181B] focus:outline-none focus:border-[#1B4332]"
                  >
                    <option value="Kurier (symulacja)">Kurier · 0 zł</option>
                    <option value="Odbiór w pracowni (symulacja)">Odbiór · 0 zł</option>
                  </select>
                </div>
              </div>
            </div>

            {validationError && (
              <p className="text-xs text-red-700 font-medium" role="alert">
                {validationError}
              </p>
            )}

            <div className="pt-3 border-t border-[#F0F0EC] flex items-baseline justify-between">
              <span className="text-sm font-medium text-[#52525B]">Suma zamówienia</span>
              <span className="text-xl font-semibold text-[#18181B] tabular-nums">
                {formatPln(totalPln)}
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-5 min-h-[44px] rounded-lg bg-[#1B4332] text-white text-sm font-medium hover:bg-[#143326] transition-colors cursor-pointer"
            >
              Potwierdź zamówienie (symulacja)
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
