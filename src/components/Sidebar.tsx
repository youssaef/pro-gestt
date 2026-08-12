import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Home, ShoppingCart, Package, FileText, Truck, 
  Archive, Users, BarChart2, DollarSign, Settings, Shield, ChevronDown, Gem, UserCircle
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn, formatDate } from '../lib/utils';

export function Sidebar() {
  const { currentUser } = useStore();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const navItems = [
    { to: '/', icon: Home, label: 'الرئيسية' },
    { to: '/pos', icon: ShoppingCart, label: 'نقطة البيع' },
    { to: '/products', icon: Package, label: 'المنتجات' },
    { to: '/invoices', icon: FileText, label: 'الفواتير' },
    { to: '/purchases', icon: Truck, label: 'المشتريات' },
    { to: '/inventory', icon: Archive, label: 'المخزون' },
    { to: '/contacts', icon: Users, label: 'العملاء والموردين' },
    { to: '/reports', icon: BarChart2, label: 'التقارير' },
    { to: '/expenses', icon: DollarSign, label: 'المصروفات' },
    { to: '/settings', icon: Settings, label: 'الإعدادات' },
    { to: '/users', icon: Shield, label: 'المستخدمين' },
  ];

  return (
    <aside className="w-64 bg-[#1E3A8A] text-white flex flex-col h-screen fixed right-0 top-0 overflow-hidden shadow-xl z-20">
      {/* Logo */}
      <div className="p-6 flex flex-col items-center justify-center border-b border-white/10 mt-2">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2 tracking-wide mb-1">
          ProGest
          <span className="bg-blue-500 rounded-md p-1.5 shadow-sm"><Package size={24} className="text-white" /></span>
        </h1>
        <p className="text-blue-200 text-sm font-medium">نظام التسيير والمبيعات</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1.5 scrollbar-hide">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => cn(
              "flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group",
              isActive 
                ? "bg-[#2563EB] text-white shadow-md shadow-blue-900/50" 
                : "text-blue-100 hover:bg-white/10 hover:text-white"
            )}
          >
            <div className="flex items-center gap-3">
              <item.icon size={20} className="group-hover:scale-110 transition-transform" />
              <span className="font-semibold text-sm">{item.label}</span>
            </div>
            <ChevronDown size={16} className="opacity-50" />
          </NavLink>
        ))}
      </nav>

      {/* Bottom Profile Area */}
      <div className="p-4 bg-[#172d6e] border-t border-white/5 flex flex-col gap-4">
        {/* Pro Badge */}
        <div className="flex items-center gap-3 bg-gradient-to-r from-blue-600 to-blue-800 p-3 rounded-xl shadow-inner border border-blue-500/30">
           <div className="bg-white/20 p-2 rounded-lg">
             <Gem className="text-cyan-300" size={24} />
           </div>
           <div>
             <p className="font-bold text-sm">ProGest</p>
             <p className="text-[10px] text-blue-200">الإصدار الاحترافي</p>
             <p className="text-[10px] text-blue-300 mt-1">سريع • آمن • احترافي</p>
           </div>
        </div>

        {/* User Info */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-3">
            <div className="relative">
              <UserCircle size={36} className="text-slate-300" />
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-[#172d6e]"></span>
            </div>
            <div>
              <p className="font-semibold text-sm">{currentUser.name}</p>
              <p className="text-xs text-green-400 font-medium">متصل</p>
            </div>
          </div>
        </div>

        {/* Time */}
        <div className="text-center text-xs text-blue-300/80 font-mono flex justify-between px-2 pt-2 border-t border-white/10">
          <span>{formatDate(currentTime).split(',')[1]}</span>
          <span>{formatDate(currentTime).split(',')[0]}</span>
        </div>
      </div>
    </aside>
  );
}
