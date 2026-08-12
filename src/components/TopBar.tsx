import React, { useState, useEffect } from 'react';
import { Search, Bell, Menu, User, ChevronDown } from 'lucide-react';
import { useStore } from '../store/useStore';

export function TopBar() {
  const { settings } = useStore();

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-10 mr-64">
      {/* Right side (RTL Start) */}
      <div className="flex items-center gap-6">
        <button className="text-slate-500 hover:text-blue-600 transition-colors">
          <Menu size={24} />
        </button>
        <div className="hidden lg:flex items-center gap-6 text-sm font-medium text-blue-600">
          <button className="hover:text-blue-800 transition-colors flex items-center gap-1">طباعة <span className="font-bold">F5</span></button>
          <button className="hover:text-blue-800 transition-colors flex items-center gap-1">عميل <span className="font-bold">F4</span></button>
          <button className="hover:text-blue-800 transition-colors flex items-center gap-1">حفظ <span className="font-bold">F3</span></button>
          <button className="hover:text-blue-800 transition-colors flex items-center gap-1">بحث <span className="font-bold">F2</span></button>
          <button className="hover:text-blue-800 transition-colors flex items-center gap-1">جديد <span className="font-bold">F1</span></button>
        </div>
      </div>

      {/* Center - Search */}
      <div className="flex-1 max-w-xl mx-8">
        <div className="relative">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="بحث عن منتج (باركود / اسم / رقم)" 
            className="w-full pl-4 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-inner"
          />
        </div>
      </div>

      {/* Left side (RTL End) - User Profile */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100 cursor-pointer hover:bg-slate-100 transition-colors">
          <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 overflow-hidden">
            <User size={20} />
          </div>
          <div className="hidden md:block text-right">
            <div className="flex items-center gap-1">
              <p className="text-sm font-bold text-slate-800">{settings.companyName}</p>
              <ChevronDown size={14} className="text-slate-500" />
            </div>
            <p className="text-[10px] text-slate-500">{settings.address}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
