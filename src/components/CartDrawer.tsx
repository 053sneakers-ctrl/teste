import { useState } from 'react';
import { ArrowLeft, CheckCircle2, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  CartItem,
  Order,
  PaymentMethod,
  Product,
  ProductSize,
} from '../types';
import {
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  formatBRL,
} from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  onUpdateQuantity: (productId: string, size: ProductSize, delta: number) => void;
  onRemoveItem: (productId: string, size: ProductSize) => void;
  onPlaceOrder: (customer: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    address: string;
    city: string;
    postalCode: string;
    paymentMethod: PaymentMethod;
  }) => Order | null;
  onViewOrders: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  products,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  onViewOrders,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PIX');

  if (!isOpen) return null;

  const cartLines = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return { item, product };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = cartLines.reduce(
    (sum, line) => sum + line.product.price * line.item.quantity,
    0
  );
  const shippingCost =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const total = subtotal + shippingCost;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const totalWaterSaved = cartLines.reduce(
    (sum, line) => sum + line.product.waterSavedLiters * line.item.quantity,
    0
  );

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    onClose();
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !customerName.trim() ||
      !customerEmail.trim() ||
      !customerPhone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !postalCode.trim()
    ) {
      setFormError('Preencha todos os dados de entrega para confirmar o pedido.');
      return;
    }

    setFormError(null);
    const created = onPlaceOrder({
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerPhone: customerPhone.trim(),
      address: address.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      paymentMethod,
    });
    if (created) {
      setConfirmedOrder(created);
      setStep('confirmed');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Sacola de compras"
    >
      <div
        className="w-full max-w-md bg-[#FAF9F6] h-full flex flex-col border-l border-[#E5E4DF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E5E4DF] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Voltar para sacola"
                className="p-1.5 -ml-1.5 rounded-md hover:bg-[#F2F1EE] text-[#18181B] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-2xl font-semibold text-[#18181B]">
              {step === 'cart'
                ? 'Sua Sacola'
                : step === 'checkout'
                ? 'Finalizar Pedido'
                : 'Pedido Confirmado'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar sacola"
            className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-[#F2F1EE] text-[#52525B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' && confirmedOrder ? (
            <div className="py-6 space-y-6">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#1B4332] shrink-0 mt-0.5" />
                <div>
                  <p className="text-base font-semibold text-[#18181B]">
                    Pedido #{confirmedOrder.id} Confirmado
                  </p>
                  <p className="text-sm text-[#52525B] mt-1">
                    Preparando envio para {confirmedOrder.customerName} em{' '}
                    {confirmedOrder.city}.
                  </p>
                </div>
              </div>

              <div className="bg-[#F2F1EE] border border-[#E5E4DF] rounded-md p-4 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#52525B]">Pagamento</span>
                  <span className="font-medium text-[#18181B]">
                    {confirmedOrder.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#52525B]">Status atual</span>
                  <span className="font-medium text-[#1B4332]">
                    {confirmedOrder.status}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E5E4DF]">
                  <span className="font-medium text-[#18181B]">Total pago</span>
                  <span className="font-semibold text-[#18181B] tabular-nums">
                    {formatBRL(confirmedOrder.total)}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-[#71717A]">Resumo das peças</p>
                {confirmedOrder.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}`}
                    className="flex justify-between text-sm py-2 border-b border-[#E5E4DF]"
                  >
                    <span className="text-[#18181B]">
                      {item.quantity}x {item.productName} ({item.size})
                    </span>
                    <span className="tabular-nums text-[#52525B]">
                      {formatBRL(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    onViewOrders();
                  }}
                  className="w-full py-2.5 px-4 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  Acompanhar Pedido
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2.5 px-4 border border-[#E5E4DF] hover:bg-[#F2F1EE] text-[#18181B] text-sm font-medium rounded-md transition-colors cursor-pointer"
                >
                  Continuar Navegando
                </button>
              </div>
            </div>
          ) : cartLines.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="w-10 h-10 text-[#A1A1AA] mx-auto stroke-[1.5]" />
              <p className="mt-4 text-base font-medium text-[#18181B]">
                Sua sacola está vazia
              </p>
              <p className="mt-1 text-sm text-[#52525B]">
                Explore nossas peças em linho, cânhamo e algodão agroecológico.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-6 px-5 py-2.5 bg-[#1B4332] text-white text-sm font-medium rounded-md hover:bg-[#143326] transition-colors cursor-pointer"
              >
                Explorar Coleção
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-5">
              {/* Free shipping indicator */}
              <div className="bg-[#F2F1EE] border border-[#E5E4DF] rounded-md p-3.5 text-xs text-[#52525B]">
                {remainingForFreeShipping > 0 ? (
                  <p>
                    Faltam{' '}
                    <span className="font-semibold text-[#18181B] tabular-nums">
                      {formatBRL(remainingForFreeShipping)}
                    </span>{' '}
                    para garantir frete neutro em carbono grátis.
                  </p>
                ) : (
                  <p className="font-medium text-[#1B4332]">
                    Frete neutro em carbono grátis aplicado a este pedido.
                  </p>
                )}
              </div>

              <div className="divide-y divide-[#E5E4DF]">
                {cartLines.map(({ item, product }) => {
                  const maxStock = product.stockBySize[item.size] || 0;
                  return (
                    <div
                      key={`${product.id}-${item.size}`}
                      className="py-4 flex gap-4"
                    >
                      <div className="w-20 h-20 rounded-md overflow-hidden bg-[#EFECE6] border border-[#E5E4DF] shrink-0">
                        <ProductVisual
                          imageUrl={product.imageUrl}
                          alt={product.name}
                          title={product.name}
                          className="w-full h-full"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-[#18181B] truncate">
                            {product.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(product.id, item.size)}
                            aria-label={`Remover ${product.name}`}
                            className="text-[#71717A] hover:text-[#B91C1C] p-1 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <p className="text-xs text-[#71717A] mt-0.5">
                          Tamanho {item.size} · {product.material}
                        </p>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#E5E4DF] rounded bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(product.id, item.size, -1)
                              }
                              aria-label="Diminuir quantidade"
                              className="w-7 h-7 flex items-center justify-center text-sm hover:bg-[#F2F1EE] cursor-pointer"
                            >
                              −
                            </button>
                            <span className="w-7 text-center text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={item.quantity >= maxStock}
                              onClick={() =>
                                onUpdateQuantity(product.id, item.size, 1)
                              }
                              aria-label="Aumentar quantidade"
                              className="w-7 h-7 flex items-center justify-center text-sm hover:bg-[#F2F1EE] disabled:opacity-40 cursor-pointer"
                            >
                              +
                            </button>
                          </div>

                          <span className="text-sm font-medium text-[#18181B] tabular-nums">
                            {formatBRL(product.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-[#B91C1C]">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  Nome completo
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex.: Mariana Albuquerque"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    E-mail
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="voce@exemplo.com"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    Telefone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="(11) 99999-0000"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1">
                  Endereço de entrega
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Rua, número e complemento"
                  className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    Cidade / UF
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="São Paulo, SP"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#18181B] mb-1">
                    CEP
                  </label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="01310-100"
                    className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#18181B] mb-1.5">
                  Forma de pagamento
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['PIX', 'Cartão de Crédito', 'Boleto'] as PaymentMethod[]).map(
                    (method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2 px-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          paymentMethod === method
                            ? 'border-[#1B4332] bg-[#1B4332] text-white'
                            : 'border-[#E5E4DF] bg-white text-[#18181B] hover:border-[#18181B]'
                        }`}
                      >
                        {method}
                      </button>
                    )
                  )}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {cartLines.length > 0 && step !== 'confirmed' && (
          <div className="px-6 py-5 border-t border-[#E5E4DF] bg-white space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#52525B]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatBRL(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#52525B]">
                <span>Frete compensado</span>
                <span className="tabular-nums">
                  {shippingCost === 0 ? 'Grátis' : formatBRL(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[#1B4332]">
                <span>Água economizada nesta compra</span>
                <span className="tabular-nums font-medium">
                  {totalWaterSaved.toLocaleString('pt-BR')} L
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E5E4DF] text-base font-semibold text-[#18181B]">
                <span>Total</span>
                <span className="tabular-nums">{formatBRL(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 px-4 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                Continuar para Entrega
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full py-3 px-4 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium rounded-md transition-colors cursor-pointer"
              >
                Confirmar Pedido · {formatBRL(total)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
