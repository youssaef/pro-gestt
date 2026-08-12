export type Role = 'مدير النظام' | 'مدير' | 'بائع' | 'محاسب' | 'كاشير';

export interface User {
  id: string;
  name: string;
  role: Role;
  status: 'متصل' | 'غير متصل';
}

export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  barcode: string;
  sku: string;
  categoryId: string;
  unit: string;
  purchasePrice: number;
  salePrice: number;
  wholesalePrice: number;
  stock: number;
  minStock: number;
  supplierId?: string;
  description?: string;
  image?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  balance: number;
  totalPurchases: number;
  lastTransaction?: string;
  notes?: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  address: string;
  balance: number;
  totalPurchases: number;
  lastTransaction?: string;
}

export interface SaleItem {
  id: string;
  productId: string;
  name: string;
  quantity: number;
  price: number;
  discount: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  date: string;
  customerId: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  vat: number;
  total: number;
  paymentMethod: 'نقداً' | 'بطاقة' | 'تحويل';
  amountPaid: number;
  status: 'مكتملة' | 'مسودة' | 'مدفوعة' | 'آجلة' | 'مرتجعة' | 'ملغاة';
  userId: string;
}

export interface Expense {
  id: string;
  description: string;
  category: string;
  amount: number;
  date: string;
  notes?: string;
  userId?: string;
}

export interface PurchaseItem {
  id: string;
  productId: string;
  name: string;
  quantity: number;
  purchasePrice: number;
  subtotal: number;
}

export interface Purchase {
  id: string;
  invoiceNumber: string;
  date: string;
  supplierId: string;
  items: PurchaseItem[];
  total: number;
  paymentMethod?: 'نقداً' | 'بطاقة' | 'تحويل';
  paidAmount: number;
  status: 'مكتملة' | 'آجلة' | 'ملغاة' | 'خالصة' | 'تسبيق' | 'غير مدفوعة';
}

export interface Settings {
  companyName: string;
  address: string;
  phone: string;
  currency: string;
  vatRate: number;
  invoiceFormat: 'A4' | 'A5' | 'Receipt' | '80mm';
}
