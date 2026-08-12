import React, { useState } from 'react';
import { DollarSign, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency, formatDate } from '../lib/utils';
import { v4 as uuidv4 } from 'uuid';

export function Expenses() {
  const { expenses, addExpense, deleteExpense } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState('');

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const formData = new FormData(e.currentTarget);
    const amount = Number(formData.get('amount'));
    
    if (amount <= 0) {
      return setError('مبلغ المصروف يجب أن يكون أكبر من صفر.');
    }

    addExpense({
      id: uuidv4(),
      date: new Date().toISOString(),
      amount: amount,
      category: formData.get('category') as string,
      description: formData.get('description') as string,
      userId: 'u1' // Default current user
    });
    setIsModalOpen(false);
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">المصروفات</h1>
          <p className="text-sm text-slate-500">إدارة نفقات المتجر</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm font-medium transition-colors shadow-sm">
          <Plus size={16} />
          إضافة مصروف جديد
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800">سجل المصروفات</h2>
          <div className="text-sm font-bold text-red-600 bg-red-50 px-3 py-1.5 rounded-lg border border-red-100">
            الإجمالي: {formatCurrency(totalExpenses)}
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
              <tr>
                <th className="px-4 py-3">التاريخ</th>
                <th className="px-4 py-3">التصنيف</th>
                <th className="px-4 py-3">البيان</th>
                <th className="px-4 py-3 text-center">المبلغ</th>
                <th className="px-4 py-3 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expenses.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">لا توجد مصروفات مسجلة.</td></tr>
              ) : (
                expenses.map(e => (
                  <tr key={e.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-slate-600">{formatDate(e.date)}</td>
                    <td className="px-4 py-3 font-bold text-slate-700">{e.category}</td>
                    <td className="px-4 py-3 text-slate-500">{e.description || '---'}</td>
                    <td className="px-4 py-3 text-center font-bold text-red-600">{formatCurrency(e.amount)}</td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => deleteExpense(e.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors" title="حذف">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">مصروف جديد</h2>
            </div>
            
            <form onSubmit={handleSave} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">المبلغ *</label>
                <input required name="amount" type="number" min="0" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">التصنيف *</label>
                <select required name="category" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                  <option value="كهرباء وماء">كهرباء وماء</option>
                  <option value="إيجار">إيجار</option>
                  <option value="رواتب">رواتب</option>
                  <option value="نقل">نقل</option>
                  <option value="مشتريات للمحل">مشتريات للمحل (شاي، قهوة...)</option>
                  <option value="أخرى">أخرى</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">البيان والتفاصيل</label>
                <textarea name="description" rows={3} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"></textarea>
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
                    حفظ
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
