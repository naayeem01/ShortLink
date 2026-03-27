-- Create a table for storing short links
CREATE TABLE IF NOT EXISTS public.links (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    short_id TEXT NOT NULL UNIQUE,
    original_url TEXT NOT NULL,
    clicks INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    tag TEXT
);

-- NEW: Create clicks table for detailed analytics
CREATE TABLE IF NOT EXISTS public.clicks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    link_id UUID REFERENCES public.links(id) ON DELETE CASCADE,
    user_agent TEXT,
    referrer TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clicks ENABLE ROW LEVEL SECURITY;

-- Create policies for links
CREATE POLICY "Allow public read-only access to links" 
ON public.links FOR SELECT 
USING (true);

CREATE POLICY "Allow authenticated users to view all links" 
ON public.links FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Allow authenticated users to manage their own links" 
ON public.links FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Create policies for clicks
CREATE POLICY "Allow anonymous to insert clicks"
ON public.clicks FOR INSERT
WITH CHECK (true);

CREATE POLICY "Allow authenticated users to view clicks for their links"
ON public.clicks FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.links 
        WHERE public.links.id = public.clicks.link_id 
        AND public.links.user_id = auth.uid()
    )
);

-- Create an index on short_id for fast lookups
CREATE INDEX IF NOT EXISTS idx_links_short_id ON public.links(short_id);
CREATE INDEX IF NOT EXISTS idx_clicks_link_id ON public.clicks(link_id);
