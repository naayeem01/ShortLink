import { getLinks } from '@/app/actions';
import { revalidatePath } from 'next/cache';
import LinkCard from '@/components/admin/LinkCard';
import { Activity, MousePointer2, Plus, Link as LinkIcon } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import RealtimeLinksList from '@/components/admin/RealtimeLinksList';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const currentPage = parseInt(page || '1');
  const pageSize = 10;
  const from = (currentPage - 1) * pageSize;
  const to = from + pageSize - 1;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  // Fetch links with pagination and total count
  const { data: rawLinks, count: totalLinks } = await supabase
    .from("links")
    .select("*, clicks_count:clicks(count)", { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);
  
  const links = rawLinks || [];
  const totalCount = totalLinks || 0;

  // Calculate Global Unique Hits (Uniques) - Still reflects total registry for better insight
  let globalUniques = 0;
  const { data: allLinksForStats } = await supabase.from("links").select("id");
  if (allLinksForStats && allLinksForStats.length > 0) {
    const { data: allClicks } = await supabase
      .from("clicks")
      .select("referrer")
      .in('link_id', allLinksForStats.map(l => l.id));
    
    if (allClicks) {
      globalUniques = new Set(allClicks.map(c => c.referrer)).size;
    }
  }

  // Calculate Total Hits for the whole registry
  const { data: totalHitsData } = await supabase.from("links").select("clicks");
  const totalHits = totalHitsData?.reduce((acc, curr) => acc + (curr.clicks || 0), 0) || 0;

  async function handleCreate(formData: FormData) {
    'use server';
    const { shortenUrl } = await import('@/app/actions');
    await shortenUrl(formData);
    revalidatePath('/admin/dashboard');
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-24 animate-slide-up space-y-16">
      {/* Hero / Header Section */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 pb-8 border-b border-white/5">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-white uppercase tracking-[0.2em] text-xs opacity-50 mb-2">Administrative Console</h1>
          <h2 className="text-5xl font-black text-white tracking-tighter">
            TNXBD <span className="text-blue-600">Analytics</span>
          </h2>
          <p className="text-gray-500 font-medium">Enterprise URL Management System by TNXBD IT SOLUTION.</p>
        </div>
        
        <div className="flex gap-4">
           <div className="bg-[#18181b] border border-[#27272a] p-6 rounded-lg min-w-[160px] shadow-sm">
              <span className="block text-[10px] text-gray-600 uppercase font-black tracking-widest mb-2">Total Hits</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white">{totalHits}</span>
                <span className="text-[10px] text-blue-500 font-black uppercase">Clicks</span>
              </div>
           </div>
           
           <div className="bg-[#18181b] border border-[#27272a] p-6 rounded-lg min-w-[160px] shadow-sm">
              <span className="block text-[10px] text-gray-600 uppercase font-black tracking-widest mb-2">Unique Hits</span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-white">{globalUniques}</span>
                <span className="text-[10px] text-purple-500 font-black uppercase">Hosts</span>
              </div>
           </div>
        </div>
      </header>

      {/* Action Section - Enhanced with Tags */}
      <section className="max-w-4xl mx-auto w-full">
        <div className="bg-[#18181b] border border-[#27272a] p-1.5 rounded-xl shadow-2xl">
          <form action={handleCreate} className="flex flex-col md:flex-row gap-2">
            <div className="flex-[2] flex items-center bg-black/20 rounded-lg">
              <input
                type="url"
                name="url"
                placeholder="Input long-form destination URL..."
                required
                className="w-full bg-transparent border-none py-4 px-6 text-white placeholder-gray-700 text-sm focus:ring-0 outline-none transition-all font-medium"
              />
            </div>
            <div className="flex-1 flex items-center bg-black/20 rounded-lg border-l border-white/5">
              <input
                type="text"
                name="tag"
                placeholder="Link Recognization Tag (Optional)"
                className="w-full bg-transparent border-none py-4 px-6 text-white placeholder-gray-700 text-sm focus:ring-0 outline-none transition-all font-medium"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-lg font-black uppercase text-[10px] tracking-[0.2em] transition-all active:scale-[0.98] shadow-lg shadow-blue-500/10"
            >
              Generate
            </button>
          </form>
        </div>
        <p className="text-center text-[9px] text-gray-700 uppercase font-bold tracking-[0.3em] mt-4">
          Proprietary TNXBD Tagging Engine • Secure & Encrypted
        </p>
      </section>

      {/* Links List View - Classic Table */}
      <div className="space-y-6">
        <div className="flex justify-between items-end px-2">
          <h2 className="text-[10px] font-black text-gray-600 uppercase tracking-[0.3em]">Management Ledger</h2>
          <div className="flex items-center gap-4">
             <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">Page {currentPage} of {Math.ceil(totalCount / pageSize)}</span>
             <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest">System Status: Optimal</span>
          </div>
        </div>
        
        <div className="bg-[#18181b] border border-[#27272a] rounded-lg overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Endpoint</th>
                  <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] hidden sm:table-cell">Target & Tag</th>
                  <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Usage</th>
                  <th className="p-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] text-right">Commands</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.03]">
                <RealtimeLinksList 
                  initialLinks={links} 
                  totalCount={totalCount} 
                  currentPage={currentPage} 
                  pageSize={pageSize} 
                />
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
