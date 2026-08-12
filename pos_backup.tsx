import React, { useState, useEffect } from 'react';
import { Search, Plus, Minus, X, CreditCard, Printer, Save, Trash2, Printer as PrinterIcon } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency, generateInvoiceNumber, formatDate } from '../lib/utils';
import { Product, SaleItem, Customer } from '../types';
import { v4 as uuidv4 } from 'uuid';
import clsx from 'clsx';

export function POS({ isEmbedded = false }: { isEmbedded?: boolean }) {
  const { products, categories, customers, settings, addSale, sales } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>(customers[0]?.id || '');
  const [paymentMethod, setPaymentMethod] = useState<'نقداً' | 'بطاقة' | 'تحويل'>('نقداً');
  const [amountPaid, setAmountPaid] = useState<string>('');
  const [isWholesale, setIsWholesale] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  
  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const totalDiscount = cart.reduce((sum, item) => sum + (item.discount * item.quantity), 0);
  const vatAmount = (subtotal * settings.vatRate) / 100;
  const grandTotal = subtotal + vatAmount;
  const paid = parseFloat(amountPaid) || 0;
  const remaining = paid > grandTotal ? paid - grandTotal : 0;
  const isPaidFull = paid >= grandTotal;

  // Update cart prices when wholesale toggle changes
  useEffect(() => {
    setCart(prev => prev.map(item => {
      const product = products.find(p => p.id === item.productId);
      if (!product) return item;
      const newPrice = isWholesale ? (product.wholesalePrice || product.salePrice) : product.salePrice;
      return {
        ...item,
        price: newPrice,
        subtotal: item.quantity * (newPrice - item.discount)
      };
    }));
  }, [isWholesale, products]);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.includes(searchTerm) || p.barcode.includes(searchTerm);
    const matchesCategory = selectedCategory ? p.categoryId === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev; // Check stock
        return prev.map(item => 
          item.productId === product.id 
            ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * (item.price - item.discount) }
            : item
        );
      }
      
      const price = isWholesale ? (product.wholesalePrice || product.salePrice) : product.salePrice;
      
      return [...prev, {
        id: uuidv4(),
        productId: product.id,
        name: product.name,
        quantity: 1,
        price: price,
        discount: 0,
        subtotal: price
      }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const product = products.find(p => p.id === item.productId);
        const newQty = Math.max(1, item.quantity + delta);
        if (product && newQty > product.stock) return item;
        return { ...item, quantity: newQty, subtotal: newQty * (item.price - item.discount) };
      }
      return item;
    }));
  };

  const removeItem = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const handleCheckout = () => {
    setError('');
    
    if (cart.length === 0) {
      return setError('السلة فارغة. يرجى إضافة منتجات قبل الدفع.');
    }
    
    const paidNum = parseFloat(amountPaid) || 0;
    if (paidNum < 0) {
      return setError('المبلغ المدفوع لا يمكن أن يكون سالباً.');
    }
    
    if (paidNum < grandTotal && paymentMethod === 'نقداً' && !selectedCustomer) {
      return setError('لا يمكن تسجيل بيع بالآجل (دين) بدون تحديد العميل.');
    }
    
    const newSale = {
      id: uuidv4(),
      invoiceNumber: generateInvoiceNumber(sales.length),
      date: new Date().toISOString(),
      customerId: selectedCustomer,
      items: cart,
      subtotal,
      discount: totalDiscount,
      vat: vatAmount,
      total: grandTotal,
      paymentMethod,
      amountPaid: paid,
      status: 'مكتملة' as const,
      userId: 'u1'
    };

    addSale(newSale);
    alert('تم الدفع بنجاح! جاري الطباعة...');
    setCart([]);
    setAmountPaid('');
  };

  return (
    <div className={clsx("flex flex-col lg:flex-row gap-6", isEmbedded ? "h-[800px]" : "h-[calc(100vh-8rem)]")}>
      
      {/* 1. Left Area: Products Grid */}
      <div className="w-full lg:w-[30%] flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-[#1E3A8A]">المنتجات</h2>
            
            {/* Wholesale Toggle */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => setIsWholesale(false)}
                className={clsx(
                  "px-3 py-1 text-sm font-bold rounded-md transition-all",
                  !isWholesale ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                تجزئة
              </button>
              <button
                onClick={() => setIsWholesale(true)}
                className={clsx(
                  "px-3 py-1 text-sm font-bold rounded-md transition-all",
                  isWholesale ? "bg-blue-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                جملة
              </button>
            </div>
          </div>
          
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="بحث سريع..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-4 pr-10 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
            />
          </div>
        </div>
        
        {/* Categories Matrix */}
        <div className="grid grid-cols-3 gap-3 p-4 border-b border-slate-100 bg-[#F8FAFC]">
           {categories.map(cat => {
             const icons: Record<string, string> = { 'دفاتر': '📓', 'أقلام': '🖊️', 'أوراق': '📄', 'محافظ': '🎒', 'أدوات هندسية': '📐', 'كتب': '📚', 'لوحات': '🖥️', 'حواسيب': '💻', 'أخرى': '📦' };
             const bgs: Record<string, string> = { 'دفاتر': 'bg-red-50', 'أقلام': 'bg-blue-50', 'أوراق': 'bg-slate-100', 'محافظ': 'bg-pink-50', 'أدوات هندسية': 'bg-yellow-50', 'كتب': 'bg-blue-100', 'لوحات': 'bg-gray-100', 'حواسيب': 'bg-cyan-50', 'أخرى': 'bg-orange-50' };
             return (
               <button 
                 key={cat.id}
                 onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                 className={clsx(
                   "flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all",
                   selectedCategory === cat.id ? "border-blue-500 shadow-md bg-white scale-105" : "border-transparent bg-white hover:border-blue-200 shadow-sm"
                 )}
               >
                 <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-3xl mb-2 ${bgs[cat.name] || 'bg-slate-100'}`}>
                    {icons[cat.name] || '📦'}
                 </div>
                 <span className="text-xs font-bold text-slate-700">{cat.name}</span>
               </button>
             )
           })}
        </div>

        {/* Product Cards */}
        <div className="flex-1 p-4 overflow-y-auto bg-slate-50/50">
          <div className="grid grid-cols-2 gap-4">
            {filteredProducts.map(product => (
              <button 
                key={product.id}
                onClick={() => addToCart(product)}
                disabled={product.stock <= 0}
                className={clsx(
                  "flex flex-col items-center text-center p-3 bg-white border-2 rounded-2xl shadow-sm transition-all hover:shadow-md relative",
                  product.stock <= 0 ? "opacity-50 cursor-not-allowed border-red-200" : "border-slate-100 hover:border-blue-300 active:scale-95"
                )}
              >
                {product.stock <= 0 && <span className="absolute top-2 left-2 bg-red-100 text-red-600 text-[10px] font-bold px-2 py-0.5 rounded">نفد</span>}
                <div className="w-16 h-16 bg-slate-50 rounded-xl flex items-center justify-center text-4xl mb-2 shadow-inner">
                   {product.categoryId === '1' ? '📓' : product.categoryId === '2' ? '🖊️' : product.categoryId === '3' ? '📄' : product.categoryId === '4' ? '🎒' : product.categoryId === '5' ? '📐' : '📦'}
                </div>
                <h4 className="font-bold text-sm text-slate-800 line-clamp-1">{product.name}</h4>
                <p className="font-black text-blue-600 text-sm mt-1">
                  {formatCurrency(isWholesale ? (product.wholesalePrice || product.salePrice) : product.salePrice)}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Middle Area: Cart Table */}
      <div className="w-full lg:w-[45%] flex flex-col gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex-1 flex flex-col overflow-hidden">
          <div className="p-4 bg-[#EEF2FF] border-b border-indigo-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-[#1E3A8A]">الفاتورة الحالية</h2>
            <span className="text-sm text-blue-600 font-bold bg-blue-100 px-3 py-1 rounded-full">دفع F6</span>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F8FAFC] sticky top-0 border-b border-slate-200 text-slate-700 font-bold">
                <tr>
                  <th className="py-3 px-2 text-right w-10"></th>
                  <th className="py-3 px-2 text-center font-bold">الإجمالي</th>
                  <th className="py-3 px-2 text-center font-bold">الخصم</th>
                  <th className="py-3 px-2 text-center font-bold">السعر</th>
                  <th className="py-3 px-2 text-center font-bold">الكمية</th>
                  <th className="py-3 px-2 text-right font-bold">المنتج</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cart.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3 px-2 text-right">
                      <button onClick={() => removeItem(item.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-colors">
                        <X size={18} strokeWidth={3} />
                      </button>
                    </td>
                    <td className="py-3 px-2 text-center font-bold text-slate-800">{item.subtotal.toFixed(2)}</td>
                    <td className="py-3 px-2 text-center text-slate-500">{item.discount.toFixed(2)}</td>
                    <td className="py-3 px-2 text-center font-semibold">{item.price.toFixed(2)}</td>
                    <td className="py-3 px-2">
                      <div className="flex items-center justify-center gap-2 bg-slate-100 rounded-lg p-1 w-max mx-auto border border-slate-200">
                        <span className="w-8 text-center font-bold text-slate-800">{item.quantity}</span>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right font-bold text-slate-800 flex items-center gap-2 justify-end">
                       {item.name}
                       <span className="text-xl">{item.productId === 'p1' ? '📓' : item.productId === 'p2' ? '🖊️' : item.productId === 'p3' ? '📄' : item.productId === 'p4' ? '🎒' : '📦'}</span>
                    </td>
                  </tr>
                ))}
                {cart.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400 font-medium">
                      الفاتورة فارغة. أضف منتجات للبدء.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="bg-[#F8FAFC] p-4 border-t border-slate-200">
             <div className="grid grid-cols-3 gap-4 mb-4 text-center divide-x divide-x-reverse divide-slate-200">
               <div>
                 <p className="text-sm font-bold text-slate-600 mb-1">المجموع الفرعي</p>
                 <p className="font-black text-slate-800 text-lg">{subtotal.toFixed(2)}</p>
               </div>
               <div>
                 <p className="text-sm font-bold text-slate-600 mb-1">الخصم</p>
                 <p className="font-black text-slate-800 text-lg">{totalDiscount.toFixed(2)}</p>
               </div>
               <div>
                 <p className="text-sm font-bold text-slate-600 mb-1">TVA (19%)</p>
                 <p className="font-black text-slate-800 text-lg">{vatAmount.toFixed(2)}</p>
               </div>
             </div>
             
             <div className="flex items-center justify-between bg-[#2563EB] text-white rounded-xl p-5 shadow-lg shadow-blue-500/30 mb-4">
               <span className="text-2xl font-bold">الإجمالي</span>
               <div className="text-left">
                 <span className="text-4xl font-black block leading-none">{formatCurrency(grandTotal).replace('دج','')}</span>
                 <span className="text-blue-200 font-bold">دج</span>
               </div>
             </div>

             <div className="grid grid-cols-3 gap-3">
               <button onClick={() => setCart([])} className="col-span-1 bg-[#DC2626] hover:bg-red-700 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm text-sm">
                 <Trash2 size={18} />
                 إلغاء
               </button>
               <button className="col-span-1 bg-[#F59E0B] hover:bg-amber-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm text-sm">
                 <Save size={18} />
                 حفظ مؤقت F8
               </button>
               <button onClick={() => window.print()} className="col-span-1 bg-[#3B82F6] hover:bg-blue-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm text-sm">
                 <Printer size={18} />
                 طباعة F7
               </button>
             </div>
          </div>
        </div>
      </div>
      
      {/* 3. Right Area: Customer, Payment & Receipt */}
      <div className="w-full lg:w-[25%] flex flex-col gap-4">
        
        {/* Customer & Payment Config */}
        <div className="bg-[#F8FAFC] rounded-2xl shadow-sm border border-slate-200 p-4">
          {/* Customer */}
          <div className="mb-5 bg-white p-3 rounded-xl border border-slate-200">
            <div className="flex items-center justify-center mb-3">
               <label className="font-bold text-[#1E3A8A]">العميل</label>
            </div>
            <div className="flex gap-2">
              <select 
                value={selectedCustomer} 
                onChange={(e) => setSelectedCustomer(e.target.value)}
                className="w-full border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50 font-medium"
              >
                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <button className="text-blue-600 px-3 border border-blue-200 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"><Plus size={18} strokeWidth={3} /></button>
            </div>
          </div>

          {/* Payment Method */}
          <div className="mb-5 bg-white p-3 rounded-xl border border-slate-200">
            <label className="font-bold text-[#1E3A8A] block mb-3 text-center">طريقة الدفع</label>
            <div className="grid grid-cols-2 gap-2">
               <button 
                 onClick={() => setPaymentMethod('نقداً')}
                 className={clsx("py-3 px-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-all", paymentMethod === 'نقداً' ? "bg-[#2563EB] text-white shadow-md shadow-blue-500/20" : "bg-slate-50 text-slate-700 border border-slate-200 hover:border-blue-300")}
               >
                 <span className="w-3 h-3 rounded-full bg-current"></span> نقداً
               </button>
               <button 
                 onClick={() => setPaymentMethod('بطاقة')}
                 className={clsx("py-3 px-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-all", paymentMethod === 'بطاقة' ? "bg-[#2563EB] text-white shadow-md shadow-blue-500/20" : "bg-slate-50 text-slate-700 border border-slate-200 hover:border-blue-300")}
               >
                 <CreditCard size={18} /> بطاقة
               </button>
               <button 
                 onClick={() => setPaymentMethod('تحويل')}
                 className={clsx("col-span-2 py-3 px-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-all", paymentMethod === 'تحويل' ? "bg-[#2563EB] text-white shadow-md shadow-blue-500/20" : "bg-slate-50 text-slate-700 border border-slate-200 hover:border-blue-300")}
               >
                 تحويل
               </button>
            </div>
          </div>

          {/* Paid / Remaining */}
          <div className="bg-white rounded-xl p-4 border border-slate-200 mb-4">
             <h3 className="font-bold text-[#1E3A8A] text-center mb-4">المتبقي / المدفوع</h3>
             
             <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-3">
               <span className="text-slate-600 font-bold">المدفوع</span>
               <div className="flex items-center">
                 <input 
                   type="number" 
                   value={amountPaid} 
                   onChange={e => setAmountPaid(e.target.value)}
                   className="w-28 text-left font-black text-lg border-b-2 border-slate-300 px-1 py-1 focus:outline-none focus:border-blue-500 bg-transparent"
                   placeholder="0.00"
                   dir="ltr"
                 />
               </div>
             </div>
             
             <div className="flex items-center justify-between pt-1">
               <span className="text-slate-600 font-bold">المتبقي</span>
               <div className="flex items-center gap-1 text-[#16A34A]">
                 <span className="font-black text-2xl">{remaining.toFixed(2)}</span>
                 <span className="font-bold text-sm">دج</span>
               </div>
             </div>
          </div>

          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm font-bold flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          <button 
            onClick={handleCheckout}
            className={clsx(
              "w-full py-4 rounded-xl font-black text-xl flex items-center justify-center gap-2 transition-all shadow-lg",
              cart.length === 0 
                ? "bg-slate-300 text-slate-500 cursor-not-allowed shadow-none"
                : "bg-[#16A34A] hover:bg-green-700 text-white shadow-green-600/30"
            )}
          >
            الدفع F6
          </button>
        </div>

        {/* Invoice Preview */}
        <div className="bg-[#F8FAFC] rounded-2xl border border-slate-200 p-5 flex-1 flex flex-col justify-center items-center relative overflow-hidden shadow-sm">
           
           {/* Receipt Graphic */}
           <div className="bg-white w-full max-w-[260px] p-5 shadow-sm rounded-sm relative" style={{ 
             filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.05))',
             clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 10px), 95% 100%, 90% calc(100% - 10px), 85% 100%, 80% calc(100% - 10px), 75% 100%, 70% calc(100% - 10px), 65% 100%, 60% calc(100% - 10px), 55% 100%, 50% calc(100% - 10px), 45% 100%, 40% calc(100% - 10px), 35% 100%, 30% calc(100% - 10px), 25% 100%, 20% calc(100% - 10px), 15% 100%, 10% calc(100% - 10px), 5% 100%, 0 calc(100% - 10px))' 
           }}>
             <h3 className="font-bold text-[#1E3A8A] text-center mb-3">معاينة الفاتورة</h3>
             
             <div className="text-center mb-4">
               <h4 className="font-black text-lg text-slate-900">{settings.companyName}</h4>
               <p className="text-xs text-slate-600 font-medium">{settings.address}</p>
               <p className="text-xs font-mono font-bold text-slate-800 mt-1">{settings.phone}</p>
             </div>
             
             <div className="my-3 border-t border-b border-dashed border-slate-300 py-2 text-[10px] text-right font-medium text-slate-700">
               <div className="flex justify-between"><span>فاتورة رقم:</span> <span className="font-mono">INV-000128</span></div>
               <div className="flex justify-between mt-1"><span>التاريخ:</span> <span className="font-mono">2026-08-11 11:45</span></div>
             </div>

             <table className="w-full text-[10px] text-right mb-3 font-medium text-slate-800">
               <thead>
                 <tr className="border-b border-slate-300">
                   <th className="pb-1 font-bold">المنتج</th>
                   <th className="pb-1 font-bold text-center">الكمية</th>
                   <th className="pb-1 font-bold text-left">السعر</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                 {cart.slice(0, 4).map(item => (
                   <tr key={item.id}>
                     <td className="py-1 line-clamp-1 max-w-[100px]">{item.name}</td>
                     <td className="py-1 text-center font-mono">{item.quantity}</td>
                     <td className="py-1 text-left font-mono">{item.price}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
             
             <div className="border-t border-slate-300 pt-2 text-right">
                <div className="flex justify-between text-[11px] font-bold text-slate-700 mb-1">
                  <span>المجموع الفرعي:</span>
                  <span className="font-mono">1,645.00</span>
                </div>
                <div className="flex justify-between text-[11px] font-bold text-slate-700 mb-2">
                  <span>TVA (19%):</span>
                  <span className="font-mono">312.55</span>
                </div>
                <div className="flex justify-between text-lg font-black text-[#2563EB] border-t-2 border-dashed border-slate-300 pt-2 mt-1">
                  <span>دج</span>
                  <span className="font-mono">1,957.55</span>
                </div>
             </div>
             
             <div className="mt-5 text-center mb-6">
               <p className="text-[11px] font-bold text-slate-800">شكراً لكم</p>
               <p className="text-[10px] text-slate-500 font-medium">نتمنى لكم يوماً سعيداً</p>
               <div className="mt-3 w-full h-8 flex items-center justify-center opacity-70">
                 {/* Barcode simulation */}
                 <div className="w-full h-full flex gap-[1.5px] justify-center items-center overflow-hidden">
                   {Array.from({length: 45}).map((_, i) => (
                     <div key={i} className={`bg-slate-900 h-full ${Math.random() > 0.6 ? 'w-0.5' : Math.random() > 0.8 ? 'w-1.5' : 'w-1'}`}></div>
                   ))}
                 </div>
               </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
