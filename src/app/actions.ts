"use server";

import { createClient } from "@/lib/supabase/server";

export async function shortenUrl(formData: FormData) {
  const supabase = await createClient();
  const url = formData.get("url") as string;
  const tag = formData.get("tag") as string;
  
  if (!url) return { error: "URL is required" };

  // For anonymous shortening (public landing page)
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id || null;

  // Generate a random short ID (using nanoid or a simple random string)
  const { nanoid } = await import('nanoid');
  const shortId = nanoid(6);

  const { data, error } = await supabase
    .from("links")
    .insert([
      {
        short_id: shortId,
        original_url: url,
        user_id: userId,
        tag: tag || null,
      },
    ])
    .select()
    .single();

  if (error) {
    console.error("Error inserting link:", error);
    return { error: "Failed to create short link" };
  }

  return { data };
}

export async function getLinks() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("links")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching links:", error);
    return [];
  }

  return data;
}

export async function deleteLink(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("links").delete().eq("id", id);
  if (error) return { error: "Failed to delete link" };
  return { success: true };
}

export async function getLinkDetails(linkId: string) {
  const supabase = await createClient();
  const { data: clicks, error } = await supabase
    .from("clicks")
    .select("*")
    .eq("link_id", linkId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching click stats:", error);
    return [];
  }

  return clicks;
}
