import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ shortId: string }> }
) {
  const { shortId } = await params;
  
  // Use Admin Client to ensure we can see all links and log all clicks (bypasses RLS)
  const { createAdminClient } = await import("@/lib/supabase/admin");
  const adminSupabase = createAdminClient();

  // 1. Fetch the original URL (Using admin client to ensure we find any link)
  const { data: link, error } = await adminSupabase
    .from("links")
    .select("id, original_url, clicks")
    .eq("short_id", shortId)
    .single();

  if (error || !link) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // 2. Log click synchronously to ensure it finishes before redirect
  try {
    // Log detailed click
    const userAgent = request.headers.get("user-agent");
    const referrer = request.headers.get("referer");

    // Insert click record
    await adminSupabase.from("clicks").insert({
      link_id: link.id,
      user_agent: userAgent,
      referrer: referrer || "Direct",
    });

    // Increment click counter in links table
    await adminSupabase.rpc('increment_clicks', { link_id: link.id });
    
  } catch (err) {
    console.error("TNXBD Tracking Error:", err);
  }

  // 3. Redirect
  return NextResponse.redirect(new URL(link.original_url));
}
