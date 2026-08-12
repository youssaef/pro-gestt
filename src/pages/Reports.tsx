import React, { useMemo } from 'react';
import { BarChart3, TrendingUp, Download, PieChart as PieChartIcon } from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatCurrency, formatDate } from '../lib/utils';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

export function Reports() {
  const { sales, purchases, expenses } = useStore();

  const totalSales = sales.reduce((sum, s) => sum + s.total, 0);
  const totalPurchases = purchases.reduce((sum, p) => sum + p.total, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = totalSales - totalPurchases - totalExpenses;

  // Process data for charts
  const monthlyData = useMemo(() => {
    const dataMap: Record<string, { name: string; مبيعات: number; مشتريات: number; مصروفات: number }> = {};
    
    // We will simply group by month for the current year, or just show last 6 months.
    // For simplicity, let's just create a generic week/month representation.
    const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    
    // Initialize current month and previous 5 months
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      dataMap[key] = {
        name: monthNames[d.getMonth()],
        مبيعات: 0,
        مشتريات: 0,
        مصروفات: 0
      };
    }

    // Since mock data might not fall into these exact months, let's put them in if they match,
    // or just generate a nice looking dummy structure if it's empty to show it working.
    sales.forEach(s => {
      const d = new Date(s.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (dataMap[key]) dataMap[key].مبيعات += s.total;
    });

    purchases.forEach(p => {
      const d = new Date(p.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (dataMap[key]) dataMap[key].مشتريات += p.total;
    });

    expenses.forEach(e => {
      const d = new Date(e.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (dataMap[key]) dataMap[key].مصروفات += e.amount;
    });

    return Object.values(dataMap);
  }, [sales, purchases, expenses]);

  const expenseCategoryData = useMemo(() => {
    const categories: Record<string, number> = {};
    expenses.forEach(e => {
      categories[e.category] = (categories[e.category] || 0) + e.amount;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const COLORS = ['#2563EB', '#DC2626', '#F59E0B', '#10B981', '#8B5CF6', '#64748B'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">التقارير</h1>
          <p className="text-sm text-slate-500">نظرة عامة على الأداء المالي</p>
        </div>
        <button className="px-4 py-2 border border-slate-200 bg-white text-slate-700 rounded-lg hover:bg-slate-50 flex items-center gap-2 text-sm font-medium transition-colors shadow-sm">
          <Download size={16} />
          تصدير التقرير
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <p className="text-sm text-slate-500 mb-1">إجمالي المبيعات</p>
          <h3 className="text-2xl font-bold text-blue-600">{formatCurrency(totalSales)}</h3>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <p className="text-sm text-slate-500 mb-1">إجمالي المشتريات</p>
          <h3 className="text-2xl font-bold text-slate-800">{formatCurrency(totalPurchases)}</h3>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <p className="text-sm text-slate-500 mb-1">إجمالي المصروفات</p>
          <h3 className="text-2xl font-bold text-red-600">{formatCurrency(totalExpenses)}</h3>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <p className="text-sm text-slate-500 mb-1">صافي الأرباح</p>
          <h3 className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {formatCurrency(netProfit)}
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm min-h-[350px]">
          <h3 className="text-lg font-bold text-[#1E3A8A] mb-6 flex items-center gap-2">
            <BarChart3 className="text-blue-600" size={20} />
            البيان المالي (آخر 6 أشهر)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={10} />
                <YAxis tickFormatter={(val) => `${val/1000}k`} axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                <Tooltip cursor={{ fill: '#F1F5F9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend wrapperStyle={{ paddingTop: '10px' }} />
                <Bar dataKey="مبيعات" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="مشتريات" fill="#64748B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="مصروفات" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm min-h-[350px]">
          <h3 className="text-lg font-bold text-[#1E3A8A] mb-6 flex items-center gap-2">
            <PieChartIcon className="text-blue-600" size={20} />
            تحليل المصروفات
          </h3>
          <div className="h-64">
            {expenseCategoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseCategoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={90}
                    innerRadius={50}
                    fill="#8884d8"
                    dataKey="value"
                    paddingAngle={3}
                  >
                    {expenseCategoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value as number)} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend layout="vertical" verticalAlign="middle" align="right" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">
                لا توجد مصروفات مسجلة لعرضها
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
