'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Globe, LogOut, Link2 } from 'lucide-react';

export default function AdminHeader() {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';

  if (isLoginPage) return null;

  return (
    <header className="fixed top-0 left-0 w-full bg-black/80 backdrop-blur-md border-b border-white/5 z-50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
            <Link2 className="text-white w-4 h-4" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">
            TNXBD <span className="font-normal text-gray-400 font-sans text-sm ml-1 border-l border-white/10 pl-2 uppercase tracking-widest text-[10px]">Shortener</span>
          </span>
        </div>

        <nav className="flex items-center gap-1">
          <Link 
            href="/admin/dashboard" 
            className={`flex items-center gap-2 px-4 py-2 rounded-md transition-all text-xs font-bold uppercase tracking-wider ${pathname === '/admin/dashboard' ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Dashboard
          </Link>
          <Link 
            href="/" 
            className="flex items-center gap-2 px-4 py-2 rounded-md transition-all text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-white hover:bg-white/5"
          >
            <Globe className="w-3.5 h-3.5" />
            Live Site
          </Link>
          
          <div className="w-px h-4 bg-white/10 mx-2"></div>

          <form action="/auth/signout" method="post">
            <button className="flex items-center gap-2 px-4 py-2 text-red-500 hover:bg-red-500/10 rounded-md transition-all text-xs font-black uppercase tracking-wider">
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
