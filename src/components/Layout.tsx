import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export function Layout() {
  return (
    <div className="flex min-h-screen bg-[#F8FAFC] font-sans text-slate-800" dir="rtl">
      <Sidebar />
      <div className="flex-1 flex flex-col mr-64 w-[calc(100%-16rem)]">
        <TopBar />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
