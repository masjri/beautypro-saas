'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, Scissors, Users, FileText, Package, CreditCard, BarChart3, Settings, HelpCircle, LogOut, Image, ChevronLeft, ChevronRight, LayoutDashboard, UserCog } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/lib/store';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/bookings', label: 'Booking', icon: Calendar },
  { href: '/services', label: 'Layanan', icon: Scissors },
  { href: '/clients', label: 'Klien', icon: Users },
  { href: '/invoices', label: 'Invoice', icon: FileText },
  { href: '/products', label: 'Produk', icon: Package },
  { href: '/expenses', label: 'Pengeluaran', icon: CreditCard },
  { href: '/staff', label: 'Staff', icon: UserCog },
  { href: '/portfolio', label: 'Portofolio', icon: Image },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
];

const bottomItems = [
  { href: '/settings', label: 'Pengaturan', icon: Settings },
  { href: '/help', label: 'Bantuan', icon: HelpCircle },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <aside className={`fixed left-0 top-0 h-screen bg-white border-r border-gray-100 flex flex-col transition-all duration-200 z-50 ${collapsed ? 'w-[68px]' : 'w-[240px]'}`}>
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-gray-100">
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center">
              <Scissors size={16} className="text-white" />
            </div>
            <span className="font-semibold text-gray-900 text-[15px]">BeautyPro</span>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center mx-auto">
            <Scissors size={16} className="text-white" />
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 hover:bg-gray-50 rounded-lg text-gray-400 absolute right-3 top-4">
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-3 overflow-y-auto">
        <div className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link key={item.href} href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                  active ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}>
                <Icon size={18} strokeWidth={active ? 2 : 1.5} />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom nav */}
      <div className="px-3 pb-3 space-y-0.5">
        {bottomItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                active ? 'bg-gray-900 text-white' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}>
              <Icon size={18} strokeWidth={1.5} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </div>

      {/* User */}
      <div className="px-3 pb-4 border-t border-gray-100 pt-3">
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-600">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-gray-900 truncate">{user?.name}</p>
              <p className="text-[11px] text-gray-400 truncate">{user?.businessName}</p>
            </div>
          )}
          {!collapsed && (
            <button onClick={logout} className="p-1.5 hover:bg-gray-50 rounded-lg text-gray-400">
              <LogOut size={16} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
