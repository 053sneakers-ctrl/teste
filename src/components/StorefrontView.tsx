import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { HERO_IMAGE } from '../data/seed';
import {
  AppView,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
  ProductSize,
} from '../types';
import { formatBRL, getTotalStock } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface StorefrontViewProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: ProductSize) => void;
  onNavigate: (view: AppView) => void;
}

export function StorefrontView({
  products,
  onSelectProduct,
  onQuickAdd,
  onNavigate,
}: StorefrontViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | ProductCategory>('Todas');
  const [searchQuery, setSearchQuery] = useState('');
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);

  const activeProducts = useMemo(
    () => products.filter((p) => p.active),
    [products]
  );

  const filteredProducts = useMemo(() => {
    return activeProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === 'Todas' || product.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.material.toLowerCase().includes(q) ||
        product.origin.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [activeProducts, selectedCategory, searchQuery]);

  const handleQuickAddClick = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    const firstAvailableSize = (['M', 'P', 'G', 'GG'] as ProductSize[]).find(
      (s) => (product.stockBySize[s] || 0) > 0
    );
    if (!firstAvailableSize) return;
    onQuickAdd(product, firstAvailableSize);
    setAddedFeedbackId(product.id);
    window.setTimeout(() => {
      setAddedFeedbackId((curr) => (curr === product.id ? null : curr));
    }, 1400);
  };

  return (
    <main>
      {/* Section 1: Hero Split */}
      <section className="border-b border-[#E5E4DF]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-2">
              <div className="space-y-6">
                <p className="text-xs font-medium tracking-wider text-[#52525B]">
                  Coleção Essencial 2026
                </p>
                <h1
                  className="font-display font-semibold text-[#18181B] leading-[1.06] tracking-tight"
                  style={{
                    fontSize: 'clamp(2.35rem, 4vw, 3.75rem)',
                    textWrap: 'balance',
                  }}
                >
                  Vestuário atemporal tecido em fibras vivas.
                </h1>
                <p className="text-base leading-relaxed text-[#52525B] max-w-md">
                  Peças produzidas em pequenos lotes com linho europeu pluvial, cânhamo
                  regenerativo e algodão agroecológico do semiárido brasileiro.
                </p>
                <div className="pt-2">
                  <a
                    href="#colecao"
                    className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap"
                  >
                    Explorar Coleção
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="pt-10 mt-10 border-t border-[#E5E4DF] flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#71717A]">
                <span>Fibras 100% Rastreáveis</span>
                <span aria-hidden="true">·</span>
                <span>Tingimento Botânico</span>
                <span aria-hidden="true">·</span>
                <span>Frete Grátis acima de R$ 450</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative w-full aspect-[16/10] lg:aspect-auto lg:h-full min-h-[340px] bg-[#EFECE6] rounded-md overflow-hidden border border-[#E5E4DF]">
                <img
                  src={HERO_IMAGE}
                  alt="Arara de madeira com peças sustentáveis em linho verde musgo, aveia e carvão em estúdio iluminado"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Collection Grid */}
      <section id="colecao" className="max-w-[1280px] mx-auto px-4 sm:px-8 py-16 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5E4DF]">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B] tracking-tight">
              Peças da Coleção
            </h2>
            <p className="text-sm text-[#52525B] mt-2">
              Selecione uma peça para consultar origem da fibra, impacto hídrico e medidas.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar peça ou fibra..."
                aria-label="Buscar peça ou fibra"
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm bg-white border border-[#E5E4DF] rounded-md text-[#18181B] placeholder:text-[#71717A] focus:outline-none focus:border-[#1B4332]"
              />
            </div>

            <div
              role="tablist"
              aria-label="Filtrar por categoria"
              className="flex items-center gap-1 p-1 bg-[#F2F1EE] rounded-md overflow-x-auto"
            >
              {(['Todas', ...PRODUCT_CATEGORIES] as const).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#18181B] shadow-xs'
                        : 'text-[#52525B] hover:text-[#18181B]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center border-b border-[#E5E4DF]">
            <p className="text-base font-medium text-[#18181B]">
              Nenhuma peça encontrada com os filtros selecionados.
            </p>
            <p className="text-sm text-[#52525B] mt-1">
              Tente limpar a busca ou selecionar outra categoria de vestuário.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Todas');
                setSearchQuery('');
              }}
              className="mt-5 px-4 py-2 text-sm font-medium text-[#1B4332] border border-[#1B4332] rounded-md hover:bg-[#1B4332] hover:text-white transition-colors cursor-pointer"
            >
              Ver todas as peças
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 pt-10">
            {filteredProducts.map((product) => {
              const totalStock = getTotalStock(product);
              const isOut = totalStock === 0;
              const isLow = totalStock > 0 && totalStock <= 10;
              const justAdded = addedFeedbackId === product.id;

              return (
                <article
                  key={product.id}
                  onClick={() => onSelectProduct(product)}
                  className="group cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[4/3] w-full bg-[#EFECE6] rounded-md overflow-hidden border border-[#E5E4DF] transition-transform duration-200 group-hover:-translate-y-0.5">
                    <ProductVisual
                      imageUrl={product.imageUrl}
                      alt={product.name}
                      title={product.name}
                      material={product.material}
                      className="w-full h-full"
                    />
                  </div>

                  <div className="pt-4 flex flex-col flex-1 justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#71717A]">
                        <span className="truncate">
                          {product.material} · {product.origin}
                        </span>
                        <span
                          className={`shrink-0 font-medium ${
                            isOut
                              ? 'text-[#B91C1C]'
                              : isLow
                              ? 'text-[#B45309]'
                              : 'text-[#1B4332]'
                          }`}
                        >
                          {isOut
                            ? 'Esgotado'
                            : isLow
                            ? 'Últimas unidades'
                            : 'Em estoque'}
                        </span>
                      </div>

                      <h3 className="mt-1.5 text-base font-semibold text-[#18181B] group-hover:text-[#1B4332] transition-colors">
                        {product.name}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-[#E5E4DF]">
                      <span className="text-[15px] font-medium text-[#18181B] tabular-nums">
                        {formatBRL(product.price)}
                      </span>

                      <button
                        type="button"
                        disabled={isOut}
                        onClick={(e) => handleQuickAddClick(e, product)}
                        className={`px-3 py-1.5 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap shrink-0 ${
                          isOut
                            ? 'text-[#A1A1AA] cursor-not-allowed'
                            : justAdded
                            ? 'bg-[#1B4332] text-white cursor-pointer'
                            : 'text-[#18181B] hover:bg-[#F2F1EE] cursor-pointer'
                        }`}
                      >
                        {isOut
                          ? 'Indisponível'
                          : justAdded
                          ? 'Adicionado'
                          : 'Adicionar à sacola'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 3: Traceability & Materials (Claim-to-Proof Adjacency) */}
      <section
        id="materiais"
        className="border-t border-[#E5E4DF] bg-[#F2F1EE]/60"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-16 lg:py-20">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#18181B] tracking-tight">
              Rastreabilidade do solo ao corte.
            </h2>
            <p className="text-sm sm:text-base text-[#52525B] mt-3 leading-relaxed">
              Cada lote recebe registro de origem da fibra, consumo hídrico comparado à
              cadeia têxtil convencional e certificação auditada de trabalho justo.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            <div className="bg-[#FAF9F6] border border-[#E5E4DF] rounded-md p-6">
              <p className="font-mono text-2xl font-medium text-[#1B4332] tabular-nums">
                1.850 L
              </p>
              <h3 className="text-base font-semibold text-[#18181B] mt-3">
                Linho de Cultivo Pluvial
              </h3>
              <p className="text-sm text-[#52525B] mt-2 leading-relaxed">
                Cultivado em Guimarães utilizando exclusivamente água da chuva, reduzindo em
                média 1.850 litros de água por peça em relação ao algodão irrigado.
              </p>
            </div>

            <div className="bg-[#FAF9F6] border border-[#E5E4DF] rounded-md p-6">
              <p className="font-mono text-2xl font-medium text-[#1B4332] tabular-nums">
                99%
              </p>
              <h3 className="text-base font-semibold text-[#18181B] mt-3">
                Ciclo Fechado em Lyocell
              </h3>
              <p className="text-sm text-[#52525B] mt-2 leading-relaxed">
                Polpa de eucalipto certificada FSC® processada em circuito fechado que
                recupera e reutiliza 99% da água e dos solventes orgânicos.
              </p>
            </div>

            <div className="bg-[#FAF9F6] border border-[#E5E4DF] rounded-md p-6">
              <p className="font-mono text-2xl font-medium text-[#1B4332] tabular-nums">
                0 g
              </p>
              <h3 className="text-base font-semibold text-[#18181B] mt-3">
                Algodão Agroecológico BR
              </h3>
              <p className="text-sm text-[#52525B] mt-2 leading-relaxed">
                Zero pesticidas sintéticos ou desfolhantes químicos em parcerias diretas com
                agricultores familiares do Cariri paraibano.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5E4DF] bg-[#FAF9F6]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-xl font-semibold text-[#18181B]">
              Teia &amp; Linho
            </p>
            <p className="text-xs text-[#71717A] mt-1">
              © 2026 Teia &amp; Linho Vestuário Sustentável. São Paulo · Brasil.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-[#52525B]">
            <a href="#colecao" className="hover:text-[#18181B] transition-colors">
              Coleção
            </a>
            <a href="#materiais" className="hover:text-[#18181B] transition-colors">
              Materiais
            </a>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="hover:text-[#18181B] transition-colors cursor-pointer"
            >
              Meus Pedidos
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="text-[#1B4332] font-medium hover:underline cursor-pointer"
            >
              Acessar Painel Admin
            </button>
          </div>
        </div>
      </footer>
    </main>
  );
}
