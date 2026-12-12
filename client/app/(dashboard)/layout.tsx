'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Building2, Users, LogOut, ClipboardList, Banknote, Wrench, HardHat, ClipboardCheck, ShieldCheck, MessageSquare, UserCog, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { urlBuilder } from '@/lib/query-builder';
import { useAuth } from '@/lib/auth';
import Image from 'next/image';
import ThemeToggle from '@/components/theme-toggle';

const navLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/properties', label: 'Properties', icon: Building2 },
  { href: '/tenants', label: 'Tenants', icon: Users },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
];

const UNREAD_POLL_MS = 30_000;

const adminLinks = [
  { href: '/admin/applications', label: 'Applications', icon: ClipboardList },
  { href: '/admin/payouts', label: 'Payouts', icon: Banknote },
  { href: '/admin/service-requests', label: 'Service Requests', icon: Wrench },
  { href: '/admin/vendors', label: 'Vendors', icon: HardHat },
  { href: '/admin/inspections', label: 'Inspections', icon: ClipboardCheck },
  { href: '/admin/screenings', label: 'Screenings', icon: ShieldCheck },
  { href: '/admin/users', label: 'Users', icon: UserCog },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const visibleLinks = user?.role === 'admin' ? [...navLinks, ...adminLinks] : navLinks;
  const [unreadMessages, setUnreadMessages] = useState(0);
  // Sidebar is always shown on large screens; on phones/tablets it slides in from the menu button
  const [menuOpen, setMenuOpen] = useState(false);

  // Unread conversations badge on "Messages"
  useEffect(() => {
    if (!user?._id) return;
    const refresh = () =>
      api
        .get<{ data: { count: number } }>(urlBuilder.conversations.unreadCount())
        .then((response) => setUnreadMessages(response.data.count))
        .catch(() => undefined);
    refresh();
    const timer = setInterval(refresh, UNREAD_POLL_MS);
    return () => clearInterval(timer);
  }, [user?._id]);

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="flex min-h-screen bg-black">
      {/* Dark backdrop behind the open mobile menu */}
      {menuOpen && (
        <div className="theme-dark fixed inset-0 z-40 bg-black/70 lg:hidden print:hidden" onClick={() => setMenuOpen(false)} aria-hidden="true" />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 h-dvh w-64 bg-black border-r border-white/10 flex flex-col transition-transform duration-300 lg:translate-x-0 print:hidden ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="p-6 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-yellow-400">
            <Image src="/logo.png" alt="propease logo" width={150} height={50} />
          </Link>
          <button onClick={() => setMenuOpen(false)} className="lg:hidden p-2 -mr-2 text-gray-400 hover:text-white" aria-label="Close menu">
            <X size={22} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-4">
          <ul className="space-y-2">
            {visibleLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-yellow-400 text-black font-medium'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{link.label}</span>
                    {link.href === '/messages' && unreadMessages > 0 && (
                      <span className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-yellow-400 text-black text-xs font-semibold flex items-center justify-center">
                        {unreadMessages}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-red-400 hover:text-red-600 hover:bg-white/5 transition-colors"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 lg:ml-64 print:ml-0">
        <div className="sticky top-0 z-30 h-14 lg:static lg:h-18 flex items-center gap-3 px-4 bg-black border-b border-white/10 print:hidden">
          <button onClick={() => setMenuOpen(true)} className="lg:hidden p-2 -ml-2 text-white" aria-label="Open menu" aria-expanded={menuOpen}>
            <Menu size={22} />
          </button>
          <Link href="/" className="lg:hidden">
            <Image src="/logo.png" alt="propease logo" width={105} height={35} />
          </Link>
          <ThemeToggle className="ml-auto lg:mr-4" />
        </div>
        <div className="bg-neutral-950 bg-texture min-h-screen">
          {children}
        </div>
      </main>
    </div>
  );
}
