import React, { useState } from 'react';
import { Search, Edit, Trash2, Phone, MapPin, CreditCard, Plus, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency, formatDate } from '../lib/utils';
import clsx from 'clsx';
import { Customer, Supplier } from '../types';
import { v4 as uuidv4 } from 'uuid';

export function Contacts() {
  const { customers, suppliers, addCustomer, updateCustomer } = useStore();
  const [activeTab, setActiveTab] = useState<'customers' | 'suppliers'>('customers');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Customer | Supplier | null>(null);
  const [error, setError] = useState('');

  const filteredCustomers = customers.filter(c => 
    c.name.includes(searchTerm) || c.phone.includes(searchTerm)
  );

  const filteredSuppliers = suppliers.filter(s => 
    s.name.includes(searchTerm) || s.phone.includes(searchTerm)
  );

  const openAddModal = () => {
    setEditingContact(null);
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (contact: Customer | Supplier) => {
    setEditingContact(contact);
    setError('');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const phone = formData.get('phone') as string;
    
    if (!name || name.trim().length < 2) {
      return setError('يجب إدخال اسم صحيح (حرفين على الأقل).');
    }

    if (phone && !/^[0-9+ \-()]+$/.test(phone)) {
      return setError('رقم الهاتف يحتوي على رموز غير صالحة.');
    }

    const data = {
      name: name.trim(),
      phone: phone.trim(),
      address: formData.get('address') as string,
      notes: formData.get('notes') as string,
    };
    
    if (activeTab === 'customers') {
      if (editingContact) {
        updateCustomer(editingContact.id, data);
      } else {
        addCustomer({
          id: uuidv4(),
          ...data,
          balance: 0,
          totalPurchases: 0
        } as Customer);
      }
    } else {
      if (editingContact) {
        useStore.getState().updateSupplier(editingContact.id, data);
      } else {
        useStore.getState().addSupplier({
          id: uuidv4(),
          ...data,
          balance: 0,
          totalPurchases: 0
        } as Supplier);
      }
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">العملاء والموردين</h1>
          <p className="text-sm text-slate-500">إدارة جهات الاتصال والأرصدة</p>
        </div>
        <button onClick={openAddModal} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm font-medium transition-colors shadow-sm">
          <Plus size={16} />
          إضافة {activeTab === 'customers' ? 'عميل' : 'مورد'} جديد
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50">
          <button 
            onClick={() => setActiveTab('customers')}
            className={clsx(
              "px-6 py-3 font-semibold text-sm transition-colors border-b-2",
              activeTab === 'customers' ? "border-blue-600 text-blue-700 bg-white" : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            العملاء ({customers.length})
          </button>
          <button 
            onClick={() => setActiveTab('suppliers')}
            className={clsx(
              "px-6 py-3 font-semibold text-sm transition-colors border-b-2",
              activeTab === 'suppliers' ? "border-blue-600 text-blue-700 bg-white" : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            الموردين ({suppliers.length})
          </button>
        </div>

        <div className="p-4 border-b border-slate-200 bg-white">
          <div className="relative w-full sm:w-96">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="بحث بالاسم أو رقم الهاتف..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-4 pr-10 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-slate-50"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'customers' && (
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <tr>
                  <th className="px-4 py-3">الاسم</th>
                  <th className="px-4 py-3">معلومات الاتصال</th>
                  <th className="px-4 py-3 text-center">إجمالي المشتريات</th>
                  <th className="px-4 py-3 text-center">الرصيد / الديون</th>
                  <th className="px-4 py-3 text-center">آخر تعامل</th>
                  <th className="px-4 py-3 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map(c => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-bold text-[#1E3A8A]">
                      {c.name}
                      {c.id === 'c1' && <span className="mr-2 px-1.5 py-0.5 rounded text-[10px] bg-slate-200 text-slate-600">افتراضي</span>}
                    </td>
                    <td className="px-4 py-3 text-slate-600 space-y-1">
                      <div className="flex items-center gap-2"><Phone size={14} className="text-slate-400"/> {c.phone || '---'}</div>
                      <div className="flex items-center gap-2"><MapPin size={14} className="text-slate-400"/> {c.address || '---'}</div>
                    </td>
                    <td className="px-4 py-3 text-center font-medium text-slate-700">
                      {formatCurrency(c.totalPurchases)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={clsx(
                        "px-2 py-1 rounded font-bold",
                        c.balance > 0 ? "text-red-600 bg-red-50" : c.balance < 0 ? "text-green-600 bg-green-50" : "text-slate-600"
                      )}>
                        {formatCurrency(Math.abs(c.balance))}
                        {c.balance > 0 ? ' عليه' : c.balance < 0 ? ' له' : ''}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-slate-500">
                      {c.lastTransaction ? formatDate(c.lastTransaction).split(',')[0] : '---'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                         <button onClick={() => alert('ميزة تسديد الدفعة قيد التطوير')} className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors" title="تسديد دفعة">
                          <CreditCard size={16} />
                        </button>
                        <button onClick={() => openEditModal(c)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors" title="تعديل">
                          <Edit size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredCustomers.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">لا يوجد عملاء.</td></tr>
                )}
              </tbody>
            </table>
          )}
          
          {activeTab === 'suppliers' && (
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <tr>
                  <th className="px-4 py-3">الاسم</th>
                  <th className="px-4 py-3">معلومات الاتصال</th>
                  <th className="px-4 py-3 text-center">إجمالي المشتريات</th>
                  <th className="px-4 py-3 text-center">الرصيد / الديون</th>
                  <th className="px-4 py-3 text-center">آخر تعامل</th>
                  <th className="px-4 py-3 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSuppliers.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-bold text-[#1E3A8A]">{s.name}</td>
                    <td className="px-4 py-3 text-slate-600 space-y-1">
                      <div className="flex items-center gap-2"><Phone size={14} className="text-slate-400"/> {s.phone || '---'}</div>
                      <div className="flex items-center gap-2"><MapPin size={14} className="text-slate-400"/> {s.address || '---'}</div>
                    </td>
                    <td className="px-4 py-3 text-center font-medium text-slate-700">
                      {formatCurrency(s.totalPurchases)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={clsx(
                        "px-2 py-1 rounded font-bold",
                        s.balance > 0 ? "text-red-600 bg-red-50" : s.balance < 0 ? "text-green-600 bg-green-50" : "text-slate-600"
                      )}>
                        {formatCurrency(Math.abs(s.balance))}
                        {s.balance > 0 ? ' عليه' : s.balance < 0 ? ' له' : ''}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-slate-500">
                      {s.lastTransaction ? formatDate(s.lastTransaction).split(',')[0] : '---'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                         <button onClick={() => alert('ميزة تسديد الدفعة قيد التطوير')} className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors" title="تسديد دفعة">
                          <CreditCard size={16} />
                        </button>
                        <button onClick={() => openEditModal(s)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors" title="تعديل">
                          <Edit size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredSuppliers.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500">لا يوجد موردين.</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

       {/* Modal */}
       {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">
                {editingContact 
                  ? (activeTab === 'customers' ? 'تعديل بيانات العميل' : 'تعديل بيانات المورد')
                  : (activeTab === 'customers' ? 'إضافة عميل جديد' : 'إضافة مورد جديد')}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">الاسم *</label>
                <input required name="name" defaultValue={editingContact?.name} type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">رقم الهاتف</label>
                <input name="phone" defaultValue={editingContact?.phone} type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none text-left" dir="ltr" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">العنوان</label>
                <input name="address" defaultValue={editingContact?.address} type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">ملاحظات</label>
                <textarea name="notes" defaultValue={editingContact?.notes} rows={3} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"></textarea>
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
