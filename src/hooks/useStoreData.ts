import { useCallback, useEffect, useState } from 'react';
import { INITIAL_ORDERS, INITIAL_PRODUCTS } from '../data/seed';
import {
  CartItem,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductSize,
} from '../types';
import { FREE_SHIPPING_THRESHOLD, STANDARD_SHIPPING_FEE } from '../utils/format';

const STORAGE_KEYS = {
  products: 'teia_linho_products_v1',
  orders: 'teia_linho_orders_v1',
  cart: 'teia_linho_cart_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useStoreData() {
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage<Product[]>(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {
      // Ignore storage quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const addToCart = useCallback(
    (productId: string, size: ProductSize, quantity = 1) => {
      const target = products.find((p) => p.id === productId);
      if (!target || !target.active) return;
      const available = target.stockBySize[size] ?? 0;
      if (available <= 0) return;

      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.productId === productId && item.size === size
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(available, updated[existingIndex].quantity + quantity);
          updated[existingIndex] = { ...updated[existingIndex], quantity: nextQty };
          return updated;
        }
        return [...prev, { productId, size, quantity: Math.min(available, quantity) }];
      });
    },
    [products]
  );

  const updateCartQuantity = useCallback(
    (productId: string, size: ProductSize, delta: number) => {
      const target = products.find((p) => p.id === productId);
      const maxStock = target?.stockBySize[size] ?? 99;

      setCart((prev) =>
        prev
          .map((item) => {
            if (item.productId === productId && item.size === size) {
              const nextQty = Math.min(maxStock, item.quantity + delta);
              return nextQty > 0 ? { ...item, quantity: nextQty } : null;
            }
            return item;
          })
          .filter((item): item is CartItem => item !== null)
      );
    },
    [products]
  );

  const removeFromCart = useCallback((productId: string, size: ProductSize) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const placeOrder = useCallback(
    (customer: {
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      address: string;
      city: string;
      postalCode: string;
      paymentMethod: PaymentMethod;
    }): Order | null => {
      if (cart.length === 0) return null;

      const orderItems = cart
        .map((item) => {
          const prod = products.find((p) => p.id === item.productId);
          if (!prod) return null;
          return {
            productId: prod.id,
            productName: prod.name,
            sku: prod.sku,
            size: item.size,
            quantity: item.quantity,
            unitPrice: prod.price,
            waterSavedLiters: prod.waterSavedLiters,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);

      if (orderItems.length === 0) return null;

      const subtotal = orderItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
      );
      const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
      const total = subtotal + shippingCost;
      const nextNum = 1041 + orders.length;
      const newOrder: Order = {
        id: `TL-${nextNum}`,
        ...customer,
        items: orderItems,
        subtotal,
        shippingCost,
        total,
        status: 'Pendente',
        createdAt: new Date().toISOString(),
      };

      setOrders((prev) => [newOrder, ...prev]);

      // Decrement inventory atomically
      setProducts((prev) =>
        prev.map((prod) => {
          const matchingItems = orderItems.filter((oi) => oi.productId === prod.id);
          if (matchingItems.length === 0) return prod;
          const updatedStock = { ...prod.stockBySize };
          for (const oi of matchingItems) {
            updatedStock[oi.size] = Math.max(0, (updatedStock[oi.size] || 0) - oi.quantity);
          }
          return { ...prod, stockBySize: updatedStock };
        })
      );

      setCart([]);
      return newOrder;
    },
    [cart, orders.length, products]
  );

  // Admin operations
  const createProduct = useCallback(
    (input: Omit<Product, 'id' | 'createdAt'>): Product => {
      const created: Product = {
        ...input,
        id: `prod-${Date.now().toString(36)}`,
        createdAt: new Date().toISOString(),
      };
      setProducts((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((item) => item.productId !== id));
  }, []);

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  }, []);

  const resetDemoData = useCallback(() => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setCart([]);
  }, []);

  return {
    products,
    orders,
    cart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    placeOrder,
    createProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    resetDemoData,
  };
}
