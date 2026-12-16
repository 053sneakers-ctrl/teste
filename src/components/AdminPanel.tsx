import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Edit3,
  Leaf,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import {
  AdminTab,
  ORDER_STATUSES,
  Order,
  OrderStatus,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
} from '../types';
import { formatBRL, formatDateBR, getTotalStock } from '../utils/format';
import { ProductFormModal } from './ProductFormModal';
import { ProductVisual } from './ProductVisual';

interface AdminPanelProps {
  products: Product[];
  orders: Order[];
  onCreateProduct: (input: Omit<Product, 'id' | 'createdAt'>) => void;
  onUpdateProduct: (id: string, patch: Partial<Product>) => void;
  onDeleteProduct: (id: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onResetDemoData: () => void;
  onBackToStore: () => void;
}

const TAB_LABELS: { id: AdminTab; label: string; icon: typeof BarChart3 }[] = [
  { id: 'overview', label: 'Visão Geral', icon: BarChart3 },
  { id: 'products', label: 'Produtos e Estoque', icon: Package },
  { id: 'orders', label: 'Pedidos', icon: ShoppingCart },
  { id: 'sustainability', label: 'Impacto e Fibras', icon: Leaf },
];

const STATUS_TEXT_CLASS: Record<OrderStatus, string> = {
  Pendente: 'text-[#B45309]',
  'Em Separação': 'text-[#0369A1]',
  Enviado: 'text-[#1B4332]',
  Entregue: 'text-[#15803D]',
  Cancelado: 'text-[#B91C1C]',
};

export function AdminPanel({
  products,
  orders,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onResetDemoData,
  onBackToStore,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [productSearch, setProductSearch] = useState('');
  const [productCategory, setProductCategory] = useState<'Todas' | ProductCategory>('Todas');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'Todos' | OrderStatus>('Todos');

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Metrics
  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelado');
    const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const activeOrdersCount = orders.filter(
      (o) => o.status === 'Pendente' || o.status === 'Em Separação' || o.status === 'Enviado'
    ).length;
    const totalUnitsInStock = products.reduce(
      (sum, p) => sum + getTotalStock(p),
      0
    );
    const lowStockProducts = products.filter((p) => getTotalStock(p) <= 10);
    const waterSavedTotal = validOrders.reduce(
      (sum, order) =>
        sum +
        order.items.reduce(
          (iSum, item) => iSum + item.waterSavedLiters * item.quantity,
          0
        ),
      0
    );
    return {
      totalRevenue,
      activeOrdersCount,
      totalUnitsInStock,
      lowStockProducts,
      waterSavedTotal,
    };
  }, [orders, products]);

  // Fiber sustainability ledger
  const fiberStats = useMemo(() => {
    const map = new Map<
      string,
      {
        material: string;
        skuCount: number;
        stockUnits: number;
        soldUnits: number;
        waterSaved: number;
      }
    >();

    for (const prod of products) {
      const entry = map.get(prod.material) || {
        material: prod.material,
        skuCount: 0,
        stockUnits: 0,
        soldUnits: 0,
        waterSaved: 0,
      };
      entry.skuCount += 1;
      entry.stockUnits += getTotalStock(prod);
      map.set(prod.material, entry);
    }

    for (const order of orders) {
      if (order.status === 'Cancelado') continue;
      for (const item of order.items) {
        const prod = products.find((p) => p.id === item.productId);
        const materialKey = prod?.material || 'Outras Fibras';
        const entry = map.get(materialKey) || {
          material: materialKey,
          skuCount: 0,
          stockUnits: 0,
          soldUnits: 0,
          waterSaved: 0,
        };
        entry.soldUnits += item.quantity;
        entry.waterSaved += item.waterSavedLiters * item.quantity;
        map.set(materialKey, entry);
      }
    }

    return Array.from(map.values()).sort((a, b) => b.stockUnits - a.stockUnits);
  }, [orders, products]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = productCategory === 'Todas' || p.category === productCategory;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, productSearch, productCategory]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus =
        orderStatusFilter === 'Todos' || o.status === orderStatusFilter;
      const matchQ =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const activeTabLabel =
    TAB_LABELS.find((t) => t.id === activeTab)?.label || 'Visão Geral';

