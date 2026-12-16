import { useState } from 'react';
import { X } from 'lucide-react';
import { STUDIO_IMAGE_PRESETS } from '../data/seed';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_SIZES,
  Product,
  ProductCategory,
  ProductSize,
} from '../types';
import { ProductVisual } from './ProductVisual';

interface ProductFormModalProps {
  initialProduct?: Product | null;
  onClose: () => void;
  onSave: (data: Omit<Product, 'id' | 'createdAt'>, existingId?: string) => void;
}

export function ProductFormModal({
  initialProduct,
  onClose,
  onSave,
}: ProductFormModalProps) {
  const [sku, setSku] = useState(
    initialProduct?.sku || `TL-NOV-${Math.floor(10 + Math.random() * 89)}`
  );
  const [name, setName] = useState(initialProduct?.name || '');
  const [category, setCategory] = useState<ProductCategory>(
    initialProduct?.category || 'Camisas'
  );
  const [material, setMaterial] = useState(
    initialProduct?.material || 'Linho Orgânico'
  );
  const [origin, setOrigin] = useState(initialProduct?.origin || 'Brasil');
  const [certification, setCertification] = useState(
    initialProduct?.certification || 'GOTS Orgânico Certificado'
  );
  const [price, setPrice] = useState(String(initialProduct?.price ?? 349));
  const [waterSavedLiters, setWaterSavedLiters] = useState(
    String(initialProduct?.waterSavedLiters ?? 1600)
  );
  const [co2Kg, setCo2Kg] = useState(String(initialProduct?.co2Kg ?? 2.5));
  const [imageUrl, setImageUrl] = useState(
    initialProduct?.imageUrl || STUDIO_IMAGE_PRESETS[0].url
  );
  const [description, setDescription] = useState(
    initialProduct?.description || ''
  );
  const [careInstructions, setCareInstructions] = useState(
    initialProduct?.careInstructions ||
      'Lavar à mão ou ciclo delicado a 30°C. Secar à sombra.'
  );
  const [active, setActive] = useState(initialProduct?.active ?? true);
  const [stockBySize, setStockBySize] = useState<Record<ProductSize, number>>(
    initialProduct?.stockBySize || { P: 5, M: 8, G: 6, GG: 3 }
  );
  const [error, setError] = useState<string | null>(null);

  const handleSizeStockChange = (size: ProductSize, value: string) => {
    const parsed = Math.max(0, parseInt(value || '0', 10) || 0);
    setStockBySize((prev) => ({ ...prev, [size]: parsed }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    const numericWater = Number(waterSavedLiters);
    const numericCo2 = Number(co2Kg);

    if (!name.trim() || !sku.trim() || !material.trim()) {
      setError('Preencha nome, SKU e material principal da peça.');
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      setError('Informe um preço válido maior que zero.');
      return;
    }

    onSave(
      {
        sku: sku.trim().toUpperCase(),
        name: name.trim(),
        category,
        material: material.trim(),
        origin: origin.trim() || 'Brasil',
        certification: certification.trim() || 'Certificação Sustentável',
        price: numericPrice,
        stockBySize,
        imageUrl: imageUrl.trim(),
        waterSavedLiters: Number.isNaN(numericWater) ? 0 : Math.max(0, numericWater),
        co2Kg: Number.isNaN(numericCo2) ? 0 : Math.max(0, numericCo2),
        description:
          description.trim() ||
          'Peça produzida em pequeno lote com fibras naturais rastreáveis.',
        careInstructions: careInstructions.trim(),
        active,
      },
      initialProduct?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
    >
      <div
        className="w-full max-w-2xl bg-[#FAF9F6] border border-[#E5E4DF] rounded-lg shadow-xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E5E4DF] bg-white flex items-center justify-between">
          <h2
            id="product-form-title"
            className="font-display text-2xl font-semibold text-[#18181B]"
          >
            {initialProduct ? 'Editar Peça' : 'Nova Peça no Catálogo'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar formulário"
            className="w-9 h-9 flex items-center justify-center rounded-md hover:bg-[#F2F1EE] text-[#52525B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          id="admin-product-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-5"
        >
          {error && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-[#B91C1C]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#18181B] mb-1">
                Nome da peça
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Camisa Reta em Linho Cru"
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#18181B] mb-1">
                Código SKU
              </label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#18181B] mb-1">
                Categoria
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#18181B] mb-1">
                Material principal
              </label>
              <input
                type="text"
                required
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="Linho Orgânico"
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#18181B] mb-1">
                Preço (R$)
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#18181B] mb-1">
                Origem da fibra / fiação
              </label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="Ex.: Cariri, Paraíba"
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#18181B] mb-1">
                Certificação
              </label>
              <input
                type="text"
                value={certification}
                onChange={(e) => setCertification(e.target.value)}
                placeholder="Ex.: GOTS & OEKO-TEX®"
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
              />
            </div>
          </div>

          {/* Stock by Size */}
          <div>
            <label className="block text-xs font-medium text-[#18181B] mb-2">
              Estoque por tamanho
            </label>
            <div className="grid grid-cols-4 gap-3">
              {PRODUCT_SIZES.map((size) => (
                <div
                  key={size}
                  className="bg-white border border-[#E5E4DF] rounded-md p-2.5"
                >
                  <span className="block text-xs font-medium text-[#71717A] mb-1">
                    Tam. {size}
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={stockBySize[size]}
                    onChange={(e) => handleSizeStockChange(size, e.target.value)}
                    aria-label={`Estoque tamanho ${size}`}
                    className="w-full text-sm font-medium tabular-nums text-[#18181B] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Sustainability metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#18181B] mb-1">
                Água economizada (Litros)
              </label>
              <input
                type="number"
                min="0"
                value={waterSavedLiters}
                onChange={(e) => setWaterSavedLiters(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#18181B] mb-1">
                Pegada de carbono (kg CO₂e)
              </label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={co2Kg}
                onChange={(e) => setCo2Kg(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
              />
            </div>
          </div>

          {/* Image Preset & Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div className="sm:col-span-2 space-y-2">
              <label className="block text-xs font-medium text-[#18181B]">
                Fotografia de estúdio
              </label>
              <select
                value={
                  STUDIO_IMAGE_PRESETS.some((p) => p.url === imageUrl)
                    ? imageUrl
                    : 'custom'
                }
                onChange={(e) => {
                  if (e.target.value !== 'custom') setImageUrl(e.target.value);
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
              >
                {STUDIO_IMAGE_PRESETS.map((preset) => (
                  <option key={preset.url} value={preset.url}>
                    {preset.label}
                  </option>
                ))}
                <option value="custom">URL personalizada</option>
              </select>

              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Caminho da imagem ou svg:organic-tee"
                aria-label="URL da imagem"
                className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
              />
            </div>

            <div className="aspect-[4/3] rounded-md overflow-hidden border border-[#E5E4DF] bg-[#EFECE6]">
              <ProductVisual
                imageUrl={imageUrl}
                alt={name || 'Prévia'}
                title={name || 'Nova Peça'}
                material={material}
                className="w-full h-full"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#18181B] mb-1">
              Descrição editorial
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalhes do caimento, processo produtivo e fibras..."
              className="w-full px-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#E5E4DF]">
            <div>
              <p className="text-sm font-medium text-[#18181B]">
                Visível na vitrine da loja
              </p>
              <p className="text-xs text-[#71717A]">
                Peças arquivadas permanecem apenas no painel administrativo.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={active}
              onClick={() => setActive((v) => !v)}
              className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                active ? 'bg-[#1B4332]' : 'bg-[#D4D4D8]'
              }`}
            >
              <span
                className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                  active ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </form>

        <div className="px-6 py-4 border-t border-[#E5E4DF] bg-white flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#52525B] hover:text-[#18181B] border border-[#E5E4DF] rounded-md cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="admin-product-form"
            className="px-5 py-2 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors cursor-pointer"
          >
            {initialProduct ? 'Salvar Alterações' : 'Cadastrar Peça'}
          </button>
        </div>
      </div>
    </div>
  );
}
