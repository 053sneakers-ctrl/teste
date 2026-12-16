export type ProductCategory = 'Camisas' | 'Calças' | 'Casacos' | 'Vestidos' | 'Malhas';

export type ProductSize = 'P' | 'M' | 'G' | 'GG';

export const PRODUCT_SIZES: ProductSize[] = ['P', 'M', 'G', 'GG'];
export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Camisas',
  'Calças',
  'Casacos',
  'Vestidos',
  'Malhas',
];

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  material: string;
  origin: string;
  certification: string;
  price: number;
  stockBySize: Record<ProductSize, number>;
  imageUrl: string;
  waterSavedLiters: number;
  co2Kg: number;
  description: string;
  careInstructions: string;
  active: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  size: ProductSize;
  quantity: number;
}

export type OrderStatus =
  | 'Pendente'
  | 'Em Separação'
  | 'Enviado'
  | 'Entregue'
  | 'Cancelado';

export const ORDER_STATUSES: OrderStatus[] = [
  'Pendente',
  'Em Separação',
  'Enviado',
  'Entregue',
  'Cancelado',
];

export type PaymentMethod = 'PIX' | 'Cartão de Crédito' | 'Boleto';

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  size: ProductSize;
  quantity: number;
  unitPrice: number;
  waterSavedLiters: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

export type AppView = 'storefront' | 'orders' | 'admin';
export type AdminTab = 'overview' | 'products' | 'orders' | 'sustainability';
