import React, { useState } from 'react';
import { Users as UsersIcon, Plus, Shield, Edit, Trash2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { User } from '../types';
import clsx from 'clsx';
import { v4 as uuidv4 } from 'uuid';

export function Users() {
  const { users, addUser, deleteUser, currentUser } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    addUser({
      id: uuidv4(),
      name: formData.get('name') as string,
      role: formData.get('role') as User['role'],
      status: 'غير متصل',
    });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">المستخدمين</h1>
          <p className="text-sm text-slate-500">إدارة حسابات الموظفين والصلاحيات</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm font-medium transition-colors shadow-sm">
          <Plus size={16} />
          إضافة مستخدم جديد
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
          <UsersIcon size={18} className="text-slate-500" />
          <h2 className="font-bold text-slate-800">قائمة المستخدمين</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
              <tr>
                <th className="px-4 py-3">الاسم</th>
                <th className="px-4 py-3">الدور / الصلاحية</th>
                <th className="px-4 py-3 text-center">الحالة</th>
                <th className="px-4 py-3 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-bold text-slate-800">
                    {u.name}
                    {u.id === currentUser.id && <span className="mr-2 text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">(أنت)</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <Shield size={14} className={u.role === 'مدير النظام' ? 'text-purple-500' : 'text-slate-400'} />
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={clsx(
                      "px-2 py-1 rounded text-xs font-bold",
                      u.status === 'متصل' ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"
                    )}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors" title="تعديل">
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => {
                          if (u.id !== currentUser.id) deleteUser(u.id);
                        }}
                        disabled={u.id === currentUser.id} 
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50 disabled:hover:bg-transparent cursor-pointer disabled:cursor-not-allowed" 
                        title="حذف"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">مستخدم جديد</h2>
            </div>
            
            <form onSubmit={handleSave} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">الاسم الكامل *</label>
                <input required name="name" type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">الدور والصلاحيات *</label>
                <select required name="role" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                  <option value="كاشير">كاشير (صلاحيات بيع فقط)</option>
                  <option value="محاسب">محاسب (مبيعات، مشتريات، تقارير)</option>
                  <option value="مدير النظام">مدير النظام (صلاحيات كاملة)</option>
                </select>
              </div>
              
              <div className="mt-6 pt-4 border-t flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium">
                  إلغاء
                </button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm">
                  حفظ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
