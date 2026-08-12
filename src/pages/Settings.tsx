import React, { useState } from 'react';
import { Save, Building2, Receipt, Image as ImageIcon } from 'lucide-react';
import { useStore } from '../store/useStore';

export function Settings() {
  const { settings, updateSettings } = useStore();
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    updateSettings({
      companyName: formData.get('companyName') as string,
      address: formData.get('address') as string,
      phone: formData.get('phone') as string,
      currency: formData.get('currency') as string,
      vatRate: Number(formData.get('vatRate')),
      invoiceFormat: formData.get('invoiceFormat') as 'A4' | 'A5' | 'Receipt',
    });
    
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">الإعدادات</h1>
        <p className="text-sm text-slate-500">تكوين إعدادات النظام ومعلومات النشاط التجاري</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
            <Building2 size={18} className="text-slate-500" />
            <h2 className="font-bold text-slate-800">معلومات النشاط التجاري</h2>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">اسم النشاط التجاري / الشركة</label>
              <input required name="companyName" defaultValue={settings.companyName} type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">رقم الهاتف / الجوال</label>
              <input required name="phone" defaultValue={settings.phone} type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none text-left" dir="ltr" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">العنوان</label>
              <input required name="address" defaultValue={settings.address} type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
            <Receipt size={18} className="text-slate-500" />
            <h2 className="font-bold text-slate-800">المالية والفواتير</h2>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">العملة</label>
              <input required name="currency" defaultValue={settings.currency} type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">نسبة الضريبة (VAT %)</label>
              <input required name="vatRate" defaultValue={settings.vatRate} type="number" min="0" max="100" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none text-left" dir="ltr" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">تنسيق طباعة الفواتير الافتراضي</label>
              <select name="invoiceFormat" defaultValue={settings.invoiceFormat} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none">
                <option value="A4">A4 (طابعة عادية)</option>
                <option value="A5">A5 (نصف صفحة)</option>
                <option value="Receipt">Receipt (طابعة فواتير حرارية)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex justify-end items-center gap-4">
          {isSaved && <span className="text-green-600 text-sm font-medium">تم الحفظ بنجاح!</span>}
          <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 font-medium shadow-sm">
            <Save size={18} />
            حفظ التغييرات
          </button>
        </div>
      </form>
    </div>
  );
}
