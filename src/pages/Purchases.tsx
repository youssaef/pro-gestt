import React, { useState } from 'react';
import { ShoppingBag, Search, Plus, Filter } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency, formatDate } from '../lib/utils';
import clsx from 'clsx';

export function Purchases() {
  const { purchases, suppliers } = useStore();
  const [searchTerm, setSearchTerm] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newPurchaseTotal, setNewPurchaseTotal] = useState('');
  const [newPurchasePaid, setNewPurchasePaid] = useState('');
  const [newPurchaseSupplier, setNewPurchaseSupplier] = useState('');
  const [error, setError] = useState('');

  const handleSavePurchase = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!newPurchaseSupplier) {
      return setError('يرجى اختيار المورد.');
    }

    const total = Number(newPurchaseTotal);
    const paid = Number(newPurchasePaid) || 0;

    if (total <= 0) {
      return setError('إجمالي الفاتورة يجب أن يكون أكبر من صفر.');
    }

    if (paid < 0) {
      return setError('المبلغ المدفوع لا يمكن أن يكون سالباً.');
    }

    if (paid > total) {
      return setError('المبلغ المدفوع لا يمكن أن يتجاوز إجمالي الفاتورة.');
    }
    
    useStore.getState().addPurchase({
      id: Date.now().toString(),
      invoiceNumber: `PR-${Math.floor(Math.random() * 10000)}`,
      date: new Date().toISOString(),
      supplierId: newPurchaseSupplier,
      items: [], // Simplified for now
      total: Number(newPurchaseTotal),
      paidAmount: Number(newPurchasePaid) || 0,
      status: Number(newPurchasePaid) >= Number(newPurchaseTotal) ? 'خالصة' : Number(newPurchasePaid) > 0 ? 'تسبيق' : 'غير مدفوعة'
    });
    
    setIsModalOpen(false);
    setNewPurchaseTotal('');
    setNewPurchasePaid('');
    setNewPurchaseSupplier('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">المشتريات</h1>
          <p className="text-sm text-slate-500">إدارة فواتير الشراء والتوريد</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm font-medium transition-colors shadow-sm">
          <Plus size={16} />
          فاتورة شراء جديدة
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" placeholder="بحث برقم الفاتورة أو المورد..." className="w-full pl-4 pr-10 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white" />
          </div>
          <button className="px-4 py-2 border border-slate-200 bg-white rounded-lg hover:bg-slate-50 flex items-center gap-2 text-sm text-slate-600 transition-colors shadow-sm">
            <Filter size={16} />
            تصفية
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
              <tr>
                <th className="px-4 py-3">رقم الفاتورة</th>
                <th className="px-4 py-3">التاريخ</th>
                <th className="px-4 py-3">المورد</th>
                <th className="px-4 py-3 text-center">المبلغ الإجمالي</th>
                <th className="px-4 py-3 text-center">المدفوع</th>
                <th className="px-4 py-3 text-center">الباقي</th>
                <th className="px-4 py-3 text-center">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {purchases.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500">لا توجد مشتريات حالياً.</td></tr>
              ) : (
                purchases.map(p => {
                  const supplier = suppliers.find(s => s.id === p.supplierId);
                  const remaining = p.total - p.paidAmount;
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-slate-700">{p.invoiceNumber || p.id}</td>
                      <td className="px-4 py-3 text-slate-600">{formatDate(p.date)}</td>
                      <td className="px-4 py-3 font-bold text-[#1E3A8A]">{supplier?.name || 'مورد محذوف'}</td>
                      <td className="px-4 py-3 text-center font-bold text-slate-800">{formatCurrency(p.total)}</td>
                      <td className="px-4 py-3 text-center text-green-600">{formatCurrency(p.paidAmount)}</td>
                      <td className="px-4 py-3 text-center text-red-600">{formatCurrency(remaining)}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={clsx(
                          "px-2 py-1 rounded text-xs font-bold",
                          p.status === 'خالصة' ? "bg-green-100 text-green-700" :
                          p.status === 'تسبيق' ? "bg-blue-100 text-blue-700" :
                          "bg-red-100 text-red-700"
                        )}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">إضافة فاتورة شراء</h2>
            </div>
            
            <form onSubmit={handleSavePurchase} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">المورد *</label>
                <select 
                  required 
                  value={newPurchaseSupplier}
                  onChange={e => setNewPurchaseSupplier(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="">اختر المورد...</option>
                  {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">إجمالي الفاتورة *</label>
                <input 
                  required 
                  type="number" 
                  min="0"
                  step="0.01"
                  value={newPurchaseTotal}
                  onChange={e => setNewPurchaseTotal(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" 
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">المبلغ المدفوع</label>
                <input 
                  type="number" 
                  min="0"
                  step="0.01"
                  value={newPurchasePaid}
                  onChange={e => setNewPurchasePaid(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" 
                />
              </div>
              
              <div className="mt-6 pt-4 border-t flex justify-between items-center gap-3">
                <div className="flex-1 text-right">
                  {error && <p className="text-red-500 font-bold text-sm bg-red-50 p-2 rounded-lg">{error}</p>}
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium">
                    إلغاء
                  </button>
                  <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm">
                    حفظ الفاتورة
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
