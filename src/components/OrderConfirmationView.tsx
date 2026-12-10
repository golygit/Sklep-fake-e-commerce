import { ArrowLeft, CheckCircle2, RotateCcw } from 'lucide-react';
import type { SimulatedOrder } from '../types/shop';
import { formatPln } from '../utils/format';

interface OrderConfirmationViewProps {
  order: SimulatedOrder;
  onReturnToCatalog: () => void;
}

export function OrderConfirmationView({
  order,
  onReturnToCatalog,
}: OrderConfirmationViewProps) {
  const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-8 py-10 sm:py-14">
      <div className="bg-white border border-[#E4E4DF] rounded-xl p-6 sm:p-10">
        <div className="flex items-start gap-4 pb-6 border-b border-[#E4E4DF]">
          <div className="w-11 h-11 rounded-full bg-[#E8F1EC] text-[#1B4332] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#1B4332]">
              Potwierdzenie symulacji
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#18181B]">
              Zamówienie zostało zasymulowane
            </h1>
            <p className="mt-2 text-sm text-[#52525B] leading-relaxed">
              To jest bezpieczne potwierdzenie testowe w trybie symulatora sklepu — żadna
              płatność nie została pobrana ani wysłana do operatora.
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-[#E4E4DF] text-sm">
          <div>
            <dt className="text-xs text-[#71717A] uppercase tracking-wider">Numer symulacji</dt>
            <dd className="mt-1 font-mono font-medium text-[#18181B] tabular-nums">
              {order.orderNumber}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#71717A] uppercase tracking-wider">Data i godzina</dt>
            <dd className="mt-1 font-medium text-[#18181B]">{order.createdAt}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#71717A] uppercase tracking-wider">Zamawiający</dt>
            <dd className="mt-1 font-medium text-[#18181B]">
              {order.customerName} · {order.customerEmail}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#71717A] uppercase tracking-wider">Sposób dostawy</dt>
            <dd className="mt-1 font-medium text-[#18181B]">{order.deliveryMethod}</dd>
          </div>
        </dl>

        <div className="py-6">
          <h2 className="text-sm font-semibold text-[#18181B] mb-4">
            Podsumowanie pozycji ({totalQuantity} szt.)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E4E4DF] text-xs text-[#71717A]">
                  <th className="py-2.5 pr-4 font-medium">Produkt</th>
                  <th className="py-2.5 px-3 font-medium text-right">Cena jedn.</th>
                  <th className="py-2.5 px-3 font-medium text-right">Ilość</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Wartość</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0EC]">
                {order.items.map(({ product, quantity }) => (
                  <tr key={product.id}>
                    <td className="py-3 pr-4">
                      <span className="font-medium text-[#18181B]">{product.name}</span>
                      <span className="block text-xs text-[#71717A]">{product.category}</span>
                    </td>
                    <td className="py-3 px-3 text-right text-[#52525B] tabular-nums whitespace-nowrap">
                      {formatPln(product.pricePln)}
                    </td>
                    <td className="py-3 px-3 text-right text-[#52525B] tabular-nums whitespace-nowrap">
                      {quantity}
                    </td>
                    <td className="py-3 pl-3 text-right font-semibold text-[#18181B] tabular-nums whitespace-nowrap">
                      {formatPln(product.pricePln * quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-[#E4E4DF]">
                  <td colSpan={3} className="pt-4 pr-4 font-semibold text-[#18181B]">
                    Suma całkowita
                  </td>
                  <td className="pt-4 pl-3 text-right text-lg font-semibold text-[#1B4332] tabular-nums whitespace-nowrap">
                    {formatPln(order.totalPln)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4DF]">
          <button
            type="button"
            onClick={onReturnToCatalog}
            className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-lg bg-[#18181B] text-white text-sm font-medium hover:bg-[#1B4332] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Wróć do katalogu</span>
          </button>

          <button
            type="button"
            onClick={onReturnToCatalog}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg border border-[#E4E4DF] text-[#52525B] text-sm font-medium hover:text-[#18181B] hover:border-[#C9C9C2] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Rozpocznij nową symulację</span>
          </button>
        </div>
      </div>
    </section>
  );
}
