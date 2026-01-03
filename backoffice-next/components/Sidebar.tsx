'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Folder, FolderOpen, Film, Settings } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { href: '/dashboard', label: 'Médias', icon: Folder },
    { href: '/dashboard/folders', label: 'Dossiers', icon: FolderOpen },
    { href: '/dashboard/collections', label: 'Collections', icon: Film },
    { href: '/dashboard/settings', label: 'Paramètres', icon: Settings },
  ];

  // Check if current path matches the href
  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard' || pathname === '/';
    }
    return pathname === href;
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white/80 backdrop-blur-xl border-r border-gray-200/50 flex flex-col z-50 shadow-xl">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-light text-gradient mb-1">Media Library</h1>
        <p className="text-sm text-gray-500">Backoffice</p>
      </div>

      <nav className="flex-1 p-4">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-all duration-200 ${
                active
                  ? 'bg-gradient-to-r from-purple-50 to-purple-100 text-purple-700 border-l-4 border-purple-600'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200 space-y-2">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all duration-200"
        >
          <span>← Accueil</span>
        </Link>
      </div>
    </aside>
  );
}