  const handleOpenNewProduct = () => {
    setEditingProduct(null);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (
    data: Omit<Product, 'id' | 'createdAt'>,
    existingId?: string
  ) => {
    if (existingId) {
      onUpdateProduct(existingId, data);
    } else {
      onCreateProduct(data);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col lg:flex-row">
      {/* Sidebar Navigation (256px desktop) */}
      <aside className="lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#E5E4DF] flex flex-col justify-between">
        <div>
          <div className="h-16 px-6 flex items-center justify-between border-b border-[#E5E4DF]">
            <span className="font-display text-2xl font-semibold text-[#18181B] whitespace-nowrap">
              Teia &amp; Linho
            </span>
          </div>

          <nav
            aria-label="Menu Administrativo"
            className="p-3 flex lg:flex-col gap-1 overflow-x-auto"
          >
            {TAB_LABELS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#1B4332] text-white'
                      : 'text-[#52525B] hover:bg-[#F2F1EE] hover:text-[#18181B]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-[#E5E4DF] space-y-2">
          <button
            type="button"
            onClick={onBackToStore}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm font-medium text-[#18181B] hover:bg-[#F2F1EE] rounded-md transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar à Vitrine
          </button>

          {confirmReset ? (
            <div className="p-2.5 bg-[#F2F1EE] border border-[#E5E4DF] rounded-md space-y-2">
              <p className="text-xs text-[#18181B]">
                Restaurar catálogo e pedidos iniciais?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetDemoData();
                    setConfirmReset(false);
                  }}
                  className="flex-1 py-1 text-xs font-medium bg-[#B91C1C] text-white rounded cursor-pointer"
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 py-1 text-xs font-medium bg-white border border-[#E5E4DF] rounded cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#71717A] hover:text-[#18181B] rounded-md transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restaurar Dados Iniciais
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb left, primary actions right */}
        <header className="h-16 px-4 sm:px-8 bg-white border-b border-[#E5E4DF] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-[#71717A] whitespace-nowrap">Administração</span>
            <span className="text-[#A1A1AA]" aria-hidden="true">
              /
            </span>
            <h1 className="font-semibold text-[#18181B] truncate">
              {activeTabLabel}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackToStore}
              className="lg:hidden px-3 py-1.5 text-xs font-medium text-[#18181B] border border-[#E5E4DF] rounded-md hover:bg-[#F2F1EE] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ver Loja
            </button>
            <button
              type="button"
              onClick={handleOpenNewProduct}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1B4332] hover:bg-[#143326] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nova Peça
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1200px] w-full mx-auto space-y-8">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E5E4DF] rounded-md p-5">
                  <p className="text-xs text-[#71717A]">Receita Bruta (Pedidos Válidos)</p>
                  <p className="text-2xl font-semibold text-[#18181B] mt-2 tabular-nums">
                    {formatBRL(metrics.totalRevenue)}
                  </p>
                </div>
                <div className="bg-white border border-[#E5E4DF] rounded-md p-5">
                  <p className="text-xs text-[#71717A]">Pedidos em Andamento</p>
                  <p className="text-2xl font-semibold text-[#18181B] mt-2 tabular-nums">
                    {metrics.activeOrdersCount}
                  </p>
                </div>
                <div className="bg-white border border-[#E5E4DF] rounded-md p-5">
                  <p className="text-xs text-[#71717A]">Unidades em Estoque</p>
                  <p className="text-2xl font-semibold text-[#18181B] mt-2 tabular-nums">
                    {metrics.totalUnitsInStock}
                  </p>
                </div>
                <div className="bg-white border border-[#E5E4DF] rounded-md p-5">
                  <p className="text-xs text-[#71717A]">Água Economizada em Vendas</p>
                  <p className="text-2xl font-semibold text-[#1B4332] mt-2 tabular-nums">
                    {metrics.waterSavedTotal.toLocaleString('pt-BR')} L
                  </p>
                </div>
              </div>

              {/* Recent Orders & Low Stock Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <section className="xl:col-span-2 bg-white border border-[#E5E4DF] rounded-md overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E5E4DF] flex items-center justify-between">
                    <h2 className="font-sans text-sm font-semibold text-[#18181B]">
                      Pedidos Recentes
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-medium text-[#1B4332] hover:underline cursor-pointer"
                    >
                      Gerenciar todos
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#E5E4DF] text-xs text-[#71717A] bg-[#FAF9F6]">
                          <th className="py-2.5 px-4 font-medium">Pedido</th>
                          <th className="py-2.5 px-4 font-medium">Cliente</th>
                          <th className="py-2.5 px-4 font-medium">Status</th>
                          <th className="py-2.5 px-4 font-medium text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E4DF] text-sm">
                        {orders.slice(0, 6).map((order) => (
                          <tr
                            key={order.id}
                            onClick={() => setSelectedOrder(order)}
                            className="hover:bg-[#FAF9F6] cursor-pointer transition-colors"
                          >
                            <td className="py-2.5 px-4 font-mono text-xs font-medium text-[#18181B]">
                              #{order.id}
                            </td>
                            <td className="py-2.5 px-4 text-[#18181B]">
                              {order.customerName}
                            </td>
                            <td
                              className={`py-2.5 px-4 text-xs font-medium ${
                                STATUS_TEXT_CLASS[order.status]
                              }`}
                            >
                              {order.status}
                            </td>
                            <td className="py-2.5 px-4 text-right tabular-nums font-medium text-[#18181B]">
                              {formatBRL(order.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="bg-white border border-[#E5E4DF] rounded-md overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#E5E4DF] flex items-center justify-between">
                    <h2 className="font-sans text-sm font-semibold text-[#18181B]">
                      Alertas de Estoque Baixo
                    </h2>
                    <span className="text-xs text-[#71717A] tabular-nums">
                      {metrics.lowStockProducts.length} itens
                    </span>
                  </div>
                  {metrics.lowStockProducts.length === 0 ? (
                    <div className="p-6 text-sm text-[#52525B]">
                      Todas as peças estão com estoque acima de 10 unidades.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E5E4DF]">
                      {metrics.lowStockProducts.map((prod) => {
                        const qty = getTotalStock(prod);
                        return (
                          <div
                            key={prod.id}
                            className="px-5 py-3 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-[#18181B] truncate">
                                {prod.name}
                              </p>
                              <p className="text-xs font-mono text-[#71717A]">
                                {prod.sku}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleOpenEditProduct(prod)}
                              className={`text-xs font-medium tabular-nums shrink-0 hover:underline cursor-pointer ${
                                qty === 0 ? 'text-[#B91C1C]' : 'text-[#B45309]'
                              }`}
                            >
                              {qty === 0 ? 'Esgotado' : `${qty} un.`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>
            </>
          )}

          {/* PRODUCTS TAB */}
          {activeTab === 'products' && (
            <section className="bg-white border border-[#E5E4DF] rounded-md overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-[#E5E4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Buscar por nome, SKU ou fibra..."
                    className="w-full sm:w-72 pl-9 pr-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 bg-[#F2F1EE] rounded-md overflow-x-auto">
                  {(['Todas', ...PRODUCT_CATEGORIES] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setProductCategory(cat)}
                      className={`px-3 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 cursor-pointer ${
                        productCategory === cat
                          ? 'bg-white text-[#18181B] shadow-xs'
                          : 'text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-sm font-medium text-[#18181B]">
                    Nenhuma peça encontrada.
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenNewProduct}
                    className="mt-4 px-4 py-2 text-xs font-medium bg-[#1B4332] text-white rounded-md cursor-pointer"
                  >
                    Cadastrar Primeira Peça
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5E4DF] bg-[#FAF9F6] text-xs text-[#71717A]">
                        <th className="py-2.5 px-4 font-medium">Peça</th>
                        <th className="py-2.5 px-4 font-medium">SKU</th>
                        <th className="py-2.5 px-4 font-medium">Categoria</th>
                        <th className="py-2.5 px-4 font-medium">Fibra</th>
                        <th className="py-2.5 px-4 font-medium text-right">Estoque</th>
                        <th className="py-2.5 px-4 font-medium text-right">Preço</th>
                        <th className="py-2.5 px-4 font-medium">Vitrine</th>
                        <th className="py-2.5 px-4 font-medium text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E4DF] text-sm">
                      {filteredProducts.map((product) => {
                        const stock = getTotalStock(product);
                        return (
                          <tr
                            key={product.id}
                            className="hover:bg-[#FAF9F6] transition-colors"
                          >
                            <td className="py-2.5 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded overflow-hidden border border-[#E5E4DF] bg-[#EFECE6] shrink-0">
                                  <ProductVisual
                                    imageUrl={product.imageUrl}
                                    alt={product.name}
                                    title={product.name}
                                    className="w-full h-full"
                                  />
                                </div>
                                <span className="font-medium text-[#18181B]">
                                  {product.name}
                                </span>
                              </div>
                            </td>
                            <td className="py-2.5 px-4 font-mono text-xs text-[#52525B]">
                              {product.sku}
                            </td>
                            <td className="py-2.5 px-4 text-[#52525B]">
                              {product.category}
                            </td>
                            <td className="py-2.5 px-4 text-[#52525B]">
                              {product.material}
                            </td>
                            <td
                              className={`py-2.5 px-4 text-right tabular-nums font-medium ${
                                stock === 0
                                  ? 'text-[#B91C1C]'
                                  : stock <= 10
                                  ? 'text-[#B45309]'
                                  : 'text-[#18181B]'
                              }`}
                            >
                              {stock}
                            </td>
                            <td className="py-2.5 px-4 text-right tabular-nums font-medium text-[#18181B]">
                              {formatBRL(product.price)}
                            </td>
                            <td className="py-2.5 px-4">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateProduct(product.id, {
                                    active: !product.active,
                                  })
                                }
                                className={`text-xs font-medium cursor-pointer hover:underline ${
                                  product.active
                                    ? 'text-[#1B4332]'
                                    : 'text-[#71717A]'
                                }`}
                              >
                                {product.active ? 'Ativa' : 'Arquivada'}
                              </button>
                            </td>
                            <td className="py-2.5 px-4 text-right">
                              {confirmDeleteId === product.id ? (
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onDeleteProduct(product.id);
                                      setConfirmDeleteId(null);
                                    }}
                                    className="text-xs font-medium text-[#B91C1C] hover:underline cursor-pointer"
                                  >
                                    Excluir
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="text-xs text-[#71717A] hover:underline cursor-pointer"
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              ) : (
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenEditProduct(product)}
                                    aria-label={`Editar ${product.name}`}
                                    className="p-1.5 text-[#52525B] hover:text-[#18181B] rounded hover:bg-[#F2F1EE] cursor-pointer"
                                  >
                                    <Edit3 className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(product.id)}
                                    aria-label={`Remover ${product.name}`}
                                    className="p-1.5 text-[#52525B] hover:text-[#B91C1C] rounded hover:bg-[#F2F1EE] cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <section className="bg-white border border-[#E5E4DF] rounded-md overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-[#E5E4DF] flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Buscar pedido #TL, cliente ou cidade..."
                    className="w-full md:w-72 pl-9 pr-3 py-2 text-sm bg-[#FAF9F6] border border-[#E5E4DF] rounded-md focus:outline-none focus:border-[#1B4332]"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 bg-[#F2F1EE] rounded-md overflow-x-auto">
                  {(['Todos', ...ORDER_STATUSES] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setOrderStatusFilter(status)}
                      className={`px-3 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 cursor-pointer ${
                        orderStatusFilter === status
                          ? 'bg-white text-[#18181B] shadow-xs'
                          : 'text-[#52525B] hover:text-[#18181B]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="p-12 text-center text-sm text-[#52525B]">
                  Nenhum pedido corresponde aos filtros selecionados.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5E4DF] bg-[#FAF9F6] text-xs text-[#71717A]">
                        <th className="py-2.5 px-4 font-medium">Pedido</th>
                        <th className="py-2.5 px-4 font-medium">Data</th>
                        <th className="py-2.5 px-4 font-medium">Cliente</th>
                        <th className="py-2.5 px-4 font-medium">Destino</th>
                        <th className="py-2.5 px-4 font-medium text-right">Itens</th>
                        <th className="py-2.5 px-4 font-medium text-right">Total</th>
                        <th className="py-2.5 px-4 font-medium">Status</th>
                        <th className="py-2.5 px-4 font-medium text-right">Detalhes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E4DF] text-sm">
                      {filteredOrders.map((order) => {
                        const itemCount = order.items.reduce(
                          (s, i) => s + i.quantity,
                          0
                        );
                        return (
                          <tr
                            key={order.id}
                            className="hover:bg-[#FAF9F6] transition-colors"
                          >
                            <td className="py-2.5 px-4 font-mono text-xs font-medium text-[#18181B]">
                              #{order.id}
                            </td>
                            <td className="py-2.5 px-4 text-xs text-[#52525B] tabular-nums whitespace-nowrap">
                              {formatDateBR(order.createdAt)}
                            </td>
                            <td className="py-2.5 px-4 text-[#18181B]">
                              {order.customerName}
                            </td>
                            <td className="py-2.5 px-4 text-xs text-[#52525B]">
                              {order.city}
                            </td>
                            <td className="py-2.5 px-4 text-right tabular-nums text-[#52525B]">
                              {itemCount}
                            </td>
                            <td className="py-2.5 px-4 text-right tabular-nums font-medium text-[#18181B]">
                              {formatBRL(order.total)}
                            </td>
                            <td className="py-2.5 px-4">
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  onUpdateOrderStatus(
                                    order.id,
                                    e.target.value as OrderStatus
                                  )
                                }
                                aria-label={`Alterar status do pedido ${order.id}`}
                                className={`text-xs font-medium bg-white border border-[#E5E4DF] rounded px-2 py-1 focus:outline-none focus:border-[#1B4332] cursor-pointer ${
                                  STATUS_TEXT_CLASS[order.status]
                                }`}
                              >
                                {ORDER_STATUSES.map((st) => (
                                  <option key={st} value={st} className="text-[#18181B]">
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-2.5 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(order)}
                                className="text-xs font-medium text-[#1B4332] hover:underline cursor-pointer"
                              >
                                Ver resumo
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* SUSTAINABILITY LEDGER TAB */}
          {activeTab === 'sustainability' && (
            <section className="space-y-6">
              <div className="bg-white border border-[#E5E4DF] rounded-md p-6">
                <h2 className="font-display text-2xl font-semibold text-[#18181B]">
                  Registro de Fibras e Economia Hídrica
                </h2>
                <p className="text-sm text-[#52525B] mt-1">
                  Consolidado em tempo real com base no inventário cadastrado e nos
                  pedidos confirmados.
                </p>
              </div>

              <div className="bg-white border border-[#E5E4DF] rounded-md overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E5E4DF] bg-[#FAF9F6] text-xs text-[#71717A]">
                        <th className="py-3 px-5 font-medium">Fibra / Material</th>
                        <th className="py-3 px-5 font-medium text-right">Modelos (SKUs)</th>
                        <th className="py-3 px-5 font-medium text-right">Peças em Estoque</th>
                        <th className="py-3 px-5 font-medium text-right">Peças Vendidas</th>
                        <th className="py-3 px-5 font-medium text-right">
                          Água Economizada
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E4DF] text-sm">
                      {fiberStats.map((row) => (
                        <tr key={row.material} className="hover:bg-[#FAF9F6]">
                          <td className="py-3 px-5 font-medium text-[#18181B]">
                            {row.material}
                          </td>
                          <td className="py-3 px-5 text-right tabular-nums text-[#52525B]">
                            {row.skuCount}
                          </td>
                          <td className="py-3 px-5 text-right tabular-nums text-[#18181B]">
                            {row.stockUnits}
                          </td>
                          <td className="py-3 px-5 text-right tabular-nums text-[#18181B]">
                            {row.soldUnits}
                          </td>
                          <td className="py-3 px-5 text-right tabular-nums font-medium text-[#1B4332]">
                            {row.waterSaved.toLocaleString('pt-BR')} L
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Product Create / Edit Modal */}
      {isProductModalOpen && (
        <ProductFormModal
          initialProduct={editingProduct}
          onClose={() => {
            setIsProductModalOpen(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveProduct}
        />
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedOrder(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Detalhes do pedido ${selectedOrder.id}`}
        >
          <div
            className="w-full max-w-lg bg-[#FAF9F6] border border-[#E5E4DF] rounded-lg shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-white border-b border-[#E5E4DF] flex items-center justify-between">
              <div>
                <h3 className="font-mono text-base font-semibold text-[#18181B]">
                  Pedido #{selectedOrder.id}
                </h3>
                <p className="text-xs text-[#71717A]">
                  {formatDateBR(selectedOrder.createdAt)} · {selectedOrder.paymentMethod}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Fechar resumo do pedido"
                className="w-8 h-8 flex items-center justify-center rounded hover:bg-[#F2F1EE] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              <div className="bg-white border border-[#E5E4DF] rounded-md p-4 space-y-1">
                <p className="font-semibold text-[#18181B]">
                  {selectedOrder.customerName}
                </p>
                <p className="text-xs text-[#52525B]">
                  {selectedOrder.customerEmail} · {selectedOrder.customerPhone}
                </p>
                <p className="text-xs text-[#52525B] pt-1">
                  {selectedOrder.address} — {selectedOrder.city}, CEP{' '}
                  {selectedOrder.postalCode}
                </p>
              </div>

              <div className="bg-white border border-[#E5E4DF] rounded-md divide-y divide-[#E5E4DF]">
                {selectedOrder.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}`}
                    className="px-4 py-2.5 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium text-[#18181B]">
                        {item.productName}
                      </p>
                      <p className="text-xs text-[#71717A]">
                        {item.sku} · Tam. {item.size} · Qtd {item.quantity}
                      </p>
                    </div>
                    <span className="tabular-nums font-medium text-[#18181B]">
                      {formatBRL(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#E5E4DF]">
                <span className="font-medium text-[#18181B]">Total do Pedido</span>
                <span className="text-base font-semibold text-[#18181B] tabular-nums">
                  {formatBRL(selectedOrder.total)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
