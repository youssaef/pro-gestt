import React from 'react';
import { Package, Search, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../lib/utils';
import clsx from 'clsx';

export function Inventory() {
  const { products, categories } = useStore();
  
  const lowStockProducts = products.filter(p => p.stock <= p.minStock);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">المخزون</h1>
        <p className="text-sm text-slate-500">مراقبة الكميات وإدارة جرد المستودع</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
              <Package size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">إجمالي المنتجات</p>
              <h3 className="text-2xl font-bold text-slate-800">{products.length}</h3>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
              <ArrowDownCircle size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">منتجات منخفضة المخزون</p>
              <h3 className="text-2xl font-bold text-slate-800">{lowStockProducts.length}</h3>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
              <ArrowUpCircle size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500">إجمالي قيمة المخزون</p>
              <h3 className="text-2xl font-bold text-slate-800">
                {formatCurrency(products.reduce((sum, p) => sum + (p.stock * p.purchasePrice), 0))}
              </h3>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800">حالة المخزون التفصيلية</h2>
          <div className="relative w-64">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" placeholder="بحث في المخزون..." className="w-full pl-4 pr-10 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
              <tr>
                <th className="px-4 py-3">الباركود</th>
                <th className="px-4 py-3">المنتج</th>
                <th className="px-4 py-3">التصنيف</th>
                <th className="px-4 py-3 text-center">الكمية الحالية</th>
                <th className="px-4 py-3 text-center">الحد الأدنى</th>
                <th className="px-4 py-3 text-center">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map(p => {
                const cat = categories.find(c => c.id === p.categoryId);
                const isLow = p.stock <= p.minStock;
                const isOut = p.stock === 0;
                
                return (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-slate-500 text-xs">{p.barcode}</td>
                    <td className="px-4 py-3 font-bold text-[#1E3A8A]">{p.name}</td>
                    <td className="px-4 py-3 text-slate-600">{cat?.name || '---'}</td>
                    <td className="px-4 py-3 text-center font-bold text-slate-700">{p.stock}</td>
                    <td className="px-4 py-3 text-center text-slate-500">{p.minStock}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={clsx(
                        "px-2 py-1 rounded text-xs font-bold",
                        isOut ? "bg-red-100 text-red-700" : isLow ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"
                      )}>
                        {isOut ? 'نفذت الكمية' : isLow ? 'منخفض' : 'متوفر'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
