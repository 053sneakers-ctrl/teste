import { useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { CartDrawer } from './components/CartDrawer';
import { OrdersTrackingView } from './components/OrdersTrackingView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { StorefrontView } from './components/StorefrontView';
import { TopBar } from './components/TopBar';
import { useStoreData } from './hooks/useStoreData';
import { AppView, Product, ProductSize } from './types';

export default function App() {
  const {
    products,
    orders,
    cart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    createProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    resetDemoData,
  } = useStoreData();

  const [currentView, setCurrentView] = useState<AppView>('storefront');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleNavigate = (view: AppView, sectionId?: string) => {
    setCurrentView(view);
    if (view === 'storefront' && sectionId) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleQuickAdd = (product: Product, size: ProductSize) => {
    addToCart(product.id, size, 1);
  };

  const handleModalAdd = (
    product: Product,
    size: ProductSize,
    quantity: number
  ) => {
    addToCart(product.id, size, quantity);
    setIsCartOpen(true);
  };

  if (currentView === 'admin') {
    return (
      <AdminPanel
        products={products}
        orders={orders}
        onCreateProduct={createProduct}
        onUpdateProduct={updateProduct}
        onDeleteProduct={deleteProduct}
        onUpdateOrderStatus={updateOrderStatus}
        onResetDemoData={resetDemoData}
        onBackToStore={() => handleNavigate('storefront')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#18181B]">
      <TopBar
        currentView={currentView}
        onNavigate={handleNavigate}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {currentView === 'storefront' ? (
        <StorefrontView
          products={products}
          onSelectProduct={(prod) => setSelectedProduct(prod)}
          onQuickAdd={handleQuickAdd}
          onNavigate={handleNavigate}
        />
      ) : (
        <OrdersTrackingView
          orders={orders}
          onBackToStore={() => handleNavigate('storefront')}
        />
      )}

      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleModalAdd}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        products={products}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeFromCart}
        onPlaceOrder={placeOrder}
        onViewOrders={() => handleNavigate('orders')}
      />
    </div>
  );
}
