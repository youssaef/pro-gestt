import React, { useState } from 'react';
import { Search, Eye, Printer, Filter, ChevronDown, RotateCcw } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency, formatDate } from '../lib/utils';
import clsx from 'clsx';
import { Sale } from '../types';

export function Invoices() {
  const { sales, customers, updateSaleStatus } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedInvoice, setSelectedInvoice] = useState<Sale | null>(null);

  const filteredSales = sales.filter(s => {
    const matchesSearch = s.invoiceNumber.includes(searchTerm) || 
      customers.find(c => c.id === s.customerId)?.name.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'مكتملة': case 'مدفوعة': return 'bg-green-100 text-green-700 border-green-200';
      case 'آجلة': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'ملغاة': return 'bg-red-100 text-red-700 border-red-200';
      case 'مرتجعة': return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const handleReturn = (invoice: Sale) => {
    if (window.confirm('هل أنت متأكد من إرجاع هذه الفاتورة؟ (سيتم استرجاع الكميات للمخزون)')) {
      // In a real app, we would add a complex return logic here, updating inventory properly.
      updateSaleStatus(invoice.id, 'مرتجعة');
      setSelectedInvoice(null);
    }
  };
  
  const handleCancel = (invoice: Sale) => {
    if (window.confirm('هل أنت متأكد من إلغاء هذه الفاتورة؟')) {
      updateSaleStatus(invoice.id, 'ملغاة');
      setSelectedInvoice(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">الفواتير</h1>
          <p className="text-sm text-slate-500">إدارة فواتير المبيعات والمرتجعات</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row">
        
        {/* Left List */}
        <div className="w-full md:w-2/3 flex flex-col border-l border-slate-200">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="بحث برقم الفاتورة أو اسم العميل..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-4 pr-10 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm bg-white"
            >
              <option value="all">جميع الحالات</option>
              <option value="مكتملة">مكتملة</option>
              <option value="آجلة">آجلة</option>
              <option value="مرتجعة">مرتجعة</option>
              <option value="ملغاة">ملغاة</option>
            </select>
          </div>

          <div className="overflow-x-auto flex-1 max-h-[calc(100vh-16rem)] overflow-y-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium sticky top-0">
                <tr>
                  <th className="px-4 py-3">رقم الفاتورة</th>
                  <th className="px-4 py-3">التاريخ</th>
                  <th className="px-4 py-3">العميل</th>
                  <th className="px-4 py-3 text-center">الإجمالي</th>
                  <th className="px-4 py-3 text-center">الحالة</th>
                  <th className="px-4 py-3 text-center">طريقة الدفع</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSales.map(sale => {
                  const customer = customers.find(c => c.id === sale.customerId);
                  return (
                    <tr 
                      key={sale.id} 
                      onClick={() => setSelectedInvoice(sale)}
                      className={clsx(
                        "transition-colors cursor-pointer",
                        selectedInvoice?.id === sale.id ? "bg-blue-50" : "hover:bg-slate-50"
                      )}
                    >
                      <td className="px-4 py-3 font-semibold text-blue-600 font-mono">
                        {sale.invoiceNumber}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {formatDate(sale.date)}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        {customer?.name || 'زبون عام'}
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-slate-800">
                        {formatCurrency(sale.total)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={clsx("px-2.5 py-1 rounded-md text-xs font-semibold border", getStatusColor(sale.status))}>
                          {sale.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center text-slate-600">
                        {sale.paymentMethod}
                      </td>
                    </tr>
                  );
                })}
                {filteredSales.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      لا توجد فواتير.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Details */}
        <div className="w-full md:w-1/3 bg-slate-50 flex flex-col max-h-[calc(100vh-12rem)]">
          {selectedInvoice ? (
            <>
              <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center">
                <h3 className="font-bold text-[#1E3A8A]">تفاصيل الفاتورة</h3>
                <div className="flex gap-2">
                  <button onClick={() => window.print()} className="p-1.5 text-blue-600 hover:bg-blue-50 border border-blue-200 rounded transition-colors" title="طباعة">
                    <Printer size={16} />
                  </button>
                  {selectedInvoice.status === 'مكتملة' && (
                    <button 
                      onClick={() => handleReturn(selectedInvoice)}
                      className="p-1.5 text-purple-600 hover:bg-purple-50 border border-purple-200 rounded transition-colors" 
                      title="إرجاع الفاتورة"
                    >
                      <RotateCcw size={16} />
                    </button>
                  )}
                </div>
              </div>
              <div className="p-4 flex-1 overflow-y-auto">
                <div className="mb-4 text-center">
                  <div className="text-lg font-bold font-mono mb-1">{selectedInvoice.invoiceNumber}</div>
                  <div className="text-sm text-slate-500">{formatDate(selectedInvoice.date)}</div>
                  <div className={clsx("inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold border", getStatusColor(selectedInvoice.status))}>
                    {selectedInvoice.status}
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-slate-200 p-3 mb-4 text-sm">
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-500">العميل:</span>
                    <span className="font-semibold">{customers.find(c => c.id === selectedInvoice.customerId)?.name || 'زبون عام'}</span>
                  </div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-500">البائع:</span>
                    <span className="font-semibold">مدير النظام</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">طريقة الدفع:</span>
                    <span className="font-semibold">{selectedInvoice.paymentMethod}</span>
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="font-bold text-sm mb-2 text-slate-800 border-b pb-1">المنتجات</h4>
                  <ul className="space-y-2">
                    {selectedInvoice.items.map((item, idx) => (
                      <li key={idx} className="text-sm flex justify-between items-start">
                        <div className="flex-1 pr-2">
                          <div className="font-medium text-slate-800">{item.name}</div>
                          <div className="text-xs text-slate-500">{item.quantity} × {item.price} دج</div>
                        </div>
                        <div className="font-semibold text-slate-800">{item.subtotal.toFixed(2)}</div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-white rounded-lg border border-slate-200 p-3 text-sm space-y-1">
                  <div className="flex justify-between text-slate-600">
                    <span>المجموع الفرعي:</span>
                    <span>{selectedInvoice.subtotal.toFixed(2)} دج</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>الخصم:</span>
                    <span>{selectedInvoice.discount.toFixed(2)} دج</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>الضريبة:</span>
                    <span>{selectedInvoice.vat.toFixed(2)} دج</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg text-blue-700 border-t border-slate-100 pt-2 mt-2">
                    <span>الإجمالي:</span>
                    <span>{formatCurrency(selectedInvoice.total)}</span>
                  </div>
                </div>
                
                {selectedInvoice.status !== 'ملغاة' && selectedInvoice.status !== 'مرتجعة' && (
                  <button 
                    onClick={() => handleCancel(selectedInvoice)}
                    className="w-full mt-4 text-red-600 text-sm font-semibold p-2 rounded hover:bg-red-50 transition-colors"
                  >
                    إلغاء الفاتورة
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-400">
              <Eye size={48} className="mb-4 opacity-20" />
              <p>اختر فاتورة من القائمة لعرض التفاصيل</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
