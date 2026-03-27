'use client';

import { useState } from 'react';
import { Link2, Trash2, ExternalLink, Calendar, Copy, Check, FileText, X, Globe, Monitor, Smartphone } from 'lucide-react';
import { deleteLink, getLinkDetails } from '@/app/actions';
import { useRouter } from 'next/navigation';

interface LinkCardProps {
  link: any;
}

export default function LinkCard({ link }: LinkCardProps) {
  const [copied, setCopied] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [details, setDetails] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleCopy = () => {
    const fullUrl = `${window.location.origin}/${link.short_id}`;
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const fetchDetails = async () => {
    setLoading(true);
    setShowReport(true);
    const data = await getLinkDetails(link.id);
    setDetails(data);
    setLoading(false);
  };

  const confirmDelete = async () => {
    setLoading(true);
    await deleteLink(link.id);
    setShowDeleteConfirm(false);
    setLoading(false);
    router.refresh();
  };

  return (
    <>
      <tr className="hover:bg-white/[0.02] transition-colors group/row border-b border-white/5">
        <td className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-[#18181b] border border-[#27272a] rounded flex items-center justify-center group-hover/row:border-blue-500/50 transition-colors">
              <Link2 className="w-4 h-4 text-gray-400 group-hover/row:text-blue-400" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-blue-500">/{link.short_id}</span>
              <button 
                onClick={handleCopy}
                className="p-1.5 hover:bg-white/5 rounded transition-colors text-gray-600 hover:text-white"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </td>
        <td className="p-6 hidden sm:table-cell">
           <div className="flex flex-col">
             <p className="truncate text-gray-400 text-sm max-w-[300px]">{link.original_url}</p>
             <div className="flex items-center gap-2 mt-1">
               <p className="text-[10px] text-gray-600 uppercase font-bold tracking-widest">
                 TNXBD Logged • {new Date(link.created_at).toLocaleDateString()}
               </p>
               {link.tag && (
                 <span className="text-[9px] bg-blue-500/10 text-blue-500 px-2 py-0.5 rounded-full font-black uppercase tracking-widest border border-blue-500/20">
                   {link.tag}
                 </span>
               )}
             </div>
           </div>
        </td>
        <td className="p-6">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-white">{link.clicks || 0}</span>
            <span className="text-[10px] text-gray-600 uppercase font-black tracking-tighter mt-1">Hits</span>
          </div>
        </td>
        <td className="p-6 text-right">
          <div className="flex justify-end gap-2">
            <button 
              onClick={fetchDetails}
              className="px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-white transition-all"
            >
              Report
            </button>
            <a 
              href={link.original_url} 
              target="_blank" 
              className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded text-gray-500 hover:text-white transition-all"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
            <button 
              onClick={() => setShowDeleteConfirm(true)}
              className="p-2 bg-red-500/5 hover:bg-red-500/20 border border-red-500/10 rounded text-gray-600 hover:text-red-500 transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Detail Report Modal - Moved inside td to avoid tbody > div error */}
          {showReport && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowReport(false)}></div>
              <div className="relative w-full max-w-xl bg-[#18181b] border border-[#27272a] rounded-lg shadow-2xl p-8 animate-slide-up flex flex-col max-h-[80vh] text-left">
                <div className="flex justify-between items-start mb-6 border-b border-white/5 pb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white">TNXBD Analytics</h3>
                    <p className="text-gray-500 text-xs mt-1 font-mono">path: /{link.short_id}</p>
                  </div>
                  <button onClick={() => setShowReport(false)} className="text-gray-600 hover:text-white transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 space-y-6">
                  {loading ? (
                    <div className="flex items-center justify-center py-20 text-gray-600 uppercase text-[10px] font-black tracking-[0.3em]">Loading Data...</div>
                  ) : (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-px bg-white/5 border border-white/5 rounded overflow-hidden">
                        <div className="bg-[#1c1c20] p-6 text-center">
                           <span className="block text-[10px] text-gray-600 font-black uppercase tracking-widest mb-1">Total Hits</span>
                           <span className="text-3xl font-bold text-white">{details.length}</span>
                        </div>
                        <div className="bg-[#1c1c20] p-6 text-center">
                           <span className="block text-[10px] text-gray-600 font-black uppercase tracking-widest mb-1">Uniques</span>
                           <span className="text-3xl font-bold text-white">{new Set(details.map(d => d.referrer)).size}</span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {details.map((click) => (
                          <div key={click.id} className="flex items-center justify-between py-3 border-b border-white/5 group/click">
                            <div className="flex items-center gap-4">
                               <div className="text-gray-700 group-hover/click:text-blue-500 transition-colors">
                                  {click.user_agent?.toLowerCase().includes('mobile') ? <Smartphone className="w-3.5 h-3.5" /> : <Monitor className="w-3.5 h-3.5" />}
                               </div>
                               <div>
                                  <p className="text-[11px] font-bold text-gray-400 truncate max-w-[250px]">
                                    {click.referrer || 'TNXBD Direct Access'}
                                  </p>
                                  <p className="text-[9px] text-gray-600 uppercase font-black tracking-widest">
                                    {new Date(click.created_at).toLocaleString()}
                                  </p>
                               </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Delete Modal - Moved inside td to avoid tbody > div error */}
          {showDeleteConfirm && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-black/90" onClick={() => !loading && setShowDeleteConfirm(false)}></div>
              <div className="relative w-full max-w-sm bg-[#18181b] border border-red-500/20 rounded-lg shadow-2xl p-8 animate-slide-up text-center">
                <h3 className="text-xl font-bold text-white mb-2">Delete Permanently?</h3>
                <p className="text-gray-500 text-sm mb-8">
                  Confirm removal of <span className="text-white font-mono">/{link.short_id}</span>. This cannot be undone.
                </p>
                <div className="flex flex-col gap-2">
                  <button 
                    onClick={confirmDelete}
                    disabled={loading}
                    className="w-full py-3.5 bg-red-600 text-white rounded font-black uppercase text-[10px] tracking-[0.2em] hover:bg-red-700 transition-all disabled:opacity-50"
                  >
                    {loading ? 'Deleting...' : 'Delete Permanently'}
                  </button>
                  <button 
                    onClick={() => setShowDeleteConfirm(false)}
                    className="w-full py-3.5 text-gray-500 rounded font-bold hover:text-white transition-all text-[10px] uppercase tracking-widest"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </td>
      </tr>
    </>
  );
}
