'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Building2, Users, LogOut, ClipboardList, Banknote, Wrench, HardHat, ClipboardCheck, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import Image from 'next/image';

const navLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/properties', label: 'Properties', icon: Building2 },
  { href: '/tenants', label: 'Tenants', icon: Users },
];

const adminLinks = [
  { href: '/admin/applications', label: 'Applications', icon: ClipboardList },
  { href: '/admin/payouts', label: 'Payouts', icon: Banknote },
  { href: '/admin/service-requests', label: 'Service Requests', icon: Wrench },
  { href: '/admin/vendors', label: 'Vendors', icon: HardHat },
  { href: '/admin/inspections', label: 'Inspections', icon: ClipboardCheck },
  { href: '/admin/screenings', label: 'Screenings', icon: ShieldCheck },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { logout, user } = useAuth();
  const visibleLinks = user?.role === 'admin' ? [...navLinks, ...adminLinks] : navLinks;

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="flex min-h-screen bg-black">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-black border-r border-white/10 flex flex-col">
        {/* Logo */}
        <div className="p-6">
          <Link href="/" className="text-xl font-bold text-yellow-400">
            <Image src="/logo.png" alt="propease logo" width={150} height={50} />
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-4">
          <ul className="space-y-2">
            {visibleLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-yellow-400 text-black font-medium'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon size={20} />
                    <span>{link.label}</span>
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
      <main className="flex-1 ml-64">
        <div className="h-18 bg-black border-b border-white/10">

        </div>
        <div className="bg-[#0A0A0A] min-h-screen">
          {children}
        </div>
      </main>
    </div>
  );
}
