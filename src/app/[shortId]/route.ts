import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ shortId: string }> }
) {
  const { shortId } = await params;
  const supabase = await createClient();

  // 1. Fetch the original URL
  const { data: link, error } = await supabase
    .from("links")
    .select("id, original_url, clicks")
    .eq("short_id", shortId)
    .single();

  if (error || !link) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // 2. Log click asynchronously (background)
  const logClick = async () => {
    try {
      const { data: clickData } = await supabase.from("clicks").insert({
        link_id: link.id,
        user_agent: request.headers.get("user-agent"),
        referrer: request.headers.get("referer"),
      }).select().single();

      if (clickData) {
        await supabase
          .from("links")
          .update({ clicks: (link.clicks || 0) + 1 })
          .eq("id", link.id);
      }
    } catch (err) {
      console.error("TNXBD Click Logging Error:", err);
    }
  };

  // Execute in background
  logClick();

  // 4. Redirect
  return NextResponse.redirect(new URL(link.original_url));
}
