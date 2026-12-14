import { AlertCircle, ArrowLeft, Loader2, Package, RotateCcw } from 'lucide-react';
import type { OrderHistoryEntry } from '../types/shop';
import { formatOrderDate, formatPln } from '../utils/format';

interface OrdersViewProps {
  orders: OrderHistoryEntry[];
  isLoading: boolean;
  errorMessage: string | null;
  userEmail: string;
  onRetry: () => void;
  onBackToCatalog: () => void;
}

export function OrdersView({
  orders,
  isLoading,
  errorMessage,
  userEmail,
  onRetry,
  onBackToCatalog,
}: OrdersViewProps) {
  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBackToCatalog}
        className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] mb-8 rounded-lg bg-white border border-[#E4E4DF] text-sm font-medium text-[#18181B] hover:border-[#18181B] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Wróć do sklepu</span>
      </button>

      <div className="pb-6 border-b border-[#E4E4DF] mb-8">
        <p className="text-xs font-medium uppercase tracking-wider text-[#71717A] mb-2">
          SYMULACJA · {userEmail}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B]">
          Moje zamówienia
        </h1>
      </div>

      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center text-[#52525B]">
          <Loader2 className="w-6 h-6 animate-spin mb-3" aria-hidden="true" />
          <p className="text-sm">Ładowanie historii zamówień...</p>
        </div>
      ) : errorMessage ? (
        <div
          className="p-6 bg-white border border-[#E4E4DF] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          role="alert"
        >
          <div className="flex items-start gap-3 text-sm text-red-700">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#18181B] text-white text-xs font-medium hover:bg-[#1B4332] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Spróbuj ponownie</span>
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-[#E4E4DF] rounded-xl p-10 text-center">
          <div className="w-12 h-12 rounded-full bg-[#ECECE7] flex items-center justify-center mx-auto mb-4">
            <Package className="w-5 h-5 text-[#52525B]" aria-hidden="true" />
          </div>
          <p className="text-base font-medium text-[#18181B]">Brak zamówień w historii</p>
          <p className="mt-1 text-sm text-[#71717A] max-w-sm mx-auto">
            Po złożeniu zamówienia w symulatorze pojawi się ono tutaj razem z listą pozycji.
          </p>
          <button
            type="button"
            onClick={onBackToCatalog}
            className="mt-6 px-5 py-2.5 min-h-[42px] rounded-lg bg-[#18181B] text-white text-sm font-medium hover:bg-[#1B4332] transition-colors cursor-pointer"
          >
            Przeglądaj katalog
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-white border border-[#E4E4DF] rounded-xl overflow-hidden"
            >
              <div className="px-6 py-4 bg-[#F8F8F6] border-b border-[#E4E4DF] flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <span className="font-mono text-sm font-semibold text-[#18181B] tabular-nums">
                    {order.orderNumber}
                  </span>
                  <span className="mx-2 text-[#A1A1AA]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-xs text-[#71717A]">
                    {formatOrderDate(new Date(order.createdAt))}
                  </span>
                </div>
                <span className="text-base font-semibold text-[#1B4332] tabular-nums whitespace-nowrap">
                  {formatPln(order.totalPln)}
                </span>
              </div>

              <div className="px-6 py-4 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#F0F0EC] text-xs text-[#71717A]">
                      <th className="py-2 pr-4 font-medium">Produkt</th>
                      <th className="py-2 px-3 font-medium text-right">Cena jedn.</th>
                      <th className="py-2 px-3 font-medium text-right">Ilość</th>
                      <th className="py-2 pl-3 font-medium text-right">Wartość</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0EC]">
                    {order.items.map((item, idx) => (
                      <tr key={`${order.id}-${idx}`}>
                        <td className="py-2.5 pr-4 font-medium text-[#18181B]">
                          {item.productName}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#52525B] tabular-nums whitespace-nowrap">
                          {formatPln(item.unitPricePln)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#52525B] tabular-nums whitespace-nowrap">
                          {item.quantity}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-semibold text-[#18181B] tabular-nums whitespace-nowrap">
                          {formatPln(item.unitPricePln * item.quantity)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
