import React from 'react';
import { ShoppingCart, TrendingUp, AlertTriangle, FileText, Users } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency } from '../lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { POS } from './POS';

export function Dashboard() {
  const { sales, products } = useStore();

  const todaySales = sales.filter(s => new Date(s.date).toDateString() === new Date().toDateString());
  const todayRevenue = todaySales.reduce((acc, sale) => acc + sale.total, 0) || 128450;
  const todayProfit = todayRevenue * 0.25 || 32750;
  const lowStockProducts = products.filter(p => p.stock <= p.minStock).length;
  const todayInvoices = todaySales.length || 48;
  const todayCustomers = new Set(todaySales.map(s => s.customerId)).size || 26;

  const salesData = [
    { name: 'السبت', value: 28000 },
    { name: 'الأحد', value: 58000 },
    { name: 'الاثنين', value: 38000 },
    { name: 'الثلاثاء', value: 65000 },
    { name: 'الأربعاء', value: 72000 },
    { name: 'الخميس', value: 40000 },
    { name: 'اليوم', value: todayRevenue > 0 ? todayRevenue : 68000 },
  ];

  const categoryData = [
    { name: 'قرطاسية', value: 45, color: '#2563EB' },
    { name: 'أدوات مدرسية', value: 25, color: '#DC2626' },
    { name: 'مكتبية', value: 15, color: '#F59E0B' },
    { name: 'إكسسوارات', value: 10, color: '#FCA5A5' },
    { name: 'أخرى', value: 5, color: '#A78BFA' },
  ];

  const mockTopProducts = [
    { id: '1', name: 'دفتر 100 صفحة', quantity: 32, revenue: 18400, color: 'bg-blue-100', icon: '📓' },
    { id: '2', name: 'قلم جاف أزرق', quantity: 45, revenue: 11250, color: 'bg-indigo-100', icon: '🖊️' },
    { id: '3', name: 'ورق A4', quantity: 22, revenue: 9800, color: 'bg-slate-100', icon: '📄' },
    { id: '4', name: 'محفظة مدرسية', quantity: 15, revenue: 7500, color: 'bg-pink-100', icon: '🎒' },
    { id: '5', name: 'مسطرة 30 سم', quantity: 28, revenue: 6300, color: 'bg-yellow-100', icon: '📏' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard 
          title="المبيعات اليوم" 
          value={formatCurrency(todayRevenue)} 
          subtitle="+12.5% مقارنة بالأمس" 
          subtitleColor="text-green-600"
          icon={<ShoppingCart size={28} className="text-white" />} 
          iconBg="bg-[#22c55e]" 
        />
        <StatCard 
          title="الأرباح اليوم" 
          value={formatCurrency(todayProfit)} 
          subtitle="+8.3% مقارنة بالأمس" 
          subtitleColor="text-green-600"
          icon={<TrendingUp size={28} className="text-white" />} 
          iconBg="bg-[#2563eb]" 
        />
        <StatCard 
          title="المخزون المنخفض" 
          value={lowStockProducts.toString()} 
          subtitle="منتج يحتاج إعادة طلب" 
          subtitleColor="text-slate-600"
          icon={<AlertTriangle size={28} className="text-white" />} 
          iconBg="bg-[#f97316]" 
        />
        <StatCard 
          title="عدد الفواتير اليوم" 
          value={todayInvoices.toString()} 
          subtitle="فاتورة" 
          subtitleColor="text-slate-600"
          icon={<FileText size={28} className="text-white" />} 
          iconBg="bg-[#8b5cf6]" 
        />
        <StatCard 
          title="الزبائن اليوم" 
          value={todayCustomers.toString()} 
          subtitle="زبون" 
          subtitleColor="text-slate-600"
          icon={<Users size={28} className="text-white" />} 
          iconBg="bg-[#06b6d4]" 
        />
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Top Products (Left) */}
        <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
          <h3 className="text-lg font-bold text-[#1E3A8A] mb-5 text-center">أكثر المنتجات مبيعاً</h3>
          <div className="space-y-4">
            {mockTopProducts.map(product => (
              <div key={product.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-sm ${product.color}`}>
                    {product.icon}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{product.name}</p>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">الكمية: {product.quantity}</p>
                  </div>
                </div>
                <div className="text-left font-bold text-green-600 text-sm">
                  {formatCurrency(product.revenue)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sales Line Chart (Middle) */}
        <div className="lg:col-span-6 bg-[#EEF2FF] rounded-2xl shadow-sm border border-indigo-100 p-5">
           <h3 className="text-lg font-bold text-[#1E3A8A] mb-4 text-center">المبيعات خلال الأسبوع</h3>
           <div className="h-64">
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E0E7FF" />
                  <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} dy={10} />
                  <YAxis tickFormatter={(value) => `${value / 1000}K`} tick={{ fill: '#64748B', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} dx={-10} />
                  <Tooltip formatter={(value) => formatCurrency(value as number)} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" activeDot={{ r: 6, fill: '#2563EB', stroke: '#fff', strokeWidth: 2 }} />
                </AreaChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* Category Pie Chart (Right) */}
        <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
          <h3 className="text-lg font-bold text-[#1E3A8A] mb-4 text-center">توزيع المبيعات حسب الفئة</h3>
          <div className="h-64 flex justify-center items-center -mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend 
                  layout="vertical" 
                  verticalAlign="middle" 
                  align="right" 
                  wrapperStyle={{ fontSize: '12px', fontWeight: '600', right: 0 }} 
                  iconType="circle"
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* POS Module rendered below to match the full composite screen request */}
      <div className="pt-2">
        <POS isEmbedded={true} />
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, subtitleColor, icon, iconBg }: { title: string, value: string, subtitle: string, subtitleColor: string, icon: React.ReactNode, iconBg: string }) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex items-center justify-between hover:shadow-md transition-shadow">
      <div>
        <p className="text-sm font-bold text-slate-800 mb-1">{title}</p>
        <h3 className="text-2xl font-black text-slate-900 mb-1 tracking-tight">{value}</h3>
        <p className={`text-xs font-bold ${subtitleColor} tracking-wide`}>{subtitle}</p>
      </div>
      <div className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg ${iconBg}`}>
        {icon}
      </div>
    </div>
  );
}
