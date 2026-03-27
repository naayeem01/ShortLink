'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Activity } from 'lucide-react';
import LinkCard from './LinkCard';

interface Link {
  id: string;
  short_id: string;
  original_url: string;
  clicks: number;
  created_at: string;
  tag: string | null;
}

interface RealtimeLinksListProps {
  initialLinks: Link[];
  totalCount: number;
  currentPage: number;
  pageSize: number;
}

export default function RealtimeLinksList({ 
  initialLinks, 
  totalCount, 
  currentPage, 
  pageSize 
}: RealtimeLinksListProps) {
  const [links, setLinks] = useState<Link[]>(initialLinks);
  const supabase = createClient();
  const router = useRouter();

  const totalPages = Math.ceil(totalCount / pageSize);

  useEffect(() => {
    // Sync with server data changes (e.g., when switching pages)
    setLinks(initialLinks);
  }, [initialLinks]);

  useEffect(() => {
    // Subscribe to changes in the links table
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: '*', 
          schema: 'public',
          table: 'links',
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            // Only add if we are on the first page
            if (currentPage === 1) {
              setLinks((prev) => [payload.new as Link, ...prev].slice(0, pageSize));
            }
          } else if (payload.eventType === 'UPDATE') {
            setLinks((prev) =>
              prev.map((link) =>
                link.id === payload.new.id ? { ...link, ...payload.new } : link
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setLinks((prev) => prev.filter((link) => link.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, currentPage, pageSize]);

  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;
    router.push(`/admin/dashboard?page=${page}`);
  };

  if (links.length === 0 && currentPage === 1) {
    return (
      <tr>
        <td colSpan={4} className="p-32 text-center">
          <div className="flex flex-col items-center gap-4 text-gray-700">
            <div className="w-12 h-12 bg-white/5 rounded flex items-center justify-center border border-white/5">
              <Activity className="w-5 h-5 opacity-20" />
            </div>
            <p className="font-bold uppercase tracking-widest text-[10px]">
              Registry Empty • Awaiting First Input
            </p>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <>
      {links.map((link) => (
        <LinkCard key={link.id} link={link} />
      ))}
      
      {totalPages > 1 && (
        <tr>
          <td colSpan={4} className="p-4 bg-white/[0.01]">
            <div className="flex justify-center items-center gap-4">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 bg-[#1c1c20] border border-[#27272a] rounded text-gray-500 hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div className="flex gap-2">
                {[...Array(totalPages)].map((_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => goToPage(pageNum)}
                      className={`w-8 h-8 rounded text-[10px] font-black transition-all ${
                        currentPage === pageNum 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-[#1c1c20] border border-[#27272a] text-gray-500 hover:text-white'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 bg-[#1c1c20] border border-[#27272a] rounded text-gray-500 hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
