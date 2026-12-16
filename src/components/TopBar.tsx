import { AppView } from '../types';

interface TopBarProps {
  currentView: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export function TopBar({
  currentView,
  onNavigate,
  cartCount,
  onOpenCart,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E5E4DF]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('storefront')}
          className="font-display text-2xl font-semibold tracking-tight text-[#18181B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] rounded-sm"
        >
          Teia &amp; Linho
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#52525B]"
        >
          <button
            type="button"
            onClick={() => onNavigate('storefront', 'colecao')}
            className={`whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer hover:text-[#18181B] underline-offset-4 hover:underline ${
              currentView === 'storefront' ? 'text-[#18181B]' : ''
            }`}
          >
            Coleção
          </button>
          <button
            type="button"
            onClick={() => onNavigate('storefront', 'materiais')}
            className="whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer hover:text-[#18181B] underline-offset-4 hover:underline"
          >
            Materiais
          </button>
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className={`whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer hover:text-[#18181B] underline-offset-4 hover:underline ${
              currentView === 'orders' ? 'text-[#18181B] underline' : ''
            }`}
          >
            Meus Pedidos
          </button>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer hover:text-[#1B4332] underline-offset-4 hover:underline"
          >
            Painel Admin
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] focus-visible:ring-offset-2"
          >
            Sacola ({cartCount})
          </button>
        </div>
      </div>

      {/* Mobile secondary nav row kept compact */}
      <nav
        aria-label="Navegação móvel"
        className="md:hidden border-t border-[#E5E4DF] px-4 py-2 flex items-center justify-between gap-4 text-xs font-medium text-[#52525B] overflow-x-auto"
      >
        <button
          type="button"
          onClick={() => onNavigate('storefront', 'colecao')}
          className="whitespace-nowrap shrink-0 py-1 hover:text-[#18181B]"
        >
          Coleção
        </button>
        <button
          type="button"
          onClick={() => onNavigate('storefront', 'materiais')}
          className="whitespace-nowrap shrink-0 py-1 hover:text-[#18181B]"
        >
          Materiais
        </button>
        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="whitespace-nowrap shrink-0 py-1 hover:text-[#18181B]"
        >
          Meus Pedidos
        </button>
        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className="whitespace-nowrap shrink-0 py-1 text-[#1B4332] font-semibold"
        >
          Painel Admin
        </button>
      </nav>
    </header>
  );
}
