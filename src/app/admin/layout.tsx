import AdminHeader from '@/components/admin/AdminHeader';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col pt-24 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-blue-900/10 via-background to-background">
      <AdminHeader />
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        {children}
        <footer className="mt-12 py-8 border-t border-white/5 text-center">
           <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">
             Developed By <span className="text-blue-500">TNXBD IT SOLUTION</span>
           </p>
        </footer>
      </main>
    </div>
  );
}
