import React, { useState, useEffect } from 'react';
import { Search, Plus, Minus, X, CreditCard, Printer, Save, Trash2, ShoppingCart } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Product, SaleItem } from '../types';
import { formatCurrency, formatDate } from '../lib/utils';
import clsx from 'clsx';
import { v4 as uuidv4 } from 'uuid';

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
  const remaining = paid > grandTotal ? paid - grandTotal : grandTotal - paid; 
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

  const generateInvoiceNumber = (count: number) => {
    return `INV-${String(count + 1).padStart(6, '0')}`;
  };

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
      status: (paid >= grandTotal ? 'مكتملة' : 'آجلة') as 'مكتملة' | 'آجلة',
      userId: 'u1'
    };
    
    addSale(newSale);
    alert('تم الدفع بنجاح! جاري الطباعة...');
    setCart([]);
    setAmountPaid('');
  };

  return (
    <div className={clsx("grid grid-cols-1 lg:grid-cols-12 gap-4", isEmbedded ? "h-[500px]" : "h-[calc(100vh-8rem)]")}>
      
      {/* 1. Products Grid (Col 1: 3/12) */}
      <div className="lg:col-span-3 flex flex-col bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-3 border-b border-slate-200 bg-white">
          <h2 className="text-base font-bold text-[#1E3A8A] text-center mb-3">المنتجات</h2>
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" 
              placeholder="بحث سريع..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-3 pr-9 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-blue-500 shadow-sm"
            />
          </div>
        </div>
        
        {/* Categories (Like in the screenshot, rounded boxes at the top of products) */}
        <div className="grid grid-cols-3 gap-2 p-3 bg-white border-b border-slate-200">
          <button onClick={() => setSelectedCategory(null)} className={clsx("flex flex-col items-center justify-center p-2 rounded-xl transition-all border", !selectedCategory ? "bg-blue-100 border-blue-300" : "bg-slate-50 border-slate-200 hover:bg-slate-100")}>
            <span className="text-xl">🌟</span>
            <span className="text-[10px] font-bold mt-1">الكل</span>
          </button>
          {categories.slice(0, 5).map(cat => (
             <button key={cat.id} onClick={() => setSelectedCategory(cat.id)} className={clsx("flex flex-col items-center justify-center p-2 rounded-xl transition-all border", selectedCategory === cat.id ? "bg-blue-100 border-blue-300" : "bg-slate-50 border-slate-200 hover:bg-slate-100")}>
               <span className="text-xl">
                 {cat.id === '1' ? '📓' : cat.id === '2' ? '🖊️' : cat.id === '3' ? '📄' : cat.id === '4' ? '🎒' : cat.id === '5' ? '📐' : '📦'}
               </span>
               <span className="text-[10px] font-bold mt-1 line-clamp-1">{cat.name}</span>
             </button>
          ))}
        </div>
        
        <div className="flex-1 overflow-y-auto p-3">
          <div className="grid grid-cols-2 gap-3">
            {filteredProducts.map(product => {
              const price = isWholesale ? (product.wholesalePrice || product.salePrice) : product.salePrice;
              return (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className="bg-white border border-slate-200 rounded-xl p-2 flex flex-col items-center justify-center gap-1 hover:border-blue-400 hover:shadow-md transition-all relative overflow-hidden"
                >
                  {product.stock <= 0 && (
                    <div className="absolute inset-0 bg-white/70 flex items-center justify-center font-bold text-red-600 text-sm z-10 backdrop-blur-[1px]">
                      نفذت الكمية
                    </div>
                  )}
                  <div className={clsx("w-12 h-12 rounded-lg flex items-center justify-center text-2xl shadow-sm mb-1", 
                    product.categoryId === '1' ? "bg-blue-100" : 
                    product.categoryId === '2' ? "bg-indigo-100" : 
                    product.categoryId === '3' ? "bg-slate-100" : 
                    product.categoryId === '4' ? "bg-pink-100" : 
                    product.categoryId === '5' ? "bg-yellow-100" : "bg-slate-100"
                  )}>
                    {product.categoryId === '1' ? '📓' : product.categoryId === '2' ? '🖊️' : product.categoryId === '3' ? '📄' : product.categoryId === '4' ? '🎒' : product.categoryId === '5' ? '📐' : '📦'}
                  </div>
                  <h4 className="font-bold text-xs text-slate-800 text-center line-clamp-2 leading-tight h-8 flex items-center">{product.name}</h4>
                  <p className="font-black text-blue-600 text-sm mt-1">{formatCurrency(price)}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Cart Table (Col 2: 4/12) */}
      <div className="lg:col-span-4 flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-3 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h2 className="text-base font-bold text-[#1E3A8A]">الفاتورة الحالية</h2>
          <span className="text-xs font-bold text-blue-600 bg-blue-100 px-3 py-1.5 rounded-lg border border-blue-200">دفع F6</span>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <table className="w-full text-xs text-right">
            <thead className="bg-slate-100 text-slate-600 font-bold sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="py-2.5 px-2">المنتج</th>
                <th className="py-2.5 px-2 text-center">الكمية</th>
                <th className="py-2.5 px-2 text-center">السعر</th>
                <th className="py-2.5 px-2 text-center">الخصم</th>
                <th className="py-2.5 px-2 text-center">الإجمالي</th>
                <th className="py-2.5 px-2 text-center w-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cart.map(item => {
                const product = products.find(p => p.id === item.productId);
                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-2 px-2 font-bold text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <div className="w-6 h-6 bg-slate-100 rounded flex items-center justify-center text-xs shadow-sm">
                          {product?.categoryId === '1' ? '📓' : product?.categoryId === '2' ? '🖊️' : '📦'}
                        </div>
                        <span className="line-clamp-1 max-w-[80px]">{product?.name}</span>
                      </div>
                    </td>
                    <td className="py-2 px-2">
                      <div className="flex justify-center items-center gap-1">
                        <button onClick={() => updateQuantity(item.id, 1)} className="w-5 h-5 rounded bg-slate-200 hover:bg-blue-100 flex items-center justify-center"><Plus size={10}/></button>
                        <span className="font-bold w-4 text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, -1)} className="w-5 h-5 rounded bg-slate-200 hover:bg-red-100 flex items-center justify-center"><Minus size={10}/></button>
                      </div>
                    </td>
                    <td className="py-2 px-2 text-center font-bold text-slate-700">{item.price.toFixed(2)}</td>
                    <td className="py-2 px-2 text-center text-slate-500">{item.discount.toFixed(2)}</td>
                    <td className="py-2 px-2 text-center font-bold text-slate-900">{item.subtotal.toFixed(2)}</td>
                    <td className="py-2 px-2 text-center">
                      <button onClick={() => removeItem(item.id)} className="text-red-500 hover:bg-red-50 p-1 rounded">
                        <X size={14} strokeWidth={3} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {cart.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <ShoppingCart size={32} className="mx-auto mb-2 opacity-30" />
                    السلة فارغة
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Totals & Buttons */}
        <div className="border-t border-slate-200 bg-slate-50 p-3 flex flex-col gap-3">
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white p-2 rounded-xl border border-slate-200 text-center shadow-sm">
               <p className="text-[10px] text-slate-500 font-bold mb-0.5">المجموع الفرعي</p>
               <p className="font-black text-sm text-slate-800">{formatCurrency(subtotal).replace(' د.ج', '')}</p>
            </div>
            <div className="bg-white p-2 rounded-xl border border-slate-200 text-center shadow-sm">
               <p className="text-[10px] text-slate-500 font-bold mb-0.5">الخصم</p>
               <p className="font-black text-sm text-slate-800">{formatCurrency(totalDiscount).replace(' د.ج', '')}</p>
            </div>
            <div className="bg-white p-2 rounded-xl border border-slate-200 text-center shadow-sm">
               <p className="text-[10px] text-slate-500 font-bold mb-0.5">TVA (19%)</p>
               <p className="font-black text-sm text-slate-800">{formatCurrency(vatAmount).replace(' د.ج', '')}</p>
            </div>
          </div>
          
          <div className="flex items-stretch gap-2">
            <div className="flex-1 bg-[#1E3A8A] rounded-xl flex flex-col items-center justify-center text-white py-2 shadow-inner border border-[#172d6e]">
               <p className="text-xs font-bold text-blue-200 mb-0.5">الإجمالي</p>
               <p className="text-xl font-black tracking-wide">{formatCurrency(grandTotal)}</p>
            </div>
            <button onClick={handleCheckout} className="w-[120px] bg-[#16A34A] hover:bg-green-700 text-white font-bold rounded-xl flex flex-col items-center justify-center gap-1 shadow-md transition-colors border border-green-600">
               <span className="text-lg tracking-wide">الدفع F6</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
             <button className="col-span-1 bg-[#F59E0B] hover:bg-yellow-600 text-white font-bold py-2 rounded-xl flex items-center justify-center gap-1 shadow-sm text-xs transition-colors">
               <Save size={14} /> حفظ مؤقت F8
             </button>
             <button onClick={() => window.print()} className="col-span-1 bg-[#2563EB] hover:bg-blue-700 text-white font-bold py-2 rounded-xl flex items-center justify-center gap-1 shadow-sm text-xs transition-colors">
               <Printer size={14} /> طباعة F7
             </button>
             <button onClick={() => setCart([])} className="col-span-1 bg-[#DC2626] hover:bg-red-700 text-white font-bold py-2 rounded-xl flex items-center justify-center gap-1 shadow-sm text-xs transition-colors">
               <Trash2 size={14} /> إلغاء
             </button>
          </div>
        </div>
      </div>

      {/* 3. Customer & Payment (Col 3: 2/12) */}
      <div className="lg:col-span-2 flex flex-col gap-4">
        {/* Customer */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm">
          <h2 className="text-sm font-bold text-[#1E3A8A] mb-3 text-center border-b border-slate-100 pb-2">العميل</h2>
          <div className="flex gap-2">
            <select 
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
              className="flex-1 border border-slate-300 rounded-lg px-2 py-2 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50 font-bold"
            >
              <option value="">زبون عام</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button className="bg-slate-50 border border-slate-300 rounded-lg w-9 h-9 flex items-center justify-center text-blue-600 hover:bg-blue-50 transition-colors shadow-sm">
              <Plus size={16} />
            </button>
          </div>
        </div>

        {/* Payment Method */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm flex-1 flex flex-col">
          <h2 className="text-sm font-bold text-[#1E3A8A] mb-3 text-center border-b border-slate-100 pb-2">طريقة الدفع</h2>
          <div className="grid grid-cols-2 gap-2 mb-4">
            <button 
              onClick={() => setPaymentMethod('نقداً')}
              className={clsx(
                "py-2.5 rounded-xl text-xs font-bold flex flex-col items-center gap-1.5 transition-all border",
                paymentMethod === 'نقداً' ? "bg-[#2563EB] text-white border-blue-600 shadow-md" : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              )}
            >
              <span className="text-[18px]">💵</span>
              نقداً
            </button>
            <button 
              onClick={() => setPaymentMethod('بطاقة')}
              className={clsx(
                "py-2.5 rounded-xl text-xs font-bold flex flex-col items-center gap-1.5 transition-all border",
                paymentMethod === 'بطاقة' ? "bg-[#2563EB] text-white border-blue-600 shadow-md" : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              )}
            >
              <CreditCard size={18} />
              بطاقة
            </button>
            <button 
              onClick={() => setPaymentMethod('تحويل')}
              className={clsx(
                "col-span-2 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all border",
                paymentMethod === 'تحويل' ? "bg-[#2563EB] text-white border-blue-600 shadow-md" : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              )}
            >
              تحويل بنكي
            </button>
          </div>

          <h2 className="text-sm font-bold text-[#1E3A8A] mb-3 text-center border-b border-slate-100 pb-2">المتبقي / المدفوع</h2>
          <div className="space-y-3 mt-auto">
            <div className="flex flex-col">
               <span className="text-xs font-bold text-slate-500 mb-1">المدفوع (دج)</span>
               <input 
                 type="number"
                 value={amountPaid}
                 onChange={e => setAmountPaid(e.target.value)}
                 placeholder="0.00"
                 className="w-full text-center font-black text-lg text-slate-800 bg-slate-50 border border-slate-300 rounded-xl py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner"
                 dir="ltr"
               />
            </div>
            <div className="flex flex-col">
               <span className="text-xs font-bold text-green-700 mb-1">المتبقي (دج)</span>
               <div className="w-full text-center font-black text-lg text-green-700 bg-green-50 border border-green-200 rounded-xl py-2 shadow-inner" dir="ltr">
                 {remaining.toFixed(2)}
               </div>
            </div>
          </div>
          
          {error && <p className="text-red-500 text-[10px] font-bold mt-3 text-center bg-red-50 py-1 rounded border border-red-200">{error}</p>}
        </div>
      </div>

      {/* 4. Receipt Preview (Col 4: 3/12) */}
      <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col items-center overflow-y-auto shadow-sm">
        <h2 className="text-sm font-bold text-[#1E3A8A] mb-4 w-full text-center border-b border-slate-100 pb-2">معاينة الفاتورة</h2>
        
        <div className="bg-slate-50 w-full max-w-[260px] shadow-sm border border-slate-300 border-dashed rounded-xl p-5 flex flex-col font-mono text-[11px] text-slate-800 relative">
          
          {/* Jagged edges effect (pseudo-elements in actual CSS, here we just use styles) */}
          <div className="absolute top-[-5px] left-0 w-full h-[10px] bg-repeat-x bg-[length:10px_10px]" style={{backgroundImage: "radial-gradient(circle, transparent 5px, white 5px)"}}></div>
          
          {/* Header */}
          <div className="text-center mb-5 border-b border-dashed border-slate-300 pb-4">
             <h3 className="font-black text-base mb-1 text-slate-900">{settings.companyName}</h3>
             <p className="text-slate-600">{settings.address}</p>
             <p className="text-slate-600 font-bold mt-1">{settings.phone}</p>
          </div>
          
          {/* Meta */}
          <div className="mb-4 space-y-1.5">
             <div className="flex justify-between"><span className="font-bold text-slate-600">فاتورة رقم:</span> <span className="font-bold">INV-000128</span></div>
             <div className="flex justify-between"><span className="font-bold text-slate-600">التاريخ:</span> <span dir="ltr" className="font-bold">{formatDate(new Date())}</span></div>
          </div>
          
          {/* Items Table */}
          <table className="w-full mb-4 text-right">
             <thead className="border-y border-dashed border-slate-300">
               <tr>
                 <th className="py-2 text-slate-600">المنتج</th>
                 <th className="py-2 text-center text-slate-600">الكمية</th>
                 <th className="py-2 text-center text-slate-600">السعر</th>
                 <th className="py-2 text-left text-slate-600">الإجمالي</th>
               </tr>
             </thead>
             <tbody className="border-b border-dashed border-slate-300">
               {cart.length > 0 ? cart.map((item, idx) => {
                 const p = products.find(prod => prod.id === item.productId);
                 return (
                   <tr key={idx}>
                     <td className="py-2 font-bold line-clamp-1 max-w-[80px]">{p?.name}</td>
                     <td className="py-2 text-center font-bold">{item.quantity}</td>
                     <td className="py-2 text-center">{item.price}</td>
                     <td className="py-2 text-left font-bold">{item.subtotal.toFixed(2)}</td>
                   </tr>
                 );
               }) : (
                 <tr>
                   <td colSpan={4} className="py-6 text-center text-slate-400 italic">لا توجد منتجات</td>
                 </tr>
               )}
             </tbody>
          </table>
          
          {/* Totals */}
          <div className="space-y-2 mb-6 text-slate-600">
             <div className="flex justify-between"><span>المجموع الفرعي:</span> <span className="font-bold">{subtotal.toFixed(2)}</span></div>
             <div className="flex justify-between"><span>TVA (19%):</span> <span className="font-bold">{vatAmount.toFixed(2)}</span></div>
             <div className="flex justify-between font-black text-base mt-2 pt-2 border-t border-dashed border-slate-300 text-[#1E3A8A]">
               <span>دج</span>
               <span>{grandTotal.toFixed(2)}</span>
             </div>
          </div>
          
          {/* Footer */}
          <div className="text-center mt-auto">
             <p className="font-bold text-slate-700">شكراً لكم</p>
             <p className="text-slate-500 mt-1">نتمنى لكم يوماً سعيداً</p>
             <div className="mt-4 text-center text-sm tracking-[0.3em] font-mono opacity-60">
               ||| |||| | || || | ||| |||| | ||
             </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}
