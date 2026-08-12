import React, { useState } from 'react';
import { Plus, Search, Edit, Trash2, Filter, Download, Upload, X, Save } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../lib/utils';
import { Product } from '../types';
import clsx from 'clsx';
import { v4 as uuidv4 } from 'uuid';

export function Products() {
  const { products, categories, addProduct, updateProduct, deleteProduct } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [error, setError] = useState('');

  const filteredProducts = products.filter(p => 
    p.name.includes(searchTerm) || p.barcode.includes(searchTerm) || p.sku.includes(searchTerm)
  );

  const openAddModal = () => {
    setEditingProduct(null);
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setError('');
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) {
      deleteProduct(id);
    }
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    const formData = new FormData(e.currentTarget);
    
    const pPrice = Number(formData.get('purchasePrice'));
    const sPrice = Number(formData.get('salePrice'));
    const wPrice = Number(formData.get('wholesalePrice'));
    const stock = Number(formData.get('stock'));
    const minStock = Number(formData.get('minStock'));

    if (pPrice < 0 || sPrice < 0 || wPrice < 0 || stock < 0 || minStock < 0) {
      return setError('يجب أن تكون الأرقام (الأسعار والكميات) موجبة أو صفراً.');
    }
    
    if (sPrice < pPrice) {
      return setError('سعر التجزئة يجب أن يكون أكبر من أو يساوي سعر الشراء.');
    }
    
    if (wPrice < pPrice) {
      return setError('سعر الجملة يجب أن يكون أكبر من أو يساوي سعر الشراء.');
    }

    const productData = {
      name: formData.get('name') as string,
      barcode: formData.get('barcode') as string,
      sku: formData.get('sku') as string,
      categoryId: formData.get('categoryId') as string,
      unit: formData.get('unit') as string,
      purchasePrice: pPrice,
      salePrice: sPrice,
      wholesalePrice: wPrice,
      stock: stock,
      minStock: minStock,
      supplierId: formData.get('supplierId') as string,
      description: formData.get('description') as string,
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, productData);
    } else {
      addProduct({
        id: uuidv4(),
        ...productData
      } as Product);
    }
    
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">المنتجات</h1>
          <p className="text-sm text-slate-500">إدارة المنتجات، الأسعار، والمخزون</p>
        </div>
        
        <div className="flex items-center gap-2">
          <button onClick={() => alert('ميزة الاستيراد قيد التطوير')} className="px-3 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 flex items-center gap-2 text-sm font-medium transition-colors">
            <Upload size={16} />
            استيراد
          </button>
          <button onClick={() => alert('ميزة التصدير قيد التطوير')} className="px-3 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 flex items-center gap-2 text-sm font-medium transition-colors">
            <Download size={16} />
            تصدير
          </button>
          <button onClick={openAddModal} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm font-medium transition-colors shadow-sm">
            <Plus size={16} />
            إضافة منتج جديد
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-96">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="بحث بالاسم، الباركود، أو رمز SKU..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-4 pr-10 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <button className="px-3 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 flex items-center gap-2 text-sm transition-colors w-full sm:w-auto">
            <Filter size={16} />
            تصفية
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
              <tr>
                <th className="px-4 py-3">المنتج</th>
                <th className="px-4 py-3">الباركود / SKU</th>
                <th className="px-4 py-3">الفئة</th>
                <th className="px-4 py-3 text-center">المخزون</th>
                <th className="px-4 py-3 text-center">سعر الشراء</th>
                <th className="px-4 py-3 text-center">سعر التجزئة</th>
                <th className="px-4 py-3 text-center">سعر الجملة</th>
                <th className="px-4 py-3 text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map(product => {
                const category = categories.find(c => c.id === product.categoryId);
                const isLowStock = product.stock <= product.minStock;
                
                return (
                  <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-800">{product.name}</div>
                      <div className="text-xs text-slate-500">{product.unit}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-slate-800">{product.barcode}</div>
                      <div className="text-xs text-slate-500">{product.sku}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {category?.name || '---'}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={clsx(
                        "px-2.5 py-1 rounded-full text-xs font-semibold",
                        product.stock <= 0 ? "bg-red-100 text-red-700" :
                        isLowStock ? "bg-amber-100 text-amber-700" : "bg-green-100 text-green-700"
                      )}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-medium text-slate-600">
                      {formatCurrency(product.purchasePrice)}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-blue-600">
                      {formatCurrency(product.salePrice)}
                    </td>
                    <td className="px-4 py-3 text-center font-bold text-purple-600">
                      {formatCurrency(product.wholesalePrice || 0)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEditModal(product)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors" title="تعديل">
                          <Edit size={16} />
                        </button>
                        <button onClick={() => handleDelete(product.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors" title="حذف">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    لا توجد منتجات مطابقة للبحث.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl overflow-hidden flex flex-col max-h-full">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold text-slate-800">
                {editingProduct ? 'تعديل المنتج' : 'إضافة منتج جديد'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="overflow-y-auto p-4 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">اسم المنتج *</label>
                  <input required name="name" defaultValue={editingProduct?.name} type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">الباركود *</label>
                  <input required name="barcode" defaultValue={editingProduct?.barcode} type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">SKU</label>
                  <input name="sku" defaultValue={editingProduct?.sku} type="text" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">الفئة *</label>
                  <select required name="categoryId" defaultValue={editingProduct?.categoryId} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
                    <option value="">اختر الفئة...</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">الوحدة</label>
                  <select name="unit" defaultValue={editingProduct?.unit || 'قطعة'} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white">
                    <option value="قطعة">قطعة</option>
                    <option value="علبة">علبة</option>
                    <option value="رزمة">رزمة</option>
                    <option value="كغ">كغ</option>
                    <option value="متر">متر</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">سعر الشراء (دج) *</label>
                  <input required name="purchasePrice" defaultValue={editingProduct?.purchasePrice} type="number" step="0.01" min="0" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">سعر التجزئة (دج) *</label>
                  <input required name="salePrice" defaultValue={editingProduct?.salePrice} type="number" step="0.01" min="0" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">سعر الجملة (دج) *</label>
                  <input required name="wholesalePrice" defaultValue={editingProduct?.wholesalePrice} type="number" step="0.01" min="0" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">الكمية الحالية *</label>
                  <input required name="stock" defaultValue={editingProduct?.stock || 0} type="number" min="0" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">الحد الأدنى للمخزون</label>
                  <input required name="minStock" defaultValue={editingProduct?.minStock || 5} type="number" min="0" className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
                
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">ملاحظات / وصف</label>
                  <textarea name="description" defaultValue={editingProduct?.description} rows={3} className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"></textarea>
                </div>
              </div>
              
              <div className="mt-6 flex justify-between items-center gap-3">
                <div className="flex-1 text-right">
                  {error && <p className="text-red-500 font-bold text-sm bg-red-50 p-2 rounded-lg">{error}</p>}
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium">
                    إلغاء
                  </button>
                  <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm flex items-center gap-2">
                    <Save size={18} />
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
