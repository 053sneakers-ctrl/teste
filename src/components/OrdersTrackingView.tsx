import { useMemo, useState } from 'react';
import { Package, Search } from 'lucide-react';
import { Order, OrderStatus } from '../types';
import { formatBRL, formatDateTimeBR } from '../utils/format';

interface OrdersTrackingViewProps {
  orders: Order[];
  onBackToStore: () => void;
}

const PROGRESS_STEPS: OrderStatus[] = [
  'Pendente',
  'Em Separação',
  'Enviado',
  'Entregue',
];

export function OrdersTrackingView({
  orders,
  onBackToStore,
}: OrdersTrackingViewProps) {
  const [query, setQuery] = useState('');

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (order) =>
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerEmail.toLowerCase().includes(q)
    );
  }, [orders, query]);

  return (
    <main className="max-w-[1040px] mx-auto px-4 sm:px-8 py-12 lg:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E5E4DF]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B]">
            Meus Pedidos
          </h1>
          <p className="text-sm text-[#52525B] mt-2">
            Acompanhe o status de preparação e entrega das suas peças sustentáveis.
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por #TL ou nome..."
            aria-label="Buscar pedido"
            className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
          />
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="py-16 text-center">
          <Package className="w-10 h-10 text-[#A1A1AA] mx-auto stroke-[1.5]" />
          <p className="mt-4 text-base font-medium text-[#18181B]">
            Nenhum pedido encontrado
          </p>
          <p className="mt-1 text-sm text-[#52525B]">
            Assim que uma compra for finalizada na loja, ela aparecerá aqui em tempo real.
          </p>
          <button
            type="button"
            onClick={onBackToStore}
            className="mt-6 px-5 py-2.5 bg-[#1B4332] text-white text-sm font-medium rounded-md hover:bg-[#143326] transition-colors cursor-pointer"
          >
            Voltar à Loja
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E5E4DF]">
          {filteredOrders.map((order) => {
            const currentIdx = PROGRESS_STEPS.indexOf(order.status);
            const isCancelled = order.status === 'Cancelado';
            const waterSaved = order.items.reduce(
              (sum, i) => sum + i.waterSavedLiters * i.quantity,
              0
            );

            return (
              <section key={order.id} className="py-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A]">
                      <span className="font-mono font-semibold text-[#18181B]">
                        Pedido #{order.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDateTimeBR(order.createdAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{order.paymentMethod}</span>
                    </div>
                    <p className="text-sm text-[#52525B] mt-1">
                      {order.customerName} — {order.address}, {order.city}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-base font-semibold text-[#18181B] tabular-nums">
                      {formatBRL(order.total)}
                    </p>
                    <p className="text-xs text-[#1B4332] tabular-nums">
                      {waterSaved.toLocaleString('pt-BR')} L de água economizados
                    </p>
                  </div>
                </div>

                {/* Progress steps */}
                <div className="mt-5">
                  {isCancelled ? (
                    <p className="text-xs font-semibold text-[#B91C1C]">
                      Status: Pedido Cancelado
                    </p>
                  ) : (
                    <div className="grid grid-cols-4 gap-2">
                      {PROGRESS_STEPS.map((stepName, index) => {
                        const reached = index <= currentIdx;
                        return (
                          <div key={stepName} className="space-y-1.5">
                            <div
                              className={`h-1.5 rounded-full transition-colors ${
                                reached ? 'bg-[#1B4332]' : 'bg-[#E5E4DF]'
                              }`}
                            />
                            <p
                              className={`text-xs ${
                                reached
                                  ? 'font-medium text-[#18181B]'
                                  : 'text-[#71717A]'
                              }`}
                            >
                              {stepName}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Items */}
                <div className="mt-5 bg-white border border-[#E5E4DF] rounded-md divide-y divide-[#E5E4DF]">
                  {order.items.map((item) => (
                    <div
                      key={`${order.id}-${item.productId}-${item.size}`}
                      className="px-4 py-3 flex items-center justify-between text-sm"
                    >
                      <div>
                        <span className="font-medium text-[#18181B]">
                          {item.productName}
                        </span>
                        <span className="text-xs text-[#71717A] ml-2">
                          Tam. {item.size} · Qtd {item.quantity}
                        </span>
                      </div>
                      <span className="tabular-nums font-medium text-[#18181B]">
                        {formatBRL(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
