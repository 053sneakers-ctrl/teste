import { useState } from 'react';
import { Droplets, Leaf, MapPin, ShieldCheck, X } from 'lucide-react';
import { PRODUCT_SIZES, Product, ProductSize } from '../types';
import { formatBRL } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, size: ProductSize, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const defaultSize =
    PRODUCT_SIZES.find((s) => (product.stockBySize[s] || 0) > 0) || 'M';
  const [selectedSize, setSelectedSize] = useState<ProductSize>(defaultSize);
  const [quantity, setQuantity] = useState(1);

  const stockForSize = product.stockBySize[selectedSize] || 0;

  const handleConfirmAdd = () => {
    if (stockForSize <= 0) return;
    onAddToCart(product, selectedSize, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div
        className="relative w-full max-w-4xl bg-[#FAF9F6] border border-[#E5E4DF] rounded-lg overflow-hidden shadow-xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes da peça"
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-md bg-white/90 border border-[#E5E4DF] text-[#18181B] hover:bg-[#F2F1EE] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 items-stretch">
          <div className="bg-[#EFECE6] aspect-[4/3] md:aspect-auto md:min-h-[460px]">
            <ProductVisual
              imageUrl={product.imageUrl}
              alt={product.name}
              title={product.name}
              material={product.material}
              className="w-full h-full"
            />
          </div>

          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A]">
                <span className="font-mono">{product.sku}</span>
                <span aria-hidden="true">·</span>
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>{product.material}</span>
              </div>

              <h2
                id="pdp-title"
                className="font-display text-3xl font-semibold text-[#18181B] mt-2 leading-tight"
              >
                {product.name}
              </h2>

              <p className="text-xl font-semibold text-[#18181B] mt-3 tabular-nums">
                {formatBRL(product.price)}
              </p>

              <p className="text-sm text-[#52525B] mt-4 leading-relaxed">
                {product.description}
              </p>

              {/* Traceability Metrics */}
              <div className="mt-6 pt-5 border-t border-[#E5E4DF] grid grid-cols-2 gap-4 text-xs">
                <div className="flex items-start gap-2 text-[#52525B]">
                  <Droplets className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#18181B] tabular-nums">
                      {product.waterSavedLiters.toLocaleString('pt-BR')} L economizados
                    </p>
                    <p className="text-[#71717A]">vs. produção convencional</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-[#52525B]">
                  <Leaf className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#18181B] tabular-nums">
                      {product.co2Kg.toFixed(1)} kg CO₂e
                    </p>
                    <p className="text-[#71717A]">pegada auditada</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-[#52525B]">
                  <MapPin className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#18181B]">{product.origin}</p>
                    <p className="text-[#71717A]">origem da fiação</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 text-[#52525B]">
                  <ShieldCheck className="w-4 h-4 text-[#1B4332] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-[#18181B]">{product.certification}</p>
                    <p className="text-[#71717A]">certificação têxtil</p>
                  </div>
                </div>
              </div>

              {/* Size Selector */}
              <div className="mt-6 pt-5 border-t border-[#E5E4DF]">
                <div className="flex items-center justify-between text-xs mb-2.5">
                  <span className="font-medium text-[#18181B]">Tamanho</span>
                  <span className="text-[#71717A] tabular-nums">
                    {stockForSize > 0
                      ? `${stockForSize} unidade${stockForSize > 1 ? 's' : ''} disponível${
                          stockForSize > 1 ? 'is' : ''
                        }`
                      : 'Indisponível neste tamanho'}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {PRODUCT_SIZES.map((size) => {
                    const count = product.stockBySize[size] || 0;
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={count === 0}
                        onClick={() => {
                          setSelectedSize(size);
                          setQuantity(1);
                        }}
                        className={`py-2.5 text-sm font-medium rounded-md border transition-colors cursor-pointer ${
                          count === 0
                            ? 'border-[#E5E4DF] text-[#A1A1AA] bg-[#F2F1EE]/50 cursor-not-allowed line-through'
                            : isSelected
                            ? 'border-[#1B4332] bg-[#1B4332] text-white'
                            : 'border-[#E5E4DF] bg-white text-[#18181B] hover:border-[#18181B]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="mt-4 text-xs text-[#71717A]">
                Cuidados: {product.careInstructions}
              </p>
            </div>

            {/* Purchase CTA */}
            <div className="pt-4 border-t border-[#E5E4DF] flex items-center gap-3">
              <div className="flex items-center border border-[#E5E4DF] rounded-md bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Diminuir quantidade"
                  className="w-10 h-11 flex items-center justify-center text-[#18181B] hover:bg-[#F2F1EE] disabled:opacity-40 cursor-pointer"
                >
                  −
                </button>
                <span className="w-9 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, stockForSize), q + 1))
                  }
                  disabled={quantity >= stockForSize}
                  aria-label="Aumentar quantidade"
                  className="w-10 h-11 flex items-center justify-center text-[#18181B] hover:bg-[#F2F1EE] disabled:opacity-40 cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={stockForSize <= 0}
                onClick={handleConfirmAdd}
                className="flex-1 h-11 px-6 bg-[#1B4332] hover:bg-[#143326] disabled:bg-[#A1A1AA] text-white text-sm font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                {stockForSize > 0
                  ? `Adicionar à Sacola · ${formatBRL(product.price * quantity)}`
                  : 'Tamanho Esgotado'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
