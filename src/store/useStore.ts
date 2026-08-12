import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  Product, Category, Customer, Supplier, Sale, Purchase, Expense, Settings, User 
} from '../types';

interface AppState {
  products: Product[];
  categories: Category[];
  customers: Customer[];
  suppliers: Supplier[];
  sales: Sale[];
  purchases: Purchase[];
  expenses: Expense[];
  settings: Settings;
  currentUser: User;
  users: User[];
  
  // Actions
  addProduct: (product: Product) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  
  addSale: (sale: Sale) => void;
  updateSaleStatus: (id: string, status: Sale['status']) => void;
  
  addCustomer: (customer: Customer) => void;
  updateCustomer: (id: string, customer: Partial<Customer>) => void;
  
  addSupplier: (supplier: Supplier) => void;
  updateSupplier: (id: string, supplier: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;

  addPurchase: (purchase: Purchase) => void;
  updatePurchaseStatus: (id: string, status: Purchase['status']) => void;

  addExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;

  addUser: (user: User) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  deleteUser: (id: string) => void;

  updateSettings: (settings: Partial<Settings>) => void;
}

const initialCategories: Category[] = [
  { id: '1', name: 'دفاتر' },
  { id: '2', name: 'أقلام' },
  { id: '3', name: 'أوراق' },
  { id: '4', name: 'محافظ' },
  { id: '5', name: 'أدوات هندسية' },
  { id: '6', name: 'كتب' },
  { id: '7', name: 'لوحات' },
  { id: '8', name: 'حواسيب' },
  { id: '9', name: 'أخرى' },
];

const initialProducts: Product[] = [
  { id: 'p1', name: 'دفتر 100 صفحة', barcode: '1001', sku: 'NB-100', categoryId: '1', unit: 'قطعة', purchasePrice: 80, salePrice: 120, wholesalePrice: 100, stock: 150, minStock: 20 },
  { id: 'p2', name: 'قلم جاف أزرق', barcode: '1002', sku: 'PN-BLU', categoryId: '2', unit: 'قطعة', purchasePrice: 20, salePrice: 35, wholesalePrice: 25, stock: 300, minStock: 50 },
  { id: 'p3', name: 'ورق A4', barcode: '1003', sku: 'PA-A4', categoryId: '3', unit: 'رزمة', purchasePrice: 650, salePrice: 850, wholesalePrice: 750, stock: 45, minStock: 10 },
  { id: 'p4', name: 'محفظة مدرسية', barcode: '1004', sku: 'BG-SCH', categoryId: '4', unit: 'قطعة', purchasePrice: 1500, salePrice: 2200, wholesalePrice: 1800, stock: 12, minStock: 5 },
  { id: 'p5', name: 'مسطرة 30 سم', barcode: '1005', sku: 'RL-30', categoryId: '5', unit: 'قطعة', purchasePrice: 30, salePrice: 50, wholesalePrice: 40, stock: 100, minStock: 20 },
];

const initialCustomers: Customer[] = [
  { id: 'c1', name: 'زبون عام', phone: '', address: '', balance: 0, totalPurchases: 0 },
  { id: 'c2', name: 'مدرسة الأمل', phone: '0555123456', address: 'وسط المدينة', balance: 0, totalPurchases: 15000 },
];

const defaultSettings: Settings = {
  companyName: 'مكتبة الريان',
  address: 'زريبة الوادي - بسكرة',
  phone: '0555 12 34 56',
  currency: 'DZD',
  vatRate: 19,
  invoiceFormat: 'A4',
};

const defaultUser: User = {
  id: 'u1',
  name: 'مدير النظام',
  role: 'مدير النظام',
  status: 'متصل',
};

const initialUsers: User[] = [
  defaultUser,
  { id: 'u2', name: 'أحمد كاشير', role: 'كاشير', status: 'غير متصل' },
];

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      products: initialProducts,
      categories: initialCategories,
      customers: initialCustomers,
      suppliers: [],
      sales: [],
      purchases: [],
      expenses: [],
      settings: defaultSettings,
      currentUser: defaultUser,
      users: initialUsers,

      addProduct: (product) => set((state) => ({ products: [...state.products, product] })),
      updateProduct: (id, updated) => set((state) => ({
        products: state.products.map(p => p.id === id ? { ...p, ...updated } : p)
      })),
      deleteProduct: (id) => set((state) => ({
        products: state.products.filter(p => p.id !== id)
      })),
      
      addSale: (sale) => set((state) => {
        // Update product stock
        const updatedProducts = state.products.map(p => {
          const saleItem = sale.items.find(item => item.productId === p.id);
          if (saleItem) {
            return { ...p, stock: p.stock - saleItem.quantity };
          }
          return p;
        });

        // Update customer total purchases
        const updatedCustomers = state.customers.map(c => {
          if (c.id === sale.customerId) {
            return { ...c, totalPurchases: c.totalPurchases + sale.total, lastTransaction: sale.date };
          }
          return c;
        });

        return { 
          sales: [...state.sales, sale],
          products: updatedProducts,
          customers: updatedCustomers
        };
      }),
      
      updateSaleStatus: (id, status) => set((state) => ({
        sales: state.sales.map(s => s.id === id ? { ...s, status } : s)
      })),

      addCustomer: (customer) => set((state) => ({ customers: [...state.customers, customer] })),
      updateCustomer: (id, updated) => set((state) => ({
        customers: state.customers.map(c => c.id === id ? { ...c, ...updated } : c)
      })),

      addSupplier: (supplier) => set((state) => ({ suppliers: [...state.suppliers, supplier] })),
      updateSupplier: (id, updated) => set((state) => ({
        suppliers: state.suppliers.map(s => s.id === id ? { ...s, ...updated } : s)
      })),
      deleteSupplier: (id) => set((state) => ({
        suppliers: state.suppliers.filter(s => s.id !== id)
      })),

      addPurchase: (purchase) => set((state) => {
        const updatedProducts = state.products.map(p => {
          const purchaseItem = purchase.items.find(item => item.productId === p.id);
          if (purchaseItem) {
            return { ...p, stock: p.stock + purchaseItem.quantity };
          }
          return p;
        });
        
        return { 
          purchases: [...state.purchases, purchase],
          products: updatedProducts
        };
      }),
      updatePurchaseStatus: (id, status) => set((state) => ({
        purchases: state.purchases.map(p => p.id === id ? { ...p, status } : p)
      })),

      addExpense: (expense) => set((state) => ({ expenses: [...state.expenses, expense] })),
      deleteExpense: (id) => set((state) => ({ expenses: state.expenses.filter(e => e.id !== id) })),

      addUser: (user) => set((state) => ({ users: [...state.users, user] })),
      updateUser: (id, updated) => set((state) => ({
        users: state.users.map(u => u.id === id ? { ...u, ...updated } : u)
      })),
      deleteUser: (id) => set((state) => ({
        users: state.users.filter(u => u.id !== id)
      })),

      updateSettings: (settings) => set((state) => ({
        settings: { ...state.settings, ...settings }
      })),
    }),
    {
      name: 'progest-storage',
    }
  )
);
